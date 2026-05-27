import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/SellerManage.css";

export default function SellerManage() {
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const email = localStorage.getItem("currentSellerEmail");

    if (!email) {
      setLoading(false);
      return;
    }

    fetch(`http://localhost:5002/api/sellers/${encodeURIComponent(email)}`)
      .then((res) => res.json())
      .then((data) => {
        setSeller(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p className="no-data">Loading seller data...</p>;
  if (!seller) return <p className="no-data">No seller data found</p>;

  return (
    <div className="seller-page">
      <div className="seller-header">
        <div>
          <h1>{seller.brandName}</h1>
          <p className="tagline">
            {seller.status === "approved"
              ? "Verified Seller"
              : "Verified Approval"}{" "}
            • Banasthali
          </p>
        </div>

        <div className="seller-actions">
          <button
            className="manage-btn"
            onClick={() => navigate("/seller/add-product")}
          >
            + Add Product
          </button>

          <button
            className="manage-btn secondary"
            onClick={() => navigate("/admin/manage-handicraft")}
          >
            Manage My Products
          </button>

          <button
            className="manage-btn"
            onClick={() => navigate("/seller/orders")}
          >
            View Orders
          </button>
        </div>
      </div>

      <div className="seller-grid">
        <div className="seller-card">
          <h2>Seller Information</h2>

          <div className="info-row">
            <span>Owner</span>
            <strong>{seller.name}</strong>
          </div>

          <div className="info-row">
            <span>Email</span>
            <strong>{seller.email}</strong>
          </div>

          <div className="info-row">
            <span>Phone</span>
            <strong>{seller.phone}</strong>
          </div>

          <div className="info-row">
            <span>Course</span>
            <strong>{seller.course}</strong>
          </div>

          <div className="info-row">
            <span>Smart ID</span>
            <strong>{seller.smartId}</strong>
          </div>

          <div className="info-row">
            <span>Hostel</span>
            <strong>{seller.hostel}</strong>
          </div>

          {/* ✅ FINAL EDIT BUTTON */}
          <div style={{ marginTop: "20px", textAlign: "right" }}>
            <button
              className="manage-btn"
              onClick={() =>
                navigate("/seller-profile", {
                  state: { seller, isEdit: true },
                })
              }
            >
              Edit Profile
            </button>
          </div>
        </div>

        <div className="seller-card highlight">
          <h2>Business Details</h2>

          <div className="info-row">
            <span>Category</span>
            <strong>{seller.objectType}</strong>
          </div>

          <h3>About Brand</h3>
          <p>{seller.aboutBrand}</p>
        </div>
      </div>
    </div>
  );
}