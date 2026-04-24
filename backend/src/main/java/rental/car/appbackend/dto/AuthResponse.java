package rental.car.appbackend.dto;

import java.time.LocalDate;
import java.util.UUID;

public record AuthResponse(
        String token,
        UUID id,
        String email,
        String firstName,
        String lastName,
        LocalDate dateOfBirth,
        Boolean drivingLicense,
        Boolean isAdmin
) {
}
