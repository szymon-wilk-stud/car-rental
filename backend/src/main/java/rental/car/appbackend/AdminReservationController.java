package rental.car.appbackend;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.model.Reservation;
import rental.car.appbackend.model.ReservationStatus;
import rental.car.appbackend.repository.ReservationRepository;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/reservations")
public class AdminReservationController {

    private final ReservationRepository reservationRepository;

    public AdminReservationController(ReservationRepository reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    @GetMapping
    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll(Sort.by(Sort.Direction.ASC, "startTimestamp"));
    }

    @GetMapping("/{id}")
    public Reservation getReservationById(@PathVariable UUID id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found"));
    }

    public static class ReservationUpdateRequest {
        public String status;
        public Boolean paymentConfirmed;
    }

    @PutMapping("/{id}")
    public ResponseEntity<Reservation> updateReservation(
            @PathVariable UUID id,
            @RequestBody ReservationUpdateRequest req) {

        return reservationRepository.findById(id)
                .map(r -> {
                    if (req.status != null) {
                        try {
                            ReservationStatus.fromValue(req.status);
                        } catch (IllegalArgumentException e) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status value");
                        }
                        r.setStatus(req.status);
                    }
                    if (req.paymentConfirmed != null) r.setPaymentConfirmed(req.paymentConfirmed);
                    return ResponseEntity.ok(reservationRepository.save(r));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
