package com.organica.controllers;

import com.organica.payload.OrderDto;
import com.organica.services.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin/orders")
public class AdminOrderController {

    @Autowired
    private OrderService orderService;

    // Endpoint lấy danh sách đơn hàng dưới dạng DTO
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderDto>> getOrders() {
        List<OrderDto> dtos = orderService.getAllOrders().stream()
                .map(OrderDto::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }
}
