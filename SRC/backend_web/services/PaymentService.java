package com.organica.services;

import com.organica.payload.PaymentDetails;

public interface PaymentService {
    //thêm paymenMethod
    PaymentDetails CreateOrder(Double amount, String userEmail, String paymentMethod);
}
