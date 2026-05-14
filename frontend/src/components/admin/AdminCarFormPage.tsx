import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ApiService from "../../services/ApiService";
import type { Car } from "../../services/Types";

type CarFormData = Omit<Car, "id">;

function AdminCarFormPage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [car, setCar] = useState<CarFormData>({
    make: "",
    model: "",
    price: 0,
    fuelType: "Benzyna",
    gearbox: "Manualna",
    seats: 5,
    licensePlate: "",
    imageUrl: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      fetchCar();
    }
  }, [id]);

  const fetchCar = async (): Promise<void> => {
    try {
      const response = await ApiService.getCarById(id!);

      setCar({
        make: response.make,
        model: response.model,
        price: response.price,
        fuelType: response.fuelType,
        gearbox: response.gearbox,
        seats: response.seats,
        licensePlate: response.licensePlate,
        imageUrl: response.imageUrl,
      });
    } catch (error: any) {
      setError(error.response?.data?.message || "Nie udało się pobrać auta.");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ): void => {
    const { name, value } = e.target;

    setCar((prev) => ({
      ...prev,
      [name]: name === "price" || name === "seats" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    setError("");

    try {
      if (id) {
        await ApiService.updateCar(id, car);
      } else {
        await ApiService.createCar(car);
      }

      navigate("/admin/fleet");
    } catch (error: any) {
      setError(error.response?.data?.message || "Nie udało się zapisać auta.");
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">
            {id ? "Edytuj pojazd" : "Dodaj pojazd"}
          </h4>
          <p className="text-muted mb-0">
            Uzupełnij dane samochodu w formularzu.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => navigate("/admin/fleet")}
        >
          Powrót do floty
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="make" className="form-label">
                  Marka
                </label>
                <input
                  type="text"
                  id="make"
                  name="make"
                  className="form-control"
                  value={car.make}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="model" className="form-label">
                  Model
                </label>
                <input
                  type="text"
                  id="model"
                  name="model"
                  className="form-control"
                  value={car.model}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="price" className="form-label">
                  Cena za dzień [zł]
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  className="form-control"
                  value={car.price}
                  onChange={handleInputChange}
                  min={0}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="seats" className="form-label">
                  Liczba miejsc
                </label>
                <input
                  type="number"
                  id="seats"
                  name="seats"
                  className="form-control"
                  value={car.seats}
                  onChange={handleInputChange}
                  min={1}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="fuelType" className="form-label">
                  Rodzaj paliwa
                </label>
                <select
                  id="fuelType"
                  name="fuelType"
                  className="form-select"
                  value={car.fuelType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Benzyna">Benzyna</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Hybryda">Hybryda</option>
                  <option value="Elektryczny">Elektryczny</option>
                </select>
              </div>

              <div className="col-md-6">
                <label htmlFor="gearbox" className="form-label">
                  Skrzynia biegów
                </label>
                <select
                  id="gearbox"
                  name="gearbox"
                  className="form-select"
                  value={car.gearbox}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Manualna">Manualna</option>
                  <option value="Automatyczna">Automatyczna</option>
                </select>
              </div>

              <div className="col-md-6">
                <label htmlFor="licensePlate" className="form-label">
                  Numer rejestracyjny
                </label>
                <input
                  type="text"
                  id="licensePlate"
                  name="licensePlate"
                  className="form-control"
                  value={car.licensePlate}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="imageUrl" className="form-label">
                  URL zdjęcia
                </label>
                <input
                  type="text"
                  id="imageUrl"
                  name="imageUrl"
                  className="form-control"
                  value={car.imageUrl}
                  onChange={handleInputChange}
                />
              </div>

              <div className="col-12 d-flex justify-content-end gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => navigate("/admin/fleet")}
                >
                  Anuluj
                </button>

                <button
                  type="submit"
                  className="btn text-white fw-semibold"
                  style={{ backgroundColor: "#ff6b35" }}
                >
                  {id ? "Zapisz zmiany" : "Dodaj pojazd"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default AdminCarFormPage;
