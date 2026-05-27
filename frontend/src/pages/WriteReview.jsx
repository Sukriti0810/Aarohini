import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { db, auth } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import "../styles/WriteReview.css";

export default function WriteReview() {

  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return <h2 style={{ padding: "40px" }}>Review page not found</h2>;
  }

  const {
    productId,
    productName,
    productImage,
    productType = "clothing"   // ⭐ default value fix
  } = state;

  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {

    try {

      if (!auth.currentUser) {
        alert("Please login first");
        return;
      }

      if (rating === 0) {
        alert("Please select rating");
        return;
      }

      if (!reviewText.trim()) {
        alert("Please write review");
        return;
      }

      setLoading(true);

      await addDoc(collection(db, "reviews"), {

        productId,
        productType,   // ⭐ now always defined
        userEmail: auth.currentUser.email,
        userName: auth.currentUser.displayName || "User",
        rating,
        reviewText,
        imageUrl: "",
        createdAt: serverTimestamp(),

      });

      alert("Review submitted successfully!");

      if (productType === "handicraft") {
        navigate(`/handicraft-product/${productId}`);
      } else {
        navigate(`/product/${productId}`);
      }

    } catch (error) {

      console.error("Review submit error:", error);
      alert("Failed to submit review");

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="review-page">

      <h2>Write a Review</h2>

      <div className="review-product">
        <img src={productImage} alt={productName} />
        <h3>{productName}</h3>
      </div>

      <div className="rating-stars">
        {[1,2,3,4,5].map((star)=>(
          <span
            key={star}
            onClick={()=>setRating(star)}
            style={{
              cursor:"pointer",
              fontSize:"28px",
              color: star <= rating ? "#ff9800" : "#ccc"
            }}
          >
            ★
          </span>
        ))}
      </div>

      <textarea
        placeholder="Write your review..."
        value={reviewText}
        onChange={(e)=>setReviewText(e.target.value)}
      />

      <button onClick={handleSubmit} disabled={loading}>
        {loading ? "Submitting..." : "Submit Review"}
      </button>

    </div>

  );

}