import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";
import { db } from "../firebase";
import "../styles/AdminManageProducts.css";

export default function AdminManageProducts() {
  const [products, setProducts] = useState([]);
  const [editValues, setEditValues] = useState({});
  const [status, setStatus] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(list);
      } catch {
        setStatus("❌ Failed to load products");
      }
    };
    fetchProducts();
  }, []);

  const calculateSellingPrice = (mrp, discount = 0) =>
    Math.round(mrp - (mrp * discount) / 100);

  /* -------- UPDATE SIZE STOCK -------- */
  const updateSizeStock = async (id, sizeKey, newValue) => {
    const stockValue = Math.max(0, Number(newValue));

    const product = products.find((p) => p.id === id);

    const updatedSizes = {
      ...product.sizes,
      [sizeKey]: stockValue
    };

    await updateDoc(doc(db, "products", id), {
      sizes: updatedSizes
    });

    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, sizes: updatedSizes } : p
      )
    );
  };

  const handleInputChange = (id, field, value) => {
    setEditValues((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value }
    }));
  };

  const handleEnterSave = async (e, id, field) => {
    if (e.key !== "Enter") return;

    let value = editValues[id]?.[field];
    if (value === "" || value === undefined) return;

    try {
      await updateDoc(doc(db, "products", id), { [field]: value });

      setProducts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, [field]: value } : p
        )
      );
    } catch {
      setStatus("❌ Update failed");
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    await deleteDoc(doc(db, "products", id));
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="admin-manage-wrapper">
      <h2>Manage Products</h2>

      {products.map((p) => (
        <div className="product-row" key={p.id}>

          {/* IMAGE */}
          <div className="product-image">
            <img
              src={
                p.imageurl1 ||
                (Array.isArray(p.images) && p.images[0]) ||
                "/placeholder.png"
              }
              alt={p.name}
            />
          </div>

          {/* DETAILS */}
          <div className="product-details">
            <h3>{p.name}</h3>
            <p><strong>Category:</strong> {p.category}</p>
            <p><strong>MRP:</strong> ₹{p.mrp}</p>
            <p>
              <strong>Selling Price:</strong> ₹
              {calculateSellingPrice(p.mrp, p.discount)}
            </p>
            <p><strong>Discount:</strong> {p.discount || 0}%</p>

            <h4>Stock by Size</h4>

            {p.sizes &&
              Object.entries(p.sizes).map(([size, stock]) => (
                <div key={size} className="size-stock-row">
                  <span>{size}</span>

                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) =>
                      updateSizeStock(p.id, size, e.target.value)
                    }
                  />
                </div>
              ))}

            <p className="description">{p.description}</p>
          </div>

          {/* ACTIONS */}
          <div className="product-actions">
            <label>Update Price</label>
            <input
              type="number"
              placeholder={`₹${p.mrp}`}
              onChange={(e) =>
                handleInputChange(p.id, "mrp", e.target.value)
              }
              onKeyDown={(e) =>
                handleEnterSave(e, p.id, "mrp")
              }
            />

            <label>Update Discount (%)</label>
            <input
              type="number"
              placeholder={p.discount || 0}
              onChange={(e) =>
                handleInputChange(p.id, "discount", e.target.value)
              }
              onKeyDown={(e) =>
                handleEnterSave(e, p.id, "discount")
              }
            />

            <textarea
              defaultValue={p.description}
              onBlur={(e) =>
                handleInputChange(p.id, "description", e.target.value)
              }
              onKeyDown={(e) =>
                handleEnterSave(e, p.id, "description")
              }
            />

            <button
              className="delete-btn"
              onClick={() => deleteProduct(p.id)}
            >
              🗑 Delete Product
            </button>
          </div>
        </div>
      ))}

      {status && <p className="status">{status}</p>}
    </div>
  );
}