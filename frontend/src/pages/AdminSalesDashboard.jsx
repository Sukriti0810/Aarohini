import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Tooltip, Legend
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import "../styles/AdminClothingSales.css";
ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Tooltip, Legend
);

export default function AdminSalesDashboard() {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState({});
  const [categories, setCategories] = useState({});
  const [topProducts, setTopProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  // ---------------- LOAD DASHBOARD DATA ----------------
  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const s = await fetch("http://localhost:5002/api/reports/dashboard/summary").then(r => r.json());
      const m = await fetch("http://localhost:5002/api/reports/charts/monthly-sales").then(r => r.json());
      const c = await fetch("http://localhost:5002/api/reports/charts/category-sales").then(r => r.json());
      const t = await fetch("http://localhost:5002/api/reports/charts/top-products").then(r => r.json());

      setSummary(s.summary);
      setMonthly(m);
      setCategories(c);
      setTopProducts(t);
      setLoading(false);
    } catch (err) {
      console.error(err);
      alert("Failed to load dashboard data");
    }
  };

  if (loading) return <h2>Loading dashboard...</h2>;

  // ----------------- CHART DATA -----------------

  const monthlyChart = {
    labels: Object.keys(monthly),
    datasets: [
      {
        label: "Sales ₹",
        data: Object.values(monthly),
        fill: false,
        tension: 0.3
      }
    ]
  };

  const categoryChart = {
    labels: Object.keys(categories),
    datasets: [
      {
        data: Object.values(categories)
      }
    ]
  };

  const topProductsChart = {
    labels: topProducts.map(p => p[0]),
    datasets: [
      {
        label: "Units Sold",
        data: topProducts.map(p => p[1])
      }
    ]
  };

  // ----------------- UI -----------------

  return (
    <div style={{ padding: 30 }}>
      <h1>📊 Admin Analytics Dashboard</h1>

      {/* KPI CARDS */}
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        <Card title="Total Orders" value={summary.totalOrders} />
        <Card title="Total Sales" value={"₹" + summary.totalSales} />
        <Card title="Items Sold" value={summary.totalItems} />
        <Card title="Avg Order" value={"₹" + summary.avgOrderValue} />
      </div>

      {/* CHARTS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 40 }}>
        <div>
          <h3>📈 Monthly Sales</h3>
          <Line data={monthlyChart} />
        </div>

        <div>
          <h3>🥧 Category Sales</h3>
          <Pie data={categoryChart} />
        </div>

        <div>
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
    <div style={{
      background: "white",
      padding: 20,
      borderRadius: 12,
      minWidth: 180,
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    }}>
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  );
}