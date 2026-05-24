package rental.car.appbackend.dto;


import lombok.Data;

@Data
public class PaymentRequest {
    private int amount;
    private String stripeToken;


}
