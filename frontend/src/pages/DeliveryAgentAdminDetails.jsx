import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/DeliveryProfile.css"; // reuse existing delivery profile UI

export default function DeliveryAgentAdminDetails() {
  const { id } = useParams();
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgent = async () => {
      const ref = doc(db, "deliveryAgents", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setAgent(snap.data());
      }

      setLoading(false);
    };

    fetchAgent();
  }, [id]);

  if (loading) return <h2 style={{ textAlign: "center" }}>Loading...</h2>;
  if (!agent) return <h2>No agent found</h2>;

  return (
    <div className="dashboard-wrapper">
      <div className="profile-container">
        <div className="profile-header">
          <h2>Delivery Agent Details</h2>
          <p>Admin View</p>
        </div>

        <div className="profile-card">
          <ProfileRow label="Student Name" value={agent.name} />
          <ProfileRow label="Course" value={agent.course} />
          <ProfileRow label="Smart ID" value={agent.smartId} />
          <ProfileRow label="Hostel" value={agent.hostel} />
          <ProfileRow label="Room Number" value={agent.room} />
          <ProfileRow label="Phone Number" value={agent.phone} />
          <ProfileRow label="College Email" value={agent.email} />
          <ProfileRow label="Payment Mode" value={agent.paymentMode} />
          <ProfileRow
            label="Status"
            value={agent.isActive ? "Active" : "Inactive"}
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
      <p>{value}</p>
    </div>
  );
}