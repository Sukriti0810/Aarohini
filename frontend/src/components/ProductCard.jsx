function ProductCard({ product }) {
  return (
    <div className="product-card">
      <div className="product-image-wrapper">
        {/* ✅ ONLY THIS LINE LOGIC CHANGED */}
       <img
  src={
    product.images?.[0] ||   // if array exists
    product.image ||         // fallback single image
    product.imageUrl ||
    product.imageurl ||
    "https://via.placeholder.com/300"
  }
  alt={product.name}
  className="product-img"
  onError={(e) => {
    e.target.src = "https://via.placeholder.com/300";
  }}
/>

        <div className="price-badge">
          ₹{product.price}
        </div>
      </div>

      <h4>{product.name}</h4>
    </div>
  );
}

export default ProductCard;