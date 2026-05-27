import "../styles/SortBar.css";

const SORT_OPTIONS = [
  { label: "Recommended", value: "recommended" },
  { label: "New Arrivals", value: "new" },
  { label: "Price: Low to High", value: "priceLowHigh" },
  { label: "Price: High to Low", value: "priceHighLow" },
];

export default function SortBar({ sortBy, setSortBy }) {
  return (
    <div className="sort-bar">
      <span className="sort-label">Sort by :</span>

      <div className="sort-dropdown">
        <button className="sort-btn">
          {SORT_OPTIONS.find((o) => o.value === sortBy)?.label || "Recommended"}
          <span className="arrow">▾</span>
        </button>

        <div className="sort-menu">
          {SORT_OPTIONS.map((opt) => (
            <div
              key={opt.value}
              className={`sort-item ${sortBy === opt.value ? "active" : ""}`}
              onClick={() => setSortBy(opt.value)}
            >
              {opt.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}