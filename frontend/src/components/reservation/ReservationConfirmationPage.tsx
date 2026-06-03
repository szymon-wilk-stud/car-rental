import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaCalendarAlt,
  FaCar,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaListAlt,
  FaExclamationTriangle,
} from "react-icons/fa";
import type { Car } from "../../services/Types";

interface ConfirmationState {
  car: Car;
  startTimestamp: string;
  endTimestamp: string;
  totalPrice: number;
  chargeId?: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ReservationConfirmationPage(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ConfirmationState | null;

  useEffect(() => {
    if (!state) navigate("/home");
  }, [state, navigate]);

  if (!state) return <></>;

  const { car, startTimestamp, endTimestamp, totalPrice, chargeId } = state;

  const reservationNumber = chargeId
    ? `AR-${chargeId.slice(0, 8).toUpperCase()}`
    : `AR-${Date.now().toString().slice(-8)}`;

  const steps = [
    {
      title: "Przygotuj dokumenty",
      desc: "Zabierz ze sobą prawo jazdy, dowód osobisty oraz kartę kredytową na odbiór pojazdu.",
    },
    {
      title: "Odbierz pojazd",
      desc: `Zgłoś się w wybranej lokalizacji ${formatDateShort(startTimestamp)}. Sprawdzimy stan pojazdu i przekażemy kluczyki.`,
    },
    {
      title: "Ciesz się jazdą",
      desc: `Pamiętaj o zwrocie pojazdu ${formatDateShort(endTimestamp)} w tej samej lokalizacji.`,
    },
  ];

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container" style={{ maxWidth: 720 }}>

        {/* Header */}
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center mb-3">
            <div
              className="rounded-circle bg-success d-flex align-items-center justify-content-center"
              style={{ width: 72, height: 72 }}
            >
              <FaCheckCircle className="text-white" size={36} />
            </div>
          </div>
          <h2 className="fw-bold mb-1">Rezerwacja potwierdzona!</h2>
          <p className="text-muted mb-0">Dziękujemy za wybór CarRental</p>
          <p className="text-muted">Płatność została zrealizowana pomyślnie</p>
        </div>

        {/* Main details card */}
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <h5 className="fw-bold mb-0">Szczegóły rezerwacji</h5>
            <div className="text-end">
              <div className="text-muted small">Numer rezerwacji</div>
              <div className="fw-bold" style={{ color: "#ff6b35" }}>
                {reservationNumber}
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Left column */}
            <div className="col-md-6">
              {/* Car */}
              <div className="mb-4">
                <div className="text-muted small fw-semibold text-uppercase mb-2">
                  Pojazd
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 52, height: 52, backgroundColor: "#1a3c5e" }}
                  >
                    <FaCar className="text-white" size={22} />
                  </div>
                  <div>
                    <div className="fw-semibold">
                      {car.make} {car.model}
                    </div>
                    <div className="text-muted small">
                      {car.gearbox} • {car.seats} miejsc
                    </div>
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div>
                <div className="text-muted small fw-semibold text-uppercase mb-2">
                  Terminy
                </div>
                <div className="d-flex align-items-start gap-2 mb-3">
                  <FaCalendarAlt className="text-success mt-1 flex-shrink-0" size={14} />
                  <div>
                    <div className="text-muted small">Odbiór</div>
                    <div className="fw-semibold small">{formatDate(startTimestamp)}</div>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-2">
                  <FaCalendarAlt className="text-danger mt-1 flex-shrink-0" size={14} />
                  <div>
                    <div className="text-muted small">Zwrot</div>
                    <div className="fw-semibold small">{formatDate(endTimestamp)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className="col-md-6">
              {/* Payment status */}
              <div className="mb-4">
                <div className="text-muted small fw-semibold text-uppercase mb-2">
                  Status płatności
                </div>
                <div className="rounded-3 p-3 bg-success-subtle">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <FaCheckCircle className="text-success" size={14} />
                    <span className="fw-semibold text-success small">
                      Płatność zrealizowana
                    </span>
                  </div>
                  <div className="text-muted small">Kwota: {totalPrice} zł</div>
                </div>
              </div>

              {/* Cost summary */}
              <div className="mb-4">
                <div className="text-muted small fw-semibold text-uppercase mb-2">
                  Podsumowanie kosztów
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-muted small">Wynajem</span>
                  <span className="small">{totalPrice} zł</span>
                </div>
                <hr className="my-2" />
                <div className="d-flex justify-content-between">
                  <span className="fw-semibold small">Razem zapłacono</span>
                  <span className="fw-bold small">{totalPrice} zł</span>
                </div>
              </div>

              {/* Deposit info */}
              <div>
                <div className="text-muted small fw-semibold text-uppercase mb-2">
                  Informacja o kaucji
                </div>
                <div
                  className="rounded-3 p-3"
                  style={{ backgroundColor: "#fff8f5", border: "1px solid #ffd5c2" }}
                >
                  <div className="d-flex align-items-start gap-2">
                    <FaExclamationTriangle
                      className="flex-shrink-0 mt-1"
                      style={{ color: "#ff6b35" }}
                      size={13}
                    />
                    <div className="small" style={{ color: "#a84a20" }}>
                      <strong>Kaucja zwrotna</strong>
                      <br />
                      Podczas odbioru pojazdu zostanie zablokowana kaucja
                      w wysokości 500 zł na karcie kredytowej. Kaucja
                      zostanie zwolniona po zwrocie pojazdu.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Next steps */}
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
          <h5 className="fw-bold mb-3">Następne kroki</h5>
          {steps.map((step, i) => (
            <div key={i} className={`d-flex align-items-start gap-3 ${i < steps.length - 1 ? "mb-3" : ""}`}>
              <div
                className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 text-white fw-bold"
                style={{
                  width: 32,
                  height: 32,
                  fontSize: 14,
                  backgroundColor: "#1a3c5e",
                }}
              >
                {i + 1}
              </div>
              <div>
                <div className="fw-semibold">{step.title}</div>
                <div className="text-muted small">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="d-flex gap-3 mb-4">
          <button
            className="btn flex-fill fw-semibold py-2 text-white"
            style={{ backgroundColor: "#ff6b35" }}
            onClick={() => navigate("/reservations-history")}
          >
            <FaListAlt className="me-2" />
            Zobacz moje rezerwacje
          </button>
          <button
            className="btn btn-outline-secondary flex-fill fw-semibold py-2"
            onClick={() => navigate("/home")}
          >
            <FaExclamationTriangle className="me-2" />
            Powrót do strony głównej
          </button>
        </div>

        {/* Help */}
        <div className="text-center text-muted small">
          <div className="fw-semibold mb-2">Potrzebujesz pomocy?</div>
          <div className="d-flex justify-content-center flex-wrap gap-3">
            <span>
              <FaPhone size={11} className="me-1" />
              +48 123 456 789
            </span>
            <span>
              <FaEnvelope size={11} className="me-1" />
              pomoc@carrental.pl
            </span>
            <span>
              <FaClock size={11} className="me-1" />
              Pon-Pt: 8:00-20:00, Sb-Nd: 9:00-18:00
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReservationConfirmationPage;
