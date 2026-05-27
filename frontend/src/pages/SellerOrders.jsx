import { useEffect, useState } from "react";

import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  getDocs,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import "../styles/SellerOrders.css";

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const sellerId = localStorage.getItem("sellerDocId");

  useEffect(() => {
    if (!sellerId) return;

    const q = query(
      collection(db, "sellers", sellerId, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setOrders(data);
    });

    return () => unsubscribe();
  }, [sellerId]);

  const totalOrders = orders.reduce(
  (sum, o) => sum + (o.products ? o.products.length : 0),
  0
);
  const totalRevenue = orders.reduce(
  (sum, o) =>
    sum +
    (o.products || []).reduce((s, p) => s + (p.amount || 0), 0),
  0
);

  const handleStatusChange = async (o, product, newStatus) => {
  try {
    if (!o.products || !product) {
  console.log("❌ Missing product data");
  return;
}
    // 🔹 1. UPDATE SELLER
    const updatedProducts = o.products.map((p) => {
      if (String(p.productId) === String(product.productId)) {
        return {
          ...p,
          status: newStatus.toLowerCase(),
        };
      }
      return p;
    });

    const allDeliveredSeller = updatedProducts.every(
  (p) => p.status === "delivered"
);

await updateDoc(
  doc(db, "sellers", sellerId, "orders", o.id),
  {
    products: updatedProducts,
    status: allDeliveredSeller ? "delivered" : "pending",
  }
);

    // 🔹 2. UPDATE USER
    const userQuery = query(
      collection(db, "userOrders", o.userEmail.toLowerCase(), "orders"),
      where("orderId", "==", o.orderId)
    );

    const userSnap = await getDocs(userQuery);
    if (userSnap.empty) return;

    const userDoc = userSnap.docs[0];
    const userRef = doc(
      db,
      "userOrders",
      o.userEmail.toLowerCase(),
      "orders",
      userDoc.id
    );

    const userData = userDoc.data();
    if (!userData || !userData.products) {
  console.log("❌ Invalid user data");
  return;
}

    const updatedUserProducts = userData.products.map((p) => {
      if (String(p.id) === String(product.productId)) {
        return {
          ...p,
          deliveryStatus: newStatus.toLowerCase(),
        };
      }
      return p;
    });

    const allDelivered = updatedUserProducts.every(
      (p) => p.deliveryStatus === "delivered"
    );

    await updateDoc(userRef, {
      products: updatedUserProducts,
      status: allDelivered ? "delivered" : "pending",
    });

    // 🔹 3. UPDATE ADMIN
    const adminQuery = query(
      collection(db, "adminOrders"),
      where("orderId", "==", o.orderId)
    );

    const adminSnap = await getDocs(adminQuery);

    if (!adminSnap.empty) {
      const adminDoc = adminSnap.docs[0];
      const adminRef = doc(db, "adminOrders", adminDoc.id);
      const adminData = adminDoc.data();

      if (!adminData || !adminData.products) {
  console.log("❌ Invalid admin data");
  return;
}

      const updatedAdminProducts = adminData.products.map((p) => {
        if (String(p.id) === String(product.productId)){
          return {
            ...p,
            deliveryStatus: newStatus.toLowerCase(),
          };
        }
        return p;
      });

      const allDeliveredAdmin = updatedAdminProducts.every(
        (p) => p.deliveryStatus === "delivered"
      );

      await updateDoc(adminRef, {
        products: updatedAdminProducts,
        status: allDeliveredAdmin ? "delivered" : "pending",
      });
    }

  } catch (err) {
    console.error("Status update failed:", err);
  }
};

  return (
    <div className="seller-orders-page">
      <h1 className="dashboard-title">📦 Seller Dashboard</h1>

      {/* STATS */}
      <div className="stats-container">
        <div className="stat-card">
          <h3>Total Orders</h3>
          <p>{totalOrders}</p>
        </div>

        <div className="stat-card">
          <h3>Total Revenue</h3>
          <p>₹{totalRevenue}</p>
        </div>
      </div>

      {/* ORDERS */}
      <div className="orders-container">
        {orders.length === 0 ? (
          <p className="empty">No orders yet</p>
        ) : (
          orders.map((o) =>
  (o.products || []).map((p, i) => (
    <div key={i} className="order-card">

      {/* LEFT */}
      <div className="order-left">
        <img
          src={p.image || "https://via.placeholder.com/120"}
          className="order-image"
        />

        <div className="order-details">
          <h3 className="product-name">{p.productName}</h3>

          <p><span className="label">Qty:</span> {p.quantity}</p>
          <p><span className="label">Customer:</span> {o.userName}</p>
          <p><span className="label">Phone:</span> {o.address?.phone}</p>
          <p><span className="label">Hostel:</span> {o.address?.hostel}</p>
          <p><span className="label">Room No:</span> {o.address?.roomNo}</p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="order-right">
        <p className="amount">₹{p.amount}</p>

        <span className={`status ${p.status}`}>
          {p.status}
        </span>

        <select
          value={p.status}
          onChange={(e) =>
            handleStatusChange(o, p, e.target.value)
          }
        >
          <option value="pending">Pending</option>
          <option value="packed">Packed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
        </select>
      </div>

    </div>
  ))
)
        )}
      </div>
    </div>
  );
}