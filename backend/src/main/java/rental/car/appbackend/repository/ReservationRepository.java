package rental.car.appbackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import rental.car.appbackend.model.Reservation;

import java.time.OffsetDateTime;
import java.util.UUID;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, UUID> {
    boolean existsByCar_Id(UUID carId);

    boolean existsByUser_Id(UUID userId);

    List<Reservation> findByUser_Email(String email);

    @Query("""
            SELECT COUNT(r) > 0
            FROM Reservation r
            WHERE r.car.id = :carId
              AND r.status NOT IN ('CANCELLED', 'COMPLETED')
              AND r.startTimestamp <= :now
              AND r.endTimestamp >= :now
            """)
    boolean isCarCurrentlyReserved(
        @Param("carId") UUID carId,
        @Param("now") OffsetDateTime now
    );

    @Query("""
            SELECT COUNT(r) > 0
            FROM Reservation r
            WHERE r.car.id = :carId
              AND r.status <> 'CANCELLED'
              AND r.startTimestamp < :endTimestamp
              AND r.endTimestamp > :startTimestamp
            """)
    boolean hasOverlappingReservation(
        @Param("carId") UUID carId,
        @Param("startTimestamp") OffsetDateTime startTimestamp,
        @Param("endTimestamp") OffsetDateTime endTimestamp
    );
}
