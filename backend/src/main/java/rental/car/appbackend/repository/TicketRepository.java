package rental.car.appbackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import rental.car.appbackend.model.Ticket;

import java.util.List;
import java.util.UUID;

public interface TicketRepository extends JpaRepository<Ticket, UUID> {
    List<Ticket> findByUser_Email(String email);
}