import { Fragment, useEffect, useState } from "react";
import { Button, Container, Form, Table } from "react-bootstrap";
import { FaArrowDown, FaArrowUp, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { supabase } from "../../supabaseClient";

const MAX_BEST_SELLERS = 9;

export default function AdminBestSellers() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchSelected = async () => {
    const { data, error } = await supabase
      .from("best_sellers")
      .select(
        `
        product_id,
        sort_order,
        products (id, name, image_url)
      `
      )
      .order("sort_order", { ascending: true });

    if (error) {
      console.error(error);
      Swal.fire(
        "Error",
        "Failed to load best sellers. Check that the best_sellers table exists and allows up to 9 products.",
        "error"
      );
      setSelected([]);
    } else {
      setSelected((data || []).map((row) => row.products).filter(Boolean));
    }
    setLoading(false);
  };

  const fetchProducts = async (term = "") => {
    let query = supabase
      .from("products")
      .select("id, name, image_url")
      .order("name", { ascending: true })
      .limit(20);

    const trimmed = term.trim();
    if (trimmed) {
      query = query.ilike("name", `%${trimmed}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error(error);
      setResults([]);
    } else {
      setResults(data || []);
    }
  };

  useEffect(() => {
    fetchSelected();
    fetchProducts();
  }, []);

  const searchProducts = (term) => {
    setSearch(term);
    fetchProducts(term);
  };

  const addProduct = (product) => {
    if (selected.some((item) => item.id === product.id)) {
      Swal.fire("Already added", "This product is already in Best Sellers.", "info");
      return;
    }
    if (selected.length >= MAX_BEST_SELLERS) {
      Swal.fire("Limit reached", "Best Sellers can show up to 9 products.", "warning");
      return;
    }
    setSelected((prev) => [...prev, product]);
  };

  const removeProduct = (productId) => {
    setSelected((prev) => prev.filter((item) => item.id !== productId));
  };

  const moveProduct = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= selected.length) return;
    setSelected((prev) => {
      const next = [...prev];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error: deleteError } = await supabase
        .from("best_sellers")
        .delete()
        .neq("sort_order", 0);

      if (deleteError) throw deleteError;

      if (selected.length > 0) {
        const rows = selected.map((product, index) => ({
          product_id: product.id,
          sort_order: index + 1,
        }));
        const { error: insertError } = await supabase.from("best_sellers").insert(rows);
        if (insertError) throw insertError;
      }

      Swal.fire("Saved", "Homepage Best Sellers updated.", "success");
      fetchSelected();
    } catch (err) {
      console.error(err);
      Swal.fire(
        "Error",
        err.message || "Failed to save best sellers. If the table still limits sort order to 6, run supabase/best_sellers.sql.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Fragment>
      <div className="admin-shell">
        <Container>
          <div className="admin-header">
            <div>
              <h1 className="mb-1" style={{ fontFamily: "Righteous" }}>
                Best Sellers
              </h1>
              <p className="text-muted mb-0">
                Choose up to 9 products to show on the homepage. {selected.length} / {MAX_BEST_SELLERS} selected.
              </p>
            </div>
            <div>
              <Button
                variant="outline-secondary"
                className="me-2"
                onClick={() => navigate("/admin")}
              >
                Admin Home
              </Button>
              <Button className="btn-brand" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>

          <div className="admin-table mb-4">
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th style={{ width: "70px" }}>Order</th>
                  <th>Product</th>
                  <th style={{ width: "180px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={3} className="text-center text-muted">
                      Loading...
                    </td>
                  </tr>
                ) : selected.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center text-muted">
                      No best sellers selected yet.
                    </td>
                  </tr>
                ) : (
                  selected.map((product, index) => (
                    <tr key={product.id}>
                      <td>{index + 1}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {product.image_url && (
                            <img
                              src={product.image_url}
                              alt=""
                              style={{
                                width: 44,
                                height: 44,
                                objectFit: "contain",
                                background: "#fff",
                              }}
                            />
                          )}
                          {product.name}
                        </div>
                      </td>
                      <td>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="me-2"
                          onClick={() => moveProduct(index, -1)}
                          disabled={index === 0}
                        >
                          <FaArrowUp />
                        </Button>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="me-2"
                          onClick={() => moveProduct(index, 1)}
                          disabled={index === selected.length - 1}
                        >
                          <FaArrowDown />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeProduct(product.id)}
                        >
                          <FaTrash />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>

          <div className="page-panel">
            <Form.Group className="mb-3">
              <Form.Label>Search products to add</Form.Label>
              <Form.Control
                value={search}
                onChange={(e) => searchProducts(e.target.value)}
                placeholder="Type a product name"
              />
            </Form.Group>
            {results.length > 0 && (
              <div className="list-group">
                {results.map((product) => {
                  const alreadyAdded = selected.some((item) => item.id === product.id);
                  return (
                    <button
                      type="button"
                      key={product.id}
                      className="list-group-item list-group-item-action d-flex align-items-center justify-content-between"
                      onClick={() => addProduct(product)}
                      disabled={alreadyAdded}
                    >
                      <span className="d-flex align-items-center gap-2">
                        {product.image_url && (
                          <img
                            src={product.image_url}
                            alt=""
                            style={{
                              width: 40,
                              height: 40,
                              objectFit: "contain",
                            }}
                          />
                        )}
                        {product.name}
                      </span>
                      <span>{alreadyAdded ? "Added" : "Add"}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Container>
      </div>
    </Fragment>
  );
}
