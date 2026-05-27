import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import "../styles/DeliveryAgent.css";

export default function DeliveryAgent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    course: "",
    smartId: "",
    hostel: "",
    room: "",
    phone: "",
    email: "",
    paymentMode: "",
    username: "",
    password: "",
    upiId: "",
    bankName: "",
    accountNumber: "",
    ifsc: "",
  });

  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");

    if (
      !form.name ||
      !form.course ||
      !form.smartId ||
      !form.hostel ||
      !form.room ||
      !form.phone ||
      !form.email ||
      !form.paymentMode ||
      !form.username ||
      !form.password
    ) {
      setStatus("❌ Please fill all required fields");
      return;
    }

    if (!form.email.endsWith("@banasthali.in")) {
      setStatus("❌ Email must end with @banasthali.in");
      return;
    }

    if (form.phone.length !== 10) {
      setStatus("❌ Phone number must be 10 digits");
      return;
    }

    try {
      await addDoc(collection(db, "deliveryAgents"), {
        name: form.name,
        course: form.course,
        smartId: form.smartId,
        hostel: form.hostel,
        room: form.room,
        phone: form.phone,
        email: form.email,
        paymentMode: form.paymentMode,
        username: form.username,
        password: form.password,
        upiId: form.upiId || "",
        bankName: form.bankName || "",
        accountNumber: form.accountNumber || "",
        ifsc: form.ifsc || "",
        status: "pending",
        isActive: true,
        createdAt: serverTimestamp(),
      });

      setStatus("✅ Delivery agent registered successfully!");

      setForm({
        name: "",
        course: "",
        smartId: "",
        hostel: "",
        room: "",
        phone: "",
        email: "",
        paymentMode: "",
        username: "",
        password: "",
        upiId: "",
        bankName: "",
        accountNumber: "",
        ifsc: "",
      });
    } catch (err) {
      console.error(err);
      setStatus("❌ Error saving data");
    }
  };

  return (
    <div style={{ paddingTop: "120px" }}>
      <div className="agent-container">
        <h2>Student Delivery Agent Registration</h2>

        {status && <p className="status-text">{status}</p>}

        <form onSubmit={handleSubmit}>
          <input name="name" placeholder="Student Name *" value={form.name} onChange={handleChange} />
          <input name="course" placeholder="Course *" value={form.course} onChange={handleChange} />
          <input name="smartId" placeholder="Smart ID *" value={form.smartId} onChange={handleChange} />

          <select name="hostel" value={form.hostel} onChange={handleChange}>
            <option value="">Select Hostel *</option>
            <option>Shri Shanta Soudh</option>
            <option>Shri Shanta Vishwa Needam</option>
            <option>Shri Shanta Nilaya</option>
            <option>Shri Shanta Nikay</option>
          </select>

          <input name="room" placeholder="Room Number *" value={form.room} onChange={handleChange} />
          <input name="phone" placeholder="Phone Number *" value={form.phone} onChange={handleChange} />
          <input name="email" placeholder="College Email ID *" value={form.email} onChange={handleChange} />

          <select name="paymentMode" value={form.paymentMode} onChange={handleChange}>
            <option value="">Select Payment Mode *</option>
            <option value="UPI">UPI</option>
            <option value="Bank">Bank Account</option>
          </select>

          {/* 🔥 Conditional Payment Fields */}
          {form.paymentMode === "UPI" && (
            <input
              name="upiId"
              placeholder="Enter UPI ID"
              value={form.upiId}
              onChange={handleChange}
            />
          )}

          {form.paymentMode === "Bank" && (
            <>
              <input
                name="bankName"
                placeholder="Bank Name"
                value={form.bankName}
                onChange={handleChange}
              />
              <input
                name="accountNumber"
                placeholder="Account Number"
                value={form.accountNumber}
                onChange={handleChange}
              />
              <input
                name="ifsc"
                placeholder="IFSC Code"
                value={form.ifsc}
                onChange={handleChange}
              />
            </>
          )}

          <input name="username" placeholder="Username *" value={form.username} onChange={handleChange} />
          <input type="password" name="password" placeholder="Password *" value={form.password} onChange={handleChange} />

          <button type="submit">Submit Details</button>

          <button type="button" className="view-btn" onClick={() => navigate("/delivery-profile")}>
            View Details
          </button>
        </form>
      </div>
    </div>
  );
}