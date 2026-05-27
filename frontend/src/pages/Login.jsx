import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Login.css";

import { auth, db } from "../firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
} from "firebase/auth";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";

// ✅ ADDED
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // ✅ ADDED
  const { loadCart } = useCart();
  const { loadWishlist } = useWishlist();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ---------- EMAIL LOGIN ----------
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    const userRef = doc(db, "users", form.email);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      setMessage("❌ No account found. Please sign up first.");
      return;
    }

    if (snap.data().provider === "google") {
      setMessage("❌ You used Google to sign up. Please sign in with Google.");
      return;
    }

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        form.email,
        form.password,
      );

      await result.user.reload();

      if (!result.user.emailVerified) {
        setMessage(
          "❌ Your email is not verified yet. Please verify your email and try again.",
        );
        return;
      }

      await updateDoc(userRef, {
        emailVerified: true,
        lastLogin: serverTimestamp(),
      });

      // ✅ STORE USER
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: result.user.email,
        }),
      );

      loadCart();
      loadWishlist();
      window.dispatchEvent(new Event("userChanged"));
      navigate("/");
    } catch (error) {
      if (
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        setMessage("❌ Incorrect email or password.");
      } else {
        setMessage("❌ Login failed. Please try again.");
      }
    }
  };

  // ---------- RESEND VERIFICATION ----------
  const resendVerification = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
      setMessage("✅ Verification email resent. Check spam folder.");
    }
  };

  // ---------- GOOGLE LOGIN ----------
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const email = result.user.email;

      if (!email.endsWith("@banasthali.in")) {
        await result.user.delete();
        setMessage("❌ Only Banasthali Google accounts allowed");
        return;
      }

      const userRef = doc(db, "users", email);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        await result.user.delete();
        setMessage("❌ Please sign up first before logging in.");
        return;
      }

      await updateDoc(userRef, {
        lastLogin: serverTimestamp(),
      });

      // ✅ STORE USER
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: result.user.email,
        }),
      );

      // ✅ IMPORTANT FIX (LOAD USER DATA)
      loadCart();
      loadWishlist();

      navigate("/");
    } catch (error) {
      setMessage("❌ Google login failed. Please try again.");
    }
  };

  // ---------- FORGOT PASSWORD ----------
  const handleForgotPassword = async () => {
    if (!form.email) {
      setMessage("❌ Please enter your email first.");
      return;
    }
    await sendPasswordResetEmail(auth, form.email);
    setMessage("✅ Password reset email sent.");
  };

  return (
    <div className="signup-wrapper">
      <div className="center-form">
        <h2>Sign In To AAROHINI</h2>

        <div className="social-row">
          <button className="google-btn" onClick={handleGoogleLogin}>
            <img src="Google.svg" alt="Google" className="google-icon" />
            Sign in with Google
          </button>
        </div>

        <div className="or">— OR —</div>

        <form onSubmit={handleLogin}>
          <input
            name="email"
            placeholder="Email"
            onChange={handleChange}
            required
          />

          <div className="password-row">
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

          {message && <p className="message">{message}</p>}

          {message.includes("verify") && (
            <p onClick={resendVerification} className="resend-verification">
              Resend verification email
            </p>
          )}

          <button className="create-btn" type="submit">
            Sign In
          </button>
        </form>

        <Link to="/signup" className="register-btn">
          Register Now
        </Link>

        <p
          className="forgot"
          onClick={handleForgotPassword}
          style={{ cursor: "pointer", marginTop: "10px" }}
        >
          Forgot Password?
        </p>

        <Link to="/admin-auth" className="admin-access">
          Access as Admin
        </Link>

        <p className="terms">Copyright © 2025 AAROHINI</p>
      </div>
    </div>
  );
}

export default Login;