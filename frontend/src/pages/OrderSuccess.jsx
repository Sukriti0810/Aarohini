// import { Link, useParams } from "react-router-dom";
// import { useEffect } from "react";
// import { useCart } from "../context/CartContext";
// import "../styles/OrderSuccess.css";

// export default function OrderSuccess() {
//   const { clearCart } = useCart();
//   const { orderId, email } = useParams();

//   useEffect(() => {
//     clearCart();
//   }, []);

//   return (
//     <div className="success-container">
//       <h1>🎉 Order Placed Successfully!</h1>
//       <p>Your order has been placed and will be delivered soon.</p>

//       <p>
//         <b>Order ID:</b> {orderId}
//       </p>

//       <Link to={`/delivery-otp/${orderId}/${email}`} className="continue-btn">
//         Go to Delivery OTP
//       </Link>
//     </div>
//   );
// }



import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useCart } from "../context/CartContext";
import "../styles/OrderSuccess.css";

export default function OrderSuccess() {
  const { clearCart } = useCart();
  const { orderId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    clearCart();
  }, []);

  return (
    <div className="success-container">
      <h1>🎉 Order Placed Successfully!</h1>

      <p>Your order has been placed and will be delivered soon.</p>

      <p>
        <b>Order ID:</b> {orderId || "N/A"}
      </p>

      {/* ✅ Clean info instead of OTP button */}
      <p style={{ marginTop: "10px", color: "gray" }}>
        Please share the OTP with the delivery agent upon arrival.
      </p>

      {/* ✅ Useful action instead of OTP */}
      <button
        className="continue-btn"
        onClick={() => navigate("/orders")}
        style={{ marginTop: "20px" }}
      >
        Track Your Orders
      </button>
    </div>
  );
}