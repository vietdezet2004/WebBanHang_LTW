import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import '../assets/styles/AdminDashboard.css';

const AdminDashboard = () => {
  return (
    <div className="admin-dashboard">
      {/* Thanh nav ngang */}
      <nav className="admin-nav-bar">
        <NavLink
          to="/admin/products"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Quản lý sản phẩm
        </NavLink>
        <NavLink
          to="/admin/add-product"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Thêm sản phẩm
        </NavLink>
        <NavLink
          to="/admin/orders"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Đơn hàng
        </NavLink>
      </nav>

      {/* Nội dung trang admin */}
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminDashboard;