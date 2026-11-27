import React, { useState, useEffect } from 'react';
import BottomBar from '../Components/BottomBar';
import '../Pages/CSS/Orders.css';
import { FaUser, FaPhoneAlt, FaMapMarkerAlt, FaSearch } from 'react-icons/fa';
import { IoMdArrowRoundBack } from 'react-icons/io';
import { NavLink } from 'react-router-dom';
import supplierApi from '../services/api';

const Users = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supplierApi
      .getCustomers()
      .then((data) => {
        if (Array.isArray(data)) {
          setCustomers(data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(
    (c) =>
      (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.mobile || '').includes(search) ||
      (c.address || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f3f8fb', paddingBottom: '105px' }}>
      <div className="orders-outer">
        <div className="icons-header">
          <div className="icons-back">
            <NavLink to="/home">
              <IoMdArrowRoundBack />
            </NavLink>
          </div>
          <h1>My Customers</h1>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: '#ffffff',
            border: '1px solid #e3edf2',
            borderRadius: '14px',
            padding: '12px 16px',
            marginBottom: '16px',
            boxShadow: '0 4px 12px rgba(23, 75, 100, 0.04)'
          }}
        >
          <FaSearch style={{ color: '#718697' }} />
          <input
            type="text"
            placeholder="Search customers by name, phone or area"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              width: '100%',
              fontSize: '13.5px',
              background: 'transparent'
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#17384b' }}>
            Total Customers: {filtered.length}
          </span>
        </div>

        {loading ? (
          <div className="no-product" style={{ marginTop: 0 }}>
            <p>Loading customers from database...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="no-product" style={{ marginTop: 0 }}>
            <p>No customers found.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {filtered.map((customer, idx) => (
              <div className="orders-outer-card" key={idx} style={{ alignItems: 'center' }}>
                <div className="orders-image">
                  <FaUser />
                </div>

                <div className="orders-content">
                  <h3>{customer.name || 'Customer'}</h3>
                  <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FaPhoneAlt style={{ fontSize: '11px', color: '#0a8fda' }} />
                    {customer.mobile}
                  </p>
                  <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FaMapMarkerAlt style={{ fontSize: '11px', color: '#0a8fda' }} />
                    {customer.address || 'Lucknow'}
                  </p>
                </div>

                <div className="delivered" style={{ alignItems: 'flex-end' }}>
                  <p>{customer.ordersCount || 1} Orders</p>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#078554' }}>
                    ₹{customer.totalSpent || 0}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomBar />
    </div>
  );
};

export default Users;
