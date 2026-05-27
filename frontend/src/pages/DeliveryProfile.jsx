import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import "../styles/DeliveryProfile.css";

export default function DeliveryProfile() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const username = localStorage.getItem("deliveryUser");

        if (!username) {
          setLoading(false);
          return;
        }

        const q = query(
          collection(db, "deliveryAgents"),
          where("username", "==", username)
        );

        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          setData(snapshot.docs[0].data());
        }

        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // 🔥 LOGOUT FUNCTION
  const handleLogout = () => {
    localStorage.removeItem("deliveryUser");
    navigate("/delivery-login");
  };

  if (loading) {
    return <h2 style={{ textAlign: "center" }}>Loading profile...</h2>;
  }

  if (!data) {
    return <h2 style={{ textAlign: "center" }}>No Delivery Agent Data Found</h2>;
  }

  return (
    <div className="dashboard-wrapper">
      <div className="profile-container">
        <div className="profile-header">
          <h2>My Delivery Profile</h2>
          <p>Manage your delivery agent information</p>
        </div>

        <div className="profile-card">
          <ProfileRow label="Student Name" value={data.name} />
          <ProfileRow label="Course" value={data.course} />
          <ProfileRow label="Smart ID" value={data.smartId} />
          <ProfileRow label="Hostel" value={data.hostel} />
          <ProfileRow label="Room Number" value={data.room} />
          <ProfileRow label="Phone Number" value={data.phone} />
          <ProfileRow label="College Email" value={data.email} />

          <div className="action-buttons">
            <button
              className="primary-btn"
              onClick={() => navigate("/delivery-dashboard")}
            >
              🚚 Deliveries
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate("/delivery-slot")}
            >
              ⏰ Slot Selection
            </button>

            {/* 🔥 LOGOUT BUTTON ADDED */}
            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileRow({ label, value }) {
  return (
    <div className="profile-row">
      <span>{label}</span>
      <p>{value}</p>
    </div>
  );
}