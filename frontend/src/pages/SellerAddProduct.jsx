import { useState } from "react";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import "../styles/AddProduct.css";

export default function SellerAddProduct() {
  const [form, setForm] = useState({
    name: "",
    imageurl: "",
    mrp: "",
    discount: "",
    stock: "",
    description: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 🔐 sellerDocId = email (VERY IMPORTANT)
    const sellerId = localStorage.getItem("sellerDocId");

    console.log("ADD PRODUCT → sellerDocId =", sellerId);

    if (!sellerId) {
      alert("Seller session not found. Please login again.");
      return;
    }

    try {
      // ✅ VERIFY SELLER EXISTS
      const sellerRef = doc(db, "sellers", sellerId);
      const sellerSnap = await getDoc(sellerRef);

      if (!sellerSnap.exists()) {
        alert("Seller not found in database. Please login again.");
        return;
      }

      const sellerData = sellerSnap.data();

      // ✅ 🔥 FIX 2: GET SELLER EMAIL
      const sellerEmail = sellerData.email || sellerId;

      const mrp = Number(form.mrp);
      const discount = Number(form.discount || 0);
      const price = Math.round(mrp - (mrp * discount) / 100);

      const productData = {
        name: form.name,
        imageurl: form.imageurl,
        mrp,
        discount,
        price,
        stock: Number(form.stock),
        description: form.description,
        createdAt: serverTimestamp(),

        // ✅ KEEP BOTH (SAFE)
        sellerId, // existing logic
        sellerEmail, // 🔥 REQUIRED FOR ORDERS
      };

      // =========================
      // 1️⃣ SAVE TO PUBLIC COLLECTION
      // =========================
      const publicRef = await addDoc(collection(db, "Handicraft"), productData);

      // =========================
      // 2️⃣ SAVE TO SELLER SUB-COLLECTION
      // =========================
      await addDoc(collection(db, "sellers", sellerId, "handicraft"), {
        ...productData,
        publicProductId: publicRef.id,
      });

      // RESET FORM
      setForm({
        name: "",
        imageurl: "",
        mrp: "",
        discount: "",
        stock: "",
        description: "",
      });

      alert("✅ Product added successfully!");
    } catch (err) {
      console.error("❌ Firestore error:", err);
      alert("Error saving product. Check console.");
    }
  };

  return (
    <div className="add-product-page">
      <h2>Add Handicraft Product</h2>

      <form onSubmit={handleSubmit} className="add-product-form">
        <input
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="imageurl"
          placeholder="Image URL"
          value={form.imageurl}
          onChange={handleChange}
        />

        <input
          name="mrp"
          type="number"
          placeholder="MRP"
          value={form.mrp}
          onChange={handleChange}
          required
        />

        <input
          name="discount"
          type="number"
          placeholder="Discount %"
          value={form.discount}
          onChange={handleChange}
        />

        <input
          name="stock"
          type="number"
          placeholder="Stock"
          value={form.stock}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />

        <button type="submit">➕ Add Product</button>
      </form>
    </div>
  );
}
