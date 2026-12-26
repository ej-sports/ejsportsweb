import { useContext } from "react";
import { Link } from "react-router-dom";
import SportsContext from "../contexts/SportsContext";

export default function SportGrid() {
  const { sports, loading } = useContext(SportsContext);

  const sortedSports = sports
    ? [...sports].sort((a, b) => a.sport_name.localeCompare(b.sport_name))
    : [];

  if (loading || sortedSports.length === 0) {
    return null;
  }

  return (
    <section className="home-block">
      <div className="home-block-header">
        <h2 className="section-title mb-0">Shop by Sport</h2>
      </div>
      <div className="sport-grid">
        {sortedSports.map((sport) => (
          <Link
            key={sport.id}
            to={`/shop/sports/${sport.id}`}
            className="sport-tile"
          >
            {sport.image_url ? (
              <img src={sport.image_url} alt={sport.sport_name} />
            ) : (
              <div className="sport-tile-fallback" aria-hidden="true" />
            )}
            <span className="sport-tile-label">
              <span className="sport-tile-name">{sport.sport_name}</span>
              <span className="sport-tile-cta">Shop</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
