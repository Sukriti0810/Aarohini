import { Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase";

function ProtectedRoute({ children }) {
  const [user, loading] = useAuthState(auth);

  if (loading) return <h2>Loading...</h2>;

  // ❌ Not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Google users are already verified by Firebase
  const isGoogleUser =
    user.providerData?.some(
      (p) => p.providerId === "google.com"
    );

  // ❌ Email/password but not verified
  if (!user.emailVerified && !isGoogleUser) {
    return (
      <div style={{ padding: 40 }}>
        <h2>📧 Please verify your email first</h2>
        <p>Check your inbox and verify your account.</p>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
