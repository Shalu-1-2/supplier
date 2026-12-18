import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../Pages/CSS/OrderDetail.css';
import { IoArrowBack } from 'react-icons/io5';
import { FaUser, FaCheckCircle, FaCheck, FaClock, FaTruck, FaCheckDouble } from 'react-icons/fa';
import { FaBottleWater } from 'react-icons/fa6';
import supplierApi from '../services/api';
import { showSuccess, showError } from '../utils/notify';

const OrderDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const passedOrder = location.state?.order;

  const [order, setOrder] = useState(
    passedOrder || {
      id: 'ORD001',
      orderId: 'ORD001',
      customerName: 'Customer',
      customerMobile: '+91 98765 43210',
      customerAddress: 'Lucknow',
      waterType: 'Cold',
      quantity: 2,
      totalPrice: 70,
      paymentMethod: 'cod',
      status: 'Pending',
      rawStatus: 'Placed',
      date: 'Placed Today'
    }
  );

  const [currentStatus, setCurrentStatus] = useState(order.rawStatus || order.status || 'Placed');
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleBack = () => {
    navigate('/orders');
  };

  const handleUpdateStatus = async (newStatus) => {
    setUpdating(true);
    setFeedback('');
    const targetId = order.orderId || order.id;
    try {
      await supplierApi.updateOrderStatus(targetId, newStatus);
      setCurrentStatus(newStatus);
      setOrder((prev) => ({
        ...prev,
        rawStatus: newStatus,
        status: newStatus === 'Delivered' ? 'Delivered' : 'Pending'
      }));
      setFeedback(`Order #${targetId} updated to "${newStatus}" and synced to database!`);
      showSuccess(`Order #${targetId} marked as ${newStatus}`);
    } catch {
      setFeedback('Failed to update status. Please try again.');
      showError('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="order-details-page">
      <div className="order-details-header">
        <button className="order-back-btn" onClick={handleBack}>
          <IoArrowBack />
        </button>
        <h3>Order Details</h3>
      </div>

      <div className="order-details-container">
        {/* Order Summary */}
        <div className="order-summary">
          <div className="order-summary-top">
            <h2>#{order.orderId || order.id}</h2>
            <span className="order-status">{currentStatus}</span>
          </div>
          <p className="order-date" style={{ margin: '8px 0 0', fontSize: '12px', color: '#718697' }}>
            {order.date || 'Water Delivery Order'}
          </p>
        </div>

        {/* Customer Details */}
        <div className="customer-details">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaUser style={{ color: '#0a8fda' }} />
            Customer Details
          </h3>

          <div className="customer-info">
            <div className="info-row">
              <span className="info-label">Name:</span>
              <strong>{order.customerName}</strong>
            </div>
            <div className="info-row">
              <span className="info-label">Mobile:</span>
              <strong>{order.customerMobile}</strong>
            </div>
            <div className="info-row">
              <span className="info-label">Location:</span>
              <strong>{order.customerAddress}</strong>
            </div>
            {order.customerCoords && (
              <div className="info-row">
                <span className="info-label">Map:</span>
                <a
                  href={`https://www.google.com/maps?q=${encodeURIComponent(order.customerCoords)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open delivery point
                </a>
              </div>
            )}
            <div className="info-row">
              <span className="info-label">Payment:</span>
              <strong>
                {order.paymentMethod === 'online' ? 'Online Paid (UPI)' : 'Cash on Delivery (COD)'}
              </strong>
            </div>
          </div>
        </div>

        {/* Ordered Products */}
        <div className="ordered-products">
          <h3 className="section-title">Ordered Items</h3>
          <div className="product-list">
            <div className="product-item">
              <div className="product-icon" style={{ color: '#0a8fda', fontSize: '20px' }}>
                <FaBottleWater />
              </div>
              <div className="product-name">
                <h4>20L {order.waterType || 'Normal'} Water Can</h4>
              </div>
              <div className="product-quantity">× {order.quantity || 1}</div>
              <div className="product-price" style={{ fontWeight: 700, color: '#078554' }}>
                ₹{order.totalPrice || 30}
              </div>
            </div>
          </div>
        </div>

        {/* Total */}
        <div className="total-amount" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: '#426276' }}>Total Amount</span>
          <strong style={{ fontSize: '20px', color: '#078554' }}>₹{order.totalPrice || 30}</strong>
        </div>

        {feedback && (
          <div
            style={{
              background: '#e8f8ef',
              border: '1px solid #bce8ce',
              color: '#187a4a',
              borderRadius: '14px',
              padding: '12px 16px',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <FaCheckCircle />
            <span>{feedback}</span>
          </div>
        )}

        {/* Status Update Actions */}
        <div>
          <h3 className="section-title">Update Delivery Status</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              type="button"
              style={{
                padding: '12px 10px',
                borderRadius: '12px',
                color: '#fff',
                fontWeight: 600,
                fontSize: '12.5px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: currentStatus === 'Accepted' ? '#13b783' : '#0a8fda',
                opacity: updating ? 0.7 : 1
              }}
              onClick={() => handleUpdateStatus('Accepted')}
              disabled={updating}
            >
              <FaCheck /> Accept Order
            </button>
            <button
              type="button"
              style={{
                padding: '12px 10px',
                borderRadius: '12px',
                color: '#fff',
                fontWeight: 600,
                fontSize: '12.5px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: currentStatus === 'Preparing' ? '#13b783' : '#f4a51c',
                opacity: updating ? 0.7 : 1
              }}
              onClick={() => handleUpdateStatus('Preparing')}
              disabled={updating}
            >
              <FaClock /> Preparing
            </button>
            <button
              type="button"
              style={{
                padding: '12px 10px',
                borderRadius: '12px',
                color: '#fff',
                fontWeight: 600,
                fontSize: '12.5px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: currentStatus === 'Out for Delivery' ? '#13b783' : '#7938b8',
                opacity: updating ? 0.7 : 1
              }}
              onClick={() => handleUpdateStatus('Out for Delivery')}
              disabled={updating}
            >
              <FaTruck /> Out for Delivery
            </button>
            <button
              type="button"
              style={{
                padding: '12px 10px',
                borderRadius: '12px',
                color: '#fff',
                fontWeight: 600,
                fontSize: '12.5px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                background: '#13b783',
                opacity: updating ? 0.7 : 1
              }}
              onClick={() => handleUpdateStatus('Delivered')}
              disabled={updating}
            >
              <FaCheckDouble /> Delivered
            </button>
            <button
              type="button"
              style={{
                gridColumn: '1 / -1',
                padding: '11px 10px',
                borderRadius: '12px',
                color: '#be123c',
                fontWeight: 600,
                fontSize: '12.5px',
                background: '#fff1f2',
                border: '1px solid #fecdd3',
                opacity: updating ? 0.7 : 1
              }}
              onClick={() => handleUpdateStatus('Cancelled')}
              disabled={updating}
            >
              Cancel Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
