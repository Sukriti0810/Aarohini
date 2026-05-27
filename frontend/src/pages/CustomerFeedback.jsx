import { useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ ADDED
import "../styles/CustomerFeedback.css";

// 🔥 Firebase
import { db } from "../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function CustomerFeedback() {
  const navigate = useNavigate(); // ✅ ADDED

  const [form, setForm] = useState({
    name: "",
    rating: 0,
    review: "",
  });

  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRating = (value) => {
    setForm({ ...form, rating: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.review || form.rating === 0) {
      setStatus("❌ Please fill all fields");
      return;
    }

    try {
      await addDoc(collection(db, "feedback"), {
        name: form.name,
        rating: form.rating,
        review: form.review,
        createdAt: serverTimestamp(),
      });

      setStatus("✅ Thank you for your feedback!");
      setForm({ name: "", rating: 0, review: "" });

      // 🔥 AUTO REDIRECT AFTER 2 SECONDS
      setTimeout(() => {
        navigate("/");
      }, 2000);

    } catch (error) {
      console.error(error);
      setStatus("❌ Error submitting feedback");
    }
  };

  return (
    <div className="contact-wrapper">
      <div className="contact-box">
        <h2>Customer Feedback</h2>
        <p>We value your feedback. Help us improve!</p>

        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
          />

          <div className="rating-section">
            <p>Rate Us:</p>
            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={form.rating >= star ? "star active" : "star"}
                  onClick={() => handleRating(star)}
                >
                  ★
                </span>
              ))}
            </div>
          </div>

          <textarea
            name="review"
            placeholder="Write your review..."
            rows="5"
            value={form.review}
            onChange={handleChange}
          />

          {status && <p className="contact-status">{status}</p>}

          <button type="submit">Submit Feedback</button>
        </form>
      </div>
    </div>
  );
}