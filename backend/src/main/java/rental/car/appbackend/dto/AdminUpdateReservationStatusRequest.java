package rental.car.appbackend.dto;

import jakarta.validation.constraints.NotNull;
import rental.car.appbackend.model.ReservationStatus;

public record AdminUpdateReservationStatusRequest(
        @NotNull(message = "Status is required")
        ReservationStatus status
) {
}