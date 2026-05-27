import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/SellerDashboard.css"; // reuse same admin table style

export default function DeliveryAgentAdminDashboard() {
  const [agents, setAgents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAgents = async () => {
      const snapshot = await getDocs(collection(db, "deliveryAgents"));
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setAgents(list);
    };

    fetchAgents();
  }, []);

  return (
    <div className="seller-dashboard-wrapper">
      <div className="seller-dashboard-card">
        <h2 className="dashboard-title">Delivery Agents 🚚</h2>
        <p className="dashboard-subtitle">All registered delivery agents</p>

        <table className="seller-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Course</th>
              <th>Smart ID</th>
              <th>Hostel</th>
              <th>Room</th>
              <th>Phone</th>
              <th>Email</th>
            </tr>
          </thead>

          <tbody>
            {agents.map((a) => (
              <tr key={a.id}>
                <td
                  className="clickable"
                  onClick={() =>
                    navigate(`/admin/delivery-agent/${a.id}`)
                  }
                >
                  {a.name}
                </td>
                <td>{a.course}</td>
                <td className="clickable"
                  onClick={() =>
                    navigate(`/admin/delivery-agent/${a.id}`)
                  }
                >
                  {a.smartId}
                </td>
                <td>{a.hostel}</td>
                <td>{a.room}</td>
                <td>{a.phone}</td>
                <td>{a.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}