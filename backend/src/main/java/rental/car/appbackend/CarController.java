package rental.car.appbackend;

import rental.car.appbackend.model.Car;
import rental.car.appbackend.repository.CarRepository;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/cars")
public class CarController {

    private final CarRepository carRepository;

    public CarController(CarRepository carRepository) {
        this.carRepository = carRepository;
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
}
