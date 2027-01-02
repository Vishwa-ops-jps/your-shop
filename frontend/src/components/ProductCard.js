import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import '../styles/ProductCard.css';

const SIZES = ['S', 'M', 'L', 'XL'];

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedSize, setSelectedSize] = useState('M');
  const [showNotification, setShowNotification] = useState(false);

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!product.inStock) return;
    addToCart({
      ...product,
      id: `${product.id}-${selectedSize}`,
      productId: product.id,
      name: `${product.name} (${selectedSize})`,
      quantity: 1,
    });
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 1800);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div className="product-card">
      {showNotification && (
        <div className="notification">Added ({selectedSize}) to bag!</div>
      )}

      <Link to={`/product/${product.id}`} className="product-link">
        <div className="product-image-container">
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
            onError={(e) => {
              e.target.src =
                'https://via.placeholder.com/300x300?text=Clothing';
            }}
          />
          <button
            type="button"
            className={`wishlist-heart-btn${wishlisted ? ' active' : ''}`}
            onClick={handleToggleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            {wishlisted ? '♥' : '♡'}
          </button>
          {product.discount > 0 && (
            <div className="discount-badge">{product.discount}% OFF</div>
          )}
        </div>

        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-category">{product.category}{product.material ? ` · ${product.material}` : ''}</p>

          {Number(product.rating) > 0 && (
            <div className="product-rating">
              {'★'.repeat(Math.floor(product.rating))}
              <span className="rating-value">({product.rating})</span>
            </div>
          )}

          <div className="product-pricing">
            <span className="price">₹{product.price}</span>
            {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
              <span className="original-price">₹{product.originalPrice}</span>
            )}
          </div>
        </div>
      </Link>

      <div className="card-quick-size" role="group" aria-label="Quick select size">
        {SIZES.map((sz) => (
          <button
            key={sz}
            type="button"
            className={`card-size-pill${selectedSize === sz ? ' active' : ''}`}
            onClick={() => setSelectedSize(sz)}
          >
            {sz}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="add-to-cart-btn"
        onClick={handleAddToCart}
        disabled={!product.inStock}
      >
        {product.inStock ? `Add to Bag (${selectedSize})` : 'Out of Stock'}
      </button>
    </div>
  );
};

export default ProductCard;
