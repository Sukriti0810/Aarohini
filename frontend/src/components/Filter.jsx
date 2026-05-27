import { useState } from "react";
import "../styles/Filter.css";

const MIN_OPTIONS = [250, 500];
const MAX_OPTIONS = [250, 500, 1000, 2000, 3000, "3000+"];

export default function Filter({ filters, setFilters }) {
  const min = filters.price?.[0] ?? 0;
  const max = filters.price?.[1] ?? 3000;

  const setMin = (v) => setFilters({ ...filters, price: [v, max] });

  const setMax = (v) =>
    setFilters({
      ...filters,
      price: [min, v === "3000+" ? 999999 : v],
    });

  const clearAll = () => setFilters({ color: null, price: null });

  return (
    <aside className="fk-filter">
      {/* PRICE */}
      <div className="fk-section">
        <div className="fk-header">
          <span>PRICE</span>
        </div>

        <input
          type="range"
          min="0"
          max="3000"
          step="250"
          value={max >= 999999 ? 3000 : max}
          onChange={(e) =>
            setFilters({ ...filters, price: [0, Number(e.target.value)] })
          }
          className="fk-slider"
        />

        <div className="fk-price-box">
          <select value={min} onChange={(e) => setMin(Number(e.target.value))}>
            <option value={0}>Min</option>
            {MIN_OPTIONS.map((v) => (
              <option key={v} value={v}>
                ₹{v}
              </option>
            ))}
          </select>

          <span>to</span>

          <select
            value={max >= 999999 ? "3000+" : max}
            onChange={(e) =>
              setMax(
                e.target.value === "3000+" ? "3000+" : Number(e.target.value)
              )
            }
          >
            {MAX_OPTIONS.map((v) => (
              <option key={v} value={v}>
                ₹{v}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filters.price && (
        <button className="fk-clear-all" onClick={clearAll}>
          Clear Filters
        </button>
      )}
    </aside>
  );
}