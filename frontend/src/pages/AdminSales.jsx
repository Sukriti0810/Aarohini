import React, { useState } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import "../styles/AdminSales.css";

export default function AdminSales() {
  const [orders, setOrders] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [filterType, setFilterType] = useState("thisMonth");
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);

  const monthNames = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  const yearOptions = [];
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= currentYear - 5; y--) yearOptions.push(y);

  const getMonthStartEnd = (month, year) => {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    return { start, end };
  };

  const getYearStartEnd = (year) => ({
    start: new Date(year, 0, 1),
    end: new Date(year, 11, 31, 23, 59, 59),
  });

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // ✅ FETCH ONLY ADMIN ORDERS (same as AdminOrders page)
      const snapshot = await getDocs(collection(db, "adminOrders"));

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      let startDate, endDate;
      const now = new Date();

      switch (filterType) {
        case "thisMonth":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
          endDate.setMilliseconds(-1);
          break;

        case "last3Months":
          startDate = new Date();
          startDate.setMonth(startDate.getMonth() - 3);
          endDate = now;
          break;

        case "last6Months":
          startDate = new Date();
          startDate.setMonth(startDate.getMonth() - 6);
          endDate = now;
          break;

        case "specificMonth":
          ({ start: startDate, end: endDate } =
            getMonthStartEnd(filterMonth, filterYear));
          break;

        case "yearly":
          ({ start: startDate, end: endDate } =
            getYearStartEnd(filterYear));
          break;

        default:
          startDate = new Date(0);
          endDate = now;
      }

      let totalOrdersCount = 0;
      let totalAmountSum = 0;

      // ✅ MAIN FIX LOGIC
      data.forEach((order) => {
        if (!order.createdAt) return;

        const orderDate =
          order.createdAt?.toDate?.() || new Date(order.createdAt);

        if (orderDate >= startDate && orderDate <= endDate) {
          totalOrdersCount++;

          let orderTotal = 0;

          // ✅ CASE 1: products array (like AdminOrders page)
          if (Array.isArray(order.products) && order.products.length > 0) {
            orderTotal = order.products.reduce((sum, p) => {
              const price = Number(p.price || 0);
              const qty = Number(p.quantity || 0);
              return sum + price * qty;
            }, 0);
          }
          // ✅ CASE 2: direct amount field (VERY IMPORTANT FIX)
          else if (order.amount) {
            orderTotal = Number(order.amount);
          }
          else if (order.totalAmount) {
            orderTotal = Number(order.totalAmount);
          }

          totalAmountSum += orderTotal;
        }
      });

      setTotalOrders(totalOrdersCount);
      setTotalAmount(totalAmountSum);
      setOrders(data);
      setLoading(false);

    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setLoading(false);
    }
  };

  const getReportLabel = () => {
    switch (filterType) {
      case "thisMonth":
        return "This Month Report";
      case "last3Months":
        return "Last 3 Months Report";
      case "last6Months":
        return "Last 6 Months Report";
      case "specificMonth":
        return `${monthNames[filterMonth - 1]} ${filterYear} Report`;
      case "yearly":
        return `${filterYear} Yearly Report`;
      default:
        return "Report";
    }
  };

  const reportLabelInside = getReportLabel();

  return (
    <div className="admin-sales-container">
      <h1>Admin Sales Dashboard</h1>

      <div className="filter-section">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="thisMonth">This Month</option>
          <option value="last3Months">Last 3 Months</option>
          <option value="last6Months">Last 6 Months</option>
          <option value="specificMonth">Specific Month</option>
          <option value="yearly">Yearly</option>
        </select>

        {filterType === "specificMonth" && (
          <>
            <select value={filterMonth} onChange={(e) => setFilterMonth(Number(e.target.value))}>
              {monthNames.map((name, index) => (
                <option key={index} value={index + 1}>{name}</option>
              ))}
            </select>

            <select value={filterYear} onChange={(e) => setFilterYear(Number(e.target.value))}>
              {yearOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </>
        )}

        {filterType === "yearly" && (
          <select value={filterYear} onChange={(e) => setFilterYear(Number(e.target.value))}>
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        )}

        <button onClick={fetchOrders}>Generate Report</button>
      </div>

      <div className="stats-cards">
        <div className="card card-orders">
          <div className="report-inside">{loading ? "Loading..." : reportLabelInside}</div>
          <h3>Total Orders</h3>
          <p>{loading ? "Loading..." : totalOrders}</p>
        </div>

        <div className="card card-amount">
          <div className="report-inside">{loading ? "Loading..." : reportLabelInside}</div>
          <h3>Total Amount</h3>
          <p>{loading ? "Loading..." : `₹${totalAmount}`}</p>
        </div>
      </div>
    </div>
  );
}