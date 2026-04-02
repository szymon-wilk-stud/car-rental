import ferrari from "../../assets/ferrari_background.png";
import ApiService from "../../services/ApiService";

function HomePage(): React.JSX.Element {
  const handleSearchCars = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const cars = await ApiService.getAllCars();
      console.log(cars);
    } catch (error: any) {
      console.error(error);
    }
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
                    <input type="date" className="form-control" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Godzina odbioru</label>
                    <input type="time" className="form-control" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Data zwrotu</label>
                    <input type="date" className="form-control" />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Godzina zwrotu</label>
                    <input type="time" className="form-control" />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Lokalizacja</label>
                    <select className="form-select">
                      <option value="">Wybierz miasto</option>
                      <option value="warszawa">Warszawa</option>
                      <option value="krakow">Kraków</option>
                      <option value="poznan">Poznań</option>
                    </select>
                  </div>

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
