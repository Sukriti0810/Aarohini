import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/DeliveryOTP.css";

export default function AdminOTP() {
  const [passkey, setPasskey] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const CORRECT_PASSKEY = "987654";

  const handleVerify = () => {
    if (passkey.length !== 6) {
      setStatus("❌ Please enter a valid 6-digit passkey");
      return;
    }

    if (passkey === CORRECT_PASSKEY) {
      setStatus("✅ Access Granted");
      setTimeout(() => {
        navigate("/admin-home");
      }, 800);
    } else {
      setStatus("❌ Incorrect passkey");
    }
  };

  return (
    <div className="otp-container">
      <div className="otp-card">
        <h2>Admin Verification</h2>
        <p>Enter Admin Passkey to continue</p>

        <input
          type="text"
          maxLength="6"
          placeholder="Enter 6-digit passkey"
          value={passkey}
          onChange={(e) => setPasskey(e.target.value.replace(/\D/g, ""))}
        />

        <button onClick={handleVerify}>Verify Passkey</button>

        {status && <p className="status">{status}</p>}
      </div>
    </div>
  );
}