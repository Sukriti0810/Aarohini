require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { db } = require("./firebase");

const sellerRoutes = require("./routes/seller.routes");
const contactRoutes = require("./routes/contact.routes");
const paymentRoutes = require("./routes/payment.routes");
const otpRoutes = require("./routes/otpRoutes");
const adminReportRoutes = require("./routes/adminReports");
const app = express();
app.use(cors());
app.use(express.json());


const aiRoutes = require("./routes/ai");
app.use("/api/ai", aiRoutes);

// =====================
// ROUTES
// =====================
app.use("/api/sellers", sellerRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/admin-sales", adminReportRoutes);
app.get("/", (req, res) => res.send("Backend is running successfully!"));
app.get("/ping", (req, res) => res.send("pong"));

// =====================
// AUTH
// =====================
app.post("/api/auth/saveUser", async (req, res) => {
  try {
    const { uid, name, email, phone } = req.body;

    await db
      .collection("users")
      .doc(uid)
      .set({
        uid,
        name,
        email,
        phone: phone || "",
        createdAt: new Date(),
      });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================
// PRODUCTS
// =====================
app.get("/api/products", async (req, res) => {
  const snapshot = await db.collection("products").get();

  const products = snapshot.docs.map((doc) => {
    const d = doc.data();
    return {
      id: doc.id,
      name: d.name,
      price: d.price,
      images: d.images || [d.image || ""],
      category: d.category,
    };
  });

  res.json(products);
});

app.get("/api/Handicraft", async (req, res) => {
  const snapshot = await db.collection("Handicraft").get();

  const products = snapshot.docs.map((doc) => {
    const d = doc.data();

    return {
      id: doc.id,
      name: d.name,
      price: d.price,
      type: "handicraft",

      // ✅ FIXED
      images: d.images?.length
        ? d.images
        : d.image
          ? [d.image]
          : d.imageurl
            ? [d.imageurl]
            : [],
    };
  });

  res.json(products);
});


//return product request

app.post("/api/order/return", async (req, res) => {
  try {
    const { orderId, productId, userEmail, reason } = req.body;
    console.log("📩 RETURN REQUEST:", req.body);
      if (!orderId || !productId || !userEmail) {
      console.log("❌ Missing data:", { orderId, productId, userEmail });
      return res.status(400).send("Missing required fields");
    }
    if (!userEmail) {
  console.log("❌ userEmail is null/undefined");
  return res.status(400).send("Email missing");
}

const email = userEmail.toLowerCase().trim();








if (!email) {
  console.log("❌ Email invalid:", userEmail);
  return res.status(400).send("Invalid email");
}

    // ✅ 1. UPDATE USER ORDERS
    const userRef = db
      .collection("userOrders")
      .doc(email)
      .collection("orders")
      .doc(orderId);

      const userSnap = await userRef.get();
const userOrder = userSnap.data();

if (!userOrder || !userOrder.products) {
  return res.status(400).send("Invalid order data");
}

const product = userOrder.products.find(p => p.id === productId);

if (product?.deliveryStatus === "cancelled") {
  return res.status(400).send("Cancelled product cannot be returned");
}

// 🚫 BLOCK HANDICRAFT
if (product?.category === "handicraft") {
  return res.status(400).send("Return not allowed for handicrafts");
}


      console.log("📦 PRODUCTS IN DB:", userOrder.products);
console.log("🎯 PRODUCT ID FROM FRONTEND:", productId);
if (!userOrder || !userOrder.products) {
  return res.status(400).send("Invalid order data");
}
    const updatedProducts = userOrder.products.map((p) => {
  if (p.id === productId) {
  if (p.returnStatus === "pending" || p.returnStatus === "refunded") {
  return p;
}

  return {
    ...p,
    returnRequested: true,
    returnStatus: "pending",
    returnReason: reason || "",
  };
}
  return p;
});

await userRef.update({
  products: updatedProducts,
});
    // 🔥 UPDATE ADMIN SIDE ALSO
const adminRef = db.collection("adminOrders").doc(orderId);
const adminSnap = await adminRef.get();

if (adminSnap.exists) {
  const adminOrder = adminSnap.data();

  if (!adminOrder || !adminOrder.products) {
    console.log("⚠️ Admin order missing");
  } else {
    const updatedAdminProducts = adminOrder.products.map((p) => {
  if (p.id === productId) {

    // 🚫 BLOCK IF ALREADY RETURNED OR REFUNDED
    if (p.returnStatus === "pending" || p.returnStatus === "refunded") {
      return p;
    }

    return {
      ...p,
      returnRequested: true,
      returnStatus: "pending",
      returnReason: reason || "",
    };
  }
  return p;
});

    await adminRef.update({
      products: updatedAdminProducts,
    });
  }
}

// ✅ RESPONSE OUTSIDE IF
res.json({ success: true, message: "Return request stored" });

} catch (err) {
  console.error(err);
  res.status(500).send("Error");
}
});

   
// =====================

app.get("/api/order/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;

    const userEmail = req.query.email?.toLowerCase()?.trim();

if (!userEmail) {
  return res.status(400).send("Email required");
}

    const snapQuery = await db
  .collection("userOrders")
  .doc(userEmail)
  .collection("orders")
  .where("orderId", "==", orderId)
  .get();

if (snapQuery.empty) {
  return res.status(404).send("Order not found");
}

res.json(snapQuery.docs[0].data());

   
  } catch (err) {
    console.error(err);
    res.status(500).send("Error");
  }
});




// ✅ ORDER CREATE (FIXED)
// =====================
app.post("/api/order/create", async (req, res) => {
  try {
    const {
      email,
      userId,
      products,
      paymentMode,
      hostel,
      roomNo,
      phone,
      firstName,
      lastName,
      paymentId, 
    } = req.body;
    const fullName =
      req.body.name || `${firstName || ""} ${lastName || ""}`.trim() || "User";
    const now = new Date();
    const uid = userId || email.toLowerCase();

    // ✅ update user
    await db.collection("users").doc(uid).set(
      {
        hostel,
        roomNo,
        phone,
        name: fullName,
        updatedAt: now,
      },
      { merge: true },
    );

    const orderId = db.collection("orders").doc().id;

    // split products
    const clothing = [];
    const handicraftBySeller = {};
console.log("📦 PRODUCTS RECEIVED:", products);
products.forEach((p) => {
  console.log("➡️ PRODUCT:", p.name, p.sellerEmail);
});
products.forEach((item) => {
  const isHandicraft =
  (item.category || "").toLowerCase() === "handicraft" ||
  (item.type || "").toLowerCase() === "handicraft";

if (isHandicraft) {
    const seller = item.sellerEmail;
    

if (!seller) {
  console.log("❌ Missing sellerEmail:", item);
  return;
}

    if (!handicraftBySeller[seller]) {
      handicraftBySeller[seller] = [];
    }

    handicraftBySeller[seller].push(item);
  }
  else {
    clothing.push(item); // ✅ ADD THIS
  }
  
});

console.log("🛍️ FINAL GROUP:", handicraftBySeller);

    // =====================
    // CLOTHING (ADMIN)
    // =====================
    if (clothing.length > 0) {
      await db
        .collection("adminOrders")
         
        .doc(orderId)
        .set({
          orderId,
          address: {
            hostel: hostel || "",
            roomNo: roomNo || "",
            phone: phone || "",
          },
          paymentMode,
          paymentId,
          userEmail: email,
          products: clothing.map((p, index) => ({
            ...p,
            id: p.id || `prod_${index}_${Date.now()}`,
            image:
              p.image ||
              p.imageurl ||
              p.imageUrl ||
              (p.images && p.images[0]) ||
              "",
              deliveryStatus: "pending",
  returnStatus: null,
  returnRequested: false,

          })),
          totalAmount: clothing.reduce(
            (sum, p) => sum + p.price * p.quantity,
            0,
          ),
          createdAt: now,
          status: "pending",
        });
    }

    // =====================
    // HANDICRAFT (SELLER)
    // =====================
    for (const sellerEmail in handicraftBySeller) {
  const items = handicraftBySeller[sellerEmail];

  await db
    .collection("sellers")
    .doc(sellerEmail)
    .collection("orders")
    .doc(orderId)
    .set({
      orderId,
      userEmail: email,
      userName: fullName,

      address: {
        hostel,
        roomNo,
        phone,
      },

      products: items.map((item) => ({
  productId: item.id,
  productName: item.name,
  quantity: item.quantity,
  amount: item.price * item.quantity,
  image: item.image || "",
  status: "pending",
  category: item.category || "handicraft",
  brand: item.brand || "Handicraft",
  sellerEmail: sellerEmail, // ✅ ADD THIS
})),

      createdAt: new Date().toISOString(),
      status: "pending",
    });
}

    // =====================
    // USER ORDER (MAIN)
    // =====================
    await db
      .collection("userOrders")
      .doc(uid)
      .collection("orders")
      .doc(orderId)
      .set({
        orderId,
        address: {
          hostel,
          roomNo,
          phone,
          name: fullName,
        },
        products: products.map((p, index) => ({
          ...p,
          image:
            p.image ||
            p.imageurl ||
            p.imageUrl ||
            (p.images && p.images[0]) ||
            "",
            id: p.id,
            deliveryStatus: "pending",
  returnStatus: null,
  returnRequested: false,
        })),
        totalAmount: products.reduce((sum, p) => sum + p.price * p.quantity, 0),
        createdAt: now,
        status: "pending",
        paymentMode,
        paymentId, 
      });

    res.json({ success: true, orderId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// =====================
// DEBUG
// =====================
app.get("/debug/collections", async (req, res) => {
  const u = await db.collection("userOrders").get();
  const s = await db.collection("sellers").get();

  res.json({
    userOrders: u.size,
    sellers: s.size,
  });
});

// =====================
const PORT = 5002;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
