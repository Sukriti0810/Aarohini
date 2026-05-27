import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../styles/AdminAddOrder.css";

export default function AdminAddOrder() {
  const [products, setProducts] = useState([]);
  const [handicrafts, setHandicrafts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loadingIds, setLoadingIds] = useState([]);
  const [orderDate, setOrderDate] = useState(new Date()); // default to today

  const PLACEHOLDER_IMAGE = "/placeholder.png";

  useEffect(() => {
    fetchProducts();
    fetchHandicrafts();
  }, []);

  // ================= FETCH PRODUCTS =================
  const fetchProducts = async () => {
    try {
      const snap = await getDocs(collection(db, "products"));
      const items = snap.docs.map(d => ({ id: d.id, ...d.data(), type: "product" }));
      setProducts(items);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchHandicrafts = async () => {
    try {
      const snap = await getDocs(collection(db, "Handicraft"));
      const items = snap.docs.map(d => ({ id: d.id, ...d.data(), type: "handicraft" }));
      setHandicrafts(items);
    } catch (error) {
      console.error("Error fetching handicrafts:", error);
    }
  };

  // ================= ADD TO CART =================
  const addToCart = (item, qty) => {
    if (!qty || qty < 1) return;

    const existingIndex = cart.findIndex(c => c.id === item.id);
    if (existingIndex !== -1) {
      const newCart = [...cart];
      newCart[existingIndex].qty += qty;
      setCart(newCart);
    } else {
      setCart([...cart, {
        ...item,
        qty,
        price: item.price || item.mrp || 0,
      }]);
    }
  };

  // ================= PLACE ORDER =================
  const placeOrder = async () => {
    if (!orderDate) {
      alert("❌ Please select a date for the order!");
      return;
    }
    if (cart.length === 0) {
      alert("❌ Add products to the order first!");
      return;
    }

    setLoadingIds(cart.map(c => c.id));

    try {
      const batchPromises = cart.map(item =>
        addDoc(collection(db, "orders"), {
          itemId: item.id,
          name: item.name,
          image: item.image || item.imageurl || item.images?.[0] || PLACEHOLDER_IMAGE,
          price: item.price,
          qty: item.qty,
          total: item.price * item.qty,
          category: item.type,
          orderDate: orderDate, // selected date
          createdAt: serverTimestamp(),
        })
      );

      await Promise.all(batchPromises);

      alert("✅ Order Placed Successfully!");
      setCart([]);
      setOrderDate(new Date()); // reset to today
    } catch (error) {
      console.error("Error placing order:", error);
      alert("❌ Failed to place order. Check console.");
    } finally {
      setLoadingIds([]);
    }
  };

  // ================= RENDER PRODUCTS =================
  const renderItems = (items) =>
    items.map((item) => {
      const imgSrc = item.image || item.imageurl || item.images?.[0] || PLACEHOLDER_IMAGE;
      const isLoading = loadingIds.includes(item.id);

      return (
        <div key={item.id} className="admin-product-card">
          <div className="image-box">
            <img src={imgSrc} alt={item.name} />
          </div>
          <p>{item.name}</p>
          <p>₹{item.price || item.mrp || "N/A"}</p>
          <div className="order-controls">
            <input
              type="number"
              min="1"
              defaultValue={1}
              id={`qty-${item.id}`}
              className="qty-input"
            />
            <button
              onClick={() => {
                const qtyInput = document.getElementById(`qty-${item.id}`);
                const qty = Number(qtyInput.value) || 1;
                addToCart(item, qty);
              }}
              disabled={isLoading}
            >
              {isLoading ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      );
    });

  return (
    <div className="admin-add-order">
      <h2>🛒 Add Order (Products + Handicrafts)</h2>

      {/* ================= DATE PICKER ================= */}
      <div className="order-date-picker">
        <label>Select Order Date: </label>
        <DatePicker
          selected={orderDate}
          onChange={(date) => setOrderDate(date)}
          showMonthDropdown
          showYearDropdown
          dropdownMode="select"
          dateFormat="dd/MM/yyyy"
          maxDate={new Date()} // disables future dates
        />
      </div>

      <h3>🧥 Normal Products</h3>
      <div className="admin-product-grid">{renderItems(products)}</div>

      <h3>🧶 Handicrafts</h3>
      <div className="admin-product-grid">{renderItems(handicrafts)}</div>

      {/* ================= CART SUMMARY ================= */}
      {cart.length > 0 && (
        <div className="cart-summary">
          <h3>📝 Order Summary</h3>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Total</th>
                <th>Order Date</th>
              </tr>
            </thead>
            <tbody>
              {cart.map(item => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>₹{item.price}</td>
                  <td>{item.qty}</td>
                  <td>₹{item.price * item.qty}</td>
                  <td>{orderDate.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <button className="place-order-btn" onClick={placeOrder}>
            Place Order
          </button>
        </div>
      )}
    </div>
  );
}