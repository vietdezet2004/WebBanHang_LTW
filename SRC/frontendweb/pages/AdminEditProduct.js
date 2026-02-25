import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../assets/styles/AdminEditProduct.css';

const numericFields = [
  'price',
  'weight',
  'minPlayers',
  'maxPlayers',
  'playTimeMinutes',
  'ageRecommendation',
  'pieceCount',
  'stock'
];

function AdminEditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const emptyState = {
    productName: '',
    description: '',
    price: '',
    weight: '',
    category: 'BOARD_GAME',
    publisher: '',
    minPlayers: '',
    maxPlayers: '',
    playTimeMinutes: '',
    ageRecommendation: '',
    difficultyLevel: '',
    pieceCount: '',
    stock: ''
  };

  const [product, setProduct] = useState(emptyState);
  const [originalProduct, setOriginalProduct] = useState(null);
  const [originalImages, setOriginalImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [message, setMessage] = useState('');
  const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

  useEffect(() => {
    api
      .get(`/product/${id}`)
      .then(res => {
        setProduct({ ...emptyState, ...res.data });
        setOriginalProduct(res.data);
        setOriginalImages(res.data.images || []);
      })
      .catch(() => setMessage('Không tải được dữ liệu sản phẩm'));
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    setProduct(prev => ({ ...prev, [name]: value }));
  };

  // ================= xử lý file =================
  const handleFiles = e => {
    const selected = Array.from(e.target.files);
    const valid = [],
      pre = [];
    selected.forEach(f => {
      if (f.size <= MAX_FILE_SIZE) {
        valid.push(f);
        pre.push(URL.createObjectURL(f));
      }
    });
    if (valid.length < selected.length)
      setMessage('Một số file quá lớn đã bị bỏ qua');
    setNewFiles(valid);
    setPreviews(pre);
  };

  const removeNewFile = idx => {
    setNewFiles(arr => arr.filter((_, i) => i !== idx));
    setPreviews(arr => arr.filter((_, i) => i !== idx));
  };

  const handleDeleteOriginal = async url => {
    try {
      await api.delete(`/product/${id}/images`, { params: { url } });
      setOriginalImages(imgs => imgs.filter(u => u !== url));
    } catch {
      setMessage('Xoá ảnh thất bại');
    }
  };

  const isChanged = () => {
    if (!originalProduct) return true;
    const fieldChanged = Object.keys(product).some(
      k => String(product[k]) !== String(originalProduct[k] || '')
    );
    return fieldChanged || newFiles.length > 0;
  };

  const buildFormData = () => {
    const fd = new FormData();
    Object.entries(product).forEach(([k, v]) => {
      if (v !== '' && v !== null) {
        const val = numericFields.includes(k) ? String(v) : v;
        fd.append(k, val);
      }
    });
    newFiles.forEach(f => fd.append('images', f));
    return fd;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!isChanged()) {
      setMessage('Bạn chưa thay đổi gì');
      return;
    }
    try {
      await api.put(`/product/${id}`, buildFormData(), {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage('✔️ Cập nhật thành công');
      setTimeout(() => navigate('/admin/products'), 1000);
    } catch {
      setMessage('❌ Cập nhật thất bại');
    }
  };

  return (
    <div className="admin-container">
      <h2>Sửa sản phẩm</h2>
      {message && <p className="admin-message">{message}</p>}

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Các trường nhập giống file Add, lược để ngắn gọn */}
        {/* … */}
        {/* Tên */}
        <div className="form-group">
          <label>Tên sản phẩm:</label>
          <input
            type="text"
            name="productName"
            value={product.productName}
            onChange={handleChange}
            required
          />
        </div>
        {/* Mô tả */}
        <div className="form-group">
          <label>Mô tả sản phẩm:</label>
          <textarea
            name="description"
            value={product.description}
            onChange={handleChange}
            required
          />
        </div>
        {/* Giá */}
        <div className="form-group">
          <label>Giá:</label>
          <input
            type="number"
            name="price"
            value={product.price}
            onChange={handleChange}
            required
          />
        </div>
        {/* Cân nặng */}
        <div className="form-group">
          <label>Cân nặng (kg):</label>
          <input
            type="number"
            step="0.01"
            name="weight"
            value={product.weight}
            onChange={handleChange}
            required
          />
        </div>
        {/* Danh mục */}
        <div className="form-group">
          <label>Loại sản phẩm:</label>
          <select
            name="category"
            value={product.category}
            onChange={handleChange}
            required
          >
            <option value="BOARD_GAME">Board Game</option>
            <option value="PUZZLE">Puzzle</option>
          </select>
        </div>
        {/* Nhà xuất bản */}
        <div className="form-group">
          <label>Nhà xuất bản:</label>
          <input
            type="text"
            name="publisher"
            value={product.publisher}
            onChange={handleChange}
          />
        </div>

        {/* Thuộc tính riêng cho Board Game */}
        {product.category === 'BOARD_GAME' && (
          <>
            <div className="form-group">
              <label>Số người chơi tối thiểu:</label>
              <input
                type="number"
                name="minPlayers"
                value={product.minPlayers}
                onChange={handleChange}
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Số người chơi tối đa:</label>
              <input
                type="number"
                name="maxPlayers"
                value={product.maxPlayers}
                onChange={handleChange}
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Thời gian chơi (phút):</label>
              <input
                type="number"
                name="playTimeMinutes"
                value={product.playTimeMinutes}
                onChange={handleChange}
                min="1"
              />
            </div>
          </>
        )}

        {/* Thuộc tính riêng cho Puzzle */}
        {product.category === 'PUZZLE' && (
          <>
            <div className="form-group">
              <label>Độ tuổi khuyến nghị:</label>
              <input
                type="number"
                name="ageRecommendation"
                value={product.ageRecommendation}
                onChange={handleChange}
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Mức độ khó:</label>
              <input
                type="text"
                name="difficultyLevel"
                value={product.difficultyLevel}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Số miếng ghép:</label>
              <input
                type="number"
                name="pieceCount"
                value={product.pieceCount}
                onChange={handleChange}
                min="1"
              />
            </div>
          </>
        )}

        {/* Stock */}
        <div className="form-group">
          <label>Số lượng tồn kho:</label>
          <input
            type="number"
            name="stock"
            value={product.stock}
            onChange={handleChange}
            min="0"
          />
        </div>
        {/* Ảnh gốc */}
        <div className="form-group">
          <label>Ảnh gốc:</label>
          <div className="preview-container">
            {originalImages.map((src, i) => (
              <div key={i} className="preview-item">
                <img src={src} alt={`orig${i}`} className="preview-img" />
                <button
                  type="button"
                  onClick={() => handleDeleteOriginal(src)}
                  className="btn-remove"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Ảnh mới */}
        <div className="form-group">
          <label>Chọn ảnh mới:</label>
          <input type="file" accept="image/*" multiple onChange={handleFiles} />
          <div className="preview-container">
            {previews.map((src, i) => (
              <div key={i} className="preview-item">
                <img src={src} alt={`new${i}`} className="preview-img" />
                <button
                  type="button"
                  onClick={() => removeNewFile(i)}
                  className="btn-remove"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-submit">
          Cập nhật sản phẩm
        </button>
      </form>
    </div>
  );
}

export default AdminEditProduct;
