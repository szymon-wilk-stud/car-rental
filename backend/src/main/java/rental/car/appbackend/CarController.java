package rental.car.appbackend;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/cars")
public class CarController {

    private final CarRepository carRepository;
    private final ReservationRepository reservationRepository;

    public CarController(CarRepository carRepository, ReservationRepository reservationRepository) {
        this.carRepository = carRepository;
        this.reservationRepository = reservationRepository;
    }

    @GetMapping
    public List<Car> getCars(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime startTimestamp,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime endTimestamp
    ) {
        if (startTimestamp == null && endTimestamp == null) {
            return carRepository.findAll();
        }

        if (startTimestamp == null || endTimestamp == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Both startTimestamp and endTimestamp are required"
            );
        }

        if (!startTimestamp.isBefore(endTimestamp)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "startTimestamp must be before endTimestamp"
            );
        }

        return carRepository.findAvailableCarsBetween(startTimestamp, endTimestamp);
    }

    @GetMapping("/{id}")
    public Car getCarById(@PathVariable UUID id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Car not found"));
    }

    @GetMapping("/{id}/availability")
    public Map<String, Boolean> checkCarAvailability(
            @PathVariable UUID id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime startTimestamp,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime endTimestamp
    ) {
        if (!startTimestamp.isBefore(endTimestamp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "startTimestamp must be before endTimestamp");
        }
        boolean available = !reservationRepository.hasOverlappingReservation(id, startTimestamp, endTimestamp);
        return Map.of("available", available);
    }
}
