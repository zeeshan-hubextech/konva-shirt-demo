import { Link, useLocation } from "react-router-dom";
import "./Navigation.css";

const Navigation = () => {
  const location = useLocation();

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <h2>👕 Shirt Designer Studio</h2>
        </div>
        <div className="nav-links">
          <Link
            to="/svg-designer"
            className={`nav-link ${
              location.pathname === "/svg-designer" ? "active" : ""
            }`}
          >
            SVG Designer
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
