import { useEffect, useState } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

const MAX_BEST_SELLERS = 9;

export default function BestSellers() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBestSellers = async () => {
      const { data, error } = await supabase
        .from("best_sellers")
        .select(
          `
          sort_order,
          products (
            id,
            name,
            image_url,
            image_url2,
            sports (sport_name)
          )
        `
        )
        .order("sort_order", { ascending: true })
        .limit(MAX_BEST_SELLERS);

      if (error) {
        console.error("Error fetching best sellers:", error.message);
        setProducts([]);
      } else {
        setProducts((data || []).map((row) => row.products).filter(Boolean));
      }
      setLoading(false);
    };

    fetchBestSellers();
  }, []);

  if (loading || products.length === 0) {
    return null;
  }

  return (
    <section className="site-section best-sellers-section">
      <Container>
        <div className="text-center mb-4">
          <h2 className="section-title">Best Sellers</h2>
          <p className="section-subtitle mb-0">
            Popular equipment chosen for schools and organisations.
          </p>
        </div>
        <Row className="g-3">
          {products.map((product) => {
            const hasHoverImage = Boolean(product.image_url2);

            return (
              <Col key={product.id} xs={6} md={4}>
                <Card
                  className={`product-card h-100${hasHoverImage ? " has-hover-image" : ""}`}
                  as={Link}
                  to={`/products/${product.id}`}
                >
                  <div className="card-img-wrap">
                    <Card.Img
                      variant="top"
                      src={product.image_url}
                      alt={product.name}
                    />
                    {hasHoverImage && (
                      <Card.Img
                        variant="top"
                        className="back-img"
                        src={product.image_url2}
                        alt={`${product.name} alternate`}
                      />
                    )}
                  </div>
                  <Card.Body>
                    <Card.Title>{product.name}</Card.Title>
                    <Card.Text>{product.sports?.sport_name || "Sport"}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Container>
    </section>
  );
}
