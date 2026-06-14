package rental.car.appbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateTicketRequest(
        UUID reservationId,

        @NotBlank(message = "Category is required")
        String category,

        @NotBlank(message = "Description is required")
        @Size(min = 10, message = "Description must be at least 10 characters")
        String description,

        String email,

        String phoneNumber
) {
}