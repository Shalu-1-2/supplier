import React, { useState, useEffect } from "react";
import { FaBell } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import "../Components/CSS/Notification.css";
import supplierApi from "../services/api";

const Notification = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = () => {
    supplierApi.getNotifications().then((data) => {
      if (Array.isArray(data)) {
        setNotifications(data);
      }
    });
  };

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isOpen) loadNotifications();
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    await supplierApi.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className="notification-bell"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Notifications"
      >
        <FaBell />
        {unreadCount > 0 && (
          <span className="notification-count">{unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-popup">
          <div className="notification-popup-header">
            <div>
              <h3>Notifications</h3>
              <p>{unreadCount} unread updates</p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  style={{
                    background: "#eaf7ff",
                    color: "#0a8fda",
                    borderRadius: "8px",
                    padding: "5px 9px",
                    fontSize: "11px",
                    fontWeight: 600
                  }}
                >
                  Mark read
                </button>
              )}
              <button
                type="button"
                className="notification-close"
                onClick={() => setIsOpen(false)}
              >
                <IoClose />
              </button>
            </div>
          </div>

          {notifications.length === 0 ? (
            <div style={{ padding: "20px", textAlign: "center", fontSize: "12px", color: "#718697" }}>
              No notifications yet.
            </div>
          ) : (
            notifications.slice(0, 8).map((item) => (
              <div
                className="notification-item"
                key={item.id}
                onClick={() => {
                  setIsOpen(false);
                  navigate("/orders");
                }}
                style={{
                  cursor: "pointer",
                  background: item.isRead ? "transparent" : "#f5fbff",
                  borderRadius: "10px"
                }}
              >
                <div className="notification-item-icon">
                  <FaBell />
                </div>

                <div className="notification-item-info">
                  <h4>{item.title}</h4>
                  <p>{item.message}</p>
                  <span>{item.time}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Notification;
