import { useEffect, useState } from "react";
import ApiService from "../../services/ApiService";
import type { AdminTicket } from "../../services/Types";

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("pl-PL");
}

function AdminTicketsPage(): React.JSX.Element {
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const data = await ApiService.getAllTicketsForAdmin();
        setTickets(data);
      } catch (error) {
        console.error("Błąd pobierania zgłoszeń:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Zgłoszenia</h4>
          <p className="text-muted mb-0">Problemy zgłoszone przez klientów</p>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4 py-3 text-nowrap align-middle">KLIENT</th>
                <th className="text-nowrap align-middle">KATEGORIA</th>
                <th className="text-nowrap align-middle">OPIS</th>
                <th className="text-nowrap align-middle">REZERWACJA</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-4">
                    Ładowanie...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-4 text-muted">
                    Brak zgłoszeń
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.id}>
                    <td className="ps-4 py-3">
                      <div className="fw-semibold">
                        {t.user.firstName} {t.user.lastName}
                      </div>
                      <div className="text-muted small">{t.user.email}</div>
                    </td>

                    <td>
                      <span className="badge rounded-pill text-bg-warning-subtle text-warning-emphasis">
                        {t.category}
                      </span>
                    </td>

                    <td style={{ minWidth: 280, maxWidth: 420 }}>
                      <span style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                        {t.description}
                      </span>
                    </td>

                    <td>
                      {t.reservation ? (
                        <>
                          <div className="small fw-semibold">
                            {t.reservation.car.make} {t.reservation.car.model}
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                            {formatDate(t.reservation.startTimestamp)} – {formatDate(t.reservation.endTimestamp)}
                          </div>
                        </>
                      ) : (
                        <span className="text-muted">-</span>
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

export default AdminTicketsPage;
