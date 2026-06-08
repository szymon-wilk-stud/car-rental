package rental.car.appbackend.repository;

import rental.car.appbackend.model.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public interface CarRepository extends JpaRepository<Car, UUID> {
    boolean existsByLicensePlate(String licensePlate);
    boolean existsByLicensePlateAndIdNot(String licensePlate, UUID id);

    @Query(value = """
            SELECT c.*
            FROM cars c
            WHERE NOT EXISTS (
                SELECT 1
                FROM reservations r
                WHERE r.car_id = c.id
                  AND r.status NOT IN ('Canceled', 'Completed')
                  AND r.start_timestamp < :endTimestamp
                  AND r.end_timestamp > :startTimestamp
            )
            """, nativeQuery = true)
    List<Car> findAvailableCarsBetween(
            @Param("startTimestamp") OffsetDateTime startTimestamp,
            @Param("endTimestamp") OffsetDateTime endTimestamp
    );
}
