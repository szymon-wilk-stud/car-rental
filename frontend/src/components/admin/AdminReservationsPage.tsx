import { useEffect, useState } from "react";
import { FaCalendarAlt, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import ApiService from "../../services/ApiService";
import type { AdminReservation } from "../../services/Types";

const sampleReservations: AdminReservation[] = [
  {
    id: "1",
    car: "Toyota Corolla",
    customer: "Anna Kowalska",
    startTimestamp: "2026-05-18T10:00:00Z",
    endTimestamp: "2026-05-21T16:00:00Z",
    totalPrice: 720,
    paid: true,
    status: "Zakończona",
  },
  {
    id: "2",
    car: "BMW X3",
    customer: "Jan Nowak",
    startTimestamp: "2026-05-20T09:30:00Z",
    endTimestamp: "2026-05-25T11:30:00Z",
    totalPrice: 1850,
    paid: false,
    status: "W toku",
  },
  {
    id: "3",
    car: "Ford Focus",
    customer: "Maria Lewandowska",
    startTimestamp: "2026-05-24T14:00:00Z",
    endTimestamp: "2026-05-27T12:00:00Z",
    totalPrice: 540,
    paid: true,
    status: "W toku",
  },
];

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

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const data = await ApiService.getAllReservationsForAdmin();
        setReservations(
          data.map((r) => ({
            id: r.id,
            car: r.car,
            customer: r.customer,
            startTimestamp: r.startTimestamp,
            endTimestamp: r.endTimestamp,
            totalPrice: r.totalPrice,
            paid: r.paid,
            status: r.status,
          })),
        );
      } catch (error) {
        console.warn("Backend rezerwacji niedostępny, używam danych próbnych.", error);
        setReservations(sampleReservations);
      } finally {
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
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-4">
                    Ładowanie...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Brak rezerwacji.
                  </td>
                </tr>
              ) : (
                reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="ps-4 py-3">{reservation.car}</td>
                    <td>{reservation.customer}</td>
                    <td>{formatDateTime(reservation.startTimestamp)}</td>
                    <td>{formatDateTime(reservation.endTimestamp)}</td>
                    <td>{reservation.totalPrice} zł</td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          reservation.paid
                            ? "text-success bg-success-subtle"
                            : "text-danger bg-danger-subtle"
                        }`}
                      >
                        {reservation.paid ? (
                          <>
                            <FaCheckCircle className="me-1" />
                            Opłacono
                          </>
                        ) : (
                          <>
                            <FaTimesCircle className="me-1" />
                            Do zapłaty
                          </>
                        )}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          reservation.status === "W toku"
                            ? "text-warning bg-warning-subtle"
                            : "text-success bg-success-subtle"
                        }`}
                      >
                        <FaCalendarAlt className="me-1" />
                        {reservation.status}
                      </span>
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
