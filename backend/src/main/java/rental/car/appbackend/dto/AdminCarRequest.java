package rental.car.appbackend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record AdminCarRequest(
        @NotBlank(message = "License plate is required")
        String licensePlate,

        @NotBlank(message = "Make is required")
        String make,

        @NotBlank(message = "Model is required")
        String model,

        @NotBlank(message = "Gearbox is required")
        String gearbox,

        @NotNull(message = "Seats are required")
        @Min(value = 1, message = "Seats must be greater than zero")
        Integer seats,

        @NotBlank(message = "Fuel type is required")
        String fuelType,

        @NotNull(message = "Price is required")
        @PositiveOrZero(message = "Price cannot be negative")
        Long price,

        @NotBlank(message = "Image URL is required")
        String imageUrl
) {
}
