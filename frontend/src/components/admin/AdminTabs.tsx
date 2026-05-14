import { FaCar, FaCalendarAlt, FaUsers, FaEnvelope } from "react-icons/fa";
import { NavLink } from "react-router-dom";

function AdminTabs(): React.JSX.Element {
  const getNavClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link fw-semibold border-0 bg-transparent ${
      isActive
        ? "text-warning border-bottom border-warning border-2"
        : "text-muted"
    }`;

  return (
    <ul className="nav border-bottom mb-4">
      <li className="nav-item">
        <NavLink to="/admin/fleet" className={getNavClass}>
          <FaCar className="me-2" />
          Flota
        </NavLink>
      </li>

      <li className="nav-item">
        <NavLink to="/admin/reservations" className={getNavClass}>
          <FaCalendarAlt className="me-2" />
          Rezerwacje
        </NavLink>
      </li>

      <li className="nav-item">
        <NavLink to="/admin/customers" className={getNavClass}>
          <FaUsers className="me-2" />
          Klienci
        </NavLink>
      </li>

      <li className="nav-item">
        <NavLink to="/admin/reports" className={getNavClass}>
          <FaEnvelope className="me-2" />
          Zgłoszenia
        </NavLink>
      </li>
    </ul>
  );
}

export default AdminTabs;
