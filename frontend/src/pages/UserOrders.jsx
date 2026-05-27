import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateDoc } from "firebase/firestore";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  getDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";

import { getAuth, onAuthStateChanged } from "firebase/auth"; // ✅ added
import { db } from "../firebase";
import "../styles/UserOrders.css";

export default function UserOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null); // ✅ FIX

  const auth = getAuth();
  const navigate = useNavigate();

  // ✅ WAIT FOR AUTH STATE
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (!user) return;

    const ordersRef = collection(
      db,
      "userOrders",
      user.email.toLowerCase(),
      "orders",
    );

    const q = query(ordersRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const ordersData = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const orderData = { id: docSnap.id, ...docSnap.data() };

          const updatedProducts = await Promise.all(
            (orderData.products || []).map(async (item) => {
              try {
                if (item.category === "handicraft" && item.sellerEmail) {
                  const sellerRef = doc(db, "sellers", item.sellerEmail);
                  const sellerSnap = await getDoc(sellerRef);

                  if (sellerSnap.exists()) {
                    return {
                      ...item,
                      brand: sellerSnap.data().brandName,
                    };
                  }
                }
              } catch (err) {
                console.error("Error fetching seller:", err);
              }

              return item;
            }),
          );

          return {
            ...orderData,
            products: updatedProducts,
          };
        }),
      );

      setOrders(ordersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // ✅ WAIT LOADING FIRST
  if (loading) {
    return <h2 style={{ padding: "40px" }}>Loading...</h2>;
  }

  // ✅ NOW CHECK USER
  if (!user) {
    return <h2 style={{ padding: "40px" }}>Please login</h2>;
  }

  if (orders.length === 0) {
    return <h2 style={{ padding: "40px" }}>No orders yet</h2>;
  }

  return (
    <div className="admin-orders">
      <h2>📦 My Orders</h2>

      {orders.map((order) => {
        const isReturnRequested = order.products?.some(
  (p) => p.returnStatus === "pending"
);

const hasHandicraft = order.products.some(
  (p) => p.category === "handicraft"
);

const hasClothing = order.products.some(
  (p) => p.category !== "handicraft"

);

const allDelivered = order.products.every(
  (p) => p.deliveryStatus === "delivered"
);

const isPartiallyReturned = order.products?.some(
  (p) => p.returnStatus === "refunded"
);

        return (
          <div key={order.id} className="admin-order-card">
            <div className="order-header">
              <p>
                <strong>Date:</strong>{" "}
                {order.createdAt?.toDate
                  ? order.createdAt.toDate().toLocaleString()
                  : "—"}
              </p>

             
            </div>

            <div className="order-items">
              {order.products?.map((item, index) => (
                <div
                  key={index}
                  className="order-item"
                  style={{ cursor: "pointer" }}
                  onClick={() =>
                    navigate(`/orders/${order.id}`, {
                      state: { order, product: item },
                    })
                  }
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="order-item-image"
                  />

                  <div className="order-item-info">
  <p className="product-name">{item.name}</p>
  <p>Category: {item.category}</p>
  <p>Size: {item.size}</p>
  <p>₹{item.price} × {item.quantity}</p>

  <p>
    Seller:{" "}
    {item.category === "handicraft"
      ? item.brand || item.sellerName || "Local Artisan"
      : "Khadi Bhandar"}
  </p>
</div>

{/* RIGHT SIDE (🔥 YOUR PINK BOX) */}
<div
  className="order-item-actions"
  onClick={(e) => e.stopPropagation()} // 🔥 IMPORTANT (prevents navigation)
>
  <span className={`status ${item.deliveryStatus}`}>
  {item.deliveryStatus}
</span>

  {item.deliveryStatus !== "delivered" &&
 item.deliveryStatus !== "cancelled" &&
 item.returnStatus !== "refunded" && ( 
    <button
      className="cancel-product-btn"
      onClick={async (e) => {
        e.stopPropagation();

      try {
        const userEmail = user.email.toLowerCase();

        const orderRef = doc(
          db,
          "userOrders",
          userEmail,
          "orders",
          order.id
        );

        const orderSnap = await getDoc(orderRef);
        const orderData = orderSnap.data();

        // REMOVE ONLY THIS PRODUCT
        const updatedProducts = orderData.products.map((p) => {
  if (p.id === item.id) {

if (p.deliveryStatus === "cancelled") return p;

    return {
      ...p,
      deliveryStatus: "cancelled",
      isCancelled: true,
      cancelledAt: new Date(),
    };
  }
  return p;
});

        const allCancelled = updatedProducts.every(
  (p) => p.deliveryStatus === "cancelled"
);

await updateDoc(orderRef, {
  products: updatedProducts,
  status: allCancelled ? "cancelled" : "pending",
});

        // ADMIN UPDATE (if clothing)
        if (item.category !== "handicraft") {
          const adminQuery = query(
            collection(db, "adminOrders"),
            where("orderId", "==", order.orderId)
          );

          const adminSnap = await getDocs(adminQuery);

          if (!adminSnap.empty) {
            const adminDoc = adminSnap.docs[0];

            await updateDoc(
  doc(db, "adminOrders", adminDoc.id),
  {
    products: updatedProducts,
    status: "pending", // keep order alive
  }
);
          }
        }

        // SELLER DELETE (if handicraft)
        // ✅ UPDATE SELLER ORDER INSTEAD OF DELETING
if (item.category === "handicraft") {
  const sellerRef = doc(
    db,
    "sellers",
    item.sellerEmail,
    "orders",
    order.orderId
  );

  const sellerSnap = await getDoc(sellerRef);

  if (sellerSnap.exists()) {
    await updateDoc(sellerRef, {
      status: "cancelled",
    });
  }
}

      } catch (err) {
        console.error(err);
      }
    }}
  >
    Cancel Product
  </button>
)}

                  </div>
                </div>
              ))}
            </div>

            <div className="order-footer">
              <p>
                <strong>Total Amount:</strong> ₹{order.totalAmount}
              </p>
              
              
            </div>
          </div>
        );
      })}
    </div>
  );
}