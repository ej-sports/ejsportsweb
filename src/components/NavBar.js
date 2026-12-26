import { useContext, useEffect, useState, Fragment } from "react";
import { NavDropdown, Offcanvas } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import CategoriesContext from "../contexts/CategoriesContext";
import SportsContext from "../contexts/SportsContext";

export default function NavBar() {
  const navigate = useNavigate();
  const { sports, loading: sportsLoading } = useContext(SportsContext);
  const { categories, loading: categoriesLoading } = useContext(CategoriesContext);

  const [loggedIn, setLoggedIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
  };

  useEffect(() => {
    setLoggedIn(!!user);
  }, [user]);

  const sortedCategories = categories
    ? [...categories].sort((a, b) =>
        a.category_name.localeCompare(b.category_name)
      )
    : [];
  const sortedSports = sports
    ? [...sports].sort((a, b) => a.sport_name.localeCompare(b.sport_name))
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/shop");
    }
  };

  const goTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <Fragment>
      <header className="site-header">
        <button
          type="button"
          className="site-header-menu"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <span />
          <span />
          <span />
        </button>
        <a href="/" className="logo">
          <img src="/images/sports-engineering-logo.png" alt="Company Logo" />
        </a>
        <form className="search-bar" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
        <div className="site-header-icons">
          <NavDropdown
            title={
              <span className="site-header-icon" aria-label="Account">
                👤
              </span>
            }
            id="account-dropdown"
            align="end"
            className="icon-dropdown"
          >
            {loggedIn ? (
              <NavDropdown.Item onClick={handleLogout}>
                Log Out
              </NavDropdown.Item>
            ) : (
              <NavDropdown.Item href="/login">Log In</NavDropdown.Item>
            )}
          </NavDropdown>
          <a href="/cart" className="site-header-icon" title="View Cart" aria-label="Cart">
            🛒
          </a>
        </div>
      </header>

      <Offcanvas
        show={menuOpen}
        onHide={() => setMenuOpen(false)}
        placement="start"
        className="site-menu"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Menu</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <nav className="site-menu-nav">
            <button type="button" onClick={() => goTo("/")}>
              Home
            </button>
            <button type="button" onClick={() => goTo("/shop")}>
              Shop All
            </button>

            <div className="site-menu-group">Categories</div>
            {!categoriesLoading &&
              sortedCategories.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  className="site-menu-sub"
                  onClick={() => goTo(`/shop/category/${category.id}`)}
                >
                  {category.category_name}
                </button>
              ))}

            <div className="site-menu-group">Shop by Sport</div>
            {!sportsLoading &&
              sortedSports.map((sport) => (
                <button
                  type="button"
                  key={sport.id}
                  className="site-menu-sub"
                  onClick={() => goTo(`/shop/sports/${sport.id}`)}
                >
                  {sport.sport_name}
                </button>
              ))}

            <button type="button" onClick={() => goTo("/portfolio")}>
              Portfolio
            </button>
            <button type="button" onClick={() => goTo("/about-us")}>
              About Us
            </button>
            <button type="button" onClick={() => goTo("/contact-us")}>
              Contact Us
            </button>
            <button type="button" onClick={() => goTo("/orders")}>
              Orders
            </button>
            {loggedIn ? (
              <button type="button" onClick={handleLogout}>
                Log Out
              </button>
            ) : (
              <button type="button" onClick={() => goTo("/login")}>
                Log In
              </button>
            )}
          </nav>
        </Offcanvas.Body>
      </Offcanvas>
    </Fragment>
  );
}
