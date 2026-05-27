import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/AddProduct.css";

const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL", "Free Size"];

export default function AdminAddProduct() {
  const [form, setForm] = useState({
    name: "",
    images: [""],
    mrp: "",
    discount: "",
    description: "",
    sizes: {}
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (index, value) => {
    const updated = [...form.images];
    updated[index] = value;
    setForm({ ...form, images: updated });
  };

  const addImageField = () => {
    setForm({ ...form, images: [...form.images, ""] });
  };

 // 🔥 HANDLE CHECKBOX SELECT
const handleSizeToggle = (size) => {
  const updatedSizes = { ...form.sizes };

  if (updatedSizes[size] !== undefined) {
    delete updatedSizes[size];
  } else {
    updatedSizes[size] = "";
  }

  setForm({ ...form, sizes: updatedSizes });
};

// 🔥 HANDLE STOCK CHANGE (UPDATED)
const handleStockChange = (size, value) => {
  if (value < 0) return; // ✅ BLOCK NEGATIVE

  setForm({
    ...form,
    sizes: {
      ...form.sizes,
      [size]: value === "" ? "" : Number(value),
    },
  });
};

  const handleSubmit = async (e) => {
    e.preventDefault();

    const mrp = Number(form.mrp);
    const discount = Number(form.discount);
    const price = Math.round(mrp - (mrp * discount) / 100);

    if (Object.keys(form.sizes).length === 0) {
      alert("Please select at least one size");
      return;
    }

    try {
      await addDoc(collection(db, "products"), {
        name: form.name,
        images: form.images.filter(Boolean),
        mrp,
        discount,
        price,
        sizes: form.sizes,
        description: form.description,
        category: "clothing",
        createdAt: serverTimestamp(),
      });

      alert("✅ Product added successfully!");

      setForm({
        name: "",
        images: [""],
        mrp: "",
        discount: "",
        description: "",
        sizes: {},
      });

    } catch (err) {
      console.error(err);
      alert("❌ Failed to add product");
    }
  };

  return (
    <div className="add-product-page">
      <h1>👨‍💼 Admin Add Product</h1>

      <form className="add-product-form" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <h4>Product Images</h4>
        {form.images.map((img, i) => (
          <input
            key={i}
            placeholder={`Image URL ${i + 1}`}
            value={img}
            onChange={(e) => handleImageChange(i, e.target.value)}
          />
        ))}

        <button type="button" onClick={addImageField}>
          ➕ Add another image
        </button>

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

        <h4>Sizes & Stock</h4>

{SIZE_OPTIONS.map((size) => (
  <div
    key={size}
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <input
        type="checkbox"
        checked={form.sizes[size] !== undefined}
        onChange={() => handleSizeToggle(size)}
      />
      {size}
    </label>

    {form.sizes[size] !== undefined && (
      <input
        type="number"
        min="0" // ✅ ADDED
        placeholder="Stock"
        value={form.sizes[size]}
        onChange={(e) => handleStockChange(size, e.target.value)}
        style={{ width: "100px" }}
      />
    )}
  </div>
))}

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          required
        />

        <button type="submit">Add Product</button>
      </form>
    </div>
  );
}