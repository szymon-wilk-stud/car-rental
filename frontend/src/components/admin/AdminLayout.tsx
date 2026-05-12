import { Outlet } from "react-router-dom";
import AdminTabs from "./AdminTabs";

function AdminLayout(): React.JSX.Element {
  return (
    <main className="min-vh-100 bg-light py-5">
      <div className="container">
        <div className="mb-5">
          <h1 className="fw-bold mb-2">Panel administratora</h1>
          <p className="text-muted mb-0">
            Zarządzaj flotą, rezerwacjami i zgłoszeniami
          </p>
        </div>

        <AdminTabs />

        <Outlet />
      </div>
    </main>
  );
}

export default AdminLayout;
