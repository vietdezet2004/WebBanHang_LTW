package com.organica.controllers;

import com.organica.payload.OrderDto;
import com.organica.payload.ApiResponse;
import com.organica.entities.User;
import com.organica.repositories.OrderRepo;
import com.organica.repositories.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "http://localhost:3000")
public class UserOrderController {

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private UserRepo userRepo;

    @GetMapping("/my")
    public ResponseEntity<?> getMyOrders(Principal principal) {
        if (principal == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse("Chưa đăng nhập"));
        }

        User user = userRepo.findByEmail(principal.getName());
        if (user == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Không tìm thấy user"));
        }

        // ← Đây là chỗ thay đổi
        List<OrderDto> dtos = orderRepo
                .findByUser(
                        user,
                        Sort.by(Sort.Direction.DESC, "orderDate")
                )
                .stream()
                .map(OrderDto::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }
}
