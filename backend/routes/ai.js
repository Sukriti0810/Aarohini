const express = require("express");
const router = express.Router();
const { db } = require("../firebase");

/* ============================= */
/* TRACK PRODUCT VIEW */
/* ============================= */
router.post("/view-product", async (req, res) => {
  try {
    const { uid, productId, category, name } = req.body;

    if (!uid || !productId) {
      return res.status(400).json({ error: "Missing data" });
    }

    const userRef = db.collection("users").doc(uid);
    const userSnap = await userRef.get();

    let aiProfile = {};

    if (userSnap.exists) {
      aiProfile = userSnap.data().aiProfile || {};
    }

    const key = name.toLowerCase();

    if (aiProfile[key]) {
      aiProfile[key].count += 1;
      aiProfile[key].lastViewed = new Date();
    } else {
      aiProfile[key] = {
        category,
        count: 1,
        lastViewed: new Date()
      };
    }

    await userRef.set({ aiProfile }, { merge: true });

    res.json({ success: true });

  } catch (err) {
    console.error("❌ VIEW PRODUCT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


/* ============================= */
/* AI RECOMMENDATION */
/* ============================= */
router.get("/recommend/:email", async (req, res) => {
  try {
    const email = req.params.email;
    if (!email) return res.json([]);

    const userRef = db.collection("users").doc(email);
    const userSnap = await userRef.get();

    if (!userSnap.exists) return res.json([]);

    const aiProfile = userSnap.data().aiProfile || {};
    const now = new Date();

    /* 🔥 STEP 1: SCORE (COUNT + RECENCY) */
    const sortedKeys = Object.entries(aiProfile)
      .map(([key, value]) => {
        const lastViewed = new Date(value.lastViewed || now);

        const hoursAgo = (now - lastViewed) / (1000 * 60 * 60);

        const recencyScore = Math.max(0, 10 - hoursAgo);

        const score = value.count * 2 + recencyScore;

        return {
          key,
          score,
          count: value.count
        };
      })
      .sort((a, b) => b.score - a.score);

    /* 🔥 FETCH PRODUCTS */
    const productsSnap = await db.collection("products").get();
    const handicraftSnap = await db.collection("Handicraft").get();

    const normalize = (doc, type) => {
      const d = doc.data() || {};

      const image =
        d.image || d.imageUrl || d.imageurl || "/placeholder.png";

      return {
        id: doc.id,
        name: d.name || "",
        price: d.price || d.mrp || 0,
        type,
        images: Array.isArray(d.images) && d.images.length
          ? d.images
          : [image]
      };
    };

    const clothing = productsSnap.docs.map(doc =>
      normalize(doc, "clothing")
    );

    const handicraft = handicraftSnap.docs.map(doc =>
      normalize(doc, "handicraft")
    );

    const allProducts = [...clothing, ...handicraft];

    /* 🔥 STEP 2: PROPORTIONAL + RANDOM PICK */
    let recommendations = [];

    for (let item of sortedKeys) {
      const words = item.key.toLowerCase().split(" ");

      const matched = allProducts.filter(p =>
        words.some(w => p.name.toLowerCase().includes(w))
      );

      // 🔥 RANDOMIZE (IMPORTANT)
      const shuffled = matched.sort(() => 0.5 - Math.random());

      // 🔥 PROPORTIONAL LIMIT
      const limit = Math.min(item.count * 2, 6);

      recommendations.push(...shuffled.slice(0, limit));
    }

    /* 🔥 REMOVE DUPLICATES */
    const unique = [];
    const seen = new Set();

    for (let p of recommendations) {
      if (!seen.has(p.id)) {
        unique.push(p);
        seen.add(p.id);
      }
    }

    /* 🔥 FINAL RANDOM MIX (VERY IMPORTANT) */
    const final = unique.sort(() => 0.5 - Math.random());

    /* 🔥 FALLBACK */
    if (final.length === 0) {
      const random = allProducts.sort(() => 0.5 - Math.random());
      return res.json(random.slice(0, 8));
    }

    res.json(final.slice(0, 12));

  } catch (err) {
    console.error("🔥 BACKEND CRASH:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;