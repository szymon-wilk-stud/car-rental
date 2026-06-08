import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Car } from "../../services/Types";
import ApiService from "../../services/ApiService";

interface ReservationState {
  car: Car;
  startTimestamp: string;
  endTimestamp: string;
}

function ReservationSummaryPage(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ReservationState;

  const [startTimestamp, setStartTimestamp] = useState(
    state?.startTimestamp || new Date().toISOString(),
  );
  const [endTimestamp, setEndTimestamp] = useState(
    state?.endTimestamp ||
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  );
  const [totalPrice, setTotalPrice] = useState(0);
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null,
  );
  const [pastDateError, setPastDateError] = useState<string | null>(null);

  useEffect(() => {
    if (!state?.car) {
      navigate("/home");
      return;
    }
  }, [state, navigate]);

  useEffect(() => {
    if (!startTimestamp || !endTimestamp || !state?.car) return;

    const now = new Date();
    const start = new Date(startTimestamp);
    const end = new Date(endTimestamp);

    if (start < now) {
      setPastDateError("Data i godzina odbioru nie mogą być z przeszłości.");
      setTotalPrice(0);
      return;
    }
    setPastDateError(null);

    if (end <= start) {
      setTotalPrice(0);
      return;
    }

    ApiService.calculatePrice(state.car.id, startTimestamp, endTimestamp)
      .then((price) => setTotalPrice(price))
      .catch(() => setTotalPrice(0));
  }, [startTimestamp, endTimestamp, state?.car]);

  useEffect(() => {
    if (!state?.car) return;
    const start = new Date(startTimestamp);
    const end = new Date(endTimestamp);
    if (end <= start) {
      setAvailabilityError(null);
      return;
    }
    ApiService.checkCarAvailability(state.car.id, startTimestamp, endTimestamp)
      .then((available) => {
        setAvailabilityError(
          available
            ? null
            : "Ten samochód nie jest dostępny w wybranym terminie. Zmień daty.",
        );
      })
      .catch(() => setAvailabilityError(null));
  }, [startTimestamp, endTimestamp, state?.car]);

  if (!state?.car) {
    return <div className="container mt-5">Błąd: Brak danych rezerwacji.</div>;
  }

  const { car } = state;

  const formatDateTimeLocal = (isoString: string) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    const tzoffset = date.getTimezoneOffset() * 60000;
    const localISOTime = new Date(date.getTime() - tzoffset)
      .toISOString()
      .slice(0, 16);
    return localISOTime;
  };

  const nowLocal = formatDateTimeLocal(new Date().toISOString());

  const handleProceedToPayment = () => {
    navigate("/payment", {
      state: {
        car,
        price: totalPrice,
        carId: car.id,
        startTimestamp,
        endTimestamp,
      },
    });
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="text-center mb-4">Podsumowanie rezerwacji</h1>
      <div className="row">
        <div className="col-md-6">
          <div className="card shadow-sm mb-4">
            <img
              src={car.imageUrl}
              className="card-img-top"
              alt={`${car.make} ${car.model}`}
              style={{ objectFit: "cover", height: "300px" }}
            />
            <div className="card-body">
              <h3 className="card-title">
                {car.make} {car.model}
              </h3>
              <p className="card-text">
                <strong>Paliwo:</strong> {car.fuelType}
              </p>
              <p className="card-text">
                <strong>Skrzynia biegów:</strong> {car.gearbox}
              </p>
              <p className="card-text">
                <strong>Liczba miejsc:</strong> {car.seats}
              </p>
              <p className="card-text">
                <strong>Cena za dzień:</strong> ${car.price}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card shadow-sm p-4">
            <h4>Szczegóły wynajmu</h4>
            <div className="mb-3">
              <label htmlFor="startTimestamp" className="form-label">
                Data i godzina odbioru
              </label>
              <input
                type="datetime-local"
                className="form-control"
                id="startTimestamp"
                min={nowLocal}
                value={formatDateTimeLocal(startTimestamp)}
                onChange={(e) =>
                  setStartTimestamp(new Date(e.target.value).toISOString())
                }
              />
            </div>
            <div className="mb-3">
              <label htmlFor="endTimestamp" className="form-label">
                Data i godzina zwrotu
              </label>
              <input
                type="datetime-local"
                className="form-control"
                id="endTimestamp"
                min={formatDateTimeLocal(startTimestamp)}
                value={formatDateTimeLocal(endTimestamp)}
                onChange={(e) =>
                  setEndTimestamp(new Date(e.target.value).toISOString())
                }
              />
            </div>
            <hr />
            {pastDateError && (
              <div className="alert alert-danger" role="alert">
                {pastDateError}
              </div>
            )}
            {availabilityError && (
              <div className="alert alert-danger" role="alert">
                {availabilityError}
              </div>
            )}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="mb-0">Całkowity koszt:</h4>
              <h3 className="text-primary mb-0">${totalPrice}</h3>
            </div>
            <button
              className="btn btn-success btn-lg w-100 mb-3"
              onClick={handleProceedToPayment}
              disabled={totalPrice <= 0 || !!availabilityError || !!pastDateError}
            >
              Przejdź do płatności
            </button>
            <button
              className="btn btn-outline-secondary w-100"
              onClick={() =>
                navigate("/search", {
                  state: {
                    startTimestamp: state.startTimestamp,
                    endTimestamp: state.endTimestamp,
                  },
                })
              }
            >
              Powrót do listy samochodów
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReservationSummaryPage;
