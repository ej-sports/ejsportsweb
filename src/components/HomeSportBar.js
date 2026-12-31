import { useContext } from "react";
import { Link } from "react-router-dom";
import SportsContext from "../contexts/SportsContext";

const FEATURED_SPORTS = [
  "Football",
  "Basketball",
  "Badminton",
  "Netball",
  "Volleyball",
  "NAPFA",
];

const normalizeSportName = (name) => (name || "").trim().toLowerCase();

export default function HomeSportBar() {
  const { sports } = useContext(SportsContext);

  const findSport = (label) =>
    (sports || []).find(
      (sport) => normalizeSportName(sport.sport_name) === normalizeSportName(label)
    );

  return (
    <nav className="home-sport-bar" aria-label="Shop by sport">
      <div className="home-sport-bar-list">
        {FEATURED_SPORTS.map((label) => {
          const sport = findSport(label);
          const to = sport ? `/shop/sports/${sport.id}` : "/shop";

          return (
            <Link key={label} to={to} className="home-sport-bar-link">
              {label}
            </Link>
          );
        })}
        <Link to="/shop" className="home-sport-bar-link">
          More
        </Link>
      </div>
    </nav>
  );
}
