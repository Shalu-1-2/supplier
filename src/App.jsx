import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

import Splash from "./Pages/Splash";
import Register from "./Pages/Register";
import Login from "./Pages/Login";
import Welcome from "./Pages/Welcome";
import Orders from "./Pages/Orders";
import Products from "./Pages/Products";
import MyProfile from "./Pages/MyProfile";
import Users from "./Pages/Users";
import AddProduct from "./Pages/AddProduct";
import BottomBar from "./Components/BottomBar";
import Home from "./Pages/Home";
import OrderDetail from "./Pages/OrderDetail";
import EditProduct from "./Pages/EditProduct";
import Notification from "./Components/Notification";
import EditProfile from "./Pages/EditProfile";
import CustomerReviews from "./Pages/CustomerReviews";
import ProtectedRoute from "./Components/ProtectedRoute";

const App = () => {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Splash />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/welcome" element={<Welcome />} />

        {/* Protected routes — supplier login required */}
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
        <Route path="/add-product" element={<ProtectedRoute><AddProduct /></ProtectedRoute>} />
        <Route path="/order-detail" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
        <Route path="/customer-review" element={<ProtectedRoute><CustomerReviews /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
        <Route path="/bottom" element={<ProtectedRoute><BottomBar /></ProtectedRoute>} />
        <Route path="/edit-product/:id" element={<ProtectedRoute><EditProduct /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notification /></ProtectedRoute>} />
        <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
};

export default App;
