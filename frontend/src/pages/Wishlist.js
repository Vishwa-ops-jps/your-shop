import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import ProductGrid from '../components/ProductGrid';
import '../styles/Shop.css';

const Wishlist = () => {
  const { wishlist } = useWishlist();

  return (
    <div className="shop-page">
      <div className="shop-header">
        <h1>Your Wishlist ({wishlist.length})</h1>
        <p>Items you saved for later — pick a size to add them straight to your bag.</p>
      </div>

      {wishlist.length === 0 ? (
        <div className="empty-cart" style={{ maxWidth: 480, margin: '2rem auto', textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ marginBottom: '1.25rem' }}>No saved items yet.</p>
          <Link to="/shop" className="btn btn-primary">Explore Clothes</Link>
        </div>
      ) : (
        <ProductGrid products={wishlist} />
      )}
    </div>
  );
};

export default Wishlist;
