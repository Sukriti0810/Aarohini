import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { db, auth } from "../firebase";
import "../styles/DeliveryDashboard.css";

export default function DeliveryDashboard() {
  const navigate = useNavigate();
  const [receivers, setReceivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeFirestore;

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (!user || !user.email) {
        setLoading(false);
        return;
      }

      unsubscribeFirestore = onSnapshot(
        collection(db, "userOrders"),
        async (userOrdersSnap) => {
          try {
            let result = [];

            for (const userDoc of userOrdersSnap.docs) {
              const userId = userDoc.id;

              // 🔥 GET ORDERS
              const ordersSnap = await getDocs(
                collection(db, "userOrders", userId, "orders")
              );

              if (ordersSnap.empty) continue;

              // 🔥 FILTER NON-DELIVERED + EXCLUDE HANDICRAFT ONLY
              ordersSnap.forEach((doc) => {
                const data = doc.data();

                if (data.status === "delivered") return;

                const hasNonHandicraftProduct = data.products?.some(
                  (product) =>
                    product.category?.toLowerCase() !== "handicraft"
                );

                if (!hasNonHandicraftProduct) return;

                result.push({
                  orderId: doc.id,
                  email: userId,
                  createdAt: data.createdAt
                    ? data.createdAt.toDate().getTime()
                    : Date.now(),
                });
              });
            }

            // 🔥 FIFO SORT (OLDEST FIRST)
            result.sort((a, b) => a.createdAt - b.createdAt);

            // 🔥 SHOW TOP 2 PENDING DELIVERIES
            const topOrders = result.slice(0, 2);

            let finalData = [];

            // 🔥 ATTACH ADDRESS DATA
            for (const order of topOrders) {
              const addressSnap = await getDocs(
                collection(db, "userOrders", order.email, "addresses")
              );

              if (addressSnap.empty) continue;

              let latestAddress = null;

              addressSnap.forEach((doc) => {
                const data = doc.data();

                if (
                  !latestAddress ||
                  (data.createdAt?.seconds || 0) >
                    (latestAddress.createdAt?.seconds || 0)
                ) {
                  latestAddress = data;
                }
              });

              const parts = latestAddress.address?.split(",");

              const room =
                parts?.[0]?.trim() || latestAddress.roomNo || "-";

              const hostel =
                parts?.[1]?.trim() ||
                latestAddress.hostel ||
                latestAddress.address ||
                "N/A";

              finalData.push({
                name: latestAddress.name || "Customer",
                hostel,
                room,
                orderId: order.orderId,
                email: order.email,
              });
            }

            console.log("🔥 DELIVERY DASHBOARD RESULT:", finalData);

            setReceivers(finalData);

          } catch (error) {
            console.error("Delivery Dashboard Error:", error);
          }

          setLoading(false);
        }
      );
    });

    return () => {
      if (unsubscribeFirestore) unsubscribeFirestore();
      unsubscribeAuth();
    };
  }, []);

  const handleDelivered = (receiver) => {
    navigate(`/delivery-otp/${receiver.orderId}/${receiver.email}`);
  };

  if (loading)
    return <h2 style={{ textAlign: "center" }}>Loading...</h2>;

  if (receivers.length === 0)
    return <h2 style={{ textAlign: "center" }}>No Delivery Data Found</h2>;

  return (
    <div className="delivery-container">
      <h2>Delivery Dashboard</h2>

      <div className="receiver-grid">
        {receivers.map((receiver, index) => (
          <div className="receiver-card" key={index}>
            <h3>Receiver {index + 1}</h3>

            <p><strong>Name:</strong> {receiver.name}</p>
            <p><strong>Hostel:</strong> {receiver.hostel}</p>
            <p><strong>Room:</strong> {receiver.room}</p>

            <button onClick={() => handleDelivered(receiver)}>
              Deliver
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}