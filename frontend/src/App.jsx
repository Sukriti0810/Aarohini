import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Terms from "./pages/Terms";
import Wishlist from "./pages/Wishlist";
import JobApply from "./pages/JobApply";
import "./App.css";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import UserAdminDetails from "./pages/UserAdminDetails";
import AdminUsers from "./pages/AdminUsers";
import ContactUs from "./pages/ContactUs";

import About from "./pages/About";
import DeliveryAgent from "./pages/DeliveryAgent";
import DeliverySlot from "./pages/DeliverySlot";
import DeliveryDashboard from "./pages/DeliveryDashboard";
import DeliveryOTP from "./pages/DeliveryOTP";
import AdminDashboard from "./pages/AdminDashboard";

import AdminAddProduct from "./pages/AdminAddProduct";
import SellerAddProduct from "./pages/SellerAddProduct";
import StartSelling from "./pages/StartSelling";
import SellerProfile from "./pages/SellerProfile";
import SellerManage from "./pages/SellerManage";
import SellerLogin from "./pages/SellerLogin";
import AdminOrders from "./pages/AdminOrders";
import AdminClothingSales from "./pages/AdminClothingSales";
import AdminAddOrder from "./pages/AdminAddOrder";
import AdminSales from "./pages/AdminSales";
import AdminReport from "./pages/AdminReport";

import HandicraftGrid from "./components/HandicraftGrid";
import AdminManageProducts from "./pages/AdminManageProducts";
import AdminHome from "./pages/AdminHome";
import DeliveryProfile from "./pages/DeliveryProfile";
import AdminManageHandicraft from "./pages/AdminManageHandicraft";
import UserOrderDetail from "./pages/UserOrderDetail";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";

import BecomeDeliveryAgent from "./pages/BecomeDeliveryAgent";
import DeliveryLogin from "./pages/DeliveryLogin";
import UserOrders from "./pages/UserOrders";
import WriteReview from "./pages/WriteReview";
import JobDetails from "./pages/JobDetails";
import SellerDashboard from "./pages/SellerDashboard";
import SellerDetail from "./pages/SellerDetail";
import DeliveryAgentAdminDashboard from "./pages/DeliveryAgentAdminDashboard";
import DeliveryAgentAdminDetails from "./pages/DeliveryAgentAdminDetails";
import AdminOTP from "./pages/AdminOTP";
import CustomerFeedback from "./pages/CustomerFeedback";

import ProductDetailHandicraft from "./pages/ProductDetailHandicraft";
import AdminStats from "./pages/AdminStats";
import SellerProducts from "./pages/SellerProducts";
import SellerOrders from "./pages/SellerOrders";

export default function App() {
  const location = useLocation();

  // Hide Header & Footer on auth pages
  const hideHeaderFooter =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/terms";

  return (
    <>
      {!hideHeaderFooter && <Header />}

      <Routes>
        <Route path="/" element={<Home />} />

        {/* Products */}
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/handicraft" element={<HandicraftGrid />} />
        <Route
          path="/handicraft-product/:id"
          element={<ProductDetailHandicraft />}
        />

        {/* User */}
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success/:orderId" element={<OrderSuccess />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/orders" element={<UserOrders />} />
        <Route path="/write-review" element={<WriteReview />} />
        <Route path="/customer-feedback" element={<CustomerFeedback />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/seller-login" element={<SellerLogin />} />
        <Route path="/delivery-login" element={<DeliveryLogin />} />
        <Route path="/admin-auth" element={<AdminOTP />} />

        {/* Static */}
        <Route path="/about" element={<About />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/jobapply" element={<JobApply />} />

        {/* Delivery */}
        <Route path="/delivery-agent" element={<DeliveryAgent />} />
        <Route
          path="/become-delivery-agent"
          element={<BecomeDeliveryAgent />}
        />
        <Route path="/delivery-dashboard" element={<DeliveryDashboard />} />
        <Route path="/delivery-profile" element={<DeliveryProfile />} />
        <Route path="/delivery-slot" element={<DeliverySlot />} />

        {/* ✅ FIXED ROUTE HERE */}
        <Route path="/delivery-otp/:orderId/:email" element={<DeliveryOTP />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin-home" element={<AdminHome />} />
        <Route path="/admin/stats" element={<AdminStats />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/add-product" element={<AdminAddProduct />} />
        <Route
          path="/admin/manage-products"
          element={<AdminManageProducts />}
        />
        <Route
          path="/admin/manage-handicraft"
          element={<AdminManageHandicraft />}
        />
        <Route path="/admin/clothing-sales" element={<AdminClothingSales />} />
        <Route path="/admin/sales" element={<AdminSales />} />
        <Route path="/admin/report" element={<AdminReport />} />
        <Route path="/admin/add-order" element={<AdminAddOrder />} />
        <Route path="/admin/job-applications" element={<JobDetails />} />
        <Route path="/admin/sellers" element={<SellerDashboard />} />
        <Route
          path="/admin/delivery-agents"
          element={<DeliveryAgentAdminDashboard />}
        />
        <Route
          path="/admin/delivery-agent/:id"
          element={<DeliveryAgentAdminDetails />}
        />
        <Route path="/admin/user/:id" element={<UserAdminDetails />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/orders/:orderId" element={<UserOrderDetail />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Seller */}
        <Route path="/start-selling" element={<StartSelling />} />
        <Route path="/seller/add-product" element={<SellerAddProduct />} />
        <Route path="/seller-profile" element={<SellerProfile />} />
        <Route path="/seller/manage" element={<SellerManage />} />
        <Route path="/seller/:sellerId" element={<SellerDetail />} />
        <Route path="/sellers/:sellerId" element={<SellerProducts />} />
        <Route path="/seller/orders" element={<SellerOrders />} />
      </Routes>

      {!hideHeaderFooter && <Footer />}
    </>
  );
}