import React from 'react';
import ProductCard from './ProductCard';
import '../../assets/styles/ProductList.css';

export default function ProductList({ products = [] }) {
  return (
    <div className="product-list-container">
      <div className="product-list">
        {products.map(p => (
          <ProductCard key={p.productId || p.productid} product={p} />
        ))}
      </div>
    </div>
  );
}
