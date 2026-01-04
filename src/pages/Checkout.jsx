import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/Checkout.css";

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  // DELIVERY DETAILS
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // PAYMENT (ADITI STYLE)
  const [paymentMode, setPaymentMode] = useState("");

  const handlePlaceOrder = () => {
    if (!address.trim()) {
      alert("Address required");
      return;
    }

    if (phone.length !== 10) {
      alert("Valid phone number required");
      return;
    }

    if (!paymentMode) {
      alert("Select payment method");
      return;
    }

    // Order stored (optional)
    const order = {
      items: cart,
      address,
      phone,
      paymentMode,
      date: new Date().toLocaleString(),
    };

    localStorage.setItem("lastOrder", JSON.stringify(order));

    clearCart();
    navigate("/order-success");
  };

  return (
    <div className="checkout-wrapper">
      <div className="checkout-left">
        <h2>Delivery Details</h2>

        <textarea
          placeholder="Full delivery address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <input
          placeholder="10-digit phone number"
          value={phone}
          maxLength="10"
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
        />

        <h2>Payment Method</h2>

        <label>
          <input
            type="radio"
            name="payment"
            value="COD"
            onChange={(e) => setPaymentMode(e.target.value)}
          />
          Cash on Delivery
        </label>

        <label>
          <input
            type="radio"
            name="payment"
            value="UPI"
            onChange={(e) => setPaymentMode(e.target.value)}
          />
          UPI
        </label>

        <label>
          <input
            type="radio"
            name="payment"
            value="CARD"
            onChange={(e) => setPaymentMode(e.target.value)}
          />
          Debit / Credit Card
        </label>

        <button className="pay-btn" onClick={handlePlaceOrder}>
          PLACE ORDER
        </button>
      </div>
    </div>
  );
}
