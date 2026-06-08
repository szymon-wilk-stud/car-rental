package rental.car.appbackend;

import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.dto.AdminCarRequest;
import rental.car.appbackend.dto.CarAdminResponse;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/cars")
public class AdminCarController {

    private final CarRepository carRepository;
    private final ReservationRepository reservationRepository;

    public AdminCarController(CarRepository carRepository, ReservationRepository reservationRepository) {
        this.carRepository = carRepository;
        this.reservationRepository = reservationRepository;
    }

    @GetMapping
    public List<CarAdminResponse> getCars() {
        OffsetDateTime now = OffsetDateTime.now();

        return carRepository.findAll(Sort.by(Sort.Direction.ASC, "make")).stream()
                .map(car -> toResponse(car, now))
                .toList();
    }

    @GetMapping("/{id}")
    public CarAdminResponse getCar(@PathVariable UUID id) {
        return toResponse(findCar(id), OffsetDateTime.now());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CarAdminResponse createCar(@Valid @RequestBody AdminCarRequest request) {
        if (carRepository.existsByLicensePlate(request.licensePlate())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Samochód z taką tablicą rejestracyjną już istnieje");
        }
        Car car = new Car();
        applyRequest(car, request);
        return toResponse(carRepository.save(car), OffsetDateTime.now());
    }

    @PutMapping("/{id}")
    public CarAdminResponse updateCar(@PathVariable UUID id, @Valid @RequestBody AdminCarRequest request) {
        if (carRepository.existsByLicensePlateAndIdNot(request.licensePlate(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Samochód z taką tablicą rejestracyjną już istnieje");
        }
        Car car = findCar(id);
        applyRequest(car, request);
        return toResponse(carRepository.save(car), OffsetDateTime.now());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCar(@PathVariable UUID id) {
        Car car = findCar(id);

        if (reservationRepository.existsByCar_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Car cannot be deleted because it has reservations"
            );
        }

        carRepository.delete(car);
    }

    private Car findCar(UUID id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Car not found"));
    }

    private void applyRequest(Car car, AdminCarRequest request) {
        car.setLicensePlate(request.licensePlate());
        car.setMake(request.make());
        car.setModel(request.model());
        car.setGearbox(request.gearbox());
        car.setSeats(request.seats());
        car.setFuelType(request.fuelType());
        car.setPrice(request.price());
        car.setImageUrl(request.imageUrl());
    }

    private CarAdminResponse toResponse(Car car, OffsetDateTime now) {
        return new CarAdminResponse(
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
        );
    }
}
