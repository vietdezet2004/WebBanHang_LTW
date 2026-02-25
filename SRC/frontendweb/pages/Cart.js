import React, { useEffect, useState } from 'react';
import {
  getCartByUser,
  removeItemFromCart,
  updateCartQuantity
} from '../services/cartService';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/Cart.css';

function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = () => {
    setLoading(true);
    getCartByUser()
      .then(res => {
        setCart(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Lỗi khi tải giỏ hàng:', err);
        setLoading(false);
      });
  };

  const handleRemove = productId => {
    removeItemFromCart(productId)
      .then(() => fetchCart())
      .catch(err => console.error('Lỗi khi xóa sản phẩm:', err));
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    updateCartQuantity(productId, newQuantity)
      .then(res => {
        setCart(res.data);
      })
      .catch(err => {
        console.error('Lỗi khi cập nhật số lượng:', err);
        alert('Có lỗi xảy ra khi cập nhật số lượng.');
      });
  };

  const handleCheckout = () => {
    navigate('/checkout', { state: { totalAmount: cart.totalAmount } });
  };

  if (loading) return <div>Đang tải giỏ hàng...</div>;
  if (!cart || cart.cartDetalis.length === 0) {
    return (
      <div className="cart-container">🛒 Giỏ hàng của bạn đang trống.</div>
    );
  }

  return (
    <div className="cart-container">
      <h2>🛒 Giỏ hàng của bạn</h2>
      <ul>
        {cart.cartDetalis.map(item => (
          <li key={item.cartDetalisId} className="cart-item">
            <div className="item-info">
              <strong>{item.products.productName}</strong>
              <p>Giá: {item.products.price.toLocaleString()} VND</p>
            </div>
            <div className="item-quantity">
              <button
                className="qty-btn"
                onClick={() =>
                  handleQuantityChange(
                    item.products.productid,
                    item.quantity - 1
                  )
                }
              >
                -
              </button>
              <span className="qty-value">{item.quantity}</span>
              <button
                className="qty-btn"
                onClick={() =>
                  handleQuantityChange(
                    item.products.productid,
                    item.quantity + 1
                  )
                }
              >
                +
              </button>
            </div>
            <div className="item-amount">
              <p>{item.amount.toLocaleString()} VND</p>
            </div>
            <button
              className="remove-btn"
              onClick={() => handleRemove(item.products.productid)}
            >
              Xóa
            </button>
          </li>
        ))}
      </ul>
      <h3>Tổng tiền: {cart.totalAmount.toLocaleString()} VND</h3>
      <button className="checkout-btn" onClick={handleCheckout}>
        Thanh toán
      </button>
    </div>
  );
}

export default Cart;
