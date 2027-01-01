import { apiRequest } from './api';

const reviewService = {
  async getProductReviews(productId) {
    try {
      return await apiRequest(`/reviews/product/${productId}`);
    } catch {
      return [];
    }
  },

  async submitReview({ productId, productName, customerName, email, rating, comment }) {
    return apiRequest('/reviews', {
      method: 'POST',
      body: JSON.stringify({ productId, productName, customerName, email, rating, comment }),
    });
  },
};

export default reviewService;
