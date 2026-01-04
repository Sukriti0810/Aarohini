import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import "../styles/Signup.css";

// 🔥 Firebase imports
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  sendEmailVerification,
} from "firebase/auth";

function Signup() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const phoneInputRef = useRef(null);
  const emailInputRef = useRef(null);

  // ---------- INPUT CHANGE ----------
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ---------- EMAIL SIGNUP ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const { email, password, confirmPassword } = form;

    if (!email.endsWith("@banasthali.in")) {
      setMessage("❌ Only Banasthali email ID is allowed");
      return;
    }

    if (!email || !password || !confirmPassword) {
      setMessage("❌ Email & Password required");
      return;
    }

    if (password.length < 6) {
      setMessage("❌ Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("❌ Passwords do not match");
      return;
    }

    try {
      // ---------- FIREBASE SIGNUP ----------
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // 📩 Email verification
      await sendEmailVerification(userCredential.user);

      // ---------- BACKEND SAVE ----------
      await fetch("http://localhost:5000/api/auth/saveUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: userCredential.user.uid,
          name: form.firstName + " " + form.lastName,
          email: userCredential.user.email,
          phone: form.phone,
        }),
      });

      setMessage(
        "✅ Account created! Please verify your Banasthali email before login."
      );
    } catch (error) {
      setMessage("❌ " + error.message);
    }
  };

  // ---------- GOOGLE SIGNUP ----------
  const handleGoogleSignup = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const userEmail = result.user.email;

      if (!userEmail.endsWith("@banasthali.in")) {
        alert("❌ Only Banasthali Google accounts are allowed");
        await result.user.delete();
        await auth.signOut();
        return;
      }

      // ---------- BACKEND SAVE ----------
      await fetch("http://localhost:5000/api/auth/saveUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: result.user.uid,
          name: result.user.displayName,
          email: result.user.email,
          phone: form.phone,
        }),
      });

      alert("✅ Banasthali Google Sign-In Successful");
    } catch (error) {
      alert("❌ " + error.message);
    }
  };

  // ---------- EMAIL BUTTON ----------
  const handleEmailSignup = () => {
    document.getElementById("email-form").scrollIntoView({
      behavior: "smooth",
    });

    setTimeout(() => {
      emailInputRef.current?.focus();
      if (!form.email) {
        setMessage("📧 Please enter your Banasthali email");
      } else {
        setMessage("");
      }
    }, 400);
  };

  // ---------- reCAPTCHA SETUP ----------
  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        "recaptcha-container",
        { size: "invisible" },
        auth
      );
    }
  };

  // ---------- PHONE OTP SEND ----------
  const handlePhoneSignup = async () => {
    const phoneNumber = form.phone;

    if (!phoneNumber) {
      phoneInputRef.current?.focus();
      setMessage("📱 Please enter phone number");
      return;
    }

    try {
      setupRecaptcha();
      const appVerifier = window.recaptchaVerifier;

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        "+91" + phoneNumber,
        appVerifier
      );

      window.confirmationResult = confirmationResult;
      alert("✅ OTP sent to your phone");
    } catch (error) {
      alert("❌ " + error.message);
    }
  };

  // ---------- OTP VERIFY ----------
  const verifyOTP = async () => {
    const otp = prompt("Enter OTP");
    if (!otp) return;

    try {
      const userCredential = await window.confirmationResult.confirm(otp);

      // ---------- BACKEND SAVE ----------
      await fetch("http://localhost:5000/api/auth/saveUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: userCredential.user.uid, // Correct Firebase UID
          name: form.firstName + " " + form.lastName,
          email: form.email,
          phone: form.phone,
        }),
      });

      alert("✅ Phone number verified & account created");
    } catch (error) {
      alert("❌ Invalid OTP");
    }
  };

  return (
    <div className="signup-wrapper">
      <div
        className="left-image"
        style={{ backgroundImage: "url('/img.png')" }}
      ></div>

      <div className="right-form">
        <div className="logo">
          <img src="/logo.png" alt="Aarohini Logo" className="logo-img" />
        </div>

        <h2>Create Account</h2>

        <div className="social-row">
          <button
            type="button"
            className="google-btn"
            onClick={handleGoogleSignup}
          >
            <img src="Google.svg" alt="Google Logo" className="google-icon" />
            Sign up with Google
          </button>

          <button
            type="button"
            className="social-btn email-btn"
            onClick={handleEmailSignup}
          >
            <img src="Mail.webp" alt="Email Icon" className="social-icon" />
            Sign up with Email
          </button>
        </div>

        <div className="phone-otp-row">
          <button
            type="button"
            className="social-btn phone-btn"
            onClick={handlePhoneSignup}
          >
            <img src="Phone.jpeg" alt="Phone Icon" className="social-icon1" />
            Sign up with Phone No
          </button>

          <button
            type="button"
            className="social-btn otp-btn"
            onClick={verifyOTP}
          >
            Verify OTP
          </button>
        </div>

        <div className="or">— OR —</div>

        <form id="email-form" onSubmit={handleSubmit}>
          <div className="row">
            <input
              name="firstName"
              placeholder="First Name"
              value={form.firstName}
              onChange={handleChange}
            />
            <input
              name="lastName"
              placeholder="Last Name"
              value={form.lastName}
              onChange={handleChange}
            />
          </div>

          <div className="row">
            <input
              ref={emailInputRef}
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
            <input
              ref={phoneInputRef}
              name="phone"
              placeholder="Phone Number"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="row">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </div>

          {message && <p className="message">{message}</p>}

          <button className="create-btn" type="submit">
            Create Account
          </button>
        </form>

        <p className="login-text">
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#6a5acd", fontWeight: "600" }}>
            Login
          </Link>
        </p>

        <p className="terms">AAROHINI Terms & Conditions</p>
      </div>

      <div id="recaptcha-container"></div>
    </div>
  );
}

export default Signup;
