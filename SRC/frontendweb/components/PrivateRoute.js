import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const location = useLocation();

  if (!token || !userStr || userStr === 'undefined') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  try {
    const user = JSON.parse(userStr);

    if (user.Role === 'ADMIN') {
      return children;
    }

    alert('⚠️ Bạn không phải admin!');
    return <Navigate to="/" replace />;
  } catch (err) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
}

export default PrivateRoute;
