package rental.car.appbackend;

import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import rental.car.appbackend.dto.CarAdminResponse;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.repository.CarRepository;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.repository.ReservationRepository;

import java.time.OffsetDateTime;
import java.util.List;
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
            return carRepository.findAll(Sort.by(Sort.Direction.ASC,"make"));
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
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Car not found"
            ));
    }
    @GetMapping("/admin")
    public List<CarAdminResponse> getCarsForAdmin() {
        OffsetDateTime now = OffsetDateTime.now();

        return carRepository.findAll(Sort.by(Sort.Direction.ASC,"make")).stream()
            .map(car -> new CarAdminResponse(
                car.getId(),
                car.getMake(),
                car.getModel(),
                car.getPrice(),
                car.getFuelType(),
                car.getGearbox(),
                car.getSeats(),
                car.getLicensePlate(),
                car.getImageUrl(),
                !reservationRepository.isCarCurrentlyReserved(car.getId(), now)
            ))
            .toList();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public Car createCar(@Valid @RequestBody Car car) {
        return carRepository.save(car);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public Car updateCar(
        @PathVariable UUID id,
        @Valid @RequestBody Car updatedCar
    ) {
        Car existingCar = carRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Car not found"
            ));

        existingCar.setMake(updatedCar.getMake());
        existingCar.setModel(updatedCar.getModel());
        existingCar.setPrice(updatedCar.getPrice());
        existingCar.setFuelType(updatedCar.getFuelType());
        existingCar.setGearbox(updatedCar.getGearbox());
        existingCar.setSeats(updatedCar.getSeats());
        existingCar.setLicensePlate(updatedCar.getLicensePlate());
        existingCar.setImageUrl(updatedCar.getImageUrl());

        return carRepository.save(existingCar);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteCar(@PathVariable UUID id) {

        if (!carRepository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Car not found"
            );
        }

        try {
            carRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Nie można usunąć samochodu, ponieważ ma przypisane rezerwacje"
            );
        }
    }

}
