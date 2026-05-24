package rental.car.appbackend.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;
import java.util.UUID;

public record CreateReservationRequest(
        @NotNull(message = "Car ID is required")
        UUID carId,

        @NotNull(message = "User ID is required")
        UUID userId,

        @NotNull(message = "Start date is required")
        @Future(message = "Start date must be in the future")
        OffsetDateTime startTimestamp,

        @NotNull(message = "End date is required")
        @Future(message = "End date must be in the future")
        OffsetDateTime endTimestamp
) {
}