import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import './Header.css';
import logo from '../../assets/images/logo.png';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const [userName, setUserName] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchQuery(params.get('productName') || '');
  }, [location.search]);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'undefined') {
      try {
        const user = JSON.parse(userStr);
        setUserName(user.Name || user.Email || 'User');
        if (user.Role && user.Role.toUpperCase() === 'ADMIN') {
          setIsAdmin(true);
        }
      } catch (err) {
        console.error('Lỗi parse user:', err);
      }
    } else {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const decoded = jwtDecode(token);
          setUserName(decoded.name || decoded.sub || 'User');
          const role = decoded.role;
          if (
            (typeof role === 'string' && role.toUpperCase() === 'ADMIN') ||
            (Array.isArray(role) && role.includes('ADMIN'))
          ) {
            setIsAdmin(true);
          }
        } catch (err) {
          console.error('Lỗi decode token:', err);
        }
      }
    }

    const handleClickOutside = e => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUserName(null);
    setShowDropdown(false);
    navigate('/');
  };

  const handleSearch = () => {
    const trimmed = searchQuery.trim();
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    const diff = params.get('difficultyLevel');
    const minP = params.get('minPlayers');
    const maxP = params.get('maxPlayers');
    const minPrice = params.get('minPrice');
    const maxPrice = params.get('maxPrice');

    const q = new URLSearchParams();
    if (trimmed) q.set('productName', trimmed);
    if (cat) q.set('category', cat);
    if (diff) q.set('difficultyLevel', diff);
    if (minP) q.set('minPlayers', minP);
    if (maxP) q.set('maxPlayers', maxP);
    if (minPrice) q.set('minPrice', minPrice);
    if (maxPrice) q.set('maxPrice', maxPrice);

    const path = `/products${q.toString() ? '?' + q.toString() : ''}`;
    navigate(path);
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <header className="header-container">
      <div className="header-logo">
        <Link to="/" className="logo-link">
          <img src={logo} alt="Logo" />
          <span>PQV STORE</span>
        </Link>
      </div>

      <div className="header-search">
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button onClick={handleSearch}>Tìm</button>
      </div>

      <div className="header-links">
        <Link to="/" className="header-button">
          Trang chủ
        </Link>
        <Link to="/products" className="header-button">
          Sản phẩm
        </Link>
        <Link to="/cart" className="header-button">
          Giỏ hàng
        </Link>
        {userName && (
          <Link to="/orders/my" className="header-button">
            Đơn hàng
          </Link>
        )}
        {userName ? (
          <div className="user-dropdown" ref={dropdownRef}>
            <button
              className="header-button"
              onClick={() => setShowDropdown(x => !x)}
            >
              👋 {userName} ▾
            </button>
            {showDropdown && (
              <div className="dropdown-menu">
                <Link to="/profile" onClick={() => setShowDropdown(false)}>
                  Thông tin tài khoản
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setShowDropdown(false)}>
                    Admin Dashboard
                  </Link>
                )}
                <button onClick={handleLogout}>Đăng xuất</button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="header-button">
            Đăng nhập
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
