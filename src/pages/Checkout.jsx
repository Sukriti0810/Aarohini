import "../styles/Checkout.css";
import { useCart } from "../context/CartContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Checkout = () => {
  const { cart } = useCart();
  const navigate = useNavigate();

  // FORM STATES
  const [email, setEmail] = useState("");
  const [hostel, setHostel] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [altPhone, setAltPhone] = useState("");

  // PAYMENT STATES
  const [paymentMode, setPaymentMode] = useState("");
  const [upiApp, setUpiApp] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = 20;
  const total = subtotal + shipping;

  // ✅ FORM VALIDATION
  const isFormValid = () => {
    if (
      !email ||
      !hostel ||
      !firstName ||
      !lastName ||
      !address ||
      phone.length !== 10 ||
      !paymentMode
    ) {
      return false;
    }

    if (paymentMode === "UPI" && !upiApp) return false;
    if (
      paymentMode === "CARD" &&
      (!cardNumber || !expiry || !cvv)
    )
      return false;

    return true;
  };

  return (
    <div className="checkout-wrapper">
      {/* LEFT */}
      <div className="checkout-left">
        <h2>Contact</h2>
        <input
          type="email"
          placeholder="Email Address *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <h2>Delivery</h2>
        <select
          value={hostel}
          onChange={(e) => setHostel(e.target.value)}
          required
        >
          <option value="">Select Hostel *</option>
          <option>Shri Shanta Soudh</option>
          <option>Shri Shanta Vishwa Needam</option>
          <option>Shri Shanta Nilaya</option>
          <option>Shri Shanta Nikay</option>
          <option>Shri Shanta Ayanam</option>
          <option>Shri Shanta Vatika</option>
          <option>Shri Shanta Alaya</option>
          <option>Shri Shanta Nagram</option>
          <option>Shri Shanta Kulam</option>
          <option>Shri Shanta Neri</option>
          <option>Shri Shanta Gram</option>
          <option>Shri Shanta Nishantam</option>
          <option>Shri Shanta Aawas</option>
        </select>

        <div className="row">
          <input
            placeholder="First Name *"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <input
            placeholder="Last Name *"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <input
          placeholder="Address *"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />

        <div className="row">
          <input
            placeholder="Phone Number *"
            value={phone}
            maxLength="10"
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, ""))
            }
            required
          />
          <input
            placeholder="Alternate Phone Number"
            value={altPhone}
            maxLength="10"
            onChange={(e) =>
              setAltPhone(e.target.value.replace(/\D/g, ""))
            }
          />
        </div>

        <label className="save-info">
          <input type="checkbox" /> Save this info for future
        </label>

        {/* PAYMENT */}
        <h2>Payment</h2>

        <label className="payment-label">Mode of Payment</label>
        <select
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value)}
          required
        >
          <option value="">Select Payment Mode *</option>
          <option value="UPI">UPI</option>
          <option value="CARD">Credit / Debit Card</option>
          <option value="COD">Cash on Delivery</option>
        </select>

        {/* UPI */}
        {paymentMode === "UPI" && (
          <div className="payment-box">
            <select
              value={upiApp}
              onChange={(e) => setUpiApp(e.target.value)}
              required
            >
              <option value="">Select UPI App *</option>
              <option>Paytm</option>
              <option>Google Pay</option>
              <option>PhonePe</option>
            </select>
          </div>
        )}

        {/* CARD */}
        {paymentMode === "CARD" && (
          <div className="payment-box">
            <input
              placeholder="Card Number *"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
            />
            <div className="row">
              <input
                placeholder="MM / YY *"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
              />
              <input
                placeholder="CVV *"
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* COD */}
        {paymentMode === "COD" && (
          <div className="payment-box cod-box">
            Cash will be collected on delivery.
          </div>
        )}

        <button
          className="pay-btn"
          disabled={!isFormValid()}
          onClick={() => navigate("/order-success")}
        >
          Pay Now
        </button>
      </div>

      {/* RIGHT */}
      <div className="checkout-right">
        {cart.map((item) => (
          <div key={`${item.id}-${item.size}`} className="summary-item">
            <img src={item.image} alt={item.title} />
            <div>
              <p className="title">{item.title}</p>
              <p>Size: {item.size}</p>
              <strong>₹{item.price}</strong>
            </div>
          </div>
        ))}

        <div className="price-line">
          <span>Subtotal</span>
          <span>₹{subtotal}</span>
        </div>

        <div className="price-line">
          <span>Shipping</span>
          <span>₹{shipping}</span>
        </div>

        <hr />

        <div className="price-line total">
          <span>Total</span>
          <span>₹{total}</span>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
