import { useNavigate } from "react-router-dom";
import "../styles/BecomeDeliveryAgent.css";

export default function BecomeDeliveryAgent() {
  const navigate = useNavigate();

  return (
    <div className="become-container">
      <h2>Become a Delivery Agent</h2>
      <p>Join Aarohini as a campus delivery partner</p>

      <div className="become-buttons">
        <button
          className="primary-btn"
          onClick={() => navigate("/delivery-agent")}
        >
          Register as Delivery Agent
        </button>

        <button
          className="secondary-btn"
          onClick={() => navigate("/delivery-login")}
        >
          Log In as Delivery Agent
        </button>
      </div>
    </div>
  );
}