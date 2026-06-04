package rental.car.appbackend.service;

import com.stripe.model.Charge;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.MockedStatic;
import rental.car.appbackend.dto.PaymentRequest;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.model.Reservation;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;
import rental.car.appbackend.repository.UserRepository;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.mockStatic;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PaymentServiceTest {

    @Test
    void shouldSaveConfirmedReservationAfterSuccessfulPayment() throws Exception {
        CarRepository carRepository = mock(CarRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        ReservationRepository reservationRepository = mock(ReservationRepository.class);
        PaymentService paymentService = new PaymentService(
            carRepository,
            userRepository,
            reservationRepository
        );

        UUID carId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        UUID userId = UUID.fromString("22222222-2222-2222-2222-222222222222");
        OffsetDateTime startTimestamp = OffsetDateTime.parse("2026-07-01T10:00:00Z");
        OffsetDateTime endTimestamp = OffsetDateTime.parse("2026-07-03T10:00:00Z");

        Car car = new Car();
        car.setId(carId);
        car.setPrice(300L);

        User user = new User();
        user.setId(userId);

        PaymentRequest request = new PaymentRequest();
        request.setAmount(60000);
        request.setStripeToken("tok_test");
        request.setCarId(carId);
        request.setUserId(userId);
        request.setStartTimestamp(startTimestamp);
        request.setEndTimestamp(endTimestamp);

        Charge charge = mock(Charge.class);
        when(charge.getId()).thenReturn("ch_test");
        when(carRepository.findById(carId)).thenReturn(Optional.of(car));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(reservationRepository.hasOverlappingReservation(carId, startTimestamp, endTimestamp))
            .thenReturn(false);

        try (MockedStatic<Charge> mockedCharge = mockStatic(Charge.class)) {
            mockedCharge.when(() -> Charge.create(anyMap())).thenReturn(charge);

            String chargeId = paymentService.charge(request);

            assertEquals("ch_test", chargeId);
        }

        ArgumentCaptor<Reservation> reservationCaptor = ArgumentCaptor.forClass(Reservation.class);
        verify(reservationRepository).save(reservationCaptor.capture());

        Reservation reservation = reservationCaptor.getValue();
        assertEquals(car, reservation.getCar());
        assertEquals(user, reservation.getUser());
        assertEquals(startTimestamp, reservation.getStartTimestamp());
        assertEquals(endTimestamp, reservation.getEndTimestamp());
        assertEquals("Pending", reservation.getStatus());
        assertEquals(600L, reservation.getTotalPrice());
        assertTrue(reservation.getPaymentConfirmed());
    }
}
