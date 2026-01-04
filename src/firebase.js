// Firebase core
import { initializeApp } from "firebase/app";

// Firebase Authentication
import { getAuth } from "firebase/auth";

// (Optional) Analytics
import { getAnalytics } from "firebase/analytics";

// 🔥 Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBhoWNlp5jmuQ7MxMnxlQQiSoNNyVS3ngQ",
  authDomain: "aarohinii.firebaseapp.com",
  projectId: "aarohinii",
  storageBucket: "aarohinii.firebasestorage.app",
  messagingSenderId: "223711173354",
  appId: "1:223711173354:web:8f437bdb78f75ccfdd5593",
  measurementId: "G-QHNTMFPELM",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Firebase Auth (USED IN LOGIN / SIGNUP)
export const auth = getAuth(app);

// Optional: Analytics (safe to keep)
export const analytics = getAnalytics(app);
