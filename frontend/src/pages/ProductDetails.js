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
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(false);
  const [panOrigin, setPanOrigin] = useState({ x: 50, y: 50 });
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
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

  const handleZoomMove = (e) => {
    if (!zoomScale) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPanOrigin({ x, y });
  };

  return (
    <div className="product-details-page">
      {showNotification && (
        <div className="notification">Added to cart!</div>
      )}

      {zoomOpen && (
        <div
          className="zoom-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} zoom view`}
          onClick={() => { setZoomOpen(false); setZoomScale(false); }}
        >
          <div className="zoom-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="zoom-lightbox-toolbar">
              <span>{activeImage + 1} / {gallery.length}</span>
              <div className="zoom-toolbar-actions">
                <button
                  type="button"
                  className="zoom-tool-btn"
                  onClick={() => setZoomScale((z) => !z)}
                >
                  {zoomScale ? '🔍 Zoom Out (1×)' : '🔍 Zoom In (2×)'}
                </button>
                <button
                  type="button"
                  className="zoom-close-btn"
                  aria-label="Close zoom"
                  onClick={() => { setZoomOpen(false); setZoomScale(false); }}
                >
                  ✕
                </button>
              </div>
            </div>

            <div
              className={`zoom-stage${zoomScale ? ' is-zoomed' : ''}`}
              onClick={() => setZoomScale((z) => !z)}
              onMouseMove={handleZoomMove}
            >
              {gallery.length > 1 && (
                <button
                  type="button"
                  className="zoom-nav prev"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage((prev) => (prev - 1 + gallery.length) % gallery.length);
                  }}
                >
                  ‹
                </button>
              )}
              <img
                src={currentImage}
                alt={`${product.name} zoomed`}
                style={zoomScale ? { transformOrigin: `${panOrigin.x}% ${panOrigin.y}%`, transform: 'scale(2)' } : undefined}
              />
              {gallery.length > 1 && (
                <button
                  type="button"
                  className="zoom-nav next"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage((prev) => (prev + 1) % gallery.length);
                  }}
                >
                  ›
                </button>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="zoom-lightbox-thumbs">
                {gallery.map((src, i) => (
                  <button
                    type="button"
                    key={i}
                    className={`product-thumb ${i === activeImage ? 'active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={src} alt={`${product.name} angle ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="product-details-container">
        <div className="product-image-section">
          <div
            className="product-main-frame"
            onClick={() => { setZoomOpen(true); setZoomScale(false); }}
            role="button"
            tabIndex={0}
            aria-label="Click to zoom product image"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setZoomOpen(true);
              }
            }}
          >
            <img
              src={currentImage}
              alt={product.name}
              className="product-image-large"
              onError={(e) => {
                e.target.src =
                  'https://via.placeholder.com/400x400?text=Clothing';
              }}
            />
            <span className="zoom-hint-pill">🔍 Click to zoom</span>
            {product.discount > 0 && (
              <div className="discount-badge-large">{product.discount}% OFF</div>
            )}
          </div>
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

          <div className="size-header-row">
            <div className="size-row" role="group" aria-label="Size">
              {['S', 'M', 'L', 'XL'].map((s) => (
                <button type="button" key={s} aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
            <button type="button" className="size-guide-btn" onClick={() => setSizeGuideOpen(true)}>
              📏 Size Guide
            </button>
          </div>

          {sizeGuideOpen && (
            <div className="zoom-lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Size guide" onClick={() => setSizeGuideOpen(false)}>
              <div className="size-guide-modal" onClick={(e) => e.stopPropagation()}>
                <div className="zoom-lightbox-toolbar">
                  <span>Size Guide ({product.category || 'Men & Kids'})</span>
                  <button type="button" className="zoom-close-btn" onClick={() => setSizeGuideOpen(false)} aria-label="Close size guide">✕</button>
                </div>
                <table className="size-guide-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>{product.category === 'Kids' ? 'Age' : 'Chest (in)'}</th>
                      <th>Waist (in)</th>
                      <th>Length (in)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.category === 'Kids' ? (
                      <>
                        <tr><td>S</td><td>4–5 yrs</td><td>22</td><td>18</td></tr>
                        <tr><td>M</td><td>6–7 yrs</td><td>24</td><td>20</td></tr>
                        <tr><td>L</td><td>8–9 yrs</td><td>26</td><td>22</td></tr>
                        <tr><td>XL</td><td>10–12 yrs</td><td>28</td><td>24</td></tr>
                      </>
                    ) : (
                      <>
                        <tr><td>S</td><td>38</td><td>30</td><td>27</td></tr>
                        <tr><td>M</td><td>40</td><td>32</td><td>28</td></tr>
                        <tr><td>L</td><td>42</td><td>34</td><td>29</td></tr>
                        <tr><td>XL</td><td>44</td><td>36</td><td>30</td></tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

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
