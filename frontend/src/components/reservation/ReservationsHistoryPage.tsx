import { FaCalendarAlt, FaCarSide, FaMoneyBillWave } from "react-icons/fa";
import type { Reservation } from "../../services/Types";
import ReservationCard from "./ReservationCard";
import { useEffect, useState } from "react";
import ApiService from "../../services/ApiService";

function ReservationsHistoryPage(): React.JSX.Element {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("PENDING");

  const filteredReservations = reservations.filter((reservation) => {
    if (selectedStatus === "ALL") {
      return true;
    }

    if (selectedStatus === "PENDING") {
      return (
        reservation.status === "PENDING" || reservation.status === "Oczekująca"
      );
    }

    if (selectedStatus === "IN_PROGRESS") {
      return (
        reservation.status === "IN_PROGRESS" ||
        reservation.status === "W trakcie"
      );
    }

    if (selectedStatus === "COMPLETED") {
      return (
        reservation.status === "COMPLETED" ||
        reservation.status === "Zakończona"
      );
    }

    if (selectedStatus === "CANCELLED") {
      return (
        reservation.status === "CANCELLED" || reservation.status === "Anulowana"
      );
    }

    return true;
  });

  const pendingCount = reservations.filter(
    (reservation) =>
      reservation.status === "PENDING" || reservation.status === "Oczekująca",
  ).length;

  const inProgressCount = reservations.filter(
    (reservation) =>
      reservation.status === "IN_PROGRESS" ||
      reservation.status === "W trakcie",
  ).length;

  const completedCount = reservations.filter(
    (reservation) =>
      reservation.status === "COMPLETED" || reservation.status === "Zakończona",
  ).length;

  const cancelledCount = reservations.filter(
    (reservation) =>
      reservation.status === "CANCELLED" || reservation.status === "Anulowana",
  ).length;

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
              selectedStatus === "PENDING"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("PENDING")}
          >
            Oczekujące ({pendingCount})
          </button>

          <button
            className={`btn fw-semibold ${
              selectedStatus === "IN_PROGRESS"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("IN_PROGRESS")}
          >
            W trakcie ({inProgressCount})
          </button>

          <button
            className={`btn fw-semibold ${
              selectedStatus === "COMPLETED"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("COMPLETED")}
          >
            Zakończone ({completedCount})
          </button>

          <button
            className={`btn fw-semibold ${
              selectedStatus === "CANCELLED"
                ? "btn-warning text-white"
                : "btn-light"
            }`}
            onClick={() => setSelectedStatus("CANCELLED")}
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
