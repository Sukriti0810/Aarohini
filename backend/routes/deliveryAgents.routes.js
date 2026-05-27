// const express = require("express");
// const router = express.Router();
// const { db } = require("../firebase");

// // ➤ Register Delivery Agent
// router.post("/register", async (req, res) => {
//   try {
//     const data = req.body;

//     // Basic validation
//     if (
//       !data.name ||
//       !data.course ||
//       !data.smartId ||
//       !data.hostel ||
//       !data.room ||
//       !data.phone ||
//       !data.email ||
//       !data.paymentMode
//     ) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     const docRef = await db.collection("deliveryAgents").add({
//       ...data,
//       createdAt: new Date(),
//     });

//     res.status(201).json({
//       message: "Delivery agent registered successfully",
//       id: docRef.id,
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// // ➤ Get all Delivery Agents (for UI display)
// router.get("/", async (req, res) => {
//   try {
//     const snapshot = await db.collection("deliveryAgents").get();
//     const agents = snapshot.docs.map(doc => ({
//       id: doc.id,
//       ...doc.data(),
//     }));

//     res.json(agents);
//   } catch (error) {
//     res.status(500).json({ message: "Failed to fetch data" });
//   }
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const { db } = require("../firebase");

// ➤ CREATE ORDER (FIXED)
router.post("/create", async (req, res) => {
  try {
    const {
      uid,
      email,
      name,
      hostel,
      roomNo,
      phone,
      paymentMode,
      address,
      products,
      paymentDetails,
    } = req.body;

    // ✅ Basic validation
    if (!email || !products || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Missing required order data",
      });
    }

    // ✅ SAVE ORDER WITH ALL REQUIRED FIELDS
    const orderRef = await db.collection("orders").add({
      uid: uid || null,
      email,

      // 🔥 IMPORTANT FIX (WAS MISSING BEFORE)
      name: name || "Customer",
      hostel: hostel || "N/A",
      roomNo: roomNo || "-",
      phone: phone || "",

      paymentMode,
      address: address || "",

      products,

      paymentDetails: paymentDetails || null,

      status: "pending",

      createdAt: new Date(),
    });

    res.status(201).json({
      success: true,
      orderId: orderRef.id,
    });

  } catch (error) {
    console.error("ORDER CREATE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Order creation failed",
    });
  }
});

module.exports = router;