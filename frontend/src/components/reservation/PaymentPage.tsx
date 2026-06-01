import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

import ApiService from "../../services/ApiService";
import type { PaymentRequest } from "../../services/Types";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import type { Car } from "../../services/Types";

const stripePromise = loadStripe(import.meta.env.VITE_PUBLISHABLE_KEY);

interface PriceState {
  car: Car;
  price: number;
  carId: string;
  startTimestamp: string;
  endTimestamp: string;
}

function CheckoutForm(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const state = location.state as PriceState | null;
  const [loading, setLoading] = useState(false);

  if (!state) {
    return <div className="container mt-5">Brak danych płatności</div>;
  }

  const handlePayment = async () => {
    console.log(import.meta.env.VITE_PUBLISHABLE_KEY);
    if (!stripe || !elements) return;
    setLoading(true);

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      setLoading(false);
      return;
    }

    const tokenResult = await stripe.createToken(cardElement);

    if (tokenResult.error) {
      console.error(tokenResult.error.message);
      alert("Błąd płatności");
      setLoading(false);
      return;
    }

    const payment: PaymentRequest = {
      amount: state.price * 100,
      stripeToken: tokenResult.token.id,
      carId: state.carId,
      userId: ApiService.getUserId()!,
      startTimestamp: state.startTimestamp,
      endTimestamp: state.endTimestamp,
    };

    try {
      const chargeId = await ApiService.createPayment(payment);

      navigate("/reservation-confirmation", {
        state: {
          car: state.car,
          startTimestamp: state.startTimestamp,
          endTimestamp: state.endTimestamp,
          totalPrice: state.price,
          chargeId,
        },
      });
    } catch (error) {
      console.error(error);
      alert("Błąd backendu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Płatność</h2>
      <h3>Do zapłaty: {state.price} zł</h3>

      <div className="mb-3 p-3 border rounded">
        <CardElement />
      </div>

      <button
        className="btn btn-primary mb-5"
        onClick={handlePayment}
        disabled={loading || !stripe || !elements}
      >
        {loading ? "Przetwarzanie..." : "Zapłać"}
      </button>
    </div>
  );
}

function PaymentPage(): React.JSX.Element {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
}

export default PaymentPage;
