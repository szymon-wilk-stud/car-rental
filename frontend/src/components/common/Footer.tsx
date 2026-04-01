import { Link } from "react-router-dom";
import { FaCarSide } from "react-icons/fa";

function Footer(): React.JSX.Element {
  return (
    <footer className="bg-dark text-light pt-5 pb-3">
      <div className="container">
        <div className="row">
          {/* Left column */}
          <div className="col-md-6 mb-4">
            <h5 className="fw-bold d-flex align-items-center">
              <FaCarSide style={{ color: "#e76f51", fontSize: "22px" }} />
              CarRental
            </h5>
            <p className="text-secondary mt-3">
              Twój partner w podróży.
              <br />
              Wypożyczamy samochody najwyższej klasy.
            </p>
          </div>

          {/* Middle column (quick links) */}
          <div className="col-md-6 mb-4">
            <h6 className="fw-bold">Szybkie linki</h6>
            <ul className="list-unstyled mt-3">
              <li>
                <Link
                  to="/home"
                  className="text-secondary text-decoration-none"
                >
                  Strona główna
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-secondary text-decoration-none"
                >
                  O nas
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="text-center border-top pt-3 mt-3 text-secondary">
          © 2026 CarRental. Wszystkie prawa zastrzeżone.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
