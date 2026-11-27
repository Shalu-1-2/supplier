import React, { useState, useEffect } from 'react';
import '../Pages/CSS/Orders.css';
import BottomBar from '../Components/BottomBar';
import { FaUser } from 'react-icons/fa';
import { IoMdArrowRoundBack } from 'react-icons/io';
import { NavLink } from 'react-router-dom';
import supplierApi from '../services/api';

const Orders = () => {
  const [activeFilter, setActiveFilter] = useState('Pending');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    supplierApi
      .getOrders()
      .then((backendOrders) => {
        if (isMounted && Array.isArray(backendOrders)) {
          setOrders(backendOrders);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredOrders =
    activeFilter === 'All Orders'
      ? orders
      : orders.filter((order) => order.status === activeFilter);

  return (
    <>
      <div className="orders-header-outer">
        <div className="orders-outer">
          <div className="icons-header">
            <div className="icons-back">
              <NavLink to="/home">
                <IoMdArrowRoundBack />
              </NavLink>
            </div>
            <h1>Customer Orders</h1>
          </div>
        </div>

        <div className="orders-category-outer">
          {['Pending', 'Delivered', 'Cancelled', 'All Orders'].map((tab) => (
            <button
              key={tab}
              className={activeFilter === tab ? 'active-filter' : ''}
              onClick={() => setActiveFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="orders-outer-cards">
          {loading ? (
            <div className="no-orders">
              <p>Loading orders from database...</p>
            </div>
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <div className="orders-outer-card" key={order.id || order.orderId}>
                <div className="orders-image">
                  <span>
                    <FaUser />
                  </span>
                </div>

                <div className="orders-content">
                  <h3>
                    #{order.orderId || order.id} · {order.customerName || 'Customer'}
                  </h3>
                  <div className="orders-content-h">
                    <p>{order.items}</p>
                  </div>
                  <p>
                    {order.date} ·{' '}
                    <span style={{ color: '#0a8fda', fontWeight: 600 }}>
                      {String(order.paymentMethod || 'cod').toUpperCase()}
                    </span>
                  </p>
                </div>

                <div
                  className={
                    order.status === 'Pending'
                      ? 'pending'
                      : order.status === 'Delivered'
                        ? 'delivered'
                        : 'Cancel'
                  }
                >
                  <p>{order.rawStatus || order.status}</p>
                  <NavLink to="/order-detail" state={{ order }} className="order-view">
                    Manage →
                  </NavLink>
                </div>
              </div>
            ))
          ) : (
            <div className="no-orders">
              <p>No {activeFilter} orders found.</p>
            </div>
          )}
        </div>
      </div>

      <BottomBar />
    </>
  );
};

export default Orders;
