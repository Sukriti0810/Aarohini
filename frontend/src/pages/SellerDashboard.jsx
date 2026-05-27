import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import "../styles/SellerDashboard.css";

export default function SellerDashboard() {
  const [sellers, setSellers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSellers = async () => {
      const snapshot = await getDocs(collection(db, "sellers"));
      setSellers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    fetchSellers();
  }, []);


  return (
    <div className="seller-dashboard-page">
      <div className="seller-dashboard-card">

        <h1 className="dashboard-title">
          Seller Dashboard <span>🛍️</span>
        </h1>
        <p className="dashboard-subtitle">All registered sellers</p>

        <table className="seller-table">
          <thead>
            <tr>
              <th>Brand Name</th>
              <th>Owner</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Category</th>
              <th>Course</th>
              <th>Smart ID</th>
              <th>Hostel</th>
            </tr>
          </thead>

          <tbody>
            {sellers.map(s => (
              <tr key={s.id}>
                <td
                  className="clickable"
                  onClick={() => navigate(`/seller/${s.id}`)}
                >
                  {s.brandName}
                </td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.phone}</td>
                <td>{s.objectType}</td>
                <td>{s.course}</td>
                <td>{s.smartId}</td>
                <td>{s.hostel}</td>
              
              </tr>
            ))}
          </tbody>
        </table>

      </div>
    </div>
  );
}