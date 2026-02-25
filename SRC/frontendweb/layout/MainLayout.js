import React from 'react';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Footer from '../components/common/Footer';
import './MainLayout.css';

function MainLayout({ children }) {
  return (
    <div className="layout-container">
      <Header />
      <div
        className="main-content"
        style={{
          backgroundImage: `url(${process.env.PUBLIC_URL}/backgroundproduct.webp)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="layout-body">
          <Sidebar />
          <main className="layout-content">{children}</main>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default MainLayout;
