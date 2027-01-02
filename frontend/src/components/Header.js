import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useWishlist } from '../context/WishlistContext';
import customerAuthService from '../services/customerAuthService';
import ChatBot from './ChatBot';
import BrandLogo from './BrandLogo';
import '../styles/Header.css';

const menu = {
  Men: ['Shirts', 'T-Shirts', 'Kurtas', 'Jeans', 'Pants'],
  Kids: ['Frocks', 'Sets', 'T-Shirts', 'Ethnic', 'Pants'],
};

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { getCartItemCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const { wishlistCount } = useWishlist();
  // Re-evaluated on every render (Header re-renders on route change via
  // useLocation below), so this reflects the latest login/logout state.
  const loggedInCustomer = customerAuthService.isAuthenticated() ? customerAuthService.getCustomer() : null;
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const productsRef = useRef(null);
  const categoriesRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (productsRef.current && !productsRef.current.contains(event.target)) setProductsOpen(false);
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) setCategoriesOpen(false);
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProductsOpen(false);
    setCategoriesOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setProductsOpen(false);
    setCategoriesOpen(false);
    setAccountOpen(false);
  };

  const handleLogout = () => {
    customerAuthService.logout();
    closeMenus();
    navigate('/');
  };

  const handleSearch = (event) => {
    event.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
    closeMenus();
  };

  const scrollToSection = (sectionId) => {
    closeMenus();
    if (location.pathname === '/') {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
    setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 150);
  };

  const MegaMenu = ({ close }) => (
    <>
      <div className="mega-grid">
        {Object.entries(menu).map(([group, types]) => (
          <div className="mega-section" key={group}>
            <Link className="mega-heading" to={`/shop?category=${group}`} onClick={close}>{group}</Link>
            {types.map((t) => (
              <Link key={t} to={`/shop?category=${group}&material=${t}`} onClick={close}>{t}</Link>
            ))}
          </div>
        ))}
      </div>
    </>
  );

  return (
    <header className="header">
      <div className="header-top">
        <Link to="/" className="logo" aria-label="Your Store Home" onClick={closeMenus}>
          <BrandLogo variant="header" />
        </Link>

        <nav className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={closeMenus}>HOME</Link>
          <button type="button" className="nav-link nav-btn-link" onClick={() => scrollToSection('about-us')}>ABOUT US</button>

          <div
            className={`nav-item-dropdown ${productsOpen ? 'open' : ''}`}
            ref={productsRef}
          >
            <button type="button" className="nav-link nav-btn-link dropdown-toggle" onClick={() => { setProductsOpen((open) => !open); setCategoriesOpen(false); }} aria-expanded={productsOpen}>
              PRODUCTS <span className="dropdown-caret">▾</span>
            </button>
            <div className={`products-dropdown-menu ${productsOpen ? 'show' : ''}`}>
              <MegaMenu close={() => setProductsOpen(false)} />
            </div>
          </div>

          <div
            className={`nav-item-dropdown ${categoriesOpen ? 'open' : ''}`}
            ref={categoriesRef}
          >
            <button type="button" className="nav-link nav-btn-link dropdown-toggle" onClick={() => { setCategoriesOpen((open) => !open); setProductsOpen(false); }} aria-expanded={categoriesOpen}>
              CATEGORIES <span className="dropdown-caret">▾</span>
            </button>
            <div className={`products-dropdown-menu ${categoriesOpen ? 'show' : ''}`}>
              <MegaMenu close={() => setCategoriesOpen(false)} />
            </div>
          </div>

          <button type="button" className="nav-link nav-btn-link" onClick={() => scrollToSection('contact-us')}>CONTACT US</button>
          <Link to="/track-order" className="nav-link" onClick={closeMenus}>TRACK ORDER</Link>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <Link
            to="/wishlist"
            className="cart-link"
            aria-label={`Wishlist (${wishlistCount})`}
            title="Wishlist"
            onClick={closeMenus}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishlistCount > 0 && <span className="cart-badge">{wishlistCount}</span>}
          </Link>

          <form className="search-bar" onSubmit={handleSearch}>
            <input type="text" placeholder="SEARCH" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="search-input" />
            <button type="submit" className="search-btn" aria-label="Search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4 4" />
              </svg>
            </button>
          </form>

          {loggedInCustomer ? (
            <div className={`account-dropdown ${accountOpen ? 'open' : ''}`} ref={accountRef}>
              <button
                type="button"
                className="account-link with-name dropdown-toggle"
                aria-label={`My Account - ${loggedInCustomer.name}`}
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((open) => !open)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="8" r="4.2" />
                </svg>
                <span className="account-name-label">Hi, {loggedInCustomer.name.split(' ')[0]}</span>
              </button>
              <div className={`account-dropdown-menu ${accountOpen ? 'show' : ''}`}>
                <Link to="/account" onClick={closeMenus}>My Account</Link>
                <button type="button" className="account-logout-link" onClick={handleLogout}>Logout</button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="account-link"
              aria-label="My Account"
              title="Login"
              onClick={closeMenus}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21a8 8 0 0 0-16 0" />
                <circle cx="12" cy="8" r="4.2" />
              </svg>
            </Link>
          )}

          <Link to="/cart" className="cart-link" aria-label="Shopping Cart">
            <span className="cart-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h2l1.4 8.2a2 2 0 0 0 2 1.7h6.8a2 2 0 0 0 1.9-1.5L20 8H7" />
                <circle cx="10" cy="19" r="1" />
                <circle cx="17" cy="19" r="1" />
              </svg>
            </span>
            {getCartItemCount() > 0 && <span className="cart-count">{getCartItemCount()}</span>}
          </Link>
        </div>

        <a
          className="whatsapp-float"
          href="https://wa.me/910000000000"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Your Store on WhatsApp at 0000000000"
          title="WhatsApp: 0000000000"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 11.7a8.3 8.3 0 0 1-12.2 7.3L4 20l1.1-4.1a8.3 8.3 0 1 1 15.4-4.2Z" fill="none" stroke="currentColor" strokeWidth="1.7"/>
            <path d="M9 8.5c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.5.7c.6 1.1 1.5 1.9 2.7 2.5l.7-.5c.2-.1.4-.1.6 0l1.5.7c.3.1.4.3.3.6-.2.8-.8 1.4-1.5 1.5-2 .2-4.5-1.2-6-2.8-1.2-1.3-2.3-3.1-2-4.4.1-.4.4-.7.8-.9Z" fill="currentColor"/>
          </svg>
        </a>

        <ChatBot />

        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle Menu">☰</button>
      </div>
    </header>
  );
};

export default Header;
