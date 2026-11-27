import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaTint, FaExclamationCircle } from 'react-icons/fa';
import './CSS/Login.css';
import supplierApi from '../services/api';
import { showSuccess, showError } from '../utils/notify';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const hasSupplier = localStorage.getItem('supplier');
    if (isLoggedIn && hasSupplier) {
      const dest = location.state?.returnTo || '/home';
      navigate(dest, { replace: true });
    }
  }, [navigate, location.state]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await supplierApi.login(email.trim(), password);
      if (res && res.success) {
        showSuccess('Welcome back to JalMitra!');
        const dest = location.state?.returnTo || '/home';
        navigate(dest, { replace: true });
        return;
      }
      setError('Invalid email or password');
      showError('Invalid email or password');
    } catch (err) {
      const msg = err.message || 'Invalid Email or Password';
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('supplier@jalmitra.com');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="login-container">
      <div className="login-card-shell">
        <div className="login-header">
          <div className="login-logo-box">
            <img src="/logo-bg.png" alt="JalMitra Supplier" className="loginimg" />
          </div>
          <div className="login-brand-badge">
            <FaTint /> JalMitra Partner
          </div>
          <h1 className="login-title">Supplier Login</h1>
          <p className="login-subtitle">
            Manage your water inventory, orders &amp; deliveries
          </p>
        </div>

        {error && (
          <div className="login-error-banner">
            <FaExclamationCircle />
            <span>{error}</span>
          </div>
        )}

        <form className="login-form" onSubmit={handleLogin}>
          <div className="login-form-group">
            <label className="login-label" htmlFor="email">Email Address</label>
            <div className="login-input-wrap">
              <FaEnvelope className="login-input-icon" />
              <input
                type="email"
                id="email"
                className="login-input"
                placeholder="supplier@jalmitra.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="login-form-group">
            <label className="login-label" htmlFor="password">Password</label>
            <div className="login-password-wrapper">
              <FaLock className="login-input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                className="login-input login-password-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="login-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="login-options">
            <label className="remember-me">
              <input type="checkbox" defaultChecked />
              <span>Keep me signed in</span>
            </label>

            <button
              type="button"
              className="demo-fill-btn"
              onClick={fillDemo}
            >
              Use Demo Account
            </button>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="register-link">
          <span>New water supplier?</span>
          <button type="button" onClick={() => navigate('/register')}>
            Create Partner Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
