import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import QuantitySelector from '../components/QuantitySelector';
import ProductReviews from '../components/ProductReviews';
import productService from '../services/productService';
import '../styles/ProductDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [showNotification, setShowNotification] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    productService
      .getProductById(id)
      .then((prod) => {
        setProduct(prod);
        setActiveImage(0);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  const sizedItem = () => ({ ...product, id: `${product.id}-${size}`, productId: product.id, name: `${product.name} (${size})`, quantity });

  const handleAddToCart = () => {
    if (!size) return window.alert('Select a size');
    addToCart(sizedItem());
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2000);
  };

  const handleBuyNow = () => {
    if (!size) return window.alert('Select a size');
    addToCart(sizedItem());
    navigate('/checkout');
  };

  if (loading) {
    return <div className="product-details-page loading">Loading...</div>;
  }

  if (error || !product) {
    return (
      <div className="product-details-page error">
        <h2>Product not found</h2>
        <p>{error}</p>
      </div>
    );
  }

  // Main photo first, then the extra angles (duplicates removed).
  const gallery = [product.image, ...(Array.isArray(product.images) ? product.images : [])]
    .filter((src, i, arr) => src && arr.indexOf(src) === i);
  const currentImage = gallery[activeImage] || product.image;

  return (
    <div className="product-details-page">
      {showNotification && (
        <div className="notification">Added to cart!</div>
      )}

      <div className="product-details-container">
        <div className="product-image-section">
          <img
            src={currentImage}
            alt={product.name}
            className="product-image-large"
            onError={(e) => {
              e.target.src =
                'https://via.placeholder.com/400x400?text=Clothing';
            }}
          />
          {product.discount > 0 && (
            <div className="discount-badge-large">{product.discount}% OFF</div>
          )}
          {gallery.length > 1 && (
            <div className="product-thumbs">
              {gallery.map((src, i) => (
                <button
                  type="button"
                  key={i}
                  className={`product-thumb ${i === activeImage ? 'active' : ''}`}
                  onClick={() => setActiveImage(i)}
                  aria-label={`View photo ${i + 1} of ${gallery.length}`}
                >
                  <img src={src} alt={`${product.name} view ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-details-section">
          <h1 className="product-name">{product.name}</h1>

          {Number(product.rating) > 0 && (
            <div className="product-rating">
              {'★'.repeat(Math.floor(product.rating))}
              <span className="rating-value">({product.rating})</span>
            </div>
          )}

          <div className="size-row" role="group" aria-label="Size">
            {['S', 'M', 'L', 'XL'].map((s) => (
              <button type="button" key={s} aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>
            ))}
          </div>

          <div className="product-pricing-details">
            <span className="price-large">₹{product.price}</span>
            {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
              <span className="original-price-large">₹{product.originalPrice}</span>
            )}
            <span className="discount-large">{product.discount}% OFF</span>
          </div>

          <div className="product-meta">
            <div className="meta-row">
              <span className="meta-label">Material:</span>
              <span className="meta-value">{product.material}</span>
            </div>
            <div className="meta-row">
              <span className="meta-label">Color:</span>
              <span className="meta-value">{product.color}</span>
            </div>
            <div className="meta-row">
              <span className="meta-label">Availability:</span>
              <span className={`meta-value ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
          </div>

          <div className="product-description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          <div className="product-actions">
            <div className="quantity-section">
              <label>Quantity:</label>
              <QuantitySelector
                quantity={quantity}
                onQuantityChange={setQuantity}
                disabled={!product.inStock}
              />
            </div>

            <div className="action-buttons">
              <button
                className="btn btn-primary"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleBuyNow}
                disabled={!product.inStock}
              >
                {product.inStock ? 'Buy Now' : 'Out of Stock'}
              </button>
            </div>
            {!product.inStock && (
              <p className="out-of-stock-note">
                This item is currently out of stock and can&apos;t be purchased right now.
              </p>
            )}
          </div>
        </div>
      </div>

      <ProductReviews productId={product.id} productName={product.name} />
    </div>
  );
};

export default ProductDetails;
