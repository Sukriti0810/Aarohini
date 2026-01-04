function ProductCard({ name, price }) {
  return (
    <div className="product-card">
      <h4>{name}</h4>
      <p>₹{price}</p>
      <button>View Product</button>
    </div>
  );
}

export default ProductCard;
