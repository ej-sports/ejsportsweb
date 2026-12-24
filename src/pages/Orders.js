import { useEffect, useState, Fragment } from "react";
import { Link } from "react-router-dom";
import { Container, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import { supabase } from "../supabaseClient";
import { useAuth } from "../contexts/AuthContext";

export default function Orders() {
  const { user, isLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (
              name,
              image_url
            )
          )
        `)
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching orders:", error);
        toast.error("Failed to load your orders.");
        setOrders([]);
      } else {
        setOrders(data || []);
      }
      setLoading(false);
    };

    fetchOrders();
  }, [user, isLoading]);

  if (isLoading || loading) {
    return (
      <Container>
        <p className="py-4 lead text-center">Loading your orders...</p>
      </Container>
    );
  }

  return (
    <Fragment>
      <Container>
        <h2 className="text-center mt-4" style={{ fontFamily: "Righteous" }}>
          My Orders
        </h2>

        {!user ? (
          <p className="py-4 lead text-center">
            Please log in to view your Order History.{" "}
            <Link to="/login">Log in</Link>
          </p>
        ) : orders.length === 0 ? (
          <p className="py-4 lead text-center">You have no orders yet.</p>
        ) : (
          <Table striped bordered hover responsive className="mt-4">
            <thead>
              <tr>
                <th>Date</th>
                <th>Contact</th>
                <th>Items</th>
                <th>Message</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    {order.contact_name && <div>{order.contact_name}</div>}
                    {order.contact_email && <div>{order.contact_email}</div>}
                    {order.contact_phone && <div>{order.contact_phone}</div>}
                  </td>
                  <td>
                    {order.order_items?.length
                      ? order.order_items.map((item) => (
                          <div key={item.id} className="mb-2">
                            {item.products?.image_url && (
                              <img
                                src={item.products.image_url}
                                alt={item.products?.name || "Product"}
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                  marginRight: "10px",
                                }}
                              />
                            )}
                            {item.products?.name || "Product"} (Qty:{" "}
                            {item.quantity || 1})
                          </div>
                        ))
                      : "—"}
                  </td>
                  <td>{order.message || "—"}</td>
                  <td>{order.status || "Submitted"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Container>
    </Fragment>
  );
}
