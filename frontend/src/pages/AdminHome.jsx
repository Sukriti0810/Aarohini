import { useNavigate } from "react-router-dom";
import "../styles/AdminHome.css";

export default function AdminHome() {
  const navigate = useNavigate();

  return (
    <div className="admin-home">
      <h1>📊 Admin Dashboard</h1>

      <div className="admin-grid">
        <div
          onClick={() => navigate("/admin/report")}
          className="admin-card"
        >
          👕 Products Analytics
        </div>

        <div onClick={() => navigate("/admin/sales")} className="admin-card">
          💰 Sales Report
        </div>

        <div
          onClick={() => navigate("/admin/manage-products")}
          className="admin-card"
        >
          📦 Manage Products
        </div>

        <div
          onClick={() => navigate("/admin/add-product")}
          className="admin-card"
        >
          ➕ Add Product
        </div>

        {/* <div
          onClick={() => navigate("/admin/add-order")}
          className="admin-card"
        >
          🧾 Add Order
        </div> */}

        {/* ✅ NEW: ADMIN ORDERS */}
        <div onClick={() => navigate("/admin/orders")} className="admin-card">
          📑 Admin Orders
        </div>

     
        <div onClick={() => navigate("/admin/sellers")} className="admin-card">
          Seller Details
        </div>

        <div
          onClick={() => navigate("/admin/job-applications")}
          className="admin-card"
        >
          Job Details
        </div>

        <div
          onClick={() => navigate("/admin/delivery-agents")}
          className="admin-card"
        >
          Delivery Agent Details
        </div>

        <div onClick={() => navigate("/admin/users")} className="admin-card">
          Customer Details
        </div>

        <div onClick={() => navigate("/admin/stats")} className="admin-card">
          Total Analytics
        </div>
      </div>
    </div>
  );
}