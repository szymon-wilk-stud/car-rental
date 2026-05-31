package rental.car.appbackend.dto;


import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.time.OffsetDateTime;
import java.util.UUID;

@Data
public class PaymentRequest {
    @Positive(message = "Amount must be greater than 0")
    private int amount;

    @NotNull(message = "Stripe token is required")
    private String stripeToken;

    @NotNull(message = "Car ID is required")
    private UUID carId;

    @NotNull(message = "User ID is required")
    private UUID userId;

    @NotNull(message = "Start date is required")
    @Future(message = "Start date must be in the future")
    private OffsetDateTime startTimestamp;

    @NotNull(message = "End date is required")
    @Future(message = "End date must be in the future")
    private OffsetDateTime endTimestamp;
}
