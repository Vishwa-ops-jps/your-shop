import {
  products as fallbackProducts,
  getProductById as getMockProductById,
  getProductsByCategory as getMockProductsByCategory,
  searchProducts as searchMockProducts,
} from '../data/products';
import { apiRequest } from './api';

const productService = {
  async getProducts(filter = 'all', options = {}) {
    let category = 'all';
    let material = '';
    let search = '';

    if (typeof filter === 'string') {
      category = filter;
      material = options.material || '';
      search = options.search || '';
    } else if (filter && typeof filter === 'object') {
      category = filter.category || 'all';
      material = filter.material || '';
      search = filter.search || '';
    }

    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') {
        params.append('category', category);
      }
      if (material) {
        params.append('material', material);
      }
      if (search) {
        params.append('search', search);
      }
      const qs = params.toString() ? `?${params.toString()}` : '';
      return await apiRequest(`/products${qs}`);
    } catch {
      let result = category === 'all' ? fallbackProducts : getMockProductsByCategory(category);
      if (material && Array.isArray(result)) {
        result = result.filter(
          (p) =>
            p.material && p.material.toLowerCase().trim() === material.toLowerCase().trim()
        );
      }
      return result;
    }
  },

  async getProductById(id) {
    try {
      return await apiRequest(`/products/${id}`);
    } catch {
      const product = getMockProductById(id);
      if (!product) throw new Error('Product not found');
      return product;
    }
  },

  async getProductsByCategory(category, material) {
    return this.getProducts({ category, material });
  },

  async getCategories() {
    try {
      return await apiRequest('/products/categories');
    } catch {
      return { groups: ['Men', 'Kids'].map((n) => ({ id: n, name: n, slug: n, subcategories: [] })), categoryCounts: {} };
    }
  },

  async searchProducts(query) {
    try {
      return await apiRequest(`/products?search=${encodeURIComponent(query)}`);
    } catch {
      return searchMockProducts(query);
    }
  },

  async getAllProducts() {
    return this.getProducts('all');
  },
};

export default productService;
