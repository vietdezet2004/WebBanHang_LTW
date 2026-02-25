package com.organica.services;

import com.organica.entities.Order;
import java.util.List;

public interface OrderService {
    List<Order> getAllOrders();
    // Nếu cần phân trang, bạn có thể thêm phương thức: Page<Order> getAllOrders(Pageable pageable);
}
