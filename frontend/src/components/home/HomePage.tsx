import { useState } from "react";
import ferrari from "../../assets/ferrari_background.png";
import { useNavigate } from "react-router-dom";

function HomePage(): React.JSX.Element {
  const navigate = useNavigate();

  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [returnTime, setReturnTime] = useState("");
  const [location, setLocation] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const today = new Date().toISOString().split("T")[0];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!pickupDate) {
      newErrors.pickupDate = "Data odbioru jest wymagana.";
    }

    if (!pickupTime) {
      newErrors.pickupTime = "Godzina odbioru jest wymagana.";
    }

    if (!returnDate) {
      newErrors.returnDate = "Data zwrotu jest wymagana.";
    }

    if (!returnTime) {
      newErrors.returnTime = "Godzina zwrotu jest wymagana.";
    }

    if (!location) {
      newErrors.location = "Lokalizacja jest wymagana.";
    }

    if (pickupDate && pickupTime) {
      const now = new Date();
      const start = new Date(`${pickupDate}T${pickupTime}`);

      if (start < now) {
        newErrors.pickupPast =
          "Data i godzina odbioru nie mogą być z przeszłości.";
      }
    }

    if (pickupDate && pickupTime && returnDate && returnTime) {
      const start = new Date(`${pickupDate}T${pickupTime}`);
      const end = new Date(`${returnDate}T${returnTime}`);

      if (start >= end) {
        newErrors.dateRange =
          "Data i godzina zwrotu muszą być późniejsze niż data i godzina odbioru.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSearchCars = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    const startTimestamp = new Date(
      `${pickupDate}T${pickupTime}`,
    ).toISOString();
    const endTimestamp = new Date(`${returnDate}T${returnTime}`).toISOString();

    navigate("/search", {
      state: {
        startTimestamp,
        endTimestamp,
        location,
      },
    });
  };

  return (
    <section
      className="py-5"
      style={{
        background: "linear-gradient(90deg, #0d3b66 0%, #141b3a 100%)",
        minHeight: "100vh",
      }}
    >
      <div className="container">
        <div className="row align-items-center justify-content-between">
          <div className="col-lg-6 text-white mb-5 mb-lg-0">
            <h1 className="fw-bold lh-1 mb-3" style={{ fontSize: "3rem" }}>
              Wypożycz auto
              <br />
              swoich marzeń
            </h1>

            <p className="mb-4" style={{ maxWidth: "500px" }}>
              Szeroki wybór samochodów, konkurencyjne ceny i profesjonalna
              obsługa. Twoja podróż zaczyna się tutaj.
            </p>

            <div
              className="bg-white rounded-4 shadow p-4 text-dark"
              style={{ maxWidth: "520px" }}
            >
              <form>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Data odbioru</label>
                    <input
                      type="date"
                      min={today}
                      className={`form-control ${errors.pickupDate ? "is-invalid" : ""}`}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                    />
                    {errors.pickupDate && (
                      <div className="invalid-feedback">
                        {errors.pickupDate}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Godzina odbioru</label>
                    <input
                      type="time"
                      className={`form-control ${errors.pickupTime ? "is-invalid" : ""}`}
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                    />
                    {errors.pickupTime && (
                      <div className="invalid-feedback">
                        {errors.pickupTime}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Data zwrotu</label>
                    <input
                      type="date"
                      min={pickupDate || today}
                      className={`form-control ${errors.returnDate ? "is-invalid" : ""}`}
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                    />
                    {errors.returnDate && (
                      <div className="invalid-feedback">
                        {errors.returnDate}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Godzina zwrotu</label>
                    <input
                      type="time"
                      className={`form-control ${errors.returnTime ? "is-invalid" : ""}`}
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                    />
                    {errors.returnTime && (
                      <div className="invalid-feedback">
                        {errors.returnTime}
                      </div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label">Lokalizacja</label>
                    <select
                      className={`form-select ${errors.location ? "is-invalid" : ""}`}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    >
                      <option value="">Wybierz miasto</option>
                      <option value="warszawa">Warszawa</option>
                      <option value="krakow">Kraków</option>
                      <option value="poznan">Poznań</option>
                    </select>
                    {errors.location && (
                      <div className="invalid-feedback">{errors.location}</div>
                    )}
                  </div>
                  {(errors.pickupPast || errors.dateRange) && (
                    <div className="col-12">
                      <div className="alert alert-danger py-2 mb-0">
                        {errors.pickupPast || errors.dateRange}
                      </div>
                    </div>
                  )}
                  <div className="col-12">
                    <button
                      className="btn btn-warning w-100 fw-semibold text-white"
                      type="submit"
                      onClick={handleSearchCars}
                    >
                      Szukaj dostępnych aut
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-5 text-center">
            <img
              src={ferrari}
              alt="Czerwony samochód"
              className="img-fluid"
              style={{ maxHeight: "320px" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomePage;
