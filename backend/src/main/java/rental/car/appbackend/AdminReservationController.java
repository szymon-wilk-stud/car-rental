package rental.car.appbackend;

import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rental.car.appbackend.model.Reservation;
import rental.car.appbackend.repository.ReservationRepository;

import java.util.List;

@RestController
@RequestMapping("/api/admin/reservations")
public class AdminReservationController {

    private final ReservationRepository reservationRepository;

    public AdminReservationController(ReservationRepository reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    @GetMapping
    public List<Reservation> getReservations() {
        return reservationRepository.findAll(Sort.by(Sort.Direction.ASC, "startTimestamp"));
    }

    public static class ReservationUpdateRequest {
        public String status;
        public Boolean paymentConfirmed;
    }

    @PutMapping("/{id}")
    public ResponseEntity<Reservation> updateReservation(@PathVariable("id") java.util.UUID id,
                                                         @RequestBody ReservationUpdateRequest req) {
        return reservationRepository.findById(id)
            .map(r -> {
                if (req.status != null) r.setStatus(req.status);
                if (req.paymentConfirmed != null) r.setPaymentConfirmed(req.paymentConfirmed);
                Reservation saved = reservationRepository.save(r);
                return ResponseEntity.ok(saved);
            })
            .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
