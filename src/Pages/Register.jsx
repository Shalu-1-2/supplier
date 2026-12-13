import React, { useState, useEffect } from 'react';
import './CSS/Register.css';
import { useNavigate, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaTint, FaSnowflake, FaExclamationCircle } from 'react-icons/fa';
import supplierApi from '../services/api';
import { showSuccess, showError } from '../utils/notify';
import LocationButton from '../Components/LocationButton';

const Register = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const supplier = localStorage.getItem('supplier');
    if (isLoggedIn && supplier) {
      navigate('/home', { replace: true });
    }
  }, [navigate]);

  const [businessName, setBusinessName] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [waterType, setWaterType] = useState(['Normal', 'Cold']);
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [supplyRange, setSupplyRange] = useState('5 km');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [coords, setCoords] = useState(null);

  const handleLocation = (found) => {
    setCoords({ lat: found.lat, lng: found.lng });
    if (found.area) setLocation(found.area);
    if (found.address) setAddress(found.address);
  };

  const handleWaterType = (type) => {
    if (waterType.includes(type)) {
      setWaterType(waterType.filter((t) => t !== type));
    } else {
      setWaterType([...waterType, type]);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match');
      return;
    }

    if (waterType.length === 0) {
      setError('Please select at least one water type');
      return;
    }

    setLoading(true);
    const supplier = {
      businessName,
      name,
      phone,
      waterType,
      location,
      address,
      email,
      password,
      supplyRange,
      ...coords
    };

    try {
      await supplierApi.register(supplier);
      showSuccess('Partner account created! Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      const msg = err.message || 'Registration failed';
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="mobile-container">
        <div className="header">
          <div className="logo-box">
            <FaTint style={{ color: '#0a8fda' }} />
            <span className="brand-name">JalMitra Partner</span>
          </div>
          <h1 className="page-title">Supplier Registration</h1>
          <p className="page-subtitle">Create your verified supplier account and start receiving orders</p>
        </div>

        {error && (
          <div className="login-error-banner">
            <FaExclamationCircle />
            <span>{error}</span>
          </div>
        )}

        <form className="registration-form" onSubmit={handleRegister}>
          <div className="form-group">
            <label className="form-label" htmlFor="businessName">Business / Agency Name *</label>
            <input
              type="text"
              id="businessName"
              className="form-input"
              placeholder="e.g. Mishra Water Supply"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="name">Owner Full Name *</label>
            <input
              type="text"
              id="name"
              className="form-input"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="phone">Phone Number *</label>
            <input
              type="tel"
              id="phone"
              className="form-input"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="range">Supply Range *</label>
            <input
              type="text"
              id="range"
              className="form-input"
              placeholder="e.g. 5 km"
              value={supplyRange}
              onChange={(e) => setSupplyRange(e.target.value)}
              required
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Water Types Supplied *</label>
            <div className="water-type-options">
              <label className={`checkbox-option ${waterType.includes('Cold') ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={waterType.includes('Cold')}
                  onChange={() => handleWaterType('Cold')}
                />
                <FaSnowflake style={{ color: '#0a8fda' }} />
                <span>Cold Water</span>
              </label>

              <label className={`checkbox-option ${waterType.includes('Normal') ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={waterType.includes('Normal')}
                  onChange={() => handleWaterType('Normal')}
                />
                <FaTint style={{ color: '#0a8fda' }} />
                <span>Normal Water</span>
              </label>
            </div>
          </div>

          <LocationButton onFound={handleLocation} />

          <div className="form-group">
            <label className="form-label" htmlFor="location">Area / City *</label>
            <input
              type="text"
              id="location"
              className="form-input"
              placeholder="e.g. Aliganj, Lucknow"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              className="form-input"
              placeholder="business@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="address">Full Shop / Plant Address *</label>
            <input
              type="text"
              id="address"
              className="form-input"
              placeholder="Plot / Shop No., Street, Landmark"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password *</label>
            <div className="input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                className="form-input password-input"
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm-password">Confirm Password *</label>
            <div className="input-wrapper">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirm-password"
                className="form-input password-input"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Partner Account'}
          </button>

          <div className="login-link">
            Already have a partner account?
            <Link to="/login">Sign In</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
