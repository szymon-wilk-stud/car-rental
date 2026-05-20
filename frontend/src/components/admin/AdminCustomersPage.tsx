import { useEffect, useState } from "react";
import { FaUser, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import ApiService from "../../services/ApiService";
import type { AdminCustomer } from "../../services/Types";

function AdminCustomersPage(): React.JSX.Element {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await ApiService.getAllUsersForAdmin();
        // If backend does not yet provide `hasActiveRental`, default to false
        setCustomers(
          data.map((c) => ({ ...c, hasActiveRental: c.hasActiveRental ?? false })),
        );
      } catch (error) {
        console.error("Błąd pobierania klientów:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const handleDeleteUser = async (id: string): Promise<void> => {
    const confirmed = window.confirm("Czy na pewno chcesz usunąć tego użytkownika?");
    if (!confirmed) {
      return;
    }

    try {
      await ApiService.deleteUser(id);
      setCustomers((prev) => prev.filter((customer) => customer.id !== id));
    } catch (error: any) {
      if (error.response?.status === 409) {
        alert("Nie można usunąć użytkownika, ponieważ ma przypisane rezerwacje.");
      } else {
        alert("Wystąpił błąd podczas usuwania użytkownika.");
      }
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Lista klientów</h4>
          <p className="text-muted mb-0">Zarejestrowani użytkownicy i ich aktywne wypożyczenia</p>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4 py-3 text-nowrap align-middle">KLIENT</th>
                <th className="text-nowrap align-middle">EMAIL</th>
                <th className="text-nowrap align-middle">DATA URODZENIA</th>
                <th className="text-nowrap align-middle">UPRAWNIENIA</th>
                <th className="text-nowrap align-middle">AKTYWNE WYPOŻYCZENIE</th>
                <th className="text-nowrap align-middle">AKCJE</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    Ładowanie...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">Brak klientów</td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id}>
                    <td className="ps-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center rounded-3 bg-light overflow-hidden"
                          style={{ width: "56px", height: "56px" }}
                        >
                          <FaUser className="text-muted" />
                        </div>

                        <div>
                          <div className="fw-semibold">{c.firstName} {c.lastName}</div>
                        </div>
                      </div>
                    </td>

                    <td>{c.email}</td>
                    <td>{c.dateOfBirth ?? "-"}</td>
                    <td>{c.isAdmin ? "Admin" : "Użytkownik"}</td>
                    <td>
                      <span className={`badge rounded-pill ${c.hasActiveRental ? "text-success bg-success-subtle" : "text-muted bg-light"}`}>
                        {c.hasActiveRental ? (
                          <>
                            <FaCheckCircle className="me-1" /> Ma aktywne wypożyczenie
                          </>
                        ) : (
                          <>
                            <FaTimesCircle className="me-1" /> Brak aktywnego wypożyczenia
                          </>
                        )}
                      </span>
                    </td>
                    <td>
                      {c.isAdmin ? (
                        <span className="text-muted">Brak uprawnień</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteUser(c.id)}
                        >
                          Usuń
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default AdminCustomersPage;
