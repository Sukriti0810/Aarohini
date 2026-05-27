const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const { db } = require("../firebase");

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/* ==============================
   CREATE ORDER
============================== */
router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    res.json({ success: true, order });
  } catch (error) {
    console.error("Order create error:", error);
    res.status(500).json({ message: "Order creation failed" });
  }
});

/* ==============================
   VERIFY PAYMENT + STORE ORDER
============================== */
router.post("/verify-payment", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      cartItems,
      email,
      firstName,
      lastName,
      address,
    } = req.body;

    // ✅ VERIFY SIGNATURE
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    const axios = require("axios");

    await axios.post("http://localhost:5002/api/order/create", {
      email,
      products: cartItems,
      paymentMode: "ONLINE",
      firstName,
      lastName,
      hostel: address?.hostel,
      roomNo: address?.roomNo,
      phone: address?.phone,
      paymentId: razorpay_payment_id,
    });

    res.json({ success: true, message: "Order stored" });
  } catch (error) {
    console.error("Verify error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

//deliver
router.post("/deliver", async (req, res) => {
  try {
    const { orderId, productId, userEmail } = req.body;

    // ✅ ADD THIS VALIDATION
    if (!orderId || !productId || !userEmail) {
      return res.status(400).send("Missing fields");
    }

    const userRef = db
      .collection("userOrders")
      .doc(userEmail.toLowerCase())
      .collection("orders")
      .doc(orderId);

    const snap = await userRef.get();
    const order = snap.data();

    if (!order || !order.products) {
  return res.status(400).send("Invalid order data");
}
    const updatedProducts = order.products.map((p) => {
  if (p.id === productId) {
    if (p.returnStatus === "refunded") {
  return p;
}
    // 🚫 BLOCK CANCELLED
    if (p.deliveryStatus === "cancelled") {
      return p;
    }

    // 🚫 BLOCK RETURNED
    if (p.returnStatus === "pending" || p.returnStatus === "refunded") {
  return p;
}

    if (p.category === "handicraft") return p;

    return {
      ...p,
      deliveryStatus: "delivered",
    };
  }
  return p;
});

    // ✅ AUTO ORDER STATUS
    const allDelivered = updatedProducts.every(
  (p) =>
    p.deliveryStatus === "delivered" ||
    p.returnStatus === "refunded"
);

    await userRef.update({
      products: updatedProducts,
      status: allDelivered ? "delivered" : "pending",
    });

    // 🔥 ADMIN UPDATE
    const adminRef = db.collection("adminOrders").doc(orderId);
const adminSnap = await adminRef.get();

if (adminSnap.exists) {
  const adminOrder = adminSnap.data();

  if (!adminOrder || !adminOrder.products) {
    console.log("⚠️ Admin order missing");
  } else {
    const updatedAdminProducts = adminOrder.products.map((p) => {
  if (p.id === productId) {

    // 🚫 BLOCK CANCELLED
    if (p.deliveryStatus === "cancelled") {
      return p;
    }

    // 🚫 BLOCK RETURNED
    if (p.returnStatus === "pending" || p.returnStatus === "refunded") {
  return p;
}

    if (p.category === "handicraft") return p;

    return {
      ...p,
      deliveryStatus: "delivered",
    };
  }
  return p;
});

const allDeliveredAdmin = updatedAdminProducts.every(
  (p) =>
    p.deliveryStatus === "delivered" ||
    p.returnStatus === "refunded"
);

await adminRef.update({
  products: updatedAdminProducts,
  status: allDeliveredAdmin ? "delivered" : "pending",
});
  }
}

    res.send("Delivered updated");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error");
  }
});
//refund
router.post("/refund", async (req, res) => {
  try {
    const { paymentId, amount, orderId, productId, userEmail, reason } = req.body;

    // 🔥 REFUND FROM RAZORPAY
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amount * 100, // ₹ → paise
    });

    

    // 🔥 UPDATE FIRESTORE
    const orderRef = db
      .collection("userOrders")
      .doc(userEmail.toLowerCase())
      .collection("orders")
      .doc(orderId);

    const orderSnap = await orderRef.get();
    const order = orderSnap.data();
    if (!order || !order.products) {
  return res.status(400).send("Invalid order data");
}
    const updatedProducts = order.products.map((p) => {
  if (p.id === productId) {

    // 🚫 BLOCK CANCELLED
    if (p.deliveryStatus === "cancelled") {
      return p;
    }

    // 🚫 BLOCK RETURNED
    if (p.returnStatus === "refunded") {
  return p;
}

    if (p.category === "handicraft") return p;

    return {
  ...p,
  returnStatus: "refunded",
  deliveryStatus: "returned",   // ⭐ ADD THIS LINE
  refundId: refund.id,
  returnRequested: true,
  returnReason: reason || "",
};
  }
  return p;
});

    
const allDeliveredAfterRefund = updatedProducts.every(
  (p) =>
    p.deliveryStatus === "delivered" ||
    p.returnStatus === "refunded"
);

await orderRef.update({
  products: updatedProducts,
  status: allDeliveredAfterRefund ? "delivered" : "pending",
});

// 🔥 ALSO UPDATE ADMIN ORDERS
const adminRef = db.collection("adminOrders").doc(orderId);
const adminSnap = await adminRef.get();

if (adminSnap.exists) {
  const adminOrder = adminSnap.data();

  if (!adminOrder || !adminOrder.products) {
    console.log("⚠️ Admin order missing");
  } else {
    const updatedAdminProducts = adminOrder.products.map((p) => {
  if (p.id === productId) {

    // 🚫 BLOCK CANCELLED
    if (p.deliveryStatus === "cancelled") {
      return p;
    }

    // 🚫 BLOCK ALREADY REFUNDED
    if (p.returnStatus === "refunded") {
      return p;
    }

    return {
      ...p,
      returnStatus: "refunded",
      deliveryStatus: "returned",
      refundId: refund.id,
      returnRequested: true,
      returnReason: reason || "",
    };
  }
  return p;
});

   const allDeliveredAdmin = updatedAdminProducts.every(
  (p) =>
    p.deliveryStatus === "delivered" ||
    p.returnStatus === "refunded"
);

await adminRef.update({
  products: updatedAdminProducts,
  status: allDeliveredAdmin ? "delivered" : "pending",
});
  }
}

    res.json({ success: true, refund });
  } catch (err) {
    console.error("Refund error:", err);
    res.status(500).send("Refund failed");
  }
});

module.exports = router;
