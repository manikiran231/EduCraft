import React from 'react';
import './NotFound.css';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="notfound-container">
      <h1 className="notfound-title">404</h1>
      <p className="notfound-message">Sorry, the page you're looking for doesn't exist.</p>
      <svg
        className="notfound-image"
        viewBox="0 0 200 160"
        role="img"
        aria-label="A compass that lost its way"
      >
        <circle cx="24" cy="24" r="2" fill="#cbd5e1" />
        <circle cx="176" cy="30" r="1.5" fill="#cbd5e1" />
        <circle cx="158" cy="12" r="1" fill="#cbd5e1" />
        <circle cx="18" cy="118" r="1.5" fill="#cbd5e1" />
        <circle cx="182" cy="126" r="2" fill="#cbd5e1" />
        <ellipse cx="100" cy="142" rx="50" ry="8" fill="#e2e8f0" />
        <circle cx="100" cy="80" r="46" fill="#eef2ff" stroke="#c7d2fe" strokeWidth="2" />
        <circle cx="100" cy="80" r="34" fill="#ffffff" stroke="#94a3b8" strokeWidth="3" />
        <path d="M114 62 L92 92 L86 98 L108 68 Z" fill="#e85d5d" />
        <path d="M86 98 L108 68 L100 80 Z" fill="#b91c1c" />
        <circle cx="100" cy="80" r="4" fill="#475569" />
      </svg>
      <button className="notfound-button" onClick={() => navigate('/')}>
        Go Back Home
      </button>
    </div>
  );
};

export default NotFound;
