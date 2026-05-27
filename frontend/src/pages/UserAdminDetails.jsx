import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/DeliveryProfile.css"; // reuse same UI

export default function UserAdminDetails() {
  const { id } = useParams(); // this will be the user's UID
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const ref = doc(db, "users", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setUser(snap.data());
      }

      setLoading(false);
    };

    fetchUser();
  }, [id]);

  if (loading) return <h2 style={{ textAlign: "center" }}>Loading...</h2>;
  if (!user) return <h2>No user found</h2>;

  return (
    <div className="dashboard-wrapper">
      <div className="profile-container">
        <div className="profile-header">
          <h2>User Details</h2>
          <p>Admin View</p>
        </div>

        <div className="profile-card">
          <ProfileRow label="Full Name" value={user.name || `${user.firstName} ${user.lastName}`} />
          <ProfileRow label="First Name" value={user.firstName} />
          <ProfileRow label="Last Name" value={user.lastName} />
          <ProfileRow label="Email" value={user.email} />
          <ProfileRow label="Phone Number" value={user.phone} />
          <ProfileRow label="Login Provider" value={user.provider} />
          <ProfileRow label="Role" value={user.role || "user"} />
          <ProfileRow label="Email Verified" value={user.emailVerified ? "Yes" : "No"} />
          <ProfileRow label="Account Status" value={user.isActive ? "Active" : "Inactive"} />
          <ProfileRow
            label="Account Created"
            value={user.createdAt?.toDate().toLocaleString()}
          />
          <ProfileRow
            label="Last Login"
            value={user.lastLogin?.toDate().toLocaleString()}
          />
        </div>
      </div>
    </div>
  );
}

function ProfileRow({ label, value }) {
  return (
    <div className="profile-row">
      <span>{label}</span>
      <p>{value || "—"}</p>
    </div>
  );
}