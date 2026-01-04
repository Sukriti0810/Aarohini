import "../styles/Filter.css";

export default function Filter() {
  return (
    <aside className="filter">
      <h3>Filters</h3>

      <p>Size</p>
      <div className="sizes">
        <span>S</span><span>M</span><span>L</span><span>XL</span>
      </div>

      <p>Colors</p>
      <div className="colors">
        <span className="c red"></span>
        <span className="c blue"></span>
        <span className="c green"></span>
        <span className="c yellow"></span>
        <span className="c black"></span>
      </div>

      <p>Price</p>
      <ul>
        <li> ₹500 – ₹1000</li>
        <li>₹1000 – ₹1500</li>
        <li>₹1500 – ₹2000</li>
        <li>₹2000 – ₹2500</li>
        <li>₹2500+</li>
      </ul>
    </aside>
  );
}
