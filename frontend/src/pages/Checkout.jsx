import "../styles/Checkout.css";
import { useCart } from "../context/CartContext";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { deleteDoc } from "firebase/firestore";

import { auth, db } from "../firebase";
import {
  doc,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

/* ---------------- HOSTEL LIST ---------------- */

const hostelList = [
  "Shri Shanta Agar","Shri Shanta Ajeeram","Shri Shanta Alaya","Shri Shanta Ayanam",
  "Shri Shanta Ayatan","Shri Shanta Bhuvnam","Shri Shanta Dham","Shri Shanta Gangotri",
  "Shri Shanta Geham","Shri Shanta Grah","Shri Shanta Gram","Shri Shanta Kulum",
  "Shri Shanta Lok","Shri Shanta Nagaram","Shri Shanta Needam","Shri Shanta Neri",
  "Shri Shanta Nigam","Shri Shanta Nikayee","Shri Shanta Niketan","Shri Shanta Nikunj",
  "Shri Shanta Nishantam","Shri Shanta Niveshnam","Shri Shanta Pattnam","Shri Shanta Peetham",
  "Shri Shanta Puri","Shri Shanta Sadam","Shri Shanta Sajvanam","Shri Shanta Sangam",
  "Shri Shanta Sharanam","Shri Shanta Soudh","Shri Shanta Sthanam","Shri Shanta Sthaniyam",
  "Shri Shanta Thirtham","Shri Shanta Uthajam","Shri Shanta Vasam","Shri Shanta Vasati",
  "Shri Shanta Vastvam","Shri Shanta Vatika","Shri Shanta Vihar",
];

/* ---------------- RAZORPAY ---------------- */

const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const { cart = [] } = useCart();
  const [editModal, setEditModal] = useState(false);
const [editData, setEditData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const buyNowItem = location.state?.buyNowItem || null;
  const [menuOpenId, setMenuOpenId] = useState(null);
  const checkoutItems = buyNowItem ? [buyNowItem] : cart;

  /* ---------------- STATES ---------------- */

  const [email, setEmail] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [confirmedAddressId, setConfirmedAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const [hostel, setHostel] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [altPhone, setAltPhone] = useState("");

  const [paymentMode, setPaymentMode] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  /* ---------------- LOAD ADDRESS ---------------- */

  useEffect(() => {
    const loadData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      setEmail(user.email);

      const addrSnap = await getDocs(
        collection(db, "userOrders", user.email, "addresses")
      );

      const list = addrSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setAddresses(list);

      if (list.length) {
        setSelectedAddress(list[0]);
        setConfirmedAddressId(list[0].id);
      }
    };

    loadData();
  }, []);

  /* ---------------- PRICE ---------------- */

  const totalAmount = checkoutItems.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  /* ---------------- PHONE ---------------- */

  const handlePhoneChange = (value, setter) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 10) setter(digits);
  };

  /* ---------------- SAVE ADDRESS ---------------- */

  const handleSaveNewAddress = async () => {
  const user = auth.currentUser;
  if (!user) return;

  if (!firstName || !roomNo || !hostel || phone.length !== 10) {
    alert("Please fill all fields properly.");
    return;
  }

  const data = {
    name: `${firstName} ${lastName}`,
    phone,
    roomNo,
    hostel,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(
    collection(db, "userOrders", user.email, "addresses"),
    data
  );

  setAddresses((prev) => [...prev, { id: docRef.id, ...data }]);
  setSelectedAddress({ id: docRef.id, ...data });
  setConfirmedAddressId(docRef.id);
  setShowNewAddressForm(false);
};

  /* ---------------- delete ADDRESS ---------------- */


const handleDeleteAddress = async (id) => {
  const user = auth.currentUser;
  if (!user) return;

  if (!window.confirm("Delete this address?")) return;

  await deleteDoc(doc(db, "userOrders", user.email, "addresses", id));

  setAddresses((prev) => prev.filter((a) => a.id !== id));

  if (confirmedAddressId === id) {
    setConfirmedAddressId(null);
  }
};

  /* ---------------- EDIT ADDRESS ---------------- */
const handleEditAddress = (addr) => {
  setEditData(addr);
  setFirstName(addr.name.split(" ")[0]);
  setLastName(addr.name.split(" ")[1] || "");
  setRoomNo(addr.roomNo);
  setHostel(addr.hostel);
  setPhone(addr.phone);

  setEditModal(true);
};
  /* ---------------- update addr ---------------- */

const handleUpdateAddress = async () => {
  const user = auth.currentUser;
  if (!user || !editData) return;

  const updatedData = {
    name: `${firstName} ${lastName}`,
    phone,
    roomNo,
    hostel,
  };

  await updateDoc(
    doc(db, "userOrders", user.email, "addresses", editData.id),
    updatedData
  );

  setAddresses((prev) =>
    prev.map((a) =>
      a.id === editData.id ? { ...a, ...updatedData } : a
    )
  );

  setEditModal(false);
};


  /* ---------------- PLACE ORDER ---------------- */

  const placeOrder = async (mode, paymentResponse = null) => {
    try {
      if (isPlacingOrder) return;
      setIsPlacingOrder(true);

      const res = await fetch(
        "http://localhost:5002/api/order/create",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },

          body: JSON.stringify({
            email,
            paymentMode: mode,
            paymentId: paymentResponse?.razorpay_payment_id || null,

            name: selectedAddress?.name,
  hostel: selectedAddress?.hostel,
  roomNo: selectedAddress?.roomNo,
  phone: selectedAddress?.phone,

            orderStatus: "placed",
            createdAt: new Date(),

            products: checkoutItems.map((item, index) => {

  console.log("🧾 FRONTEND PRODUCT:", item);
  console.log("📧 sellerEmail:", item.sellerEmail, item.sellerId);

  return {
    id: item.id || `prod_${index}_${Date.now()}`,
    name: item.title || item.name || item.productName || "",
    image: item.image || item.images?.[0] || "",
    price: Number(item.price) || 0,
    quantity: Number(item.quantity) || 1,
    category: item.category || "general",
    type: item.type || item.category || "general",
    brand: item.brand || item.brandName || item.sellerName || "Handicraft",
    sellerEmail: item.sellerEmail || item.sellerId,
  };
}),
          }),
        }
      );

      const data = await res.json();

      if (!data.success) {
        setIsPlacingOrder(false);
        alert("Order failed");
        return;
      }

      
      
      navigate(`/order-success/${data.orderId}`);
    } catch (err) {
      console.error(err);
      setIsPlacingOrder(false);
      alert("Order failed");
    }
  
  };

  /* ---------------- PAYMENT ---------------- */

  const handlePlaceOrder = async () => {
    if (!confirmedAddressId || !paymentMode) {
      alert("Please select address & payment");
      return;
    }

    if (paymentMode === "COD") return placeOrder("COD");

    const razorpayLoaded = await loadRazorpay();
    if (!razorpayLoaded) return alert("Razorpay failed");

    const orderRes = await fetch(
      "http://localhost:5002/api/payment/create-order",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: totalAmount }),
      }
    );

    const orderData = await orderRes.json();

    const options = {
      key: "rzp_test_S8mjxcx1e8Xcjp",
      amount: orderData.order.amount,
      currency: "INR",
      name: "Aarohini",
      order_id: orderData.order.id,
      handler: async (response) => {
        await placeOrder(paymentMode, response);
      },
      prefill: { email },
      theme: { color: "#2874f0" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="checkout-page">
      <div className="checkout-left">

        {/* LOGIN */}
        <div className="checkout-card">
          <div className="step-header">
            <span className="step-number">1</span>
            <b>LOGIN ✔</b>
          </div>
          <p className="muted">{email}</p>
        </div>

        {/* ADDRESS */}
        <div className="checkout-card">
          <div className="step-header">
  <span className="step-number">2</span>
  <b>
    DELIVERY ADDRESS
    {confirmedAddressId && <span className="step-done">✔</span>}
  </b>
</div>

          {addresses.map((addr) => {
  const isSelected = confirmedAddressId === addr.id;

  return (
    <div
      key={addr.id}
      className={`address-card ${isSelected ? "active" : ""}`}
    >
      <div className="menu-wrapper">
  <button
    onClick={(e) => {
      e.stopPropagation();
      setMenuOpenId(menuOpenId === addr.id ? null : addr.id);
    }}
  >
    ⋮
  </button>

  {menuOpenId === addr.id && (
    <div className="menu-dropdown">
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleEditAddress(addr);
          setMenuOpenId(null);
        }}
      >
        Edit
      </button>
      <button onClick={() => handleDeleteAddress(addr.id)}>
        Delete
      </button>
    </div>
  )}
</div>
      {/* RADIO */}
      <div className="address-content">

  {/* LEFT (radio + info together) */}
  <div className="address-left">
    <input
      type="radio"
      className="address-radio"
      checked={isSelected}
      onChange={() => {
        setSelectedAddress(addr);
        setConfirmedAddressId(addr.id);
      }}
    />

    <div className="left-section">
      <div className="name-row">
  <span className="name">{addr.name}</span>

  <button
    className="deliver-btn"
    onClick={() => {
      setSelectedAddress(addr);
      setConfirmedAddressId(addr.id);
    }}
  >
    DELIVER HERE
  </button>
</div>

<div className="phone-row">
  <span className="phone-icon">📞</span>
  <span>{addr.phone}</span>
</div>
    </div>
  </div>

  {/* RIGHT */}
  <div className="right-section">
    <p>Room {addr.roomNo}</p>
    <p>{addr.hostel}</p>
    <p>Banasthali Vidyapith</p>
  </div>
</div>
    </div>
  );
})}

          <button
  className="add-address-btn"
  onClick={() => setShowNewAddressForm((p) => !p)}
