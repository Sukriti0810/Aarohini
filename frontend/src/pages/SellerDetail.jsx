import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/SellerDetail.css";

export default function SellerDetail() {
  const { sellerId } = useParams();
  const navigate = useNavigate();

  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sellerId) return;

    const fetchSellerData = async () => {
      try {
        const sellerRef = doc(db, "sellers", sellerId); // ✅ changed to sellers
        const sellerSnap = await getDoc(sellerRef);

        if (!sellerSnap.exists()) {
          setLoading(false);
          return;
        }

        const sellerData = { id: sellerSnap.id, ...sellerSnap.data() };
        setSeller(sellerData);
      } catch (err) {
        console.error("Error loading seller details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSellerData();
  }, [sellerId]);

  if (loading) return <p className="loading">Loading...</p>;
  if (!seller) return <p>Seller not found</p>;

  return (
    <div className="seller-detail-page">

      <div className="seller-info-card">
        <h2>{seller.brandName}</h2>

        <div className="info-row"><span>Owner</span><b>{seller.name}</b></div>
        <div className="info-row"><span>Email</span><b>{seller.email}</b></div>
        <div className="info-row"><span>Phone</span><b>{seller.phone}</b></div>
        <div className="info-row"><span>Category</span><b>{seller.objectType}</b></div>
        <div className="info-row"><span>Course</span><b>{seller.course}</b></div>
        <div className="info-row"><span>Smart ID</span><b>{seller.smartId}</b></div>
        <div className="info-row"><span>Hostel</span><b>{seller.hostel}</b></div>

        <div className="about-brand">
          <h4>About Brand</h4>
          <p>{seller.aboutBrand}</p>
        </div>

        {/* ✅ PRODUCTS BUTTON */}
        <button
          className="products-btn"
         onClick={() => navigate(`/sellers/${sellerId}`)}
        >
          View Products
        </button>

      </div>

    </div>
  );
}