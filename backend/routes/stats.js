const express = require("express");
const router = express.Router();
const { db } = require("../firebaseAdmin");

/**
 * ✅ 1. OVERVIEW STATS
 * users, sellers, products counts
 */
router.get("/overview", async (req, res) => {
  try {
    const usersSnap = await db.collection("users").get();
    const sellersSnap = await db.collection("sellers").get();
    const productsSnap = await db.collection("products").get();

    res.json({
      users: usersSnap.size,
      sellers: sellersSnap.size,
      products: productsSnap.size
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load overview stats" });
  }
});

/**
 * ✅ 2. PRODUCTS BY CATEGORY
 */
router.get("/products-by-category", async (req, res) => {
  try {
    const snapshot = await db.collection("products").get();
    const categoryCount = {};

    snapshot.forEach(doc => {
      const data = doc.data();
      const category = data.category || "Other";

      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });

    res.json(categoryCount);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load category stats" });
  }
});

/**
 * ✅ 3. TOP SELLERS (by number of products)
 */
router.get("/top-sellers", async (req, res) => {
  try {
    const snapshot = await db.collection("products").get();
    const sellerCount = {};

    snapshot.forEach(doc => {
      const data = doc.data();
      const sellerId = data.sellerId;

      if (!sellerId) return;

      sellerCount[sellerId] = (sellerCount[sellerId] || 0) + 1;
    });

    // Convert object → array and sort
    const sorted = Object.entries(sellerCount)
      .map(([sellerId, count]) => ({ sellerId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // top 5 sellers

    res.json(sorted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load top sellers" });
  }
});

module.exports = router;
