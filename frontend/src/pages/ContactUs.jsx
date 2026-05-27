import { useState } from "react";
import "../styles/ContactUs.css";

// 🔥 Firebase
import { db } from "../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function ContactUs() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.message) {
      setStatus("❌ Please fill all fields");
      return;
    }

    try {
      // 1️⃣ Save message to Firebase
      await addDoc(collection(db, "contactMessages"), {
        name: form.name,
        email: form.email,
        message: form.message,
        createdAt: serverTimestamp(),
        replied: false,
      });

      // 2️⃣ Send email via Node backend
      const response = await fetch("http://localhost:5002/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
        }),
      });

      if (!response.ok) {
        throw new Error("Email failed");
      }

      setStatus("✅ Message sent successfully!");
      setForm({ name: "", email: "", message: "" });

    } catch (error) {
      console.error(error);
      setStatus("❌ Error sending message");
    }
  };

  return (
    <div className="contact-wrapper">
      <div className="contact-box">
        <h2>Contact Us</h2>
        <p>We’d love to hear from you. Send us a message!</p>

        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
          />

          <input
            name="email"
            type="email"
            placeholder="Your Email"
            value={form.email}
            onChange={handleChange}
          />

          <textarea
            name="message"
            placeholder="Your Message"
            rows="5"
            value={form.message}
            onChange={handleChange}
          />

          {status && <p className="contact-status">{status}</p>}

          <button type="submit">Send Message</button>
        </form>
      </div>
    </div>
  );
}