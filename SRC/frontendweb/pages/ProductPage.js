
import React, { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { searchProducts } from '../services/productService';
import ProductList from '../components/product/ProductList';
import ProductFilter from '../components/product/ProductFilter';
import '../assets/styles/ProductPage.css';

const getInitialFilters = () => {
  const p = new URLSearchParams(window.location.search);
  return {
    category: p.get('category') || '',
    productName: p.get('productName') || '',
    difficultyLevel: p.get('difficultyLevel') || '',
    minPlayers: p.get('minPlayers') || '',
    maxPlayers: p.get('maxPlayers') || '',
    minPrice: p.get('minPrice') || '',
    maxPrice: p.get('maxPrice') || ''
  };
};

function ProductPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(getInitialFilters);

  useEffect(() => {
    setFilters(getInitialFilters());
  }, [location.search]);

  const updateFilters = newFilters => {
    setFilters(newFilters);

    const q = new URLSearchParams();
    if (newFilters.category) q.set('category', newFilters.category);
    if (newFilters.productName) q.set('productName', newFilters.productName);
    if (newFilters.difficultyLevel)
      q.set('difficultyLevel', newFilters.difficultyLevel);
    if (newFilters.minPlayers) q.set('minPlayers', newFilters.minPlayers);
    if (newFilters.maxPlayers) q.set('maxPlayers', newFilters.maxPlayers);
    if (newFilters.minPrice) q.set('minPrice', newFilters.minPrice);
    if (newFilters.maxPrice) q.set('maxPrice', newFilters.maxPrice);

    navigate({ pathname: '/products', search: q.toString() });
  };

  const fetchProducts = useCallback(() => {
    const criteria = {};
    if (filters.category) criteria.category = filters.category;
    if (filters.productName) criteria.productName = filters.productName;
    if (filters.difficultyLevel)
      criteria.difficultyLevel = filters.difficultyLevel;
    if (filters.minPlayers) criteria.minPlayers = Number(filters.minPlayers);
    if (filters.maxPlayers) criteria.maxPlayers = Number(filters.maxPlayers);
    if (filters.minPrice) criteria.minPrice = parseFloat(filters.minPrice);
    if (filters.maxPrice) criteria.maxPrice = parseFloat(filters.maxPrice);
    searchProducts(criteria, /*page*/ 0, /*size*/ 10)
      .then(res => setProducts(res.data.content || []))
      .catch(err => console.error(err));
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="product-page-container">
      <h1>Danh sách Sản phẩm</h1>
      <ProductFilter defaultValues={filters} onFilterChange={updateFilters} />
      <ProductList products={products} />
    </div>
  );
}

export default ProductPage;
