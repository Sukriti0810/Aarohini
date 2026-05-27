import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    sellers: 0,
    products: 0
  });

  // 🔹 Load stats from backend (auto refresh every 5 sec)
  useEffect(() => {
    const load = () => {
      fetch("http://localhost:5001/api/stats/overview")
        .then((res) => res.json())
        .then((data) => setStats(data))
        .catch((err) => console.error("Error loading stats:", err));
    };

    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🔹 PDF Download function
  const downloadPDF = async () => {
    const element = document.getElementById("report-content");
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("Aarohini_Report.pdf");
  };

  // 🔹 Data for chart (REAL DATA)
  const chartData = [
    { name: "Users", value: stats.users },
    { name: "Sellers", value: stats.sellers },
    { name: "Products", value: stats.products }
  ];

  return (
    <div id="report-content" style={{ padding: "20px" }}>
      <h1>📊 Admin Dashboard</h1>

      {/* PDF Button */}
      <button
        onClick={downloadPDF}
        style={{
          padding: "10px 15px",
          marginBottom: "20px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        📄 Download Report as PDF
      </button>

      {/* Summary Numbers */}
      <div style={{ marginBottom: "30px" }}>
        <h2>Summary</h2>
        <p>👤 Total Users: {stats.users}</p>
        <p>🏪 Total Sellers: {stats.sellers}</p>
        <p>📦 Total Products: {stats.products}</p>
      </div>

      {/* Chart */}
      <h2>📈 Data Chart</h2>

      <BarChart width={600} height={300} data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="value" fill="#4f46e5" />
      </BarChart>
    </div>
  );
}

export default AdminDashboard;