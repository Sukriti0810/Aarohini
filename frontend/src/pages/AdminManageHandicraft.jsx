import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import "../styles/AdminManageHandicraft.css";

export default function AdminManageHandicraft() {
  const [products, setProducts] = useState([]);
  const [editValues, setEditValues] = useState({});
  const [status, setStatus] = useState("");

  // ✅ FIX 1: correct localStorage key
  const sellerId = localStorage.getItem("sellerDocId");

  // =========================
  // FETCH ONLY THIS SELLER PRODUCTS
  // =========================
  useEffect(() => {
    const fetchProducts = async () => {
      if (!sellerId) {
        setStatus("Seller not logged in");
        return;
      }

      try {
        const productsRef = collection(db, "sellers", sellerId, "handicraft");

        const snapshot = await getDocs(productsRef);

        console.log("Seller products count:", snapshot.size);

        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        setProducts(list);
      } catch (err) {
        console.error(err);
        setStatus("❌ Failed to load products");
      }
    };

    fetchProducts();
  }, [sellerId]);

  // =========================
  // HELPERS
  // =========================
  const calculateSellingPrice = (mrp, discount = 0) =>
    Math.round(mrp - (mrp * discount) / 100);

  const handleInputChange = (id, field, value) => {
    setEditValues((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  // =========================
  // SAVE CHANGES (SYNC BOTH PLACES)
  // =========================
  const handleSubmit = async (id) => {
    const updates = editValues[id];
    if (!updates) return;

    try {
      if (updates.discount !== undefined)
        updates.discount = Math.max(0, Math.min(100, Number(updates.discount)));
      if (updates.stock !== undefined)
        updates.stock = Math.max(0, Number(updates.stock));
      if (updates.mrp !== undefined)
        updates.mrp = Math.max(0, Number(updates.mrp));

      // seller sub-collection update
      await updateDoc(doc(db, "sellers", sellerId, "handicraft", id), updates);

      // public collection update
      const product = products.find((p) => p.id === id);
      if (product?.publicProductId) {
        await updateDoc(
          doc(db, "Handicraft", product.publicProductId),
          updates,
        );
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      );

      setEditValues((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });

      setStatus("✅ Changes saved successfully");
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to save changes");
    }
  };

  // =========================
  // DELETE PRODUCT (BOTH PLACES)
  // =========================
  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this handicraft product permanently?")) return;

    try {
      const product = products.find((p) => p.id === id);

      // seller side delete
      await deleteDoc(doc(db, "sellers", sellerId, "handicraft", id));

      // public delete
      if (product?.publicProductId) {
        await deleteDoc(doc(db, "Handicraft", product.publicProductId));
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      setStatus("🗑 Product deleted");
    } catch (err) {
      console.error(err);
      setStatus("❌ Delete failed");
    }
  };

  return (
    <div className="admin-manage-wrapper">
      <h2>Manage My Handicraft Products</h2>

      {products.length === 0 && (
        <p className="no-data">No products added yet</p>
      )}

      {products.map((p) => (
        <div className="product-row" key={p.id}>
          <div className="product-image">
            <img
              src={p.imageurl || "/placeholder.png"}
              alt={p.name}
              onError={(e) => (e.target.src = "/placeholder.png")}
            />
          </div>

          <div className="product-details">
            <h3>{p.name}</h3>
            <p>
              <strong>MRP:</strong> ₹{p.mrp}
            </p>
            <p>
              <strong>Selling Price:</strong> ₹
              {calculateSellingPrice(p.mrp, p.discount)}
            </p>
            <p>
              <strong>Discount:</strong> {p.discount || 0}%
            </p>
            <p>
              <strong>Stock:</strong> {p.stock}
            </p>
            <p className="description">{p.description}</p>
          </div>

          <div className="product-actions">
            <input
              type="number"
              placeholder="Update MRP"
              onChange={(e) => handleInputChange(p.id, "mrp", e.target.value)}
            />
            <input
              type="number"
              placeholder="Discount %"
              onChange={(e) =>
                handleInputChange(p.id, "discount", e.target.value)
              }
            />
            <input
              type="number"
              placeholder="Stock"
              onChange={(e) => handleInputChange(p.id, "stock", e.target.value)}
            />
            <textarea
              placeholder="Update description"
              defaultValue={p.description}
              onBlur={(e) =>
                handleInputChange(p.id, "description", e.target.value)
              }
            />

            <button className="primary-btn" onClick={() => handleSubmit(p.id)}>
              Submit Changes
            </button>

            <button className="delete-btn" onClick={() => deleteProduct(p.id)}>
              🗑 Delete Product
            </button>
          </div>
        </div>
      ))}

      {status && <p className="status">{status}</p>}
    </div>
  );
}