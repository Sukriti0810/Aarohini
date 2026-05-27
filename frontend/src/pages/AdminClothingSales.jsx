import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import "../styles/AdminClothingSales.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function AdminClothingSales() {
  const [summary, setSummary] = useState({});
  const [categories, setCategories] = useState({});
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ---------------- LOAD DASHBOARD DATA ----------------
  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const sRes = await fetch("http://localhost:5002/api/reports/dashboard/summary");
      const cRes = await fetch("http://localhost:5002/api/reports/charts/category-sales");
      const tRes = await fetch("http://localhost:5002/api/reports/charts/top-products");

      if (!sRes.ok || !cRes.ok || !tRes.ok) {
        throw new Error("API failed");
      }

      const s = await sRes.json();
      const c = await cRes.json();
      const t = await tRes.json();

      setSummary(s.summary || {});
      setCategories(c || {});
      setTopProducts(Array.isArray(t) ? t : []);
    } catch (err) {
      console.error("Dashboard load error:", err);
      alert("Failed to load dashboard data");
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <div className="spinner"></div>
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  // ----------------- CHART DATA -----------------

  const categoryChart = {
    labels: Object.keys(categories),
    datasets: [
      {
        data: Object.values(categories),
        backgroundColor: ["#3b82f6", "#f59e0b", "#10b981", "#ef4444"],
        borderColor: "#fff",
        borderWidth: 1,
      }
    ]
  };

  const topProductsChart = {
    labels: topProducts.map(p => p[0]),
    datasets: [
      {
        label: "Units Sold",
        data: topProducts.map(p => p[1]),
        backgroundColor: "#6366f1",
        borderRadius: 6,
      }
    ]
  };

  // ----------------- UI -----------------
  return (
    <div className="admin-clothing-sales-container">
      <h1>📊 Sales Dashboard</h1>

      {/* KPI CARDS */}
      <div className="kpi-cards">
        <Card title="Total Orders" value={summary.totalOrders || 0} />
        <Card title="Total Sales" value={`₹${summary.totalSales || 0}`} />
        <Card title="Items Sold" value={summary.totalItems || 0} />
        <Card title="Avg Order Value" value={`₹${summary.avgOrderValue || 0}`} />
      </div>

      {/* CHARTS (ONLY 2) */}
      <div className="charts-grid">
        <div className="chart-box">
          <h3>🥧 Category Sales</h3>
          <Pie data={categoryChart} />
        </div>

        <div className="chart-box">
          <h3>🏆 Top Products</h3>
          <Bar data={topProductsChart} />
        </div>
      </div>
    </div>
  );
}

// ---------------- CARD COMPONENT ----------------
function Card({ title, value }) {
  return (
    <div className="kpi-card">
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  );
}
