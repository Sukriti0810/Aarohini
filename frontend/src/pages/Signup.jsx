import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Signup.css";

import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  signOut,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

function Signup() {
  const navigate = useNavigate();
  const emailInputRef = useRef(null);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ================= EMAIL SIGNUP =================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const { firstName, lastName, email, password, confirmPassword } = form;

    if (!email.endsWith("@banasthali.in")) {
      setErrorMessage("❌ Only Banasthali email ID is allowed");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("❌ Passwords do not match");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      await sendEmailVerification(userCredential.user);

      await setDoc(doc(db, "users", email), {
        firstName,
        lastName,
        email,
        provider: "email",
        emailVerified: false,
        createdAt: serverTimestamp(),
      });

      setSuccessMessage(
        "✅ Account created successfully! Please verify your email, then login.",
      );

      // ✅ ONLY REQUIRED FIX
      await signOut(auth);

      setTimeout(() => navigate("/login"), 5000);
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        setErrorMessage("❌ This email is already registered. Please login.");
      } else {
        setErrorMessage("❌ Signup failed. Please try again.");
      }
    }
  };

  // ================= GOOGLE SIGNUP =================
  const handleGoogleSignup = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      if (!result.user) return;

      const email = result.user.email;

      if (!email.endsWith("@banasthali.in")) {
        setErrorMessage("❌ Only Banasthali Google accounts allowed");
        await result.user.delete();
        return;
      }

      const [firstName = "", lastName = ""] =
        result.user.displayName?.split(" ") || [];

      await setDoc(doc(db, "users", email), {
        firstName,
        lastName,
        email,
        provider: "google",
        emailVerified: true,
        createdAt: serverTimestamp(),
      });

      setSuccessMessage("✅ Google signup successful! Please login.");

      // ✅ ONLY REQUIRED FIX
      await signOut(auth);

      setTimeout(() => navigate("/login"), 5000);
    } catch (error) {
      if (
        error.code === "auth/popup-closed-by-user" ||
        error.code === "auth/cancelled-popup-request"
      ) {
        return;
      }

      setErrorMessage("❌ Google signup failed. Please try again.");
    }
  };

  // ================= EMAIL BUTTON =================
  const handleEmailSignup = () => {
    document
      .getElementById("email-form")
      .scrollIntoView({ behavior: "smooth" });
    setTimeout(() => emailInputRef.current?.focus(), 400);
  };

  return (
    <div className="signup-wrapper">
      <div className="right-form">
        <h2>Create Account</h2>

        <div className="social-row">
          <button className="google-btn" onClick={handleGoogleSignup}>
            <img src="Google.svg" alt="Google" className="google-icon" />
            Sign up with Google
          </button>

          <button className="social-btn email-btn" onClick={handleEmailSignup}>
            <img src="Mail.webp" alt="Email" className="social-icon" />
            Sign up with Email
          </button>
        </div>

        <div className="or">— OR —</div>

        <form id="email-form" onSubmit={handleSubmit}>
          <div className="row">
            <input
              name="firstName"
              placeholder="First Name"
              onChange={handleChange}
              required
            />
            <input
              name="lastName"
              placeholder="Last Name"
              onChange={handleChange}
              required
            />
          </div>

          <div className="row">
            <input
              ref={emailInputRef}
              type="email"
              name="email"
              placeholder="Email Address"
              onChange={handleChange}
              required
            />
          </div>

          <div className="row password-row">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              onChange={handleChange}
              required
            />
            <span
              className="eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁‍🗨"}
            </span>
          </div>

          <div className="row password-row">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              onChange={handleChange}
              required
            />
            <span
              className="eye-icon"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "🙈" : "👁‍🗨"}
            </span>
          </div>

          {errorMessage && <p className="message error">{errorMessage}</p>}
          {successMessage && (
            <p className="message success">{successMessage}</p>
          )}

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
    </div>
  );
}

export default Signup;