package rental.car.appbackend;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AdminCarControllerTest {

    @Test
    void shouldReturnCarsWithCurrentAvailability() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminCarController(carRepository, reservationRepository)
        ).build();

        Car car = createCar();
        car.setId(UUID.fromString("99999999-9999-9999-9999-999999999999"));

        when(carRepository.findAll(any(Sort.class))).thenReturn(java.util.List.of(car));
        when(reservationRepository.isCarCurrentlyReserved(any(UUID.class), any())).thenReturn(true);

        mockMvc.perform(get("/api/admin/cars"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("99999999-9999-9999-9999-999999999999"))
                .andExpect(jsonPath("$[0].make").value("BMW"))
                .andExpect(jsonPath("$[0].available").value(false));

        verify(carRepository).findAll(Sort.by(Sort.Direction.ASC, "make"));
    }

    @Test
    void shouldCreateCar() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminCarController(carRepository, reservationRepository)
        ).build();

        Car savedCar = createCar();
        savedCar.setId(UUID.fromString("11111111-1111-1111-1111-111111111111"));

        when(carRepository.save(any(Car.class))).thenReturn(savedCar);

        mockMvc.perform(post("/api/admin/cars")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(carPayload("WA12345", "BMW", "X5")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("11111111-1111-1111-1111-111111111111"))
                .andExpect(jsonPath("$.licensePlate").value("WA12345"))
                .andExpect(jsonPath("$.make").value("BMW"))
                .andExpect(jsonPath("$.model").value("X5"));

        verify(carRepository).save(any(Car.class));
    }

    @Test
    void shouldUpdateCar() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminCarController(carRepository, reservationRepository)
        ).build();
        UUID carId = UUID.fromString("22222222-2222-2222-2222-222222222222");

        Car existingCar = createCar();
        existingCar.setId(carId);

        Car savedCar = createCar();
        savedCar.setId(carId);
        savedCar.setMake("Audi");
        savedCar.setModel("A4");

        when(carRepository.findById(carId)).thenReturn(Optional.of(existingCar));
        when(carRepository.save(existingCar)).thenReturn(savedCar);

        mockMvc.perform(put("/api/admin/cars/{id}", carId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(carPayload("WA12345", "Audi", "A4")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.make").value("Audi"))
                .andExpect(jsonPath("$.model").value("A4"));

        verify(carRepository).findById(carId);
        verify(carRepository).save(existingCar);
    }

    @Test
    void shouldRejectCreatingCarWithDuplicateLicensePlate() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminCarController(carRepository, reservationRepository)
        ).build();

        when(carRepository.existsByLicensePlate("WA12345")).thenReturn(true);

        mockMvc.perform(post("/api/admin/cars")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(carPayload("WA12345", "BMW", "X5")))
                .andExpect(status().isConflict());

        verify(carRepository, never()).save(any(Car.class));
    }

    @Test
    void shouldRejectUpdatingCarWithDuplicateLicensePlate() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminCarController(carRepository, reservationRepository)
        ).build();
        UUID carId = UUID.fromString("44444444-4444-4444-4444-444444444444");

        when(carRepository.existsByLicensePlateAndIdNot("WA12345", carId)).thenReturn(true);

        mockMvc.perform(put("/api/admin/cars/{id}", carId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(carPayload("WA12345", "BMW", "X5")))
                .andExpect(status().isConflict());

        verify(carRepository, never()).save(any(Car.class));
    }

    @Test
    void shouldDeleteCar() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminCarController(carRepository, reservationRepository)
        ).build();
        UUID carId = UUID.fromString("33333333-3333-3333-3333-333333333333");

        Car existingCar = createCar();
        existingCar.setId(carId);
        when(carRepository.findById(carId)).thenReturn(Optional.of(existingCar));
        when(reservationRepository.existsByCar_Id(carId)).thenReturn(false);

        mockMvc.perform(delete("/api/admin/cars/{id}", carId))
                .andExpect(status().isNoContent());

        verify(carRepository).delete(existingCar);
    }

    @Test
    void shouldRejectDeletingCarWithReservations() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(
                new AdminCarController(carRepository, reservationRepository)
        ).build();
        UUID carId = UUID.fromString("77777777-7777-7777-7777-777777777777");

        Car existingCar = createCar();
        existingCar.setId(carId);
        when(carRepository.findById(carId)).thenReturn(Optional.of(existingCar));
        when(reservationRepository.existsByCar_Id(carId)).thenReturn(true);

        mockMvc.perform(delete("/api/admin/cars/{id}", carId))
                .andExpect(status().isConflict());

        verify(carRepository, never()).delete(existingCar);
    }

    private Car createCar() {
        Car car = new Car();
        car.setLicensePlate("WA12345");
        car.setMake("BMW");
        car.setModel("X5");
        car.setGearbox("Auto");
        car.setSeats(5);
        car.setFuelType("Diesel");
        car.setPrice(400L);
        car.setImageUrl("https://example.com/car.jpg");
        return car;
    }

    private String carPayload(String licensePlate, String make, String model) {
        return """
                {
                  "licensePlate": "%s",
                  "make": "%s",
                  "model": "%s",
                  "gearbox": "Auto",
                  "seats": 5,
                  "fuelType": "Diesel",
                  "price": 400,
                  "imageUrl": "https://example.com/car.jpg"
                }
                """.formatted(licensePlate, make, model);
    }
}
