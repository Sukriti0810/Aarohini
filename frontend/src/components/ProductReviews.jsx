import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs
} from "firebase/firestore";

export default function ProductReviews({ productId }) {

  const [reviews, setReviews] = useState([]);

  useEffect(() => {

    const fetchReviews = async () => {

      try {

        const q = query(
          collection(db, "reviews"),
          where("productId", "==", productId)
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        setReviews(data);

      } catch (error) {
        console.error("Review fetch error:", error);
      }

    };

    fetchReviews();

  }, [productId]);

  /* Hide section completely if no reviews */

  if (reviews.length === 0) return null;

  return (

    <div style={{ marginTop: "30px" }}>

      <h3>Customer Reviews</h3>

      {reviews.map((review) => (

        <div
          key={review.id}
          style={{
            borderBottom: "1px solid #eee",
            padding: "15px 0"
          }}
        >

          <div style={{ fontWeight: "bold" }}>
            {review.userName}
          </div>

          <div style={{ color: "#ff9800", margin: "4px 0" }}>
            {"★".repeat(review.rating)}
          </div>

          <p>{review.reviewText}</p>

          {review.imageUrl && (
            <img
              src={review.imageUrl}
              alt="review"
              style={{
                width: "120px",
                borderRadius: "8px",
                marginTop: "8px"
              }}
            />
          )}

        </div>

      ))}

    </div>

  );

}