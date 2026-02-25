package com.organica.payload;

import com.organica.entities.Order;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.ToString;
import java.time.LocalDateTime;

/**
 * Data Transfer Object for Order entity, tránh vòng lặp khi serialize JSON.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class OrderDto {
    private Long orderId;
    private UserDto user;
    private LocalDateTime orderDate;
    private Double totalAmount;
    private String status;
    private String paymentMethod;
    private String deliveryAddress;
    private String proofImageUrl;

    /**
     * Chuyển Order entity sang DTO
     */
    public OrderDto(Order order) {
        this.orderId = order.getOrderId();
        this.user = new UserDto(order.getUser());
        this.orderDate = order.getOrderDate();
        this.totalAmount = order.getTotalAmount();
        this.status = order.getStatus();
        this.paymentMethod = order.getPaymentMethod();
        this.deliveryAddress = order.getDeliveryAddress();
        this.proofImageUrl = order.getProofImageUrl();
    }
}
