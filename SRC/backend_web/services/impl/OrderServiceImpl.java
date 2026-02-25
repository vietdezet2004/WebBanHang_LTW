package com.organica.services.impl;

import com.organica.entities.Order;
import com.organica.repositories.OrderRepo;
import com.organica.services.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepo orderRepository;

    @Override
    public List<Order> getAllOrders() {
        // Sắp xếp theo orderDate giảm dần
        return orderRepository.findAll(Sort.by(Sort.Direction.DESC, "orderDate"));
    }
}
