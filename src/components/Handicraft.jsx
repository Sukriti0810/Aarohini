import "./../styles/Handicraft.css";
import handicraft1 from "./images/handicraft1.jpeg";
import handicraft2 from "./images/handicraft2.jpeg";
import handicraft3 from "./images/handicraft3.jpeg";

const allItems = [
    {
      id: 1,
      name: "Macrame Bag",
      type: "handicraft",
      image: handicraft1,
      pricing: { mrp: 1500, discountPercent: 20 },
      rating: { value: 4.5 }
    },
    {
      id: 2,
      name: "Handloom Saree",
      type: "handicraft",
      image: handicraft2,
      pricing: { mrp: 3000, discountPercent: 15 },
      rating: { value: 4.7 }
    },
    {
      id: 3,
      name: "Kurti Set",
      type: "clothing",
      image: handicraft3,
      pricing: { mrp: 2200, discountPercent: 18 },
      rating: { value: 4.6 }
    }
  ];

  const currentProduct = allItems[0];

export default function SimilarProducts() {
  return (
    <section className="new-arrivals-section">
        <h2 className="section-title">Handicrafts</h2>

        <div className="new-arrivals-grid">
          {allItems.slice(0, 3).map((item) => (
            <div className="arrival-card" key={item.id}>
              {/* Image safe even if missing */}
              <img
                src={item.image || "/images/placeholder.png"}
                alt={item.name}
              />

              <h3>{item.name}</h3>
              <p className="price">
                ₹
                {Math.round(
                  item.pricing.mrp -
                  (item.pricing.mrp * item.pricing.discountPercent) / 100
                )}
              </p>

              <button className="view-btn">View Product</button>
            </div>
          ))}
        </div>

        <div className="view-more-wrapper">
          <button className="view-more-btn">View More</button>
        </div>
      </section>
  )
}