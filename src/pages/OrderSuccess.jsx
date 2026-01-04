import { Link } from "react-router-dom";
import "../styles/OrderSuccess.css";

export default function OrderSuccess() {
  return (
    <div className="success-container">
      <h1>🎉 Order Placed Successfully!</h1>
      <p>Your order has been placed and will be delivered soon.</p>

      <Link to="/" className="continue-btn">
        Continue Shopping
      </Link>
    </div>
  );
}
