package com.organica.services.impl;

import com.organica.entities.Order;
import com.organica.entities.User;
import com.organica.payload.PaymentDetails;
import com.organica.repositories.OrderRepo;
import com.organica.repositories.UserRepo;
import com.organica.services.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private UserRepo userRepo;

    /**
     * Tạo đơn thanh toán. Tùy thuộc vào paymentMethod được truyền vào:
     * - Nếu là "QR_PAYMENT": đơn hàng sẽ có phương thức thanh toán online (với hình ảnh chứng từ được upload sau).
     * - Nếu là "COD": đơn hàng sẽ đánh dấu là thanh toán khi nhận hàng.
     */
    @Override
    public PaymentDetails CreateOrder(Double amount, String userEmail, String paymentMethod) {
        try {
            User user = userRepo.findByEmail(userEmail);
            if (user == null) {
                throw new Exception("Không tìm thấy user với email: " + userEmail);
            }
            Long userId = Long.valueOf(user.getUserid());
            // Giả sử chúng ta dùng một địa chỉ mặc định; nếu người dùng có cập nhật, sẽ cập nhật sau trong upload proof
            String deliveryAddress = "Default Address";

            Order orderEntity = new Order();
            orderEntity.setUser(user);            // <-- thay thế setUserId
            orderEntity.setOrderDate(LocalDateTime.now());
            orderEntity.setTotalAmount(amount);
            orderEntity.setStatus("PENDING");
            orderEntity.setPaymentMethod(paymentMethod); // "QR_PAYMENT" hoặc "COD"
            orderEntity.setDeliveryAddress(deliveryAddress);

            orderRepo.save(orderEntity);
            System.out.println("Order đã được lưu: " + orderEntity);

            PaymentDetails paymentDetails = new PaymentDetails();
            paymentDetails.setOrderId(String.valueOf(orderEntity.getOrderId()));
            // Giữ nguyên cách hiển thị số tiền (FE có thể chia 100 nếu cần)
            paymentDetails.setAmount((int) (amount * 100));
            paymentDetails.setCurrency("INR"); // Bạn có thể thay thành VND nếu cần
            // Với COD, bạn có thể không cần key; nếu thanh toán online, key vẫn rỗng vì chúng ta không tích hợp Razorpay.
            paymentDetails.setKey("");

            return paymentDetails;
        } catch (Exception e) {
            System.out.println("Error in CreateOrder: " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }
}
