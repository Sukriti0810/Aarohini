const express = require("express");
const router = express.Router();
const { db } = require("../firebase");
const sendEmail = require("../utils/sendEmail");

// 🔥 Generate OTP
router.post("/generate-otp", async (req, res) => {
  try {
    const { orderId, email, uid } = req.body;

    if (!orderId || !email || !uid) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    const expiry = Date.now() + 5 * 60 * 1000;

    await db
      .collection("userOrders")
      .doc(uid)
      .collection("orders")
      .doc(orderId)
      .set(
        {
          deliveryOTP: otp,
          otpExpiry: expiry,
          otpVerified: false,
        },
        { merge: true }
      );

    await sendEmail(email, otp);

    res.json({ message: "OTP generated" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "OTP generation failed" });
  }
});


// 🔥 Verify OTP (FINAL CLEAN)
router.post("/verify-otp", async (req, res) => {
  try {
    const { orderId, uid, otp } = req.body;

    if (!orderId || !uid || !otp) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const docRef = db
      .collection("userOrders")
      .doc(uid)
      .collection("orders")
      .doc(orderId);

    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Order not found" });
    }

    const data = doc.data();

    if (Date.now() > data.otpExpiry) {
      return res.status(400).json({ message: "OTP expired" });
    }

    if (String(data.deliveryOTP) !== String(otp)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

   const orderData = data; // already fetched above
if (!orderData.products || orderData.products.length === 0) {
  return res.status(400).json({ error: "No products found" });
}
// ✅ update all products
const updatedProducts = orderData.products.map((p) => {

  // 🚫 BLOCK CANCELLED
  if (p.deliveryStatus === "cancelled") {
    return p;
  }

  // 🚫 Skip handicrafts
  if (p.category === "handicraft") {
    return p;
  }

  // 🚫 Skip returned items
  if (p.returnStatus === "pending" || p.returnStatus === "refunded") {
    return p;
  }

  return {
    ...p,
    deliveryStatus: "delivered",
  };
});

// ✅ update user order
const allDeliveredUser = updatedProducts.every(
  (p) => p.deliveryStatus === "delivered"
);

await docRef.set(
  {
    otpVerified: true,
    products: updatedProducts,
    status: allDeliveredUser ? "delivered" : "pending",
  },
  { merge: true }
);
// 🔥 UPDATE ADMIN ORDERS ALSO
const adminRef = db.collection("adminOrders").doc(orderId);
const adminSnap = await adminRef.get();

if (adminSnap.exists) {
  const adminOrder = adminSnap.data();
  if (!adminOrder.products || adminOrder.products.length === 0) {
  console.log("⚠️ Admin products missing, skipping admin update");
} else {
  const updatedAdminProducts = adminOrder.products.map((p) => {

  if (p.returnStatus === "pending" || p.returnStatus === "refunded") {
    return p;
  }

  return {
    ...p,
    deliveryStatus: "delivered",
  };
});

  const allDeliveredAdmin = updatedAdminProducts.every(
    (p) => p.deliveryStatus === "delivered"
  );

  await adminRef.update({
    products: updatedAdminProducts,
    status: allDeliveredAdmin ? "delivered" : "pending",
  });
}
  
}
    // ✅ UPDATE GLOBAL ORDER (IMPORTANT FIX)
    

    return res.json({ message: "Delivery verified successfully" });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Verification failed" });
  }
});

module.exports = router;