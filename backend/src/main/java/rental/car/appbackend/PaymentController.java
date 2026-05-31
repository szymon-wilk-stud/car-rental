package rental.car.appbackend;


import com.stripe.exception.StripeException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rental.car.appbackend.dto.PaymentRequest;
import rental.car.appbackend.service.PaymentService;

@RestController
@RequestMapping("api/payment")
public class PaymentController {
    @Autowired
    PaymentService paymentService;

    @PostMapping
    public ResponseEntity<String> completePayment(@Valid @RequestBody PaymentRequest paymentRequest)
        throws StripeException {
        String chargeId = paymentService.charge(paymentRequest);
        return chargeId != null ? new ResponseEntity<String>(chargeId, HttpStatus.OK)
            : new ResponseEntity<String>("Please check the credit card details entered", HttpStatus.BAD_REQUEST);


    }
}
