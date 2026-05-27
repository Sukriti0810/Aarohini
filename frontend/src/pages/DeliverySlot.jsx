import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/DeliverySlot.css";

export default function DeliverySlot() {
  const navigate = useNavigate();

  const [receiver, setReceiver] = useState(null);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [showSlots, setShowSlots] = useState(false);
  const [requestAccepted, setRequestAccepted] = useState(false);
  const [error, setError] = useState("");

  // 🔹 MOCK ADMIN AVAILABILITY
  const adminAvailability = true;

  // ✅ LOAD RECEIVER SAFELY
  useEffect(() => {
    const stored = localStorage.getItem("deliveryReceiver");
    if (stored) {
      setReceiver(JSON.parse(stored));
    }
  }, []);

  const isWeekend = (selectedDate) => {
    const day = new Date(selectedDate).getDay();
    return day === 0 || day === 6;
  };

  const handleDateChange = (e) => {
    setDate(e.target.value);
    setSlot("");
    setShowSlots(true);
    setRequestAccepted(false);
    setError("");
  };

  const handleAccept = () => {
    if (!date || !slot) {
      setError("❌ Please select date and time slot");
      return;
    }

    // ✅ SAVE SLOT DATA
    localStorage.setItem(
      "deliverySlot",
      JSON.stringify({
        receiver,
        date,
        slot,
        status: "Accepted",
      })
    );

    setRequestAccepted(true);

    // ✅ REDIRECT BACK TO DASHBOARD
    setTimeout(() => {
      navigate("/delivery-dashboard");
    }, 1500);
  };

  return (
    <div className="slot-container">
      <h2>Delivery Slot Selection</h2>

      {/* RECEIVER INFO */}
      {receiver && (
        <div className="receiver-info">
          <p>
            <strong>Name:</strong> {receiver.name}
          </p>
          <p>
            <strong>Location:</strong> {receiver.hostel}, Room {receiver.room}
          </p>
          <p>
            <strong>Phone:</strong> {receiver.phone}
          </p>
        </div>
      )}

      {/* DATE PICKER */}
      <label>Select Date</label>
      <input
        type="date"
        value={date}
        min={new Date().toISOString().split("T")[0]}
        onChange={handleDateChange}
      />

      {/* SLOT SELECTION */}
      {showSlots && (
        <>
          <label>Select Time Slot</label>
          <select value={slot} onChange={(e) => setSlot(e.target.value)}>
            <option value="">Select Slot</option>
            {isWeekend(date) ? (
              <option value="Full Day">Full Day (Weekend)</option>
            ) : (
              <>
                <option value="5-6 PM">5 PM – 6 PM</option>
                <option value="6-7 PM">6 PM – 7 PM</option>
                <option value="7-8 PM">7 PM – 8 PM</option>
              </>
            )}
          </select>
        </>
      )}

      {/* ACCEPT SECTION */}
      {slot && adminAvailability && !requestAccepted && (
        <div className="accept-box">
          <p>📦 Delivery request available</p>
          <button className="accept-btn" onClick={handleAccept}>
            Accept Request
          </button>
        </div>
      )}

      {/* ERROR */}
      {error && <div className="error-msg">{error}</div>}

      {/* SUCCESS */}
      {requestAccepted && (
        <div className="success-msg">
          ✅ Delivery slot booked successfully
          <br />
          Redirecting to dashboard...
        </div>
      )}
    </div>
  );
}