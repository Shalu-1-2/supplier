import React, { useEffect } from "react";
import "../Pages/Splash.css";
import { useNavigate } from "react-router-dom";

function Splash() {
  const navigate = useNavigate();

  const getDest = () => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const hasSupplier = localStorage.getItem("supplier");
    return isLoggedIn && hasSupplier ? "/home" : "/welcome";
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(getDest(), { replace: true });
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="splash"
      onClick={() => navigate(getDest(), { replace: true })}
      style={{ cursor: "pointer" }}
    >
      <video className="splash-video" autoPlay muted loop playsInline>
        <source src="/spalash-bg.mp4" type="video/mp4" />
      </video>
      <div className="splash-overlay"></div>

      <div className="splash-content">
        <img src="/logo.png" alt="JalMitra Logo" className="splash-logo" />
        <div className="loading"></div>
      </div>
    </div>
  );
}

export default Splash;
