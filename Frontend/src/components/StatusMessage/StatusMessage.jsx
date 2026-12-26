import React from 'react';
import { Link } from 'react-router-dom';
import './StatusMessage.css';

const ICONS = {
  error: '⚠️',
  info: '📭',
  lock: '🔒',
};

const StatusMessage = ({ icon = 'info', title, message, actionTo, actionLabel }) => {
  return (
    <div className="status-message">
      <div className="status-message-card">
        <span className="status-message-icon" aria-hidden="true">{ICONS[icon] || icon}</span>
        {title && <h2>{title}</h2>}
        {message && <p>{message}</p>}
        {actionTo && actionLabel && (
          <Link to={actionTo} className="status-message-action">{actionLabel}</Link>
        )}
      </div>
    </div>
  );
};

export default StatusMessage;
