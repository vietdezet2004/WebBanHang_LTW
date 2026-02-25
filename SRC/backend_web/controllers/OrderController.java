package com.organica.controllers;

import com.organica.entities.Order;
import com.organica.payload.ApiResponse;
import com.organica.repositories.OrderRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/orders")
@CrossOrigin
public class OrderController {

    @Autowired
    private OrderRepo orderRepo;

    // Endpoint cho admin duyệt đơn hàng: cập nhật trạng thái đơn hàng
    @PutMapping("/update-status/{orderId}")
    public ResponseEntity<ApiResponse> updateOrderStatus(@PathVariable Long orderId,
                                                         @RequestParam("status") String status) {
        try {
            Optional<Order> orderOpt = orderRepo.findById(orderId);
            if (!orderOpt.isPresent()) {
                return new ResponseEntity<>(new ApiResponse("Đơn hàng không tồn tại"), HttpStatus.NOT_FOUND);
            }
            Order order = orderOpt.get();
            order.setStatus(status); // Ví dụ, "Đang giao"
            orderRepo.save(order);
            return new ResponseEntity<>(new ApiResponse("Cập nhật trạng thái đơn hàng thành công"), HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(new ApiResponse("Có lỗi xảy ra khi cập nhật trạng thái"), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


}
