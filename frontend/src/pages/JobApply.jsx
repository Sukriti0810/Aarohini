import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/JobApply.css";

export default function JobApply() {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    phone: "",
    email: "",
    skills: "",
  });

  const [loading, setLoading] = useState(false);
  const [successPopup, setSuccessPopup] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.phone || !formData.email) {
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "jobapply"), {
        ...formData,
        age: Number(formData.age),
        createdAt: serverTimestamp(),
      });

      setSuccessPopup(true);

      setFormData({
        name: "",
        age: "",
        phone: "",
        email: "",
        skills: "",
      });

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="job-container">
        <h2 className="job-title">Apply for Job</h2>

        <form className="job-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="age"
            placeholder="Age"
            value={formData.age}
            onChange={handleChange}
          />

          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <textarea
            name="skills"
            placeholder="Skills / Experience"
            rows="4"
            value={formData.skills}
            onChange={handleChange}
          ></textarea>

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>

      {/* ✅ SUCCESS POPUP */}
      {successPopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <h3>✅ Submitted Successfully</h3>
            <p>Your job application has been saved.</p>
            <button onClick={() => setSuccessPopup(false)}>OK</button>
          </div>
        </div>
      )}
    </>
  );
}