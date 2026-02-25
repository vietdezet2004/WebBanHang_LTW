import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { createPayment } from '../services/paymentService';
import '../assets/styles/Checkout.css';
import qrImage from '../assets/images/qr_code.png';

function Checkout() {
  const location = useLocation();
  const { totalAmount } = location.state || {};
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QR_PAYMENT");

  useEffect(() => {
    if (totalAmount) {
      setLoading(true);
      createPayment(totalAmount, paymentMethod)
        .then(res => {
          setPaymentDetails(res.data);
          setError(null);
        })
        .catch(err => {
          console.error('❌ Lỗi khi tạo đơn thanh toán:', err);
          setError('Có lỗi xảy ra khi tạo đơn thanh toán.');
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [totalAmount, paymentMethod]);

  const handleFileChange = e => {
    setUploadFile(e.target.files[0]);
    const fileName = e.target.files[0]?.name || "Không có file nào được chọn";
    document.getElementById("file-name").textContent = fileName;
  };

  const handleSubmitProof = async () => {

    if (!paymentDetails?.orderId) {
      setError('Đơn hàng chưa sẵn sàng, vui lòng đợi một chút rồi thử lại.');
      return;
    }
    if (paymentMethod === "QR_PAYMENT" && !uploadFile) {
      setError('Vui lòng chọn ảnh làm bằng chứng thanh toán.');
      return;
    }
    if (!deliveryAddress.trim()) {
      setError('Vui lòng nhập địa chỉ giao hàng.');
      return;
    }

    const formData = new FormData();
    formData.append('orderId', paymentDetails.orderId);
    formData.append('deliveryAddress', deliveryAddress);
    if (paymentMethod === "QR_PAYMENT") {
      formData.append('proofImage', uploadFile);
    }

    try {
      const response = await fetch('http://localhost:8000/payment/proof', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      if (response.ok) {
        alert('Đã nộp thông tin thanh toán thành công, hãy chờ admin xác nhận.');
      } else {
        setError('Không thể nộp thông tin thanh toán, vui lòng thử lại.');
      }
    } catch (err) {
      console.error('Lỗi khi nộp thông tin thanh toán:', err);
      setError('Có lỗi xảy ra khi nộp thông tin thanh toán.');
    }
  };

  if (loading) {
    return <div className="checkout-container">Đang xử lý thanh toán...</div>;
  }

  if (!totalAmount) {
    return (
      <div className="checkout-container">
        <p>Không có thông tin thanh toán.</p>
        <Link to="/cart" className="back-to-cart">Quay lại giỏ hàng</Link>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h2 className="checkout-title">🔐 Thanh toán đơn hàng</h2>

      {/* Thông tin đơn hàng */}
      <div className="order-summary">
        <h3>Thanh toán đơn hàng</h3>
        <p><strong>Tổng tiền:</strong> {totalAmount.toLocaleString()} VND</p>
        <div className="order-code">
          <p><strong>Mã đơn hàng:</strong> {paymentDetails?.orderId || 'Không có'}</p>
        </div>
        <div className="back-section">
          <Link to="/cart" className="back-to-cart">← Quay lại giỏ hàng</Link>
        </div>
      </div>

      {/* Thông tin thanh toán & địa chỉ */}
      <div className="payment-info">
        <div className="payment-method">
          <p><strong>Chọn phương thức thanh toán:</strong></p>
          <label>
            <input
              type="radio"
              value="QR_PAYMENT"
              checked={paymentMethod === "QR_PAYMENT"}
              onChange={e => setPaymentMethod(e.target.value)}
            />
            <span>Thanh toán Online qua QR</span>
          </label>
          <label>
            <input
              type="radio"
              value="COD"
              checked={paymentMethod === "COD"}
              onChange={e => setPaymentMethod(e.target.value)}
            />
            <span>Thanh toán khi nhận hàng (COD)</span>
          </label>
        </div>

        <div className="delivery-address">
          <p><strong>Địa chỉ giao hàng:</strong></p>
          <input
            type="text"
            placeholder="Nhập địa chỉ giao hàng của bạn tại đây"
            value={deliveryAddress}
            onChange={e => setDeliveryAddress(e.target.value)}
          />
        </div>

        {paymentMethod === "COD" && (
          <div className="cod-message">
            <p>Đã chọn phương thức thanh toán khi nhận hàng (COD).</p>
            <p>Vui lòng chuẩn bị đủ số tiền khi nhận hàng.</p>
          </div>
        )}
      </div>

      {/* QR & xác nhận */}
      <div className="payment-confirmation">
        {paymentMethod === "QR_PAYMENT" && (
          <>
            <p><strong>Mã QR thanh toán:</strong></p>
            <div className="qr-code-container">
              <img src={qrImage} alt="QR Code" />
            </div>
            <div className="proof-upload">
              <p><strong>Nộp ảnh chứng từ thanh toán:</strong></p>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                id="proof-file"
              />
              <p id="file-name" className="file-name">Chưa có file nào được chọn</p>
            </div>
          </>
        )}
        <button
          onClick={handleSubmitProof}
          className="confirm-button"
          disabled={loading || !paymentDetails?.orderId}
        >
          {paymentMethod === "QR_PAYMENT" ? "Xác nhận đã thanh toán" : "Xác nhận đơn hàng"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default Checkout;
