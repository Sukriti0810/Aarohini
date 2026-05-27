import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import "../styles/AdminStats.css";

export default function AdminStats() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    users: 0,
    sellers: 0,
    delivery: 0,
    jobs: 0,
    clothingProducts: 0,
    handicraft: 0,
    totalProducts: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllStats = async () => {
      try {
        // Total users
        const usersSnap = await getDocs(collection(db, "users"));

        // Total sellers (from 'sellers' collection)
        const sellersSnap = await getDocs(collection(db, "sellers"));
        const sellerCount = sellersSnap.size; // count all documents in 'sellers'

        // Delivery Agents
        const deliverySnap = await getDocs(collection(db, "deliveryAgents"));

        // Job Applications
        const jobSnap = await getDocs(collection(db, "jobapply"));

        // Clothing Products
        const clothingSnap = await getDocs(collection(db, "products"));

        // Handicraft Products
        const handicraftRes = await fetch("http://localhost:5002/api/Handicraft");
        const handicraftData = await handicraftRes.json();

        setStats({
          users: usersSnap.size,
          sellers: sellerCount,
          delivery: deliverySnap.size,
          jobs: jobSnap.size,
          clothingProducts: clothingSnap.size,
          handicraft: handicraftData.length,
          totalProducts: clothingSnap.size + handicraftData.length,
        });
      } catch (err) {
        console.error("Error loading stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllStats();
  }, []);

  if (loading) {
    return <h2 style={{ textAlign: "center" }}>Loading analytics...</h2>;
  }

  return (
    <div className="admin-stats-page">
      <h1>📊 Platform Analytics</h1>

      <div className="stats-grid">
        <StatCard title="Total Customers" value={stats.users} icon="👤" onClick={() => navigate("/admin/users")} />
        <StatCard title="Total Sellers" value={stats.sellers} icon="🏪" onClick={() => navigate("/admin/sellers")} />
        <StatCard title="Delivery Agents" value={stats.delivery} icon="🚚" onClick={() => navigate("/admin/delivery-agents")} />
        <StatCard title="Job Applications" value={stats.jobs} icon="💼" onClick={() => navigate("/admin/job-applications")} />
        <StatCard title="Clothing Products" value={stats.clothingProducts} icon="👕" onClick={() => navigate("/?section=clothing")} />
        <StatCard title="Handicraft Products" value={stats.handicraft} icon="👜" onClick={() => navigate("/?section=handicraft")} />
        <StatCard title="Total Products" value={stats.totalProducts} icon="📦" />
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, onClick }) {
  return (
    <div className="stat-card clickable" onClick={onClick}>
      <div className="stat-icon">{icon}</div>
      <h3>{value}</h3>
      <p>{title}</p>
    </div>
  );
}