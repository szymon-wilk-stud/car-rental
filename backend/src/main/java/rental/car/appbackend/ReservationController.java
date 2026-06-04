package rental.car.appbackend;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.dto.CreateReservationRequest;
import rental.car.appbackend.dto.ReservationResponse;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.model.Reservation;
import rental.car.appbackend.model.ReservationStatus;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;
import rental.car.appbackend.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;

import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationRepository reservationRepository;
    private final CarRepository carRepository;
    private final UserRepository userRepository;

    public ReservationController(ReservationRepository reservationRepository,
                                  CarRepository carRepository,
                                  UserRepository userRepository) {
        this.reservationRepository = reservationRepository;
        this.carRepository = carRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<ReservationResponse> getAllReservations() {
        String email = getCurrentUserEmail();

        return reservationRepository
            .findByUser_Email(email)
            .stream()
            .map(this::mapToResponse)
            .toList();
    }

    @GetMapping("/{id}")
    public Reservation getReservationById(@PathVariable UUID id) {
        String email = getCurrentUserEmail();

        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found"));

        if (!reservation.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        return reservation;
    }

    @PatchMapping("/{id}/cancel")
    public ReservationResponse cancelReservation(@PathVariable UUID id) {
        String email = getCurrentUserEmail();

        Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found"));

        if (!reservation.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        if (ReservationStatus.CANCELED.getValue().equals(reservation.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Reservation is already cancelled");
        }

        if (ReservationStatus.COMPLETED.getValue().equals(reservation.getStatus()) || ReservationStatus.IN_PROGRESS.getValue().equals(reservation.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Reservation cannot be cancelled");
        }

        if (!reservation.getStartTimestamp().isAfter(OffsetDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Reservation has already started");
        }

        reservation.setStatus(ReservationStatus.CANCELED.getValue());
        return mapToResponse(reservationRepository.save(reservation));
    }

    @GetMapping("/price")
    public java.util.Map<String, Long> calculatePrice(
            @org.springframework.web.bind.annotation.RequestParam UUID carId,
            @org.springframework.web.bind.annotation.RequestParam OffsetDateTime startTimestamp,
            @org.springframework.web.bind.annotation.RequestParam OffsetDateTime endTimestamp) {

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Car not found"));

        long days = ChronoUnit.DAYS.between(startTimestamp, endTimestamp);
        if (days == 0) days = 1;

        return java.util.Map.of("totalPrice", days * car.getPrice());
    }

    @PostMapping
    public Reservation createReservation(@Valid @RequestBody CreateReservationRequest request) {
        if (!request.endTimestamp().isAfter(request.startTimestamp())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date must be after start date");
        }

        Car car = carRepository.findById(request.carId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Car not found"));

        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        boolean carAvailable = carRepository.findAvailableCarsBetween(request.startTimestamp(), request.endTimestamp())
                .stream()
                .anyMatch(c -> c.getId().equals(request.carId()));

        if (!carAvailable) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Car is not available in the selected period");
        }

        long days = ChronoUnit.DAYS.between(request.startTimestamp(), request.endTimestamp());
        if (days == 0) days = 1;
        long totalPrice = days * car.getPrice();

        Reservation reservation = new Reservation();
        reservation.setCar(car);
        reservation.setUser(user);
        reservation.setStartTimestamp(request.startTimestamp());
        reservation.setEndTimestamp(request.endTimestamp());
        reservation.setStatus(ReservationStatus.PENDING.getValue());
        reservation.setTotalPrice(totalPrice);

        return reservationRepository.save(reservation);
    }

    private String getCurrentUserEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        return auth.getName();
    }

    private ReservationResponse mapToResponse(
        Reservation reservation
    ) {

        return new ReservationResponse(
            reservation.getId(),
            reservation.getCar(),
            reservation.getStartTimestamp(),
            reservation.getEndTimestamp(),
            reservation.getStatus(),
            reservation.getTotalPrice(),
            reservation.getPaymentConfirmed()
        );
    }
}
