import { useEffect, useState } from "react";
import ApiService from "../../services/ApiService";
import type { AdminReservation } from "../../services/Types";


function formatDateTime(value: string): string {
  const date = new Date(value);
  return date.toLocaleString("pl-PL", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AdminReservationsPage(): React.JSX.Element {
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const data = await ApiService.getAllReservationsForAdmin();
        setReservations(
          data.map((r: any) => {
            // backend may return nested objects for car and user, or simple strings
            const carName = typeof r.car === "string"
              ? r.car
              : r.car && (r.car.make || r.car.model)
                ? `${r.car.make ?? ""} ${r.car.model ?? ""}`.trim()
                : "";

            const customerName = typeof r.customer === "string"
              ? r.customer
              : r.user && (r.user.firstName || r.user.lastName)
                ? `${r.user.firstName ?? ""} ${r.user.lastName ?? ""}`.trim()
                : "";

            return {
              id: r.id,
              car: carName,
              customer: customerName,
              email: r.user?.email ?? r.email ?? "",
              startTimestamp: r.startTimestamp ?? r.startTimestamp,
              endTimestamp: r.endTimestamp ?? r.endTimestamp,
              totalPrice: r.totalPrice,
              paid: r.paymentConfirmed ?? r.paid ?? false,
              status: r.status ?? r.status,
            } as AdminReservation;
          }),
        );
      } 
       finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, []);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Zarządzanie rezerwacjami</h4>
          <p className="text-muted mb-0">
            Podgląd wypożyczeń wraz z datą odbioru, zwrotu, kwotą i statusem
            płatności.
          </p>
        </div>
      </div>

      {saveMessage && (
        <div className="alert alert-success py-2" role="alert">
          {saveMessage}
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4 py-3 text-nowrap align-middle">POJAZD</th>
                <th className="text-nowrap align-middle">KLIENT</th>
                <th className="text-nowrap align-middle">EMAIL</th>
                <th className="text-nowrap align-middle">ODBIÓR</th>
                <th className="text-nowrap align-middle">ZWROT</th>
                <th className="text-nowrap align-middle">KWOTA</th>
                <th className="text-nowrap align-middle">PŁATNOŚĆ</th>
                <th className="text-nowrap align-middle">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-4">
                    Ładowanie...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-4 text-muted">
                    Brak rezerwacji.
                  </td>
                </tr>
              ) : (
                reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="ps-4 py-3">{reservation.car}</td>
                    <td>{reservation.customer}</td>
                    <td>{reservation.email}</td>
                    <td>{formatDateTime(reservation.startTimestamp)}</td>
                    <td>{formatDateTime(reservation.endTimestamp)}</td>
                    <td>{reservation.totalPrice} zł</td>
                    <td>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`paid-${reservation.id}`}
                          checked={reservation.paid}
                          onChange={(e) => {
                            setReservations((prev) =>
                              prev.map((r) => (r.id === reservation.id ? { ...r, paid: e.target.checked } : r)),
                            );
                          }}
                        />
                        <label className="form-check-label" htmlFor={`paid-${reservation.id}`}>
                          {reservation.paid ? "Opłacono" : "Do zapłaty"}
                        </label>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <select
                          className="form-select form-select-sm me-2"
                          value={reservation.status}
                          onChange={(e) =>
                            setReservations((prev) => prev.map((r) => (r.id === reservation.id ? { ...r, status: e.target.value } : r)))
                          }
                          style={{ minWidth: 150 }}
                        >
                          <option>Oczekująca</option>
                          <option>W trakcie</option>
                          <option>Zakończona</option>
                          <option>Anulowana</option>
                        </select>

                        <button
                          className="btn btn-sm btn-primary"
                          disabled={savingId === reservation.id}
                          onClick={async () => {
                            try {
                              setSavingId(reservation.id);
                              await ApiService.updateReservation(reservation.id, {
                                status: reservation.status,
                                paymentConfirmed: reservation.paid,
                              });
                              setSaveMessage("Dane zostały zapisane.");
                              window.setTimeout(() => setSaveMessage(null), 3000);
                            } catch (err) {
                              console.error("Błąd zapisu rezerwacji", err);
                              alert("Nie udało się zapisać zmian");
                            } finally {
                              setSavingId(null);
                            }
                          }}
                        >
                          Zapisz
                        </button>
                      </div>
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

export default AdminReservationsPage;
