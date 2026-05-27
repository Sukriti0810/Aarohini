const express = require("express");
const router = express.Router();
const { db } = require("../firebase");

// ==========================
// REGISTER SELLER ✅ FIXED (EMAIL AS DOC ID)
// ==========================
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      course,
      smartId,
      hostel,
      phone,
      email,
      username,
      password,
      brandName,
      aboutBrand,
      objectType,
    } = req.body;

    if (!name || !email || !username || !password || !brandName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existing = await db
      .collection("sellers")
      .where("username", "==", username)
      .limit(1)
      .get();

    if (!existing.empty) {
      return res.status(409).json({ error: "Username already exists" });
    }

    const sellerRef = db.collection("sellers").doc(email);
    const existingSeller = await sellerRef.get();

    if (existingSeller.exists) {
      return res
        .status(409)
        .json({ error: "Seller already exists with this email" });
    }

    const seller = {
      name,
      course,
      smartId,
      hostel,
      phone,
      email,
      username,
      password,
      brandName,
      aboutBrand,
      objectType,
      status: "pending",
      createdAt: new Date(),
    };

    await sellerRef.set(seller);

    res.json({ success: true, sellerDocId: email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================
// 🔥 UPDATE SELLER (NEW)
// ==========================
router.put("/update", async (req, res) => {
  try {
    const { email, ...updateData } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const sellerRef = db.collection("sellers").doc(email);
    const docSnap = await sellerRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Seller not found" });
    }

    // ❗ Prevent overwriting important fields
    delete updateData.email;
    delete updateData.createdAt;

    await sellerRef.update({
      ...updateData,
      updatedAt: new Date(),
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================
// SELLER LOGIN ✅ UPDATED
// ==========================
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const snapshot = await db
      .collection("sellers")
      .where("username", "==", username)
      .where("password", "==", password)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const docSnap = snapshot.docs[0];

    res.json({
      success: true,
      seller: docSnap.data(),
      sellerDocId: docSnap.data().email,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================
// GET SELLER BY EMAIL ✅
// ==========================
router.get("/:email", async (req, res) => {
  try {
    const docSnap = await db.collection("sellers").doc(req.params.email).get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: "Seller not found" });
    }

    res.json({ id: docSnap.id, ...docSnap.data() });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;