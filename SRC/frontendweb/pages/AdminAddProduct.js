import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../assets/styles/AdminAddProduct.css';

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

function AdminAddProduct() {
  const [product, setProduct] = useState({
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
  });

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.Role !== 'ADMIN') {
      alert('Bạn không có quyền truy cập!');
      navigate('/');
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    const valid = [];
    const pre = [];
    selected.forEach((f) => {
      if (f.size <= MAX_FILE_SIZE) {
        valid.push(f);
        pre.push(URL.createObjectURL(f));
      }
    });
    if (valid.length < selected.length) {
      setMessage('Một số file >2MB đã bị bỏ qua');
    } else {
      setMessage('');
    }
    setFiles(valid);
    setPreviews(pre);
  };

  const removeFile = (idx) => {
    setFiles((f) => f.filter((_, i) => i !== idx));
    setPreviews((p) => p.filter((_, i) => i !== idx));
  };

  const buildFormData = () => {
    const fd = new FormData();
    Object.entries(product).forEach(([k, v]) => {
      if (v !== '' && v !== null) {
        // luôn gửi String
        const val = numericFields.includes(k) ? String(v) : v;
        fd.append(k, val);
      }
    });
    files.forEach((f) => fd.append('images', f));
    return fd;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/product/add', buildFormData(), {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('✅ Thêm sản phẩm thành công!');
      setTimeout(() => navigate('/admin/products'), 1000);
    } catch (err) {
      console.error(err);
      setMessage('⚠️ Có lỗi xảy ra khi thêm sản phẩm.');
    }
  };

  return (
    <div className="admin-container">
      <h2>Trang Admin - Thêm Sản Phẩm</h2>
      {message && <p className="admin-message">{message}</p>}

      <form className="admin-form" onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Tên */}
        <div className="form-group">
          <label>Tên sản phẩm:</label>
          <input type="text" name="productName" value={product.productName} onChange={handleChange} required />
        </div>
        {/* Mô tả */}
        <div className="form-group">
          <label>Mô tả sản phẩm:</label>
          <textarea name="description" value={product.description} onChange={handleChange} required />
        </div>
        {/* Giá */}
        <div className="form-group">
          <label>Giá:</label>
          <input type="number" name="price" value={product.price} onChange={handleChange} required />
        </div>
        {/* Cân nặng */}
        <div className="form-group">
          <label>Cân nặng (kg):</label>
          <input type="number" step="0.01" name="weight" value={product.weight} onChange={handleChange} required />
        </div>
        {/* Danh mục */}
        <div className="form-group">
          <label>Loại sản phẩm:</label>
          <select name="category" value={product.category} onChange={handleChange} required>
            <option value="BOARD_GAME">Board Game</option>
            <option value="PUZZLE">Puzzle</option>
          </select>
        </div>
        {/* Nhà xuất bản */}
        <div className="form-group">
          <label>Nhà xuất bản:</label>
          <input type="text" name="publisher" value={product.publisher} onChange={handleChange} />
        </div>

        {/* Thuộc tính riêng cho Board Game */}
        {product.category === 'BOARD_GAME' && (
          <>
            <div className="form-group">
              <label>Số người chơi tối thiểu:</label>
              <input type="number" name="minPlayers" value={product.minPlayers} onChange={handleChange} min="1" />
            </div>
            <div className="form-group">
              <label>Số người chơi tối đa:</label>
              <input type="number" name="maxPlayers" value={product.maxPlayers} onChange={handleChange} min="1" />
            </div>
            <div className="form-group">
              <label>Thời gian chơi (phút):</label>
              <input type="number" name="playTimeMinutes" value={product.playTimeMinutes} onChange={handleChange} min="1" />
            </div>
          </>
        )}

        {/* Thuộc tính riêng cho Puzzle */}
        {product.category === 'PUZZLE' && (
          <>
            <div className="form-group">
              <label>Độ tuổi khuyến nghị:</label>
              <input type="number" name="ageRecommendation" value={product.ageRecommendation} onChange={handleChange} min="1" />
            </div>
            <div className="form-group">
              <label>Mức độ khó:</label>
              <input type="text" name="difficultyLevel" value={product.difficultyLevel} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Số miếng ghép:</label>
              <input type="number" name="pieceCount" value={product.pieceCount} onChange={handleChange} min="1" />
            </div>
          </>
        )}

        {/* Stock */}
        <div className="form-group">
          <label>Số lượng tồn kho:</label>
          <input type="number" name="stock" value={product.stock} onChange={handleChange} min="0" />
        </div>

        {/* Ảnh */}
        <div className="form-group">
          <label>Ảnh sản phẩm:</label>
          <input type="file" accept="image/*" multiple onChange={handleFiles} />
          <div className="preview-container">
            {previews.map((src, idx) => (
              <div key={idx} className="preview-item">
                <img src={src} alt={`preview${idx}`} className="preview-img" />
                <button type="button" onClick={() => removeFile(idx)} className="btn-remove">
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-submit">
          Thêm sản phẩm
        </button>
      </form>
    </div>
  );
}

export default AdminAddProduct;