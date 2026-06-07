import React from "react";
import { MapContainer, TileLayer, Popup, CircleMarker } from "react-leaflet";

function AboutPage(): React.JSX.Element {
  const pickupPoints = [
    { id: 1, name: "Warszawa", lat: 52.2297, lng: 21.0122 },
    { id: 2, name: "Kraków", lat: 50.0647, lng: 19.945 },
    { id: 3, name: "Poznań", lat: 52.4064, lng: 16.9252 },
  ];
  return (
    <div className="container py-5">
      <div className="card shadow-sm border-0 rounded-4 p-4">
        <h2 className="fw-bold mb-3">O nas</h2>

        <p className="text-muted">
          Nasza wypożyczalnia samochodów powstała z myślą o osobach, które cenią
          wygodę, przejrzyste zasady i szybki dostęp do sprawdzonych aut.
        </p>

        <p>
          Oferujemy samochody dopasowane do różnych potrzeb — od miejskich aut
          idealnych na krótkie przejazdy, po większe pojazdy na dłuższe podróże.
        </p>

        <p>
          Stawiamy na prostą rezerwację online, jasne ceny oraz bezpieczeństwo
          użytkowników. Każdy klient może łatwo sprawdzić dostępne pojazdy,
          wybrać termin wynajmu i dokonać rezerwacji.
        </p>

        <h5 className="fw-semibold mt-4">Dlaczego my?</h5>
        <ul>
          <li>prosty system rezerwacji,</li>
          <li>czytelne ceny bez ukrytych kosztów,</li>
          <li>sprawdzone samochody,</li>
          <li>wygodna obsługa konta klienta.</li>
        </ul>
      </div>
      <h4 className="fw-semibold mt-4 mb-3">Punkty odbioru pojazdów</h4>

      <MapContainer
        center={[52.0, 19.0] as [number, number]}
        zoom={6}
        style={{ height: "450px", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {pickupPoints.map((point) => (
          <CircleMarker
            key={point.id}
            center={[point.lat, point.lng] as [number, number]}
            radius={12}
            pathOptions={{
              color: "#ff6b35",
              fillColor: "#ff6b35",
              fillOpacity: 0.8,
            }}
          >
            <Popup>
              <strong>{point.name}</strong>
              <br />
              Punkt odbioru pojazdów
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
export default AboutPage;
