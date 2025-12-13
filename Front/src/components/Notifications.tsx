// src/components/Notifications.tsx
import { useEffect, useState } from "react";
import { connectNotifications, disconnectNotifications } from "../service/websocket";
import type { Notification } from "../types/Notification";

interface Props {
  employeeId: string;
  isAdmin?: boolean;
  isOpen: boolean;
  onClose: () => void;
}

const Notifications: React.FC<Props> = ({ employeeId, isAdmin = false, isOpen, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [error, setError] = useState<string>("");
  const [toastNotification, setToastNotification] = useState<Notification | null>(null);

  useEffect(() => {
    if (!employeeId) {
      setError("No employee ID");
      return;
    }

    const fetchNotifications = async () => {
      try {
        const response = await fetch(
          `http://localhost:9090/api/notifications/employee/${employeeId}`
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setNotifications(data);
        setError("");
      } catch (err: any) {
        console.error("Failed to fetch notifications:", err);
        setError(err.message || "Failed to load notifications");
      }
    };

    fetchNotifications();

    // 🔥 Connect to WebSocket for real-time updates
    try {
      connectNotifications(employeeId, isAdmin, (notification) => {
        console.log("📩 New notification received:", notification);
        setNotifications(prev => [notification, ...prev]);
        
        // 🎉 Show toast popup for 3 seconds
        setToastNotification(notification);
        setTimeout(() => {
          setToastNotification(null);
        }, 3000);

        // 🔄 Trigger mission list refresh
        if (notification.missionId) {
          window.dispatchEvent(new Event('mission-updated'));
        }
      });
    } catch (err) {
      console.error("Failed to connect WebSocket:", err);
    }

    // Cleanup on unmount
    return () => {
      disconnectNotifications();
    };
  }, [employeeId, isAdmin]);

  const markAsRead = async (id: string) => {
    try {
      await fetch(`http://localhost:9090/api/notifications/${id}/read`, {
        method: "PUT"
      });
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  return (
    <>
      {/* 🎉 Toast Notification Popup */}
      {toastNotification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          width: '320px',
          backgroundColor: '#fff8dc',
          borderLeft: '4px solid #f0ad4e',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 200000,
          padding: '16px',
          animation: 'slideIn 0.3s ease-out'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: '14px', display: 'block', marginBottom: '4px' }}>
                🔔 {toastNotification.title}
              </strong>
              <p style={{ margin: '0', fontSize: '13px', color: '#4b5563' }}>
                {toastNotification.message}
              </p>
            </div>
            <button 
              onClick={() => setToastNotification(null)}
              style={{ 
                background: 'none', 
                border: 'none', 
                fontSize: '18px', 
                cursor: 'pointer',
                marginLeft: '8px',
                color: '#666'
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Main Notifications Panel */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          top: '60px',
          right: '16px',
          width: '350px',
          maxHeight: '500px',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 100000,
          overflow: 'auto',
          padding: '16px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h3 style={{ margin: 0 }}>Notifications {isAdmin && '(Admin)'}</h3>
            <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>×</button>
          </div>

          {error && <p style={{ color: 'red' }}>{error}</p>}
          {!error && notifications.length === 0 && <p>No notifications</p>}

          {notifications.map(n => (
            <div
              key={n.id}
              onClick={() => !n.read && markAsRead(n.id)}
              style={{
                padding: "10px",
                marginBottom: "8px",
                backgroundColor: n.read ? "#eee" : "#fff8dc",
                borderLeft: "4px solid #f0ad4e",
                borderRadius: "4px",
                cursor: n.read ? 'default' : 'pointer'
              }}
            >
              <strong>{n.title}</strong>
              <p style={{ margin: '4px 0' }}>{n.message}</p>
              <small>{new Date(n.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      )}

      {/* CSS Animation */}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
};

export default Notifications;