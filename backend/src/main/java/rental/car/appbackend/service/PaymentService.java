package rental.car.appbackend.service;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.Charge;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import rental.car.appbackend.dto.PaymentRequest;
import rental.car.appbackend.model.Car;
import rental.car.appbackend.model.Reservation;
import rental.car.appbackend.model.ReservationStatus;
import rental.car.appbackend.model.User;
import rental.car.appbackend.repository.CarRepository;
import rental.car.appbackend.repository.ReservationRepository;
import rental.car.appbackend.repository.UserRepository;

import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;


@Service
public class PaymentService {
    @Value("${stripe.secret.key}")
    private String secretKey;

    private final CarRepository carRepository;
    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;

    public PaymentService(CarRepository carRepository,
                          UserRepository userRepository,
                          ReservationRepository reservationRepository) {
        this.carRepository = carRepository;
        this.userRepository = userRepository;
        this.reservationRepository = reservationRepository;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }

    @Transactional
    public String charge(PaymentRequest paymentRequest)
        throws StripeException
       {
        validateReservationRequest(paymentRequest);

        Car car = carRepository.findById(paymentRequest.getCarId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Car not found"));

        User user = userRepository.findById(paymentRequest.getUserId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (reservationRepository.hasOverlappingReservation(
            paymentRequest.getCarId(),
            paymentRequest.getStartTimestamp(),
            paymentRequest.getEndTimestamp()
        )) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Car is not available in the selected period"
            );
        }

        long totalPrice = calculateTotalPrice(paymentRequest, car);

        Map<String, Object> chargeParams = new HashMap<>();
        chargeParams.put("amount", paymentRequest.getAmount());
        chargeParams.put("currency", "pln");
        chargeParams.put("source", paymentRequest.getStripeToken());
        Charge charge = Charge.create(chargeParams);
        saveConfirmedReservation(paymentRequest, car, user, totalPrice);
        return charge.getId();
    }

    private void validateReservationRequest(PaymentRequest paymentRequest) {
        if (!paymentRequest.getEndTimestamp().isAfter(paymentRequest.getStartTimestamp())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date must be after start date");
        }
    }

    private long calculateTotalPrice(PaymentRequest paymentRequest, Car car) {
        long days = ChronoUnit.DAYS.between(
            paymentRequest.getStartTimestamp(),
            paymentRequest.getEndTimestamp()
        );
        if (days == 0) {
            days = 1;
        }

        return days * car.getPrice();
    }

    private void saveConfirmedReservation(PaymentRequest paymentRequest,
                                          Car car,
                                          User user,
                                          long totalPrice) {
        Reservation reservation = new Reservation();
        reservation.setCar(car);
        reservation.setUser(user);
        reservation.setStartTimestamp(paymentRequest.getStartTimestamp());
        reservation.setEndTimestamp(paymentRequest.getEndTimestamp());
        reservation.setStatus(ReservationStatus.PENDING.getValue());
        reservation.setTotalPrice(totalPrice);
        reservation.setPaymentConfirmed(true);

        reservationRepository.save(reservation);
    }
}
