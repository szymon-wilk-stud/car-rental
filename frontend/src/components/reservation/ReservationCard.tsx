import { FaCar, FaCalendarPlus, FaCalendarMinus } from "react-icons/fa";

import type { Reservation } from "../../services/Types";

type ReservationCardProps = {
  reservation: Reservation;
};

function ReservationCard({
  reservation,
}: ReservationCardProps): React.JSX.Element {
  const formatDate = (timestamp: string | number) =>
    new Date(timestamp).toLocaleDateString("pl-PL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency: "PLN",
    }).format(price);

  const statusConfig: Record<string, { label: string; className: string }> = {
    "Completed":   { label: "Zakończona", className: "text-bg-success" },
    "Pending":     { label: "Oczekująca", className: "text-bg-warning" },
    "In progress": { label: "W trakcie",  className: "text-bg-warning" },
    "Canceled":    { label: "Anulowana",  className: "text-bg-danger" },
  };

  const status = statusConfig[reservation.status] ?? {
    label: reservation.status,
    className: "text-bg-secondary",
  };

  return (
    <div className="card border shadow-sm">
      <div className="card-body d-flex justify-content-between align-items-start pb-3">
        <div>
          <div className="d-flex flex-wrap align-items-center">
            <div className="bg-primary p-2 rounded d-inline-flex me-2">
              <FaCar className="fs-3" color="white" />
            </div>
            <div>
              <h5 className="mb-2">
                {reservation.car.make} {reservation.car.model}
              </h5>
              <div className="d-flex flex-wrap gap-2">
                <span className="badge rounded-pill text-bg-light fw-normal">
                  <i className="bi bi-fuel-pump me-1" />
                  {reservation.car.fuelType}
                </span>
                <span className="badge rounded-pill text-bg-light fw-normal">
                  <i className="bi bi-gear me-1" />
                  {reservation.car.gearbox}
                </span>
                <span className="badge rounded-pill text-bg-light fw-normal">
                  <i className="bi bi-people me-1" />
                  {reservation.car.seats} miejsc
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-end d-flex flex-column align-items-end gap-1">
          <span className={`badge rounded-pill ${status.className}`}>
            {status.label}
          </span>
          <span className="fs-5 fw-semibold">
            {formatPrice(reservation.totalPrice)}
          </span>
          <small className={`fw-bold ${reservation.paymentConfirmed ? "text-success" : "text-warning"}`}>
            <i className={`bi ${reservation.paymentConfirmed ? "bi-check-circle" : "bi-clock"} me-1`} />
            {reservation.paymentConfirmed ? "Płatność potwierdzona" : "Oczekuje na płatność"}
          </small>
        </div>
      </div>

      <hr className="my-0" />

      <div className="card-body d-flex align-items-center py-3">
        <div className="flex-grow-1">
          <div className="d-flex flex-wrap align-items-center mb-1">
            <FaCalendarPlus className="me-2" color="green" />
            <p className="text-muted mb-0" style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Odbiór
            </p>
          </div>
          <p className="fw-semibold mb-1 small">{formatDate(reservation.startTimestamp)}</p>
          
        </div>

        <div className="text-center px-3">
          <i className="bi bi-arrow-right text-muted" style={{ fontSize: "1.1rem" }} />
        </div>

        <div className="flex-grow-1 text-end">
          <div className="flex-grow-1">
            <div className="d-flex flex-wrap align-items-center mb-1 justify-content-end">
              <FaCalendarMinus className="me-2" color="red"/>
              <p className="text-muted mb-0" style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Zwrot
              </p>
            </div>
          </div>
          <p className="fw-semibold mb-1 small">{formatDate(reservation.endTimestamp)}</p>
        </div>
      </div>

      <hr className="my-0" />

      <div className="card-body d-flex gap-2 pt-3">
        <button
          className="btn fw-semibold btn-warning text-white flex-grow-1"
          onClick={() => {}}
        >
          <i className="bi bi-file-text me-1" />
          Szczegóły
        </button>
        {reservation.status !== "Completed" && reservation.status !== "Canceled" && (
          <button
            className="btn btn-outline-danger btn-sm flex-grow-1"
            onClick={() => {}}
          >
            <i className="bi bi-x-circle me-1" />
            Anuluj
          </button>)
        }

        <button
          className="btn btn-outline-secondary btn-sm flex-grow-1"
          onClick={() => {}}
        >
          <i className="bi bi-arrow-repeat me-1" />
          Zarezerwuj ponownie
        </button>
      </div>

    </div>
  );
}

export default ReservationCard;