import { auth } from "../firebase"; 
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/UserOrderDetail.css";
import { useEffect, useState } from "react";
export default function UserOrderDetail() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return <h2 style={{ padding: "40px" }}>Order not found</h2>;
  }

  const { order, product } = state;
  const [shown, setShown] = useState(false);
  const [localStatus, setLocalStatus] = useState(product.returnStatus || null);
  const [deliveryStatus, setDeliveryStatus] = useState(product.deliveryStatus);
  const [showModal, setShowModal] = useState(false);
const [selectedReason, setSelectedReason] = useState("");
const [customReason, setCustomReason] = useState("");
useEffect(() => {
  const interval = setInterval(async () => {
    try {
      const email = auth.currentUser?.email;
      if (!email) return;

      const res = await fetch(
        `http://localhost:5002/api/order/${order.orderId}?email=${email}`
      );

      const data = await res.json();
      if (!data || !data.products) return;

      const updatedProduct = data.products.find(
  (p) => p.id === product.id
);

      if (updatedProduct) {
  setDeliveryStatus(updatedProduct.deliveryStatus);
  setLocalStatus(updatedProduct.returnStatus || null);
}


    } catch (err) {
      console.error("Polling error:", err);
    }
  }, 3000);

  return () => clearInterval(interval);
}, [order.orderId, product.id]);
  useEffect(() => {
  if (localStatus === "refunded" && !shown) {
    alert("💰 Your refund has been processed successfully!");
    setShown(true);
  }
}, [localStatus, shown]);
  const handleWriteReview = () => {
    navigate("/write-review", {
      state: {
        productId: product.id,
        productName: product.name,
        productImage: product.image,
      },
    });
  };

const handleReturnRequest = async (reason) => {
  try {
    const user = auth.currentUser;

    if (!user) {
      alert("User not logged in ❌");
      return;
    }

    const userEmail = user.email; // ✅ ALWAYS CORRECT

    await fetch("http://localhost:5002/api/order/return", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderId: order.id || order.orderId,
        productId: product.id ,
        userEmail: userEmail,
        reason: reason, 
      }),
    });

    setLocalStatus("pending");
    
  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="order-detail-wrapper">
      <p className="breadcrumb">
        Home › My Orders › {order.orderId || order.id}
      </p>

      <div className="order-detail-layout">
        {/* LEFT */}
        <div className="order-left">
          <div className="product-box">
            <div className="product-info">
              <h2>{product.name}</h2>

              <p className="seller">Seller: {product.sellerId}</p>

              <p className="price">₹{product.price}</p>

              <button className="write-review-btn" onClick={handleWriteReview}>
                ⭐ Write Review
              </button>
              {/* ✅ ONLY AFTER DELIVERY */}
{(deliveryStatus === "delivered" &&
 deliveryStatus !== "cancelled" &&
 product.category !== "handicraft") && (
  <>
    {!localStatus && (
      <button
  className="write-review-btn return-btn-main"
  onClick={() => setShowModal(true)}
>
  🔄 Return Product
</button>
    )}

    {localStatus === "pending" && (
      <button disabled>⏳ Return Requested</button>
    )}

    {localStatus === "refunded" && (
      <button disabled className="success">
        ✅ Refunded ₹{product.price}
      </button>
    )}
  </>
)}
            </div>

            <img
              src={product.image}
              alt={product.name}
              className="product-image"
            />
          </div>

          {/* TRACKING */}
          <div className="timeline">

  {/* CONFIRMED */}
  <div className="step done">
    <span className="dot done" />
    <span>Order Confirmed</span>
  </div>
  {deliveryStatus === "cancelled" && (
  <div className="step done">
    <span className="dot done" />
    <span>❌ Cancelled</span>
  </div>
)}
  {/* DELIVERED */}
  <div className={`step ${deliveryStatus !== "cancelled" &&
["packed","shipped","delivered"].includes(deliveryStatus) ? "done" : ""}`}>
  <span className={`dot ${deliveryStatus !== "cancelled" &&
["packed","shipped","delivered"].includes(deliveryStatus) ? "done" : ""}`} />
  <span>Packed</span>
</div>

<div className={`step ${["shipped","delivered"].includes(deliveryStatus) ? "done" : ""}`}>
  <span className={`dot ${["shipped","delivered"].includes(deliveryStatus) ? "done" : ""}`} />
  <span>Shipped</span>
</div>

<div className={`step ${deliveryStatus === "delivered" ? "done" : ""}`}>
  <span className={`dot ${deliveryStatus === "delivered" ? "done" : ""}`} />
  <span>Delivered</span>
</div>

  {/* RETURNED */}
  {localStatus === "refunded" && (
    <div className="step done">
      <span className="dot done" />
      <span>Returned</span>
    </div>
  )}


          </div>
        </div>

        {/* RIGHT */}
        <div className="order-right">
          <div className="side-box">
            <h3>Delivery details</h3>

            {order.address ? (
              <>
                <p style={{ fontWeight: "600" }}>{order.address.name}</p>

                <p>
                  {order.address.hostel}, Room No: {order.address.roomNo}
                </p>

                <p>Mobile: {order.address.phone}</p>
              </>
            ) : (
              <p>No address found</p>
            )}

            <p style={{ marginTop: "10px" }}>
              <strong>Status</strong>
              <br />
              {deliveryStatus === "cancelled"
  ? "Cancelled"
  : localStatus === "refunded"
  ? "Returned"
  : localStatus === "pending"
  ? "Return Requested"
  : deliveryStatus === "delivered"
  ? "Delivered"
  : deliveryStatus === "shipped"
  ? "Shipped"
  : deliveryStatus === "packed"
  ? "Packed"
  : "Pending"}
            </p>
          </div>

          <div className="side-box">
            <h3>Price details</h3>

            <div className="price-row">
              <span>Price</span>
              <span>₹{product.price}</span>
            </div>

            <div className="price-row">
              <span>Quantity</span>
              <span>{product.quantity}</span>
            </div>

            <hr />

            <div className="price-row total">
              <strong>Total Amount</strong>
              <strong>₹{order.totalAmount}</strong>
            </div>
          </div>
        </div>
      </div>

      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back to Orders
      </button>
      {showModal && (
  <div className="modal-overlay">
    <div className="modal-box">
      

<p style={{ fontSize: "13px", color: "#1a1717", marginBottom: "10px" }}>
  Please choose the reason for returning this product
</p>

      <div className="reason-list">
        {[
          "Size/Fit Issue",
          "Wrong Item",
          "Quality Issue",
          "Defective Item",
          "Found Better Product",
          "Other",
        ].map((reason) => (
          <label key={reason}>
  <input
    type="radio"
    name="reason"
    value={reason}
    checked={selectedReason === reason}
    onChange={(e) => setSelectedReason(e.target.value)}
  />
  <span>{reason}</span>
</label>
        ))}
      </div>

      {/* OTHER INPUT */}
      {selectedReason === "Other" && (
        <textarea
          placeholder="Write your reason..."
          value={customReason}
          onChange={(e) => setCustomReason(e.target.value)}
        />
      )}

      <div className="modal-actions">
        <button onClick={() => setShowModal(false)}>Cancel</button>

        <button
          onClick={async () => {
            const finalReason =
              selectedReason === "Other"
                ? customReason
                : selectedReason;

            if (!finalReason) {
              alert("Please select a reason");
              return;
            }

            await handleReturnRequest(finalReason);
            setShowModal(false);
          }}
        >
          Submit
        </button>
      </div>
    </div>
  </div>
)}
    </div>
    
  );
}