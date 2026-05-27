import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";


export default function SellerProducts() {
  const { sellerId } = useParams();
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(
          collection(db, "sellers", sellerId, "handicraft")
        );

        setProducts(
          snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
        );
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    if (sellerId) {
      fetchProducts();
    }
  }, [sellerId]);

  return (
    <div style={{ padding: "30px" }}>
      <h2>All Products</h2>

      {products.length === 0 ? (
        <p>No products available</p>
      ) : (
        <div className="product-grid">
          {products.map(p => (
            <div
              className="product-card"
              key={p.id}
              onClick={() =>
                navigate(`/handicraft/${p.publicProductId || p.id}`)
              }
              style={{ cursor: "pointer" }}
            >
              <img
                src={p.imageurl}
                alt={p.name}
                onError={(e) =>
                  (e.target.src = "/placeholder.png")
                }
                style={{
                  width: "100%",
                  height: "200px",
                  objectFit: "cover",
                  borderRadius: "10px"
                }}
              />

              <h4>{p.name}</h4>
              <p>₹{p.price}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}