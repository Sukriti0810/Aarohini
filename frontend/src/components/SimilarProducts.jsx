// import { useEffect, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "../styles/SimilarProductsSection.css";

// export default function SimilarProducts({
//   productId,
//   type,
//   productName,   // ✅ NEW PROP
// }) {
//   const [items, setItems] = useState([]);
//   const sliderRef = useRef(null);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const loadProducts = async () => {
//       try {
//         let data = [];

//         // 🔥 Fetch based on type
//         if (type === "handicraft") {
//           const res = await fetch("http://localhost:5002/api/Handicraft");
//           data = await res.json();
//         } else {
//           const res = await fetch("http://localhost:5002/api/products");
//           data = await res.json();
//         }

//         if (!productName) return;

//         const baseKeyword = productName.split(" ")[0].toLowerCase(); 
//         // Example: "Red Saree" → "red"
//         // If you want better match, use full name matching instead

//         const filtered = data.filter((p) => {
//           const pid = p.id || p._id;
//           const name = p.name?.toLowerCase() || "";

//           return (
//             String(pid) !== String(productId) && // remove current
//             name.includes(baseKeyword)          // match by name
//           );
//         });

//         setItems(filtered.slice(0, 12));
//       } catch (err) {
//         console.error("Error loading similar products:", err);
//       }
//     };

//     loadProducts();
//   }, [productId, type, productName]);

//   const scrollLeft = () => {
//     sliderRef.current?.scrollBy({ left: -300, behavior: "smooth" });
//   };

//   const scrollRight = () => {
//     sliderRef.current?.scrollBy({ left: 300, behavior: "smooth" });
//   };

//   const handleClick = (item) => {
//     const pid = item.id || item._id;

//     if (type === "handicraft") {
//       navigate(`/handicraft-product/${pid}`);
//     } else {
//       navigate(`/product/${pid}`);
//     }

//     setTimeout(() => {
//       window.scrollTo({ top: 0, behavior: "smooth" });
//     }, 50);
//   };

//   if (!items.length) return null;

//   return (
//     <div className="suggest-section">
//       <h2>Similar Products</h2>

//       <div className="slider-wrapper">
//         <button className="nav-btn left" onClick={scrollLeft}>
//           ‹
//         </button>

//         <div className="slider" ref={sliderRef}>
//           {items.map((item) => {
//             const pid = item.id || item._id;

//             const image =
//               item.images?.[0] ||
//               item.image ||
//               item.imageurl ||
//               item.imageUrl ||
//               "/placeholder.png";

//             return (
//               <div
//                 key={pid}
//                 className="suggest-card"
//                 onClick={() => handleClick(item)}
//                 style={{ cursor: "pointer" }}
//               >
//                 <img
//                   src={image}
//                   alt={item.name}
//                   className="similar-product-image"
//                 />

//                 <p className="title">{item.name}</p>

//                 <p className="price">
//                   ₹{item.price || item.mrp || 0}
//                 </p>
//               </div>
//             );
//           })}
//         </div>

//         <button className="nav-btn right" onClick={scrollRight}>
//           ›
//         </button>
//       </div>
//     </div>
//   );
// }