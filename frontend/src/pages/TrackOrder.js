import React, { useState } from 'react';
import { apiRequest } from '../services/api';
import '../styles/TrackOrder.css';

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];

const TrackOrder = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    const trimmed = orderNumber.trim();
    if (!trimmed) {
      setError('Please enter your order number (e.g. ST-2027-12345).');
      return;
    }
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const data = await apiRequest(`/orders/number/${encodeURIComponent(trimmed)}`);
      setOrder(data);
    } catch (err) {
      setError(err.message || 'Order not found. Check the order number and try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order
    ? STEPS.indexOf(String(order.orderStatus || 'pending').toLowerCase())
    : -1;
  const isCancelled = order && String(order.orderStatus).toLowerCase() === 'cancelled';

  return (
    <div className="track-order-page">
      <div className="track-card">
        <span className="track-eyebrow">YOUR STORE</span>
        <h1>Track Your Order</h1>
        <p>Enter your order number from your confirmation screen to check live order status.</p>

        <form className="track-form" onSubmit={handleTrack}>
          <input
            type="text"
            placeholder="e.g. ST-2027-12345"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'CHECKING...' : 'TRACK ORDER'}
          </button>
        </form>

        {error && <div className="track-error">{error}</div>}

        {order && (
          <div className="track-result">
            <div className="track-meta">
              <div>
                <strong>Order #{order.orderNumber}</strong>
                <span>Placed for {order.customerName}</span>
              </div>
              <div className="track-total">
                <strong>₹{order.total}</strong>
                <span>Payment: {order.paymentStatus}</span>
              </div>
            </div>

            {isCancelled ? (
              <div className="track-cancelled">This order has been cancelled.</div>
            ) : (
              <div className="track-stepper">
                {STEPS.map((step, i) => {
                  const done = currentIdx >= i;
                  return (
                    <div key={step} className={`track-step${done ? ' done' : ''}`}>
                      <div className="track-dot">{done ? '✓' : i + 1}</div>
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="track-items">
              <h3>Items ({(order.items || []).length})</h3>
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="track-item-row">
                  <span>{item.productName || item.name} × {item.quantity}</span>
                  <strong>₹{item.subtotal || item.price * item.quantity}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
