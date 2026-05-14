package rental.car.appbackend.dto;

import java.util.UUID;

public record CarAdminResponse(
    UUID id,
    String make,
    String model,
    Long price,
    String fuelType,
    String gearbox,
    Integer seats,
    String licensePlate,
    String imageUrl,
    Boolean available
) {}
