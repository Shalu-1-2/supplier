import React, { useState, useEffect, useCallback } from 'react';
import BottomBar from '../Components/BottomBar';
import '../Pages/CSS/Home.css';
import { NavLink, useNavigate } from 'react-router-dom';

import { FaCartFlatbed, FaPlus } from 'react-icons/fa6';
import { GrDeliver } from 'react-icons/gr';
import { VscVmPending } from 'react-icons/vsc';
import { MdOutlineFreeCancellation, MdOutlineArrowForwardIos } from 'react-icons/md';
import { FaRupeeSign, FaBoxOpen, FaCheckCircle, FaTint, FaCreditCard, FaMoneyBillWave, FaCheck, FaClock, FaTruck, FaCheckDouble } from 'react-icons/fa';

import Notification from '../Components/Notification';
import supplierApi from '../services/api';
import { showSuccess, showError } from '../utils/notify';
import Skeleton from '../Components/Skeleton';

const Home = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    delivered: 0,
    pending: 0,
    cancelled: 0,
    todayOrders: 0,
    todayEarnings: 0
  });
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [supplierName] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('supplier') || '{}');
      return saved.businessName || saved.name || 'JalMitra Partner';
    } catch {
      return 'JalMitra Partner';
    }
  });

  const loadDashboard = useCallback(async () => {
    try {
      const [statsData, orders] = await Promise.all([
        supplierApi.getStats(),
        supplierApi.getOrders()
      ]);
      if (Array.isArray(orders)) {
        const delivered = orders.filter((o) => o.status === 'Delivered').length;
        const cancelled = orders.filter((o) => o.status === 'Cancelled').length;
        const pending = orders.length - delivered - cancelled;
        const totalRev = orders
          .filter((o) => o.status !== 'Cancelled')
          .reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);

        setStats({
          total: orders.length || statsData?.total || 0,
          delivered,
          pending: Math.max(0, pending),
          cancelled,
          todayOrders: statsData?.todayOrders ?? orders.length,
          todayEarnings: totalRev || statsData?.todayEarnings || 0
        });
        setAllOrders(orders);
      } else if (statsData) {
        setStats(statsData);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    // Auto-refresh every 5 seconds so new user orders appear live
    const timer = setInterval(loadDashboard, 5000);
    return () => clearInterval(timer);
  }, [loadDashboard]);

  const handleQuickStatus = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await supplierApi.updateOrderStatus(orderId, nextStatus);
      await loadDashboard();
      showSuccess(`Order #${orderId} marked as ${nextStatus}`);
    } catch {
      showError('Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  // Active incoming orders that need supplier action (Placed, Accepted, Preparing, Out for Delivery)
  const incomingOrders = allOrders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  );
  const recentOrders = allOrders.slice(0, 5);

  return (
    <>
      <div className="home-header-top">
        <div>
          <h3>Supplier Dashboard</h3>
        </div>
        <Notification />
      </div>

      <div className="supplier-home">
        {/* Soft Welcome Banner */}
        <div className="welcome-home-outer">
          <img src="/home.png" alt="Water Supply" />
          <div className="welcome-home-content">
            <p style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <FaCheckCircle /> Verified Partner
            </p>
            <h3>{supplierName}</h3>
            <span>Live orders, customer notifications &amp; deliveries synced</span>
          </div>
        </div>

        {/* Live Incoming Order Requests Section */}
        <div className="incoming-orders-section">
          <div className="recent-order-header">
            <h3 className="section-heading">Incoming Order Requests</h3>
            <span className="live-pill">
              <span className="live-dot"></span>
              Live ({incomingOrders.length})
            </span>
          </div>

          {incomingOrders.length > 0 ? (
            incomingOrders.slice(0, 4).map((ord) => {
              const stage = ord.rawStatus || 'Placed';
              const id = ord.orderId || ord.id;
              const isBusy = updatingId === id;

              return (
                <div className="incoming-card" key={id}>
                  <div className="incoming-card-top">
                    <div>
                      <h4>
                        #{id} · {ord.customerName || 'Customer'}
                      </h4>
                      <p>{ord.customerAddress || 'Lucknow'} • {ord.customerMobile}</p>
                    </div>
                    <span className="order-status pending-status">{stage}</span>
                  </div>

                  <div className="incoming-meta">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <FaTint style={{ color: '#0a8fda' }} /> {ord.quantity || 1} × 20L ({ord.waterType || 'Normal'})
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <FaRupeeSign style={{ color: '#0e7c4f' }} /> {ord.totalPrice || 30}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      {ord.paymentMethod === 'online' ? (
                        <><FaCreditCard style={{ color: '#0a8fda' }} /> Paid Online</>
                      ) : (
                        <><FaMoneyBillWave style={{ color: '#0e7c4f' }} /> Cash on Delivery</>
                      )}
                    </span>
                  </div>

                  <div className="incoming-actions">
                    {(stage === 'Placed' || stage === 'Pending') && (
                      <button
                        type="button"
                        className="incoming-btn accept"
                        disabled={isBusy}
                        onClick={() => handleQuickStatus(id, 'Accepted')}
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <FaCheck /> {isBusy ? 'Updating...' : 'Accept & Confirm'}
                      </button>
                    )}
                    {stage === 'Accepted' && (
                      <button
                        type="button"
                        className="incoming-btn accept"
                        disabled={isBusy}
                        onClick={() => handleQuickStatus(id, 'Preparing')}
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <FaClock /> {isBusy ? 'Updating...' : 'Mark Preparing'}
                      </button>
                    )}
                    {(stage === 'Preparing' || stage === 'Accepted') && (
                      <button
                        type="button"
                        className="incoming-btn deliver"
                        disabled={isBusy}
                        onClick={() => handleQuickStatus(id, 'Out for Delivery')}
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <FaTruck /> {isBusy ? 'Updating...' : 'Out for Delivery'}
                      </button>
                    )}
                    {stage === 'Out for Delivery' && (
                      <button
                        type="button"
                        className="incoming-btn done"
                        disabled={isBusy}
                        onClick={() => handleQuickStatus(id, 'Delivered')}
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <FaCheckDouble /> {isBusy ? 'Updating...' : 'Mark Delivered'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="incoming-btn view"
                      onClick={() => navigate('/order-detail', { state: { order: ord } })}
                    >
                      Details
                    </button>
                  </div>
                </div>
              );
            })
          ) : loading ? (
            <Skeleton count={2} />
          ) : (
            <div className="incoming-card" style={{ textAlign: 'center', color: '#6b8499', fontSize: '13px' }}>
              {'No pending order requests right now. New customer orders will appear here automatically!'}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <h3 className="section-heading">Order Summary</h3>

        <div className="home-outer-cards">
          <div className="home-card" onClick={() => navigate('/orders')} style={{ cursor: 'pointer' }}>
            <span className="order-icon">
              <FaCartFlatbed />
            </span>
            <div>
              <p>Total Orders</p>
              <h3>{loading ? '—' : stats.total}</h3>
            </div>
          </div>

          <div className="home-card" onClick={() => navigate('/orders')} style={{ cursor: 'pointer' }}>
            <span className="deliver-icon">
              <GrDeliver />
            </span>
            <div>
              <p>Delivered</p>
              <h3>{loading ? '—' : stats.delivered}</h3>
            </div>
          </div>

          <div className="home-card" onClick={() => navigate('/orders')} style={{ cursor: 'pointer' }}>
            <span className="pending-icon">
              <VscVmPending />
            </span>
            <div>
              <p>Pending</p>
              <h3>{loading ? '—' : stats.pending}</h3>
            </div>
          </div>

          <div className="home-card" onClick={() => navigate('/orders')} style={{ cursor: 'pointer' }}>
            <span className="cancel-icon">
              <MdOutlineFreeCancellation />
            </span>
            <div>
              <p>Cancelled</p>
              <h3>{loading ? '—' : stats.cancelled}</h3>
            </div>
          </div>
        </div>

        {/* Today's Summary */}
        <h3 className="section-heading">Today's Summary</h3>

        <div className="today-summary">
          <div className="today-card">
            <span className="today-icon">
              <FaBoxOpen />
            </span>
            <div>
              <p>Active &amp; Today's Orders</p>
              <h3>{loading ? '—' : stats.todayOrders}</h3>
            </div>
          </div>

          <div className="today-card">
            <span className="today-icon">
              <FaRupeeSign />
            </span>
            <div>
              <p>Total Earnings</p>
              <h3>{loading ? '—' : `₹${stats.todayEarnings}`}</h3>
            </div>
          </div>
        </div>

        {/* Quick Action */}
        <h3 className="quick-heading">Quick Actions</h3>

        <div className="home-quick-action">
          <NavLink className="quick-action-box" to="/add-product">
            <span className="add-product-icon">
              <FaPlus />
            </span>
            <div>
              <h4>Add Product</h4>
              <p>Add new water jar or bottle</p>
            </div>
          </NavLink>

          <NavLink className="quick-action-box" to="/orders">
            <span className="view-order-icon">
              <GrDeliver />
            </span>
            <div>
              <h4>Manage Orders</h4>
              <p>Accept &amp; update delivery status</p>
            </div>
          </NavLink>
        </div>

        {/* Recent Orders */}
        <div className="recent-order-header">
          <h3 className="section-heading">Recent Orders</h3>
          <NavLink to="/orders">
            View All
            <MdOutlineArrowForwardIos />
          </NavLink>
        </div>

        <div className="recent-orders">
          {recentOrders.length > 0 ? (
            recentOrders.map((ord, idx) => (
              <div
                className="recent-order-card"
                key={ord.orderId || ord.id || idx}
                onClick={() => navigate('/order-detail', { state: { order: ord } })}
                style={{ cursor: 'pointer' }}
              >
                <div className="order-top">
                  <div>
                    <h4>#{ord.orderId || ord.id}</h4>
                    <p>{ord.userDetails?.name || ord.customerName || 'Customer'}</p>
                  </div>
                  <span
                    className={`order-status ${
                      ord.status === 'Delivered'
                        ? 'delivered-status'
                        : ord.status === 'Cancelled'
                          ? 'cancelled-status'
                          : 'pending-status'
                    }`}
                  >
                    {ord.rawStatus || ord.status || 'Pending'}
                  </span>
                </div>

                <div className="order-details">
                  <div>
                    <span>Product</span>
                    <strong>{ord.waterType ? `${ord.waterType} Water` : 'Water Can'}</strong>
                  </div>
                  <div>
                    <span>Quantity</span>
                    <strong>{ord.quantity || 1} × 20L</strong>
                  </div>
                  <div>
                    <span>Total</span>
                    <strong>₹{ord.totalPrice || 30}</strong>
                  </div>
                </div>
              </div>
            ))
          ) : loading ? (
            <Skeleton count={3} />
          ) : (
            <div className="recent-order-card" style={{ textAlign: 'center', color: '#718697' }}>
              No orders yet.
            </div>
          )}
        </div>
      </div>

      <BottomBar />
    </>
  );
};

export default Home;
