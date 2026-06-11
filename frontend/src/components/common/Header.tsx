import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaCarSide, FaUser } from "react-icons/fa";
import "./Header.css";
import { useUser } from "../../context/UserContext";

function Header(): React.JSX.Element {
  const { user, isLoggedIn, logout } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const isLoginPage = location.pathname === "/login";
  const isAdmin = !!user?.isAdmin;

  const handleLogout = () => {
    logout();
    navigate("/home", { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg bg-light border-bottom shadow-sm py-3">
      <div className="container">
        {/* Logo */}
        <Link
          className="navbar-brand fw-bold d-flex align-items-center"
          to="/home"
          style={{ fontSize: "1.5rem" }}
        >
          <FaCarSide style={{ color: "#e76f51", fontSize: "28px" }} />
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
              <Link
                className="nav-link"
                to="/home"
                style={{ fontSize: "1.1rem" }}
              >
                Strona główna
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link"
                to="/about"
                style={{ fontSize: "1.1rem" }}
              >
                O nas
              </Link>
            </li>
            {isAdmin && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/admin"
                  style={{ fontSize: "1.1rem" }}
                >
                  Panel Admina
                </Link>
              </li>
            )}
            {isLoggedIn && !isAdmin && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/reservations-history"
                  style={{ fontSize: "1.1rem" }}
                >
                  Moje rezerwacje
                </Link>
              </li>
            )}
            {isLoggedIn && !isAdmin && (
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/report-issue"
                  style={{ fontSize: "1.1rem" }}
                >
                  Zgłoś problem
                </Link>
              </li>
            )}
          </ul>

          {/* Right side actions */}
          <div className="d-flex align-items-center gap-3 justify-content-center">
            {isLoggedIn && user ? (
              <>
                <div className="d-flex align-items-center gap-2">
                  <FaUser style={{ color: "#e76f51" }} />
                  <span className="fw-semibold">
                    {user.firstName} {user.lastName}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn btn-outline-danger"
                  style={{ fontSize: "0.875rem" }}
                >
                  Wyloguj się
                </button>
              </>
            ) : (
              <>
                {!isLoginPage && (
                  <Link
                    to="/login"
                    state={{ from: location }}
                    className="btn btn-custom"
                  >
                    Zaloguj się
                  </Link>
                )}
                <Link to="/register" className="btn btn-outline-primary">
                  Zarejestruj się
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Header;
