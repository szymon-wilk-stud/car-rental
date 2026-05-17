import { useEffect, useState } from "react";
import { FaCar, FaEdit, FaPlus, FaTrash } from "react-icons/fa";

import ApiService from "../../services/ApiService";
import type { AdminCar } from "../../services/Types";
import { useNavigate } from "react-router-dom";

function FleetPage(): React.JSX.Element {
  const navigate = useNavigate();
  const [cars, setCars] = useState<AdminCar[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const data = await ApiService.getAllCarsForAdmin();
        setCars(data);
      } catch (error) {
        console.error("Błąd pobierania samochodów:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);
  const handleAddCar = (): void => {
    navigate("/admin/fleet/new");
  };
  const handleEditCar = (id: string): void => {
    navigate(`/admin/fleet/edit/${id}`);
  };

  const handleDeleteCar = async (id: string): Promise<void> => {
    const confirmed = window.confirm("Czy na pewno chcesz usunąć samochód?");

    if (!confirmed) {
      return;
    }

    try {
      await ApiService.deleteCar(id);

      setCars((prevCars) => prevCars.filter((car) => car.id !== id));
    } catch (error: any) {
      if (error.response?.status === 409) {
        alert("Nie można usunąć samochodu, ponieważ ma przypisane rezerwacje.");
        return;
      }

      alert("Nie udało się usunąć samochodu.");
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Zarządzanie flotą</h4>

        <button
          type="button"
          className="btn text-white fw-semibold px-4 py-2"
          style={{ backgroundColor: "#ff6b35" }}
          onClick={handleAddCar}
        >
          <FaPlus className="me-2" />
          Dodaj pojazd
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4 py-3 align-middle">POJAZD</th>
                <th className="align-middle">PALIWO</th>
                <th className="align-middle">SKRZYNIA</th>
                <th className="align-middle">MIEJSCA</th>
                <th className="align-middle">CENA/DZIEŃ</th>
                <th className="align-middle">TABLICA</th>
                <th className="align-middle">STATUS</th>
                <th className="align-middle">AKCJE</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-4">
                    Ładowanie...
                  </td>
                </tr>
              ) : cars.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Brak samochodów
                  </td>
                </tr>
              ) : (
                cars.map((car) => (
                  <tr key={car.id}>
                    <td className="ps-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center rounded-3 bg-light overflow-hidden"
                          style={{ width: "56px", height: "56px" }}
                        >
                          {car.imageUrl ? (
                            <img
                              src={car.imageUrl}
                              alt={`${car.make} ${car.model}`}
                              className="img-fluid"
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <FaCar className="text-muted" />
                          )}
                        </div>

                        <div>
                          <div className="fw-semibold">
                            {car.make} {car.model}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>{car.fuelType}</td>
                    <td>{car.gearbox}</td>
                    <td>{car.seats}</td>
                    <td>{car.price} zł</td>
                    <td>{car.licensePlate}</td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          car.available
                            ? "text-success bg-success-subtle"
                            : "text-danger bg-danger-subtle"
                        }`}
                      >
                        {car.available ? "Dostępny" : "Zajęty"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="btn btn-sm border-0 text-primary me-2"
                        onClick={() => handleEditCar(car.id)}
                      >
                        <FaEdit />
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm border-0 text-danger"
                        onClick={() => handleDeleteCar(car.id)}
                      >
                        <FaTrash />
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

export default FleetPage;
