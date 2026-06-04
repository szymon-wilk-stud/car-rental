import { useEffect, useState } from "react";
import { FaCar, FaCalendarAlt } from "react-icons/fa";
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
            const carName =
              typeof r.car === "string"
                ? r.car
                : r.car && (r.car.make || r.car.model)
                  ? `${r.car.make ?? ""} ${r.car.model ?? ""}`.trim()
                  : "";

            const customerName =
              typeof r.customer === "string"
                ? r.customer
                : r.user && (r.user.firstName || r.user.lastName)
                  ? `${r.user.firstName ?? ""} ${r.user.lastName ?? ""}`.trim()
                  : "";

            return {
              id: r.id,
              car: carName,
              customer: customerName,
              email: r.user?.email ?? r.email ?? "",
              startTimestamp: r.startTimestamp,
              endTimestamp: r.endTimestamp,
              totalPrice: r.totalPrice,
              paid: r.paymentConfirmed ?? r.paid ?? false,
              status: r.status ?? "",
            } as AdminReservation;
          }),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, []);

  const handleSave = async (reservation: AdminReservation) => {
    try {
      setSavingId(reservation.id);
      await ApiService.updateReservation(reservation.id, {
        status: reservation.status,
        paymentConfirmed: reservation.paid,
      });
      setSaveMessage("Zmiany zostały zapisane.");
      window.setTimeout(() => setSaveMessage(null), 3000);
    } catch (err) {
      console.error("Błąd zapisu rezerwacji", err);
      alert("Nie udało się zapisać zmian.");
    } finally {
      setSavingId(null);
    }
  };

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
        <div className="alert alert-success py-2 mb-3" role="alert">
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
                <th className="text-nowrap align-middle">ODBIÓR</th>
                <th className="text-nowrap align-middle">ZWROT</th>
                <th className="text-nowrap align-middle">KWOTA</th>
                <th className="text-nowrap align-middle">PŁATNOŚĆ</th>
                <th className="text-nowrap align-middle">STATUS</th>
                <th className="text-nowrap align-middle">AKCJE</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-5">
                    <div
                      className="spinner-border spinner-border-sm text-secondary me-2"
                      role="status"
                    />
                    Ładowanie...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-5 text-muted">
                    Brak rezerwacji.
                  </td>
                </tr>
              ) : (
                reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="ps-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center rounded-3 bg-light"
                          style={{ width: "48px", height: "48px", flexShrink: 0 }}
                        >
                          <FaCar className="text-muted" />
                        </div>
                        <span className="fw-semibold">{reservation.car}</span>
                      </div>
                    </td>

                    <td>
                      <div className="fw-semibold">{reservation.customer}</div>
                      <div className="text-muted small">{reservation.email}</div>
                    </td>

                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <FaCalendarAlt className="text-muted" size={13} />
                        <span className="small">
                          {formatDateTime(reservation.startTimestamp)}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <FaCalendarAlt className="text-muted" size={13} />
                        <span className="small">
                          {formatDateTime(reservation.endTimestamp)}
                        </span>
                      </div>
                    </td>

                    <td className="fw-semibold">
                      {reservation.totalPrice} zł
                    </td>

                    <td>
                      <span
                        className={`badge rounded-pill ${
                          reservation.paid
                            ? "bg-success-subtle text-success"
                            : "bg-warning-subtle text-warning"
                        }`}
                        style={{ cursor: "pointer", userSelect: "none" }}
                        onClick={() =>
                          setReservations((prev) =>
                            prev.map((r) =>
                              r.id === reservation.id
                                ? { ...r, paid: !r.paid }
                                : r,
                            ),
                          )
                        }
                      >
                        {reservation.paid ? "✓ Opłacono" : "Oczekuje"}
                      </span>
                    </td>

                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={reservation.status}
                        style={{ minWidth: 130 }}
                        onChange={(e) =>
                          setReservations((prev) =>
                            prev.map((r) =>
                              r.id === reservation.id
                                ? { ...r, status: e.target.value }
                                : r,
                            ),
                          )
                        }
                      >
                        <option value="Pending">Oczekująca</option>
                        <option value="In progress">W trakcie</option>
                        <option value="Completed">Zakończona</option>
                        <option value="Canceled">Anulowana</option>
                      </select>
                    </td>

                    <td>
                      <button
                        className="btn btn-sm fw-semibold text-white"
                        style={{ backgroundColor: "#ff6b35", minWidth: 70 }}
                        disabled={savingId === reservation.id}
                        onClick={() => handleSave(reservation)}
                      >
                        {savingId === reservation.id ? (
                          <span
                            className="spinner-border spinner-border-sm"
                            role="status"
                          />
                        ) : (
                          "Zapisz"
                        )}
                      </button>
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
