import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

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
            sports (sport_name)
          )
        `
        )
        .order("sort_order", { ascending: true })
        .limit(6);

      if (error) {
        console.error("Error fetching best sellers:", error.message);
        setProducts([]);
      } else {
        setProducts(
          (data || [])
            .map((row) => row.products)
            .filter(Boolean)
        );
      }
      setLoading(false);
    };

    fetchBestSellers();
  }, []);

  if (loading || products.length === 0) {
    return null;
  }

  return (
    <section className="home-block">
      <div className="home-block-header">
        <h2 className="section-title mb-0">Best Sellers</h2>
        <Link to="/shop" className="home-block-more">
          Shop all
        </Link>
      </div>
      <div className="best-sellers-grid">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/products/${product.id}`}
            className="best-seller-card"
          >
            <div className="best-seller-image">
              <img src={product.image_url} alt={product.name} />
            </div>
            <div className="best-seller-name">{product.name}</div>
            <div className="best-seller-sport">
              {product.sports?.sport_name || "Sport"}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
