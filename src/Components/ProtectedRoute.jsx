import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute — agar supplier logged in nahi hai to /login pe redirect karo
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const hasSupplier = localStorage.getItem('supplier');

  if (!isLoggedIn || !hasSupplier) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ returnTo: location.pathname + location.search }}
      />
    );
  }

  return children;
};

export default ProtectedRoute;

