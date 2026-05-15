import React, { useState, useEffect } from "react";
import ApiService from "../../services/ApiService";
import type { Car } from "../../services/Types";
import { useLocation, useNavigate } from "react-router-dom";

interface SearchState {
  startTimestamp?: string;
  endTimestamp?: string;
  location?: string;
}

function SearchPage(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as SearchState) || {};
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMakes, setSelectedMakes] = useState<string[]>([]);
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [selectedFuelTypes, setSelectedFuelTypes] = useState<string[]>([]);
  const [selectedGearboxes, setSelectedGearboxes] = useState<string[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  useEffect(() => {
    const fetchCars = async (): Promise<void> => {
      try {
        setLoading(true);
        setError(null);

        let data: Car[];

        if (state.startTimestamp && state.endTimestamp) {
          data = await ApiService.getAvailableCars(
            state.startTimestamp,
            state.endTimestamp,
          );
        } else {
          data = await ApiService.getAllCars();
        }

        setCars(data);
      } catch (err) {
        setError("Nie udało się pobrać samochodów. Spróbuj ponownie.");
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, [state.startTimestamp, state.endTimestamp]);

  if (loading)
    return <div className="container mt-5">Ładowanie samochodów...</div>;
  if (error) return <div className="container mt-5 text-danger">{error}</div>;

  const makes = Array.from(new Set(cars.map((car) => car.make))).sort();
  const models = Array.from(new Set(cars.map((car) => car.model))).sort();
  const fuelTypes = Array.from(new Set(cars.map((car) => car.fuelType))).sort();
  const gearboxes = Array.from(new Set(cars.map((car) => car.gearbox))).sort();
  const seatOptions = Array.from(new Set(cars.map((car) => car.seats))).sort(
    (a, b) => a - b,
  );

  const toggleSelection = (
    value: string,
    selected: string[],
    setSelected: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    if (selected.includes(value)) {
      setSelected(selected.filter((item) => item !== value));
    } else {
      setSelected([...selected, value]);
    }
  };

  const filteredCars = cars.filter((car) => {
    if (selectedMakes.length > 0 && !selectedMakes.includes(car.make)) {
      return false;
    }
    if (selectedModels.length > 0 && !selectedModels.includes(car.model)) {
      return false;
    }
    if (
      selectedFuelTypes.length > 0 &&
      !selectedFuelTypes.includes(car.fuelType)
    ) {
      return false;
    }
    if (
      selectedGearboxes.length > 0 &&
      !selectedGearboxes.includes(car.gearbox)
    ) {
      return false;
    }
    if (
      selectedSeats.length > 0 &&
      !selectedSeats.includes(car.seats.toString())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <button
          type="button"
          className="btn btn-outline-secondary d-flex align-items-center gap-2"
          style={{ marginTop: "0.8rem" }}
          onClick={() => setShowFilters(!showFilters)}
        >
          <span style={{ fontSize: "1.1rem" }}>☰</span>
          Filtry
        </button>
        <h1 className="text-center flex-grow-1 mb-0">Dostępne samochody</h1>

        <div style={{ width: "110px" }}></div>
      </div>
      {state.startTimestamp && state.endTimestamp && (
        <div className="alert alert-info text-center">
          Wyniki dla wybranego terminu
        </div>
      )}

      {showFilters && (
        <div className="card p-3 mb-4">
          <div className="row gy-3">
            <div className="col-12 col-md-6 col-lg-4">
              <h6>Producent</h6>
              {makes.map((make) => (
                <div className="form-check" key={make}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`make-${make}`}
                    checked={selectedMakes.includes(make)}
                    onChange={() =>
                      toggleSelection(make, selectedMakes, setSelectedMakes)
                    }
                  />
                  <label className="form-check-label" htmlFor={`make-${make}`}>
                    {make}
                  </label>
                </div>
              ))}
            </div>
            <div className="col-12 col-md-6 col-lg-4">
              <h6>Model</h6>
              {models.map((model) => (
                <div className="form-check" key={model}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`model-${model}`}
                    checked={selectedModels.includes(model)}
                    onChange={() =>
                      toggleSelection(model, selectedModels, setSelectedModels)
                    }
                  />
                  <label
                    className="form-check-label"
                    htmlFor={`model-${model}`}
                  >
                    {model}
                  </label>
                </div>
              ))}
            </div>
            <div className="col-12 col-md-6 col-lg-4">
              <h6>Liczba miejsc</h6>
              {seatOptions.map((seat) => (
                <div className="form-check" key={seat}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`seat-${seat}`}
                    checked={selectedSeats.includes(seat.toString())}
                    onChange={() =>
                      toggleSelection(
                        seat.toString(),
                        selectedSeats,
                        setSelectedSeats,
                      )
                    }
                  />
                  <label className="form-check-label" htmlFor={`seat-${seat}`}>
                    {seat}
                  </label>
                </div>
              ))}
            </div>
            <div className="col-12 col-md-6 col-lg-4">
              <h6>Rodzaj paliwa</h6>
              {fuelTypes.map((fuelType) => (
                <div className="form-check" key={fuelType}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`fuel-${fuelType}`}
                    checked={selectedFuelTypes.includes(fuelType)}
                    onChange={() =>
                      toggleSelection(
                        fuelType,
                        selectedFuelTypes,
                        setSelectedFuelTypes,
                      )
                    }
                  />
                  <label
                    className="form-check-label"
                    htmlFor={`fuel-${fuelType}`}
                  >
                    {fuelType}
                  </label>
                </div>
              ))}
            </div>
            <div className="col-12 col-md-6 col-lg-4">
              <h6>Skrzynia biegów</h6>
              {gearboxes.map((gearbox) => (
                <div className="form-check" key={gearbox}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`gearbox-${gearbox}`}
                    checked={selectedGearboxes.includes(gearbox)}
                    onChange={() =>
                      toggleSelection(
                        gearbox,
                        selectedGearboxes,
                        setSelectedGearboxes,
                      )
                    }
                  />
                  <label
                    className="form-check-label"
                    htmlFor={`gearbox-${gearbox}`}
                  >
                    {gearbox}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="row g-3">
        {filteredCars.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-secondary text-center">
              Brak dostępnych samochodów pasujących do filtra. 🙁
            </div>
          </div>
        ) : (
          filteredCars.map((car) => (
            <div key={car.id} className="col-12 col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm">
                <div
                  className="card-img-top overflow-hidden"
                  style={{ width: "100%", aspectRatio: "16/9" }}
                >
                  <img
                    src={car.imageUrl}
                    alt={`${car.make} ${car.model}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">
                    {car.make} {car.model}
                  </h5>
                  <p className="card-text text-muted mb-2">
                    Cena: ${car.price}/dzień
                  </p>
                  <p className="card-text mb-3">
                    Paliwo: {car.fuelType} • Skrzynia: {car.gearbox} • Miejsca:{" "}
                    {car.seats}
                  </p>
                  <button
                    className="btn btn-primary mt-auto"
                    onClick={() =>
                      navigate("/reservation-summary", {
                        state: {
                          car,
                          startTimestamp: state.startTimestamp,
                          endTimestamp: state.endTimestamp,
                        },
                      })
                    }
                  >
                    Wypożycz teraz
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
export default SearchPage;
