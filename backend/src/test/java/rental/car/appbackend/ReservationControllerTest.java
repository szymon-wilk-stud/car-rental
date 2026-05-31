package rental.car.appbackend;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.model.Reservation;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;
import rental.car.appbackend.repository.UserRepository;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ReservationControllerTest {

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void shouldCancelOwnReservation() throws Exception {
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        CarRepository carRepository = mock(CarRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        MockMvc mockMvc = MockMvcBuilders
            .standaloneSetup(new ReservationController(reservationRepository, carRepository, userRepository))
            .build();

        UUID reservationId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        Reservation reservation = buildReservation(reservationId, "user@example.com", "PENDING");

        when(reservationRepository.findById(reservationId)).thenReturn(Optional.of(reservation));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(invocation -> invocation.getArgument(0));

        authenticateAs("user@example.com");

        mockMvc.perform(patch("/api/reservations/{id}/cancel", reservationId))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(reservationId.toString()))
            .andExpect(jsonPath("$.status").value("CANCELLED"));

        verify(reservationRepository).save(reservation);
    }

    @Test
    void shouldRejectCancellingOtherUserReservation() throws Exception {
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        CarRepository carRepository = mock(CarRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        MockMvc mockMvc = MockMvcBuilders
            .standaloneSetup(new ReservationController(reservationRepository, carRepository, userRepository))
            .build();

        UUID reservationId = UUID.fromString("22222222-2222-2222-2222-222222222222");
        Reservation reservation = buildReservation(reservationId, "owner@example.com", "PENDING");

        when(reservationRepository.findById(reservationId)).thenReturn(Optional.of(reservation));

        authenticateAs("other@example.com");

        mockMvc.perform(patch("/api/reservations/{id}/cancel", reservationId))
            .andExpect(status().isForbidden());

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    void shouldRejectCancellingStartedReservation() throws Exception {
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        CarRepository carRepository = mock(CarRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        MockMvc mockMvc = MockMvcBuilders
            .standaloneSetup(new ReservationController(reservationRepository, carRepository, userRepository))
            .build();

        UUID reservationId = UUID.fromString("33333333-3333-3333-3333-333333333333");
        Reservation reservation = buildReservation(reservationId, "user@example.com", "PENDING");
        reservation.setStartTimestamp(OffsetDateTime.now().minusDays(1));

        when(reservationRepository.findById(reservationId)).thenReturn(Optional.of(reservation));

        authenticateAs("user@example.com");

        mockMvc.perform(patch("/api/reservations/{id}/cancel", reservationId))
            .andExpect(status().isConflict());

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    private void authenticateAs(String email) {
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(email, null)
        );
    }

    private Reservation buildReservation(UUID id, String userEmail, String status) {
        User user = new User();
        user.setEmail(userEmail);

        Car car = new Car();
        car.setMake("Toyota");
        car.setModel("Supra");

        Reservation reservation = new Reservation();
        reservation.setId(id);
        reservation.setUser(user);
        reservation.setCar(car);
        reservation.setStartTimestamp(OffsetDateTime.now().plusDays(7));
        reservation.setEndTimestamp(OffsetDateTime.now().plusDays(9));
        reservation.setStatus(status);
        reservation.setTotalPrice(600L);
        reservation.setPaymentConfirmed(true);
        return reservation;
    }
}
