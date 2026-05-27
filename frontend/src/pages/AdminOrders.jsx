import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/AdminOrders.css";

export default function AdminOrders() {
  const [buyers, setBuyers] = useState([]);
  const [expandedUser, setExpandedUser] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleRefund = async (order, item) => {
    try {
      if (!order.paymentId) {
        alert("❌ Cannot refund: paymentId missing for this order");
        return;
      }

      await fetch("http://localhost:5002/api/payment/refund", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentId: order.paymentId,
          amount: item.price * item.quantity,
          orderId: order.id || order.orderId,
          productId: item.id,
          userEmail: order.userEmail,
          reason: item.returnReason || "",
        }),
      });

      alert("Refund successful");
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        // ✅ STEP 1: GET CLOTHING ORDER IDS
        const adminSnap = await getDocs(collection(db, "adminOrders"));

        const clothingOrderIds = new Set(
  adminSnap.docs.map((doc) => doc.data().orderId || doc.id),
);

        // ✅ STEP 2: FETCH USERS
        const usersSnap = await getDocs(collection(db, "users"));

        let allUsers = [];

        for (const userDoc of usersSnap.docs) {
          const userEmail = userDoc.id;
          const userData = userDoc.data();

          if (!userEmail) continue;

          const ordersSnap = await getDocs(
            collection(db, "userOrders", userEmail, "orders"),
          );

          let orders = ordersSnap.docs
            .map((doc) => ({
              id: doc.id,
              ...doc.data(),
              userEmail: userEmail,
            }))
            // ✅ STRICT MATCH FIX
            .filter(
  (order) => order.userEmail === userEmail
);

          if (orders.length === 0) continue;

          // ✅ PROFILE DATA ONLY (FINAL FIX)
          const name =
            `${userData.firstName || ""} ${userData.lastName || ""}`.trim() ||
            "—";

          const phone =
            userData.phone !== undefined && userData.phone !== null
              ? userData.phone
              : "—";

          allUsers.push({
            name,
            email: userEmail,
            phone,
            orders,
          });
        }

        setBuyers(allUsers);
      } catch (err) {
        console.error("🔥 ERROR:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
    const interval = setInterval(fetchAllData, 8000);

    return () => clearInterval(interval);
  }, []);

  if (loading) return <h2 style={{ padding: "30px" }}>Loading...</h2>;

  return (
    <div className="admin-orders-container">
      <h2>All Buyers Orders</h2>

      <div className="table-header">
        <span>Name</span>
        <span>Email</span>
        <span>Phone</span>
        <span>Total Orders</span>
        <span>Action</span>
      </div>

      {buyers.map((user, index) => (
        <div key={index} className="user-row">
          <span>{user.name}</span>
          <span>{user.email}</span>
          <span>{user.phone}</span>
          <span>{user.orders.length}</span>

          <button
            className="view-btn"
            onClick={() =>
              setExpandedUser(expandedUser === user.email ? null : user.email)
            }
          >
            View Orders ({user.orders.length})
          </button>
            
          {expandedUser === user.email && (
            <div className="orders-dropdown">              {user.orders.map((order) => {
                

                const orderName =
                  order.name ||
                  order.address?.name ||
                  order.shippingAddress?.name ||
                  "—";

                const orderPhone =
                  order.phone ||
                  order.address?.phone ||
                  order.shippingAddress?.phone ||
                  order.altPhone ||
                  "—";

                const allDelivered = order.products?.every(
  (p) =>
    p.deliveryStatus === "delivered" ||
    p.deliveryStatus === "cancelled"
);
const allCancelled = order.products?.every(
  (p) => p.deliveryStatus === "cancelled"
);

const statusText = allCancelled
  ? "Cancelled"
  : allDelivered
  ? "Delivered"
  : "Pending";

                const statusClass = statusText.toLowerCase().includes("deliver")
                  ? "delivered"
                  : statusText.toLowerCase().includes("cancel")
                    ? "cancelled"
                    : "pending";

                return (
                  <div key={order.id} className="order-card">
                    <div
                      className="order-header-main"
                      onClick={() =>
                        setExpandedOrder(
                          expandedOrder === order.id ? null : order.id,
                        )
                      }
                    >
                      <div>🧾 Order ID: {order.orderId || order.id}</div>

                      
                    </div>

                    <div style={{ padding: "10px 0", fontSize: "14px" }}>
                      <strong>Name:</strong> {orderName} |{" "}
                      <strong>Phone:</strong> {orderPhone}
                    </div>

                    {expandedOrder === order.id && (
                      <div className="order-body">
                        {order.products?.map((item, i) => (
                          
                          <div key={i} className="order-product">
                            <img src={item.image} alt={item.name} />

                            <div className="product-details">
                              <h2>{item.name}</h2>
                              <p>₹{item.price}</p>
                              <p>Qty: {item.quantity}</p>
                              



{item.returnStatus === "pending" && (
  <p style={{ color: "#ff6b6b", fontSize: "13px" }}>
    🔄 Return Requested
  </p>
)}

{item.returnStatus === "refunded" && (
  <p style={{ color: "green", fontSize: "13px" }}>
    ✅ Refunded
  </p>
)}
{item.returnReason && (
  <p style={{ fontSize: "13px", color: "#555" }}>
    📝 Reason: {item.returnReason}
  </p>
)}

                              {item.returnStatus === "pending" && (
  <button
    className="refund-btn"
    onClick={() => handleRefund(order, item)}
  >
    💸 Refund Initiate
  </button>
)}

                              {item.returnStatus === "refunded" && (
                                <button className="refund-btn success" disabled>
                                  ✅ Refunded
                                </button>
                              )}
                            </div>
                              <div className="product-right">
  <p className="product-price">₹{item.price * item.quantity}</p>

  <span className={`status ${item.deliveryStatus || "pending"}`}>
  {item.deliveryStatus || "pending"}
</span>

  
</div>
                            
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}