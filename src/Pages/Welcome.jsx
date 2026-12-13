import React, { useEffect } from "react";
import "../Pages/Welcome.css";
import { NavLink, useNavigate } from "react-router-dom";
import { FaArrowRight, FaTint, FaCheckCircle, FaTruck, FaBoxOpen } from "react-icons/fa";

const Welcome = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const hasSupplier = localStorage.getItem("supplier");
    if (isLoggedIn && hasSupplier) {
      navigate("/home", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="welcome-page">
      <div className="welcome-background"></div>
      <div className="welcome-overlay"></div>

      <div className="welcome-content">
        <div className="welcome-screen">
          <div className="welcome-water-icon">
            <FaTint />
          </div>

          <p className="welcome-small-text">
            JALMITRA PARTNER PORTAL
          </p>

          <h1>
            Grow Your Water
            <br />
            <span>Supply Business</span>
          </h1>

          <p className="welcome-description">
            Accept live customer orders, manage your 20L water inventory, and track doorstep deliveries effortlessly.
          </p>

          <div className="welcome-highlights">
            <span><FaCheckCircle /> Live Order Alerts</span>
            <span><FaBoxOpen /> Stock Management</span>
            <span><FaTruck /> Fast Delivery Sync</span>
          </div>

          <div className="welcome-footer">
          <NavLink to="/register" className="get-started-btn">
            <span>Get Started</span>
            <FaArrowRight className="back-icon" />
          </NavLink>

          <div className="welcome-login-row">
            Already registered?{" "}
            <NavLink to="/login" className="welcome-login-link">
              Sign In
            </NavLink>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
