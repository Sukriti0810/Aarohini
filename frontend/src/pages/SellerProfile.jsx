import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/SellerProfile.css";

export default function SellerProfile() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const isEdit = state?.isEdit;
  const existingSeller = state?.seller;

  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    course: "",
    smartId: "",
    hostel: "",
    phone: "",
    email: "",
    username: "",
    password: "",
    aboutBrand: "",
    brandName: "",
    objectType: "",
  });

  useEffect(() => {
    if (isEdit && existingSeller) {
      setFormData(existingSeller);
    }
  }, [isEdit, existingSeller]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const isStrongPassword = (password) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (!formData.email.endsWith("@banasthali.in")) {
      alert("Only @banasthali.in emails allowed");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      alert("Phone must be 10 digits");
      return;
    }

    if (!isEdit && !isStrongPassword(formData.password)) {
      setPasswordError(
        "Password must contain uppercase, lowercase, number & special character",
      );
      return;
    }

    setLoading(true);

    try {
      const url = isEdit
        ? "http://localhost:5002/api/sellers/update"
        : "http://localhost:5002/api/sellers/register";

      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed");
        return;
      }

      localStorage.setItem("sellerDocId", data.sellerDocId || "");
      localStorage.setItem("currentSellerEmail", formData.email);

      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert("Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="seller-container">
      <div className="seller-card">
        <h1>{isEdit ? "Edit Seller Profile ✏️" : "Become a Seller 🌸"}</h1>

        {submitted && (
          <div className="success-banner">
            ✅{" "}
            {isEdit
              ? "Profile updated successfully"
              : "Seller details saved successfully"}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <input
              name="name"
              value={formData.name || ""}
              placeholder="Full Name"
              onChange={handleChange}
              required
            />
            <input
              name="course"
              value={formData.course || ""}
              placeholder="Course"
              onChange={handleChange}
              required
            />
            <input
              name="smartId"
              value={formData.smartId || ""}
              placeholder="Smart ID"
              onChange={handleChange}
              required
            />
            <input
              name="hostel"
              value={formData.hostel || ""}
              placeholder="Hostel & Room"
              onChange={handleChange}
              required
            />

            <input
              name="phone"
              value={formData.phone || ""}
              placeholder="Phone"
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                if (v.length <= 10) setFormData({ ...formData, phone: v });
              }}
              required
            />

            <input
              name="email"
              type="email"
              value={formData.email || ""}
              placeholder="Email"
              onChange={handleChange}
              required
              disabled={isEdit}
            />
          </div>

          <div className="grid-2" style={{ marginTop: "28px" }}>
            <input
              name="username"
              value={formData.username || ""}
              placeholder="Username"
              onChange={handleChange}
              required
            />

            {!isEdit && (
              <div className="password-field">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  onChange={handleChange}
                  required
                />
                <span
                  className="eye-icon"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  👁‍🗨
                </span>
              </div>
            )}
          </div>

          {passwordError && <p style={{ color: "red" }}>{passwordError}</p>}

          <textarea
            name="aboutBrand"
            value={formData.aboutBrand || ""}
            placeholder="About your brand"
            onChange={handleChange}
            required
          />

          <div className="grid-2">
            <input
              name="brandName"
              value={formData.brandName || ""}
              placeholder="Brand Name"
              onChange={handleChange}
              required
            />
            <input
              name="objectType"
              value={formData.objectType || ""}
              placeholder="Product Type"
              onChange={handleChange}
              required
            />
          </div>

          {/* 🔥 MODERN BUTTONS */}
          <div className="btn-group">
            <button
              className="primary-btn modern-btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : isEdit
                  ? "✨ Update Profile"
                  : "🚀 Submit"}
            </button>

            {submitted && (
              <button
                className="secondary-btn modern-btn"
                type="button"
                onClick={() => navigate("/seller/manage")}
              >
                📦 Manage Products
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}