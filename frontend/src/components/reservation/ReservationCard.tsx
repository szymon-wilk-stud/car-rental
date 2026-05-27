import type { Reservation } from "../../services/Types";

type ReservationCardProps = {
  reservation: Reservation;
};

function ReservationCard({
  reservation,
}: ReservationCardProps): React.JSX.Element {
  return (
    <div className="card shadow-sm border-0">
      <p>
        Status:{reservation.status},Data rozpoczecia:
        {reservation.startTimestamp}, Data zakończenia:
        {reservation.endTimestamp},Cena całkowita:{reservation.totalPrice},
        Płatnosc potwierdzona:{reservation.paymentConfirmed ? "Tak" : "Nie"}
        ,Paliwo:
        {reservation.car.fuelType}, Skrzynia:{reservation.car.gearbox}
        ,Obraz(url): {reservation.car.imageUrl}, Rejestracja:
        {reservation.car.licensePlate},Marka:{reservation.car.make}, Model:
        {reservation.car.model},Cena:{reservation.car.price},Siedzenia:
        {reservation.car.seats}
      </p>
    </div>
  );
}

export default ReservationCard;
