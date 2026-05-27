package rental.car.appbackend.dto;

import rental.car.appbackend.model.Car;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ReservationResponse(

    UUID id,

    Car car,

    OffsetDateTime startTimestamp,

    OffsetDateTime endTimestamp,

    String status,

    Long totalPrice,

    Boolean paymentConfirmed

) {
}