>
  + Add a new address
</button>

          {showNewAddressForm && (
  <div className="form-box">

    <div className="row">
      <input
        placeholder="First Name"
        onChange={(e) => setFirstName(e.target.value)}
      />
      <input
        placeholder="Last Name"
        onChange={(e) => setLastName(e.target.value)}
      />
    </div>

    <div className="row">
      <input
        placeholder="Phone"
        onChange={(e) => handlePhoneChange(e.target.value, setPhone)}
      />
      <input
        placeholder="Room No"
        onChange={(e) => setRoomNo(e.target.value)}
      />
    </div>

    <select onChange={(e) => setHostel(e.target.value)}>
      <option>Select Hostel</option>
      {hostelList.map((h, i) => (
        <option key={i}>{h}</option>
      ))}
    </select>

    <button className="save-btn" onClick={handleSaveNewAddress}>
      SAVE
    </button>
  </div>
)}
        </div>

        {/* PAYMENT */}
        <div className="checkout-card">
          <div className="step-header">
            <span className="step-number">3</span>
            <b>PAYMENT</b>
          </div>

          <select onChange={(e)=>setPaymentMode(e.target.value)}>
            <option value="">Select Payment</option>
            <option value="COD">COD</option>
            <option value="UPI">UPI</option>
            <option value="CARD">CARD</option>
          </select>

          <button className="pay-btn" onClick={handlePlaceOrder}>
  PAY NOW
</button>
        </div>
      </div>

      {/* RIGHT */}
      <div className="checkout-right">
        <div className="price-card">
  <h3 className="price-title">Price Details</h3>

  {checkoutItems.map((item, i) => (
    <div key={i} className="price-row">
      <span>
        {item?.name ?? item?.title} × {item.quantity}
      </span>
      <span>₹{item.price * item.quantity}</span>
    </div>
  ))}

  <div className="price-total">
    <span>Total</span>
    <span>₹{totalAmount}</span>
  </div>
</div>
      </div>
      {editModal && (
  <div className="modal-overlay">
    <div className="modal">
      <h3>Edit Address</h3>

      <input
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        placeholder="First Name"
      />

      <input
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        placeholder="Last Name"
      />

      <input
        value={roomNo}
        onChange={(e) => setRoomNo(e.target.value)}
        placeholder="Room No"
      />

      <select
        value={hostel}
        onChange={(e) => setHostel(e.target.value)}
      >
        {hostelList.map((h, i) => (
          <option key={i}>{h}</option>
        ))}
      </select>

      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Phone"
      />

      <div className="modal-actions">
        <button onClick={handleUpdateAddress}>Save</button>
        <button onClick={() => setEditModal(false)}>Cancel</button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default Checkout;