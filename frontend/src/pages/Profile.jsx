import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

const hostelList = [
  "Shri Shanta Agar",
  "Shri Shanta Ajeeram",
  "Shri Shanta Alaya",
  "Shri Shanta Ayanam",
  "Shri Shanta Ayatan",
  "Shri Shanta Bhuvnam",
  "Shri Shanta Dham",
  "Shri Shanta Gangotri",
  "Shri Shanta Geham",
  "Shri Shanta Grah",
  "Shri Shanta Gram",
  "Shri Shanta Kulum",
  "Shri Shanta Lok",
  "Shri Shanta Nagaram",
  "Shri Shanta Needam",
  "Shri Shanta Neri",
  "Shri Shanta Nigam",
  "Shri Shanta Nikayee",
  "Shri Shanta Niketan",
  "Shri Shanta Nikunj",
  "Shri Shanta Nishantam",
  "Shri Shanta Niveshnam",
  "Shri Shanta Pattnam",
  "Shri Shanta Peetham",
  "Shri Shanta Puri",
  "Shri Shanta Sadam",
  "Shri Shanta Sajvanam",
  "Shri Shanta Sangam",
  "Shri Shanta Sharanam",
  "Shri Shanta Soudh",
  "Shri Shanta Sthanam",
  "Shri Shanta Sthaniyam",
  "Shri Shanta Thirtham",
  "Shri Shanta Uthajam",
  "Shri Shanta Vasam",
  "Shri Shanta Vasati",
  "Shri Shanta Vastvam",
  "Shri Shanta Vatika",
  "Shri Shanta Vihar",
];

