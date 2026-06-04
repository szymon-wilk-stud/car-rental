import { FaCalendarAlt, FaCarSide, FaMoneyBillWave } from "react-icons/fa";
import type { Reservation } from "../../services/Types";
import ReservationCard from "./ReservationCard";
import { useEffect, useState } from "react";
import ApiService from "../../services/ApiService";

function ReservationsHistoryPage(): React.JSX.Element {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("Pending");

  const filteredReservations = reservations.filter((reservation) => {
    if (selectedStatus === "ALL") return true;
    return reservation.status === selectedStatus;
  });

  const pendingCount = reservations.filter((r) => r.status === "Pending").length;
  const inProgressCount = reservations.filter((r) => r.status === "In progress").length;
  const completedCount = reservations.filter((r) => r.status === "Completed").length;
  const cancelledCount = reservations.filter((r) => r.status === "Canceled").length;

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const data = await ApiService.getAllReservations();

        setReservations(data);
        console.log("Pobieram rezerwacje...");
        console.log(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchReservations();
  }, []);

  const totalReservations = reservations.length;

  const totalDays = reservations.reduce((sum, reservation) => {
    const start = new Date(reservation.startTimestamp);
    const end = new Date(reservation.endTimestamp);

    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return sum + diffDays;
  }, 0);

  const totalExpenses = reservations.reduce((sum, reservation) => {
    return sum + reservation.totalPrice;
  }, 0);

  return (
    <div className="container py-5">
      <div className="mb-4">
        <h1 className="fw-bold">Moje rezerwacje</h1>

        <p className="text-muted">Zarządzaj swoimi rezerwacjami pojazdów</p>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body d-flex gap-3 flex-wrap">
          <button
            className={`btn fw-semibold ${
              selectedStatus === "Pending"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("Pending")}
          >
            Oczekujące ({pendingCount})
          </button>

          <button
            className={`btn fw-semibold ${
              selectedStatus === "In progress"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("In progress")}
          >
            W trakcie ({inProgressCount})
          </button>

          <button
            className={`btn fw-semibold ${
              selectedStatus === "Completed"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("Completed")}
          >
            Zakończone ({completedCount})
          </button>

          <button
            className={`btn fw-semibold ${
              selectedStatus === "Canceled"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("Canceled")}
          >
            Anulowane ({cancelledCount})
          </button>
        </div>
      </div>

      <div className="d-flex flex-column gap-4">
        {filteredReservations.map((reservation) => (
          <ReservationCard key={reservation.id} reservation={reservation} />
        ))}
      </div>

      <div className="row mt-5 g-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm text-center p-4 h-100">
            <div className="fs-3 mb-2">
              <FaCalendarAlt className="text-primary" />
            </div>

            <h3 className="fw-bold">{totalReservations}</h3>

            <p className="text-muted mb-0">Łącznie rezerwacji</p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm text-center p-4 h-100">
            <div className="fs-3 mb-2">
              <FaCarSide className="text-success" />
            </div>

            <h3 className="fw-bold">{totalDays}</h3>

            <p className="text-muted mb-0">Dni wynajmu</p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm text-center p-4 h-100">
            <div className="fs-3 mb-2">
              <FaMoneyBillWave className="text-warning" />
            </div>

            <h3 className="fw-bold">{totalExpenses} zł</h3>

            <p className="text-muted mb-0">Łączne wydatki</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReservationsHistoryPage;
