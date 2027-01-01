import React from 'react';
import '../styles/BrandLogo.css';

const LETTERS = ['Y', 'O', 'U', 'R', ' ', 'S', 'T', 'O', 'R', 'E'];

const BrandLogo = ({ variant = 'header' }) => {
  return (
    <span className={`brand-logo brand-logo--${variant}`} aria-label="Your Store - Mens & Kids Apparel">
      <span className="brand-hanger-track" aria-hidden="true">
        <svg className="brand-hanger-svg" viewBox="0 0 84 44" fill="none">
          <path
            d="M42 4 C42 0.5, 48 0, 48 4 C48 7.5, 42 9, 42 13"
            stroke="#A8324A"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M42 13 L8 30 C5 31.5, 6 35, 10 35 L74 35 C78 35, 79 31.5, 76 30 Z"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon points="42,20 46,24 42,28 38,24" fill="#A8324A" />
        </svg>
      </span>

      <span className="brand-wordmark" aria-hidden="true">
        {LETTERS.map((char, i) =>
          char === ' ' ? (
            <span key={i} className="brand-space" />
          ) : (
            <span
              key={i}
              className="brand-char"
              style={{ '--char-delay': `${(i * 0.16).toFixed(2)}s` }}
            >
              {char}
            </span>
          )
        )}
      </span>

      <span className="brand-divider" aria-hidden="true">
        <span className="brand-divider-dot" />
      </span>
      <span className="brand-subtitle">MENS &amp; KIDS APPAREL</span>
    </span>
  );
};

export default BrandLogo;
