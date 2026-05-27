const express = require("express");
const router = express.Router();
const { db } = require("../firebase");

router.get("/sales-report", async (req, res) => {
  try {
    const adminSnap = await db.collection("adminOrders").get();
    const sellerSnap = await db.collectionGroup("orders").get();

    let clothingOrders = 0;
    let clothingRevenue = 0;

    let handicraftOrders = 0;
    let handicraftRevenue = 0;

    const productMap = {}; // For top products

    // =========================
    // ✅ ADMIN ORDERS (CLOTHING)
    // =========================
    adminSnap.forEach((doc) => {
      const order = doc.data();
      if (!order.createdAt) return;

      let orderTotal = 0;
      let hasClothing = false;

      if (Array.isArray(order.products)) {
        order.products.forEach((p) => {
          const cat = (p.category || "").toLowerCase().trim();
          const price = Number(p.price || 0);
          const qty = Number(p.quantity || 0);

          // Total Orders & Revenue Logic
          if (cat === "clothing" || !cat) {
            hasClothing = true;
            orderTotal += price * qty;
          }

          // ✅ Count all valid products for bar chart
          const name = p.productName || p.name || p.title || null;
          if (!name || name.toLowerCase().includes("undefined") || name.toLowerCase().includes("user")) return;

          productMap[name] = (productMap[name] || 0) + qty;
        });
      }

      // Fallback for total orders/revenue
      if (!hasClothing) {
        if (order.amount) {
          orderTotal = Number(order.amount);
          hasClothing = true;
        } else if (order.totalAmount) {
          orderTotal = Number(order.totalAmount);
          hasClothing = true;
        }
      }

      if (hasClothing) {
        clothingOrders++;
        clothingRevenue += orderTotal;
      }
    });

    // =========================
    // ✅ SELLER ORDERS (HANDICRAFT)
    // =========================
    sellerSnap.forEach((doc) => {
      const order = doc.data();
      if (!order.createdAt) return;

      let orderTotal = 0;
      let hasHandicraft = false;

      if (Array.isArray(order.products)) {
        order.products.forEach((p) => {
          const cat = (p.category || "").toLowerCase().trim();
          const price = Number(p.price || 0);
          const qty = Number(p.quantity || 0);

          // Total Orders & Revenue Logic
          if (cat === "handicraft" || !cat) {
            hasHandicraft = true;
            orderTotal += price * qty;
          }

          // ✅ Count all valid products for bar chart
          const name = p.productName || p.name || p.title || null;
          if (!name || name.toLowerCase().includes("undefined") || name.toLowerCase().includes("user")) return;

          productMap[name] = (productMap[name] || 0) + qty;
        });
      }

      // Fallback for total orders/revenue
      if (!hasHandicraft) {
        if (order.amount) {
          orderTotal = Number(order.amount);
          hasHandicraft = true;
        } else if (order.totalAmount) {
          orderTotal = Number(order.totalAmount);
          hasHandicraft = true;
        }
      }

      if (hasHandicraft) {
        handicraftOrders++;
        handicraftRevenue += orderTotal;
      }
    });

    // =========================
    // ✅ FINAL TOP PRODUCTS
    // =========================
    const topProducts = Object.entries(productMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    console.log("TOP PRODUCTS:", topProducts); // Debug check

    res.json({
      clothing: {
        totalOrders: clothingOrders,
        totalRevenue: clothingRevenue,
      },
      handicraft: {
        totalOrders: handicraftOrders,
        totalRevenue: handicraftRevenue,
      },
      topProducts,
    });

  } catch (err) {
    console.error("Sales Report Error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;