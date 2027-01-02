import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid';
import FilterBar from '../components/FilterBar';
import productService from '../services/productService';
import '../styles/Shop.css';

const clothingCategories = ['men', 'kids'];
const SUBCATEGORIES = ['All', 'Shirts', 'T-Shirts', 'Kurtas', 'Jeans', 'Pants', 'Frocks', 'Sets', 'Ethnic'];
const PRICE_RANGES = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-1000', label: 'Under ₹1,000' },
  { id: '1000-1500', label: '₹1,000 – ₹1,500' },
  { id: 'over-1500', label: 'Over ₹1,500' },
];

const Shop = () => {
  const { category: routeCategory } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryCategory = searchParams.get('category');
  const queryMaterial = searchParams.get('material') || '';
  const querySort = searchParams.get('sort') || 'featured';

  const initialCategory = routeCategory || queryCategory || '';

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedMaterial, setSelectedMaterial] = useState(queryMaterial);
  const [priceRange, setPriceRange] = useState('all');
  const [selectedSort, setSelectedSort] = useState(querySort);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const activeCat = routeCategory || queryCategory || '';
    setSelectedCategory(activeCat);
  }, [routeCategory, queryCategory]);

  useEffect(() => {
    setSelectedMaterial(queryMaterial);
  }, [queryMaterial]);

  useEffect(() => {
    setSelectedSort(querySort);
  }, [querySort]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const filterObj = {
      category: selectedCategory || 'all',
      material: queryMaterial,
    };

    productService
      .getProducts(filterObj)
      .then((data) => {
        if (isMounted) {
          const clothingProducts = Array.isArray(data)
            ? data.filter((product) =>
                clothingCategories.includes(String(product.category || '').trim().toLowerCase())
              )
            : [];
          setProducts(clothingProducts);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Error fetching products:', err);
        if (isMounted) {
          setProducts([]);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory, queryMaterial]);

  useEffect(() => {
    let sorted = [...products];

    // Client-side category filtering fallback if multiple categories were returned
    if (selectedCategory && selectedCategory !== 'all') {
      const catLower = selectedCategory.toLowerCase().trim();
      sorted = sorted.filter((p) => {
        if (!p.category) return false;
        const pCat = p.category.toLowerCase().trim();
        return pCat === catLower;
      });
    }

    if (selectedMaterial && selectedMaterial !== 'All') {
      const matLower = selectedMaterial.toLowerCase().trim();
      sorted = sorted.filter(
        (p) =>
          p.material && p.material.toLowerCase().trim() === matLower
      );
    }

    if (priceRange === 'under-1000') {
      sorted = sorted.filter((p) => Number(p.price) < 1000);
    } else if (priceRange === '1000-1500') {
      sorted = sorted.filter((p) => Number(p.price) >= 1000 && Number(p.price) <= 1500);
    } else if (priceRange === 'over-1500') {
      sorted = sorted.filter((p) => Number(p.price) > 1500);
    }

    switch (selectedSort) {
      case 'price-low':
        sorted.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-high':
        sorted.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'newest':
        sorted.reverse();
        break;
      case 'featured':
      default:
        break;
    }

    setFilteredProducts(sorted);
  }, [products, selectedCategory, selectedMaterial, priceRange, selectedSort]);

  const handleCategoryChip = (cat) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat) next.set('category', cat);
    else next.delete('category');
    setSearchParams(next);
  };

  const handleMaterialChip = (mat) => {
    const nextVal = mat === 'All' ? '' : mat;
    setSelectedMaterial(nextVal);
    const next = new URLSearchParams(searchParams);
    if (nextVal) next.set('material', nextVal);
    else next.delete('material');
    setSearchParams(next);
  };

  const pageTitle = useMemo(() => {
    if (selectedCategory && queryMaterial) {
      return `${selectedCategory} - ${queryMaterial}`;
    }
    if (selectedCategory && selectedCategory !== 'all') {
      return selectedCategory;
    }
    return 'Shop';
  }, [selectedCategory, queryMaterial]);

  return (
    <div className="shop-page">
      <div className="shop-header">
        <h1>{pageTitle}</h1>
        <p>Discover our exquisite collection celebrating your elegance</p>
      </div>

      <div className="shop-chips-bar">
        <div className="shop-chip-group" role="group" aria-label="Category filter">
          {['', 'Men', 'Kids'].map((cat) => (
            <button
              key={cat || 'all'}
              type="button"
              className={`shop-chip${selectedCategory.toLowerCase() === cat.toLowerCase() ? ' active' : ''}`}
              onClick={() => handleCategoryChip(cat)}
            >
              {cat || 'All'}
            </button>
          ))}
        </div>

        <div className="shop-chip-group" role="group" aria-label="Clothing type filter">
          {SUBCATEGORIES.map((mat) => {
            const active = (mat === 'All' && !selectedMaterial) || selectedMaterial.toLowerCase() === mat.toLowerCase();
            return (
              <button
                key={mat}
                type="button"
                className={`shop-chip${active ? ' active' : ''}`}
                onClick={() => handleMaterialChip(mat)}
              >
                {mat}
              </button>
            );
          })}
        </div>

        <div className="shop-chip-group" role="group" aria-label="Price filter">
          {PRICE_RANGES.map((pr) => (
            <button
              key={pr.id}
              type="button"
              className={`shop-chip${priceRange === pr.id ? ' active' : ''}`}
              onClick={() => setPriceRange(pr.id)}
            >
              {pr.label}
            </button>
          ))}
        </div>
      </div>

      <FilterBar
        selectedSort={selectedSort}
        onSortChange={setSelectedSort}
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--light-text)' }}>
          Loading collection...
        </div>
      ) : (
        <ProductGrid products={filteredProducts} />
      )}
    </div>
  );
};

export default Shop;
