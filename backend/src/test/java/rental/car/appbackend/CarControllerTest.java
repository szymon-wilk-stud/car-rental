package rental.car.appbackend;

import rental.car.appbackend.model.Car;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.test.web.servlet.MockMvc;

import java.time.OffsetDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CarControllerTest {

    @Test
    void shouldReturnAllCarsWhenTimeRangeIsMissing() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new CarController(carRepository, reservationRepository)).build();

        Car car = new Car();
        car.setMake("Tesla");
        car.setModel("Model 3");

        when(carRepository.findAll()).thenReturn(List.of(car));

        mockMvc.perform(get("/api/cars"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].make").value("Tesla"))
                .andExpect(jsonPath("$[0].model").value("Model 3"));

        verify(carRepository).findAll();
    }

    @Test
    void shouldReturnOnlyAvailableCarsForProvidedTimeRange() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new CarController(carRepository, reservationRepository)).build();

        Car car = new Car();
        car.setMake("Toyota");
        car.setModel("Supra");

        OffsetDateTime startTimestamp = OffsetDateTime.parse("2026-04-21T10:00:00Z");
        OffsetDateTime endTimestamp = OffsetDateTime.parse("2026-04-22T10:00:00Z");

        when(carRepository.findAvailableCarsBetween(eq(startTimestamp), eq(endTimestamp)))
                .thenReturn(List.of(car));

        mockMvc.perform(get("/api/cars")
                        .param("startTimestamp", "2026-04-21T10:00:00Z")
                        .param("endTimestamp", "2026-04-22T10:00:00Z"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].make").value("Toyota"))
                .andExpect(jsonPath("$[0].model").value("Supra"));

        verify(carRepository).findAvailableCarsBetween(startTimestamp, endTimestamp);
    }

    @Test
    void shouldRejectInvalidTimeRange() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new CarController(carRepository, reservationRepository)).build();

        mockMvc.perform(get("/api/cars")
                        .param("startTimestamp", "2026-04-22T10:00:00Z")
                        .param("endTimestamp", "2026-04-21T10:00:00Z"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(carRepository);
    }
}
