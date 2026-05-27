import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/SellerLogin.css";

export default function SellerLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const q = query(
        collection(db, "sellers"),
        where("username", "==", form.username.trim()),
        where("password", "==", form.password),
      );

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setError("Invalid username or password");
        return;
      }

      const docSnap = snapshot.docs[0];

      // ✅ GLOBAL LOGIN (WORKS ON ANY SYSTEM)
      localStorage.setItem("sellerDocId", docSnap.data().email);
      localStorage.setItem("currentSellerEmail", docSnap.data().email);

      navigate("/seller/manage");
    } catch (err) {
      console.error(err);
      setError("Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="seller-login-container">
      <div className="seller-login-card">
        <h1>Seller Login</h1>

        <form onSubmit={handleLogin}>
          <input
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />

          <div className="password-field">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <span
              className="eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "👁‍🗨" : "👁"}
            </span>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
