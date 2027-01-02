import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="footer" id="contact-us">
      <div className="footer-container">
        <div className="footer-section">
          <Link to="/" className="footer-brand" aria-label="Your Store home"><BrandLogo variant="footer" /></Link>
          <p>Clothing that celebrates your elegance.</p>
        </div>

        <div className="footer-section">
          <h4>Shop</h4>
          <ul>
            <li><Link to="/shop?category=Men">Men</Link></li>
            <li><Link to="/shop?category=Kids">Kids</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Customer Care</h4>
          <ul>
            <li>
              <a href="tel:0000000000">Call us: 0000000000</a>
            </li>
            <li>
              <a href="/">Shipping</a>
            </li>
            <li>
              <a href="/">Returns</a>
            </li>
            <li>
              <Link to="/track-order">Track Order</Link>
            </li>
            <li>
              <Link to="/wishlist">Wishlist</Link>
            </li>
            <li>
              <Link to="/#faq">FAQ</Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="https://www.instagram.com/clothing_store/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 YOUR STORE. All Rights Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
