import { useEffect, useState } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";
import "../styles/AdminReport.css";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function AdminSalesReport() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    clothing: { totalOrders: 0, totalRevenue: 0 },
    handicraft: { totalOrders: 0, totalRevenue: 0 },
  });

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const res = await fetch("http://localhost:5002/api/admin-sales/sales-report");
      const result = await res.json();
      setData({
        clothing: result.clothing,
        handicraft: result.handicraft,
      });
    } catch (err) {
      console.error("Error fetching sales report:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <h2>Loading Sales Report...</h2>;

  const pieData = {
    labels: ["Clothing", "Handicraft"],
    datasets: [
      {
        data: [data.clothing.totalRevenue, data.handicraft.totalRevenue],
        backgroundColor: ["#FF6384", "#36A2EB"],
      },
    ],
  };

  return (
    <div className="admin-report-container">
      <h1>Admin Sales Report</h1>

      <div className="summary-cards">
        <Card title="Clothing Orders" value={data.clothing.totalOrders} />
        <Card title="Clothing Revenue" value={"₹" + data.clothing.totalRevenue} />
        <Card title="Handicraft Orders" value={data.handicraft.totalOrders} />
        <Card title="Handicraft Revenue" value={"₹" + data.handicraft.totalRevenue} />
      </div>

      <div className="charts">
        <div className="pie-chart">
          <h3>Category Revenue Distribution</h3>
          <Pie data={pieData} />
        </div>
      </div>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="summary-card">
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  );
}