export default function Profile() {
  const [userData, setUserData] = useState({});
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [menuOpenId, setMenuOpenId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [editField, setEditField] = useState(null);

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    roomNo: "",
    hostel: "",
    phone: "",
    altPhone: "",
  });

  const user = auth.currentUser;

  useEffect(() => {
    if (!user?.email) return;

    const fetchData = async () => {
      const snap = await getDoc(doc(db, "users", user.email));
      if (snap.exists()) {
        const d = snap.data();

        setUserData({
          ...d,
          fullName: `${d.firstName || ""} ${d.lastName || ""}`.trim(),
        });

        setProfileForm({
          firstName: d.firstName || "",
          lastName: d.lastName || "",
          phone: d.phone || "",
        });
      }

      const addrSnap = await getDocs(
        collection(db, "userOrders", user.email, "addresses"),
      );
      setAddresses(addrSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      setLoading(false);
    };

    fetchData();
  }, [user]);

  const handleProfileSave = async () => {
    await updateDoc(doc(db, "users", user.email), profileForm);

    setUserData((prev) => ({
      ...prev,
      ...profileForm,
      fullName: `${profileForm.firstName} ${profileForm.lastName}`,
    }));

    setEditField(null);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const openModal = () => {
    setForm({
      firstName: "",
      lastName: "",
      roomNo: "",
      hostel: "",
      phone: "",
      altPhone: "",
    });
    setEditingId(null);
    setShowModal(true);
  };

  const handleEdit = (a) => {
    setForm(a);
    setEditingId(a.id);
    setShowModal(true);
    setMenuOpenId(null);
  };

  const handleSave = async () => {
    if (!form.firstName || !form.roomNo || !form.phone) {
      alert("Fill required fields");
      return;
    }

    const payload = {
      ...form,
      name: `${form.firstName} ${form.lastName}`,
    };

    if (editingId) {
      await updateDoc(
        doc(db, "userOrders", user.email, "addresses", editingId),
        payload,
      );

      setAddresses((prev) =>
        prev.map((a) => (a.id === editingId ? { ...a, ...payload } : a)),
      );
    } else {
      const docRef = await addDoc(
        collection(db, "userOrders", user.email, "addresses"),
        {
          ...payload,
          createdAt: serverTimestamp(),
        },
      );

      setAddresses((prev) => [...prev, { id: docRef.id, ...payload }]);
    }

    setShowModal(false);
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "userOrders", user.email, "addresses", id));
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    setMenuOpenId(null);
  };

  if (!user) return <h2>Please login</h2>;
  if (loading) return <h2>Loading...</h2>;

  return (
    <div style={container}>
      {/* LEFT */}
      <div style={sidebar}>
        <div style={profileBox}>
          <div style={avatar}>
            {userData.fullName ? userData.fullName[0] : "A"}
          </div>
          <div>
            <p style={{ fontSize: 12, color: "#777" }}>Hello,</p>
            <h3>{userData.fullName || user.email}</h3>
          </div>
        </div>

        <div style={menuBox}>
          <p style={menuTitle}>ACCOUNT SETTINGS</p>

          <div
            style={menuItem(activeTab === "profile")}
            onClick={() => setActiveTab("profile")}
          >
            Profile Information
          </div>

          <div
            style={menuItem(activeTab === "address")}
            onClick={() => setActiveTab("address")}
          >
            Manage Addresses
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div style={content}>
        {activeTab === "profile" && (
          <div style={card}>
            <h2>Personal Information</h2>

            {/* NAME */}
            <div style={fieldBlock}>
              <div style={labelRow}>
                <span>Name</span>
                <span style={editLink} onClick={() => setEditField("name")}>
                  Edit
                </span>
              </div>

              {editField === "name" ? (
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    value={profileForm.firstName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        firstName: e.target.value,
                      })
                    }
                  />
                  <input
                    value={profileForm.lastName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        lastName: e.target.value,
                      })
                    }
                  />
                  <button style={saveBtn} onClick={handleProfileSave}>
                    Save
                  </button>
                </div>
              ) : (
                <input value={userData.fullName} disabled style={inputBox} />
              )}
            </div>

            {/* EMAIL */}
            <div style={fieldBlock}>
              <div style={labelRow}>
                <span>Email Address</span>
              </div>
              <input value={user.email} disabled style={inputBox} />
            </div>

            {/* PHONE */}
            <div style={fieldBlock}>
              <div style={labelRow}>
                <span>Mobile Number</span>
                <span style={editLink} onClick={() => setEditField("phone")}>
                  Edit
                </span>
              </div>

              {editField === "phone" ? (
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                  />
                  <button style={saveBtn} onClick={handleProfileSave}>
                    Save
                  </button>
                </div>
              ) : (
                <input value={userData.phone || ""} disabled style={inputBox} />
              )}
            </div>
          </div>
        )}

        {/* ADDRESS */}
        {activeTab === "address" && (
          <div style={card}>
            <h2>Manage Addresses</h2>

            <div style={addBox} onClick={openModal}>
              + ADD A NEW ADDRESS
            </div>

            {addresses.map((a) => (
              <div key={a.id} style={addressRow}>
                <div>
                  <b>{a.name}</b> &nbsp; {a.phone}
                  <p style={{ color: "#555" }}>
                    Room {a.roomNo}, {a.hostel}
                  </p>
                </div>

                <div style={{ position: "relative" }}>
                  <button
                    style={dotsBtn}
                    onClick={() =>
                      setMenuOpenId(menuOpenId === a.id ? null : a.id)
                    }
                  >
                    ⋮
                  </button>

                  {menuOpenId === a.id && (
                    <div style={menu}>
                      <p onClick={() => handleEdit(a)}>Edit</p>
                      <p onClick={() => handleDelete(a.id)}>Delete</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL SAME AS YOURS */}
      {showModal && (
        <div style={overlay}>
          <div style={modal}>
            <h3>{editingId ? "Edit Address" : "Add Address"}</h3>

            <div style={grid}>
              <input
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
              />
              <input
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
              />
              <input
                name="roomNo"
                placeholder="Room No"
                value={form.roomNo}
                onChange={handleChange}
              />

              <select
                name="hostel"
                value={form.hostel || ""}
                onChange={handleChange}
                style={inputBox}
              >
                <option value="">Select Hostel</option>

                {hostelList.map((h, index) => (
                  <option key={index} value={h}>
                    {h}
                  </option>
                ))}
              </select>

              <input
                name="phone"
                placeholder="Phone"
                value={form.phone}
                onChange={handleChange}
              />
              <input
                name="altPhone"
                placeholder="Alt Phone"
                value={form.altPhone}
                onChange={handleChange}
              />
            </div>

            <div style={{ marginTop: 20 }}>
              <button onClick={handleSave} style={saveBtn}>
                Save
              </button>
              <button onClick={() => setShowModal(false)} style={cancelBtn}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* STYLES */

const container = {
  display: "flex",
  padding: 20,
  gap: 20,
  background: "#f1f3f6",
};
const sidebar = { width: 260 };

const profileBox = {
  background: "#fff",
  padding: 15,
  display: "flex",
  gap: 10,
  alignItems: "center",
};

const avatar = {
  width: 45,
  height: 45,
  borderRadius: "50%",
  background: "linear-gradient(135deg, #ff9a9e, #fad0c4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 20,
  fontWeight: "bold",
  color: "#fff",
};

const menuBox = { background: "#fff", marginTop: 10 };
const menuTitle = { padding: 10, fontSize: 12, color: "#777" };

const menuItem = (active) => ({
  padding: 12,
  background: active ? "#e8f0fe" : "#fff",
  cursor: "pointer",
});

const content = { flex: 1 };
const card = { background: "#fff", padding: 20 };

const fieldBlock = { marginBottom: 25 };

const labelRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: 8,
};

const editLink = {
  color: "#2874f0",
  cursor: "pointer",
  fontSize: 14,
};

const inputBox = {
  width: "100%",
  padding: 10,
  border: "1px solid #ddd",
  background: "#f5f5f5",
};

const addBox = {
  padding: 15,
  border: "1px dashed #2874f0",
  color: "#2874f0",
  marginBottom: 15,
  cursor: "pointer",
  textAlign: "center",
};

const addressRow = {
  display: "flex",
  justifyContent: "space-between",
  padding: "15px 0",
  borderBottom: "1px solid #eee",
};

const dotsBtn = {
  border: "none",
  background: "transparent",
  cursor: "pointer",
};

const menu = {
  position: "absolute",
  right: 0,
  top: 20,
  background: "#fff",
  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
  padding: 10,
};

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const modal = { width: 600, background: "#fff", padding: 20 };
const grid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 };

const saveBtn = {
  background: "#2874f0",
  color: "#fff",
  border: "none",
  padding: "8px 14px",
};

const cancelBtn = {
  background: "#ccc",
  padding: "8px 14px",
  border: "none",
};
