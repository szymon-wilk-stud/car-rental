package rental.car.appbackend;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.dto.CreateTicketRequest;
import rental.car.appbackend.model.Reservation;
import rental.car.appbackend.model.Ticket;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.ReservationRepository;
import rental.car.appbackend.repository.TicketRepository;
import rental.car.appbackend.repository.UserRepository;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;

    public TicketController(TicketRepository ticketRepository,
                            UserRepository userRepository,
                            ReservationRepository reservationRepository) {
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
        this.reservationRepository = reservationRepository;
    }

    @GetMapping
    public List<Ticket> getMyTickets() {
        String email = getCurrentUserEmail();
        return ticketRepository.findByUser_Email(email);
    }

    @PostMapping
    public Ticket createTicket(@Valid @RequestBody CreateTicketRequest request) {
        String email = getCurrentUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        Ticket ticket = new Ticket();
        ticket.setUser(user);
        ticket.setCategory(request.category());
        ticket.setDescription(request.description());
        ticket.setEmail(request.email());
        ticket.setPhoneNumber(request.phoneNumber());

        if (request.reservationId() != null) {
            Reservation reservation = reservationRepository.findById(request.reservationId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found"));

            if (!reservation.getUser().getEmail().equals(email)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Reservation does not belong to you");
            }

            ticket.setReservation(reservation);
        }

        return ticketRepository.save(ticket);
    }

    private String getCurrentUserEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        return auth.getName();
    }
}