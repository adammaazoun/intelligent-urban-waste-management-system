// src/components/Notifications.tsx
import { useEffect, useState } from "react";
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
  }, [employeeId]);

  if (!isOpen) return null;

  return (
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
          style={{
            padding: "10px",
            marginBottom: "8px",
            backgroundColor: n.read ? "#eee" : "#fff8dc",
            borderLeft: "4px solid #f0ad4e",
            borderRadius: "4px"
          }}
        >
          <strong>{n.title}</strong>
          <p style={{ margin: '4px 0' }}>{n.message}</p>
          <small>{new Date(n.createdAt).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
};

export default Notifications;