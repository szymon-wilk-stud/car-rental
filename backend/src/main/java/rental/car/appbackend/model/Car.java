package rental.car.appbackend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
import jakarta.persistence.GenerationType;

import lombok.Data;

import java.util.UUID;

@Data
@Entity
@Table(name = "cars")
public class Car {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "license_plate")
    private String licensePlate;

    private String make;
    private String model;
    private String gearbox;
    private Integer seats;

    @Column(name = "fuel_type")
    private String fuelType;

    private Long price;

    @Column(name = "image_url")
    private String imageUrl;

    
}
