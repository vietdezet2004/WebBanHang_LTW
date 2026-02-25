import React from 'react';
import { Link } from 'react-router-dom';
import { addProductToCart } from '../../services/cartService';
import '../../assets/styles/ProductCard.css';

export default function ProductCard({ product }) {
  const inStock = product.stock > 0;
  const imgSrc = (product.images && product.images.length > 0)
    ? product.images[0]
    : product.imgUrl;

  const handleAdd = async e => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await addProductToCart({ productId: product.productid, quantity: 1 });
      window.alert('✅ Đã thêm vào giỏ!');
    } catch {
      window.alert('⚠️ Có lỗi, thử lại!');
    }
  };

  return (
    <div className="product-card">
      <Link to={`/products/${product.productid}`} className="card-link">
        <div className="card-image-wrapper">
          <img src={imgSrc} alt={product.productName} className="card-image" />
        </div>
        <div className="card-content">
          <h4 className="card-title">{product.productName}</h4>
          <p className="card-price">{product.price.toLocaleString()} VND</p>
          <p className={`card-stock ${inStock ? 'stock-available' : 'stock-out'}`}>{
            inStock ? `Còn ${product.stock}` : 'Hết hàng'
          }</p>
        </div>
      </Link>

      <div className="card-actions single-action">
        <button className="btn-add" disabled={!inStock} onClick={handleAdd}>
          Thêm vào giỏ
        </button>
      </div>
    </div>
  );
}
