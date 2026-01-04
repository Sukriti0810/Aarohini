import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Signup.css";

// 🔥 Firebase
import { auth } from "../firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  sendPasswordResetEmail, // ✅ ADDED
} from "firebase/auth";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    phone: "",
  });

  const [message, setMessage] = useState("");
  const phoneInputRef = useRef(null);
  const navigate = useNavigate();

  // ---------- INPUT CHANGE ----------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ---------- EMAIL LOGIN (BANASTHALI ONLY) ----------
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    const { email, password } = form;

    if (!email.endsWith("@banasthali.in")) {
      setMessage("❌ Only Banasthali email ID allowed");
      return;
    }

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);

      if (!result.user.emailVerified) {
        setMessage("❌ Please verify your email before login");
        return;
      }

      setMessage("✅ Login Successful");
      navigate("/");
    } catch (error) {
      setMessage("❌ " + error.message);
    }
  };

  // ---------- GOOGLE LOGIN ----------
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      if (!result.user.email.endsWith("@banasthali.in")) {
        alert("❌ Only Banasthali Google accounts allowed");
        await result.user.delete();
        return;
      }

      navigate("/");
    } catch (error) {
      alert("❌ " + error.message);
    }
  };

  // ---------- PHONE LOGIN ----------
  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        "recaptcha-container",
        { size: "invisible" },
        auth
      );
    }
  };

  const handlePhoneLogin = async () => {
    if (!form.phone) {
      phoneInputRef.current?.focus();
      setMessage("📱 Enter phone number");
      return;
    }

    try {
      setupRecaptcha();
      const appVerifier = window.recaptchaVerifier;

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        "+91" + form.phone,
        appVerifier
      );

      window.confirmationResult = confirmationResult;
      const otp = prompt("Enter OTP");

      await confirmationResult.confirm(otp);
      navigate("/");
    } catch (error) {
      alert("❌ " + error.message);
    }
  };

  // ---------- 🔑 FORGOT PASSWORD (WORKING) ----------
  const handleForgotPassword = async () => {
    if (!form.email) {
      alert("❌ Please enter your email first");
      return;
    }

    if (!form.email.endsWith("@banasthali.in")) {
      alert("❌ Only Banasthali email allowed");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, form.email);
      alert("✅ Password reset email sent");
    } catch (error) {
      alert("❌ " + error.message);
    }
  };

  return (
    <div className="signup-wrapper">
      {/* LEFT IMAGE */}
      <div
        className="left-image"
        style={{ backgroundImage: "url('/img.png')" }}
      ></div>

      {/* RIGHT FORM */}
      <div className="right-form">
        <div className="logo">
          <img src="/logo.png" alt="Aarohini Logo" className="logo-img" />
        </div>

        <h2>Sign In To AAROHINI</h2>

        {/* SOCIAL LOGIN */}
        <div className="social-row">
          <button className="google-btn" onClick={handleGoogleLogin}>
            <img src="Google.svg" alt="Google" className="google-icon" />
            Sign up with Google
          </button>

          <button className="social-btn email-btn">
            <img src="Mail.webp" alt="Email" className="social-icon" />
            Sign up with Email
          </button>
        </div>

        <div className="phone-otp-row">
          <button className="social-btn phone-btn" onClick={handlePhoneLogin}>
            <img src="Phone.jpeg" alt="Phone" className="social-icon1" />
            Sign up with Phone No
          </button>
        </div>

        <div className="or">— OR —</div>

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin}>
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />

          <input
            ref={phoneInputRef}
            name="phone"
            placeholder="Phone No"
            value={form.phone}
            onChange={handleChange}
          />

          {message && <p className="message">{message}</p>}

          <button className="create-btn" type="submit">
            Sign In
          </button>
        </form>

        <Link to="/" className="register-btn">
          Register Now
        </Link>

        <p
          className="forgot"
          onClick={handleForgotPassword}
          style={{ cursor: "pointer", marginTop: "10px" }}
        >
          Forget Password?
        </p>

        <p className="terms">Copyright © 2025 AAROHINI</p>
      </div>

      <div id="recaptcha-container"></div>
    </div>
  );
}

export default Login;
