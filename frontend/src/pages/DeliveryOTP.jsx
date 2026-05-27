import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/DeliveryOTP.css";

export default function DeliveryOTP() {
  const { orderId, email } = useParams();
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState("");
  const [otpGenerated, setOtpGenerated] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🔥 GENERATE OTP
  useEffect(() => {
    const generateOTP = async () => {
      try {
        await fetch("http://localhost:5002/api/otp/generate-otp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId,
            uid: email,
            email: email,
          }),
        });
      } catch (err) {
        setStatus("❌ OTP generation failed");
      }
    };

    if (!otpGenerated && orderId && email) {
      generateOTP();
      setOtpGenerated(true);
    }
  }, [orderId, email, otpGenerated]);

  // 🔥 VERIFY OTP + UPDATE STATUS
  const handleVerify = async () => {
    if (!otp) {
      setStatus("❌ Enter OTP first");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:5002/api/otp/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          uid: email,
          otp,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // ✅ UPDATE FIRESTORE STATUS
        await updateDoc(
          doc(db, "userOrders", email.toLowerCase(), "orders", orderId),
          {
            status: "delivered",
          }
        );

        // ✅ UI UPDATE
        setStatus("✅ Delivered");

        // 🔥 FINAL FIX: FORCE FULL REFRESH
        setTimeout(() => {
          window.location.href = "/delivery-dashboard";
        }, 1500);

      } else {
        setStatus(`❌ ${data.message}`);
      }

    } catch (err) {
      setStatus("❌ Server error");
    }

    setLoading(false);
  };

  return (
    <div className="otp-container">
      <div className="otp-card">
        <h2>Delivery Verification</h2>
        <p>Order ID: <b>{orderId}</b></p>

        <input
          maxLength="6"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
        />

        <button onClick={handleVerify} disabled={loading}>
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        {status && <p className="status">{status}</p>}
      </div>
    </div>
  );
}