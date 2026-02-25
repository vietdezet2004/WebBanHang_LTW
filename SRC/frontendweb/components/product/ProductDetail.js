import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getProductById,
  getProductsByCategory
} from '../../services/productService';
import { addProductToCart } from '../../services/cartService';
import ProductCard from '../../components/product/ProductCard';
import '../../assets/styles/ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    getProductById(id)
      .then(res => {
        const p = res.data;
        const imgs =
          Array.isArray(p.images) && p.images.length
            ? p.images
            : p.imgUrl
            ? [p.imgUrl]
            : [];
        setProduct({ ...p, images: imgs });
        setSelectedImage(imgs[0] || '');
      })
      .catch(err => console.error(err));
  }, [id]);

  useEffect(() => {
    if (product?.category) {
      getProductsByCategory(product.category)
        .then(res => {
          setRelated(res.data.filter(p => p.productid !== product.productid));
        })
        .catch(err => console.error(err));
    }
  }, [product]);

  if (!product) return <div className="loading">Đang tải...</div>;

  const inStock = product.stock > 0;

  return (
    <div className="product-detail">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/">Home</Link> › <span>{product.productName}</span>
      </nav>

      {/* Gallery + Info */}
      <div className="detail-main">
        <div className="gallery">
          <ul className="thumbnails">
            {product.images.map((url, idx) => (
              <li
                key={idx}
                className={selectedImage === url ? 'active' : ''}
                onClick={() => setSelectedImage(url)}
              >
                <img src={url} alt={`${product.productName} ${idx + 1}`} />
              </li>
            ))}
          </ul>
          <div className="main-image">
            {selectedImage && (
              <img src={selectedImage} alt={product.productName} />
            )}
          </div>
        </div>

        <div className="info">
          <h1 className="title">{product.productName}</h1>
          <p className="price">{product.price.toLocaleString()} VND</p>
          <p>
            <strong>Publisher:</strong> {product.publisher}
          </p>
          <p>
            <strong>Tồn kho:</strong>{' '}
            <span className={inStock ? 'in-stock' : 'out-of-stock'}>
              {inStock ? `${product.stock} sản phẩm` : 'Hết hàng'}
            </span>
          </p>

          {/* Thuộc tính riêng */}
          {product.category === 'BOARD_GAME' && (
            <>
              <p>
                <strong>Số người chơi:</strong> {product.minPlayers}–
                {product.maxPlayers}
              </p>
              <p>
                <strong>Thời gian chơi:</strong> {product.playTimeMinutes} phút
              </p>
            </>
          )}
          {product.category === 'PUZZLE' && (
            <>
              <p>
                <strong>Độ tuổi:</strong> {product.ageRecommendation}+
              </p>
              <p>
                <strong>Độ khó:</strong> {product.difficultyLevel}
              </p>
              <p>
                <strong>Số miếng ghép:</strong> {product.pieceCount}
              </p>
            </>
          )}

          {/* Action */}
          <div className="actions">
            <div className="qty">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>
                −
              </button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)}>+</button>
            </div>
            <button
              className="btn-add"
              disabled={!inStock}
              onClick={() =>
                addProductToCart({
                  productId: product.productid,
                  quantity
                }).then(() => alert('✅ Đã thêm vào giỏ!'))
              }
            >
              Thêm vào giỏ
            </button>
          </div>
        </div>
      </div>

      {/* Mô tả sản phẩm */}
      <section className="product-description">
        <h2>Mô tả sản phẩm</h2>
        <p>{product.description}</p>
      </section>

      {/* Sản phẩm liên quan */}
      <section className="related">
        <h3>Sản phẩm liên quan</h3>
        <div className="related-list">
          {related.length ? (
            related.map(p => <ProductCard key={p.productid} product={p} />)
          ) : (
            <p>Chưa có sản phẩm liên quan.</p>
          )}
        </div>
      </section>
    </div>
  );
}
