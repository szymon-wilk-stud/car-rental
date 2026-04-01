import { Link } from "react-router-dom";
import { FaCarSide } from "react-icons/fa";
import "./Header.css";

function Header(): React.JSX.Element {
  return (
    <nav className="navbar navbar-expand-lg bg-light border-bottom shadow-sm py-3">
      <div className="container">
        {/* Logo */}
        <Link
          className="navbar-brand fw-bold d-flex align-items-center"
          to="/home"
        >
          <FaCarSide style={{ color: "#e76f51", fontSize: "22px" }} />
          CarRental
        </Link>

        {/* Hamburger button for mobile menu */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation menu */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto gap-lg-3 text-center">
            <li className="nav-item">
              <Link className="nav-link" to="/home">
                Strona główna
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/about">
                O nas
              </Link>
            </li>
          </ul>

          {/* Right side actions */}
          <div className="d-flex align-items-center gap-3 justify-content-center">
            <Link to="/login" className="nav-link ">
              Zaloguj się
            </Link>
            <Link to="/register" className="btn btn-custom">
              Rezerwuj
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Header;
