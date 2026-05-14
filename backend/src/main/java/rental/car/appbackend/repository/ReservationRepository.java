package rental.car.appbackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import rental.car.appbackend.model.Reservation;

import java.util.UUID;

public interface ReservationRepository extends JpaRepository<Reservation, UUID> {
    boolean existsByCar_Id(UUID carId);

    boolean existsByUser_Id(UUID userId);
}
