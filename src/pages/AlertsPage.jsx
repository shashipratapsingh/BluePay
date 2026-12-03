import { useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

function AlertsPage() {
  const [readAlerts, setReadAlerts] = useState([]);
  const { alerts } = useOutletContext();
  const unreadCount = alerts.length - readAlerts.length;

  const markAllAsRead = () => setReadAlerts(alerts.map((alert) => alert.id));
  const markAsRead = (alertId) => {
    setReadAlerts((current) => current.includes(alertId) ? current : [...current, alertId]);
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">UPDATES FOR YOUR ACCOUNT</p>
          <h1>Alerts<span>.</span></h1>
          <p className="welcome-subtitle">Important reminders and activity from your card account.</p>
        </div>
        {unreadCount > 0 && <button className="button-secondary mark-alerts-read" onClick={markAllAsRead}><CheckCheck size={15} /> Mark all read</button>}
      </section>
      <section className="alerts-list" aria-label="Account alerts">
        {alerts.map((alert) => {
          const isRead = readAlerts.includes(alert.id);
          return (
            <button className={`alert-card${isRead ? ' alert-read' : ''}`} key={alert.id} onClick={() => markAsRead(alert.id)}>
              <span className={`alert-icon alert-${alert.tone}`}><Bell size={18} /></span>
              <span className="alert-copy"><strong>{alert.title}</strong><span>{alert.description}</span><small>{alert.time}</small></span>
              <span className="alert-state">{isRead ? <Check size={15} aria-label="Read" /> : <i aria-label="Unread" />}</span>
            </button>
          );
        })}
      </section>
      {unreadCount === 0 && <p className="alerts-read-note"><CheckCheck size={15} /> You’re all caught up.</p>}
    </>
  );
}

export default AlertsPage;
