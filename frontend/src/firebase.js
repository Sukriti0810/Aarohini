// Firebase core
import { initializeApp } from "firebase/app";
// Firebase services
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
// 🔥 Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBhoWNlp5jmuQ7MxMnxlQQiSoNNyVS3ngQ",
  authDomain: "aarohinii.firebaseapp.com",
  projectId: "aarohinii",
  storageBucket: "aarohinii.appspot.com",
  messagingSenderId: "223711173354",
  appId: "1:223711173354:web:8f437bdb78f75ccfdd5593",
  measurementId: "G-QHNTMFPELM",
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);
// ✅ Optional: default export if needed
export default app;