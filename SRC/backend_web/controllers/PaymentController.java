package com.organica.controllers;

import com.organica.entities.Order;
import com.organica.payload.ApiResponse;
import com.organica.payload.PaymentDetails;
import com.organica.repositories.OrderRepo;
import com.organica.services.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.Principal;
import java.util.Optional;
import java.util.UUID;

@CrossOrigin
@RestController
@RequestMapping("/payment")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private OrderRepo orderRepo;

    // Tạo đơn thanh toán; thêm query param paymentMethod
    @GetMapping("/{amount}")
    public ResponseEntity<?> CreatePayment(@PathVariable Double amount,
                                           @RequestParam(value = "method", required = false, defaultValue = "QR_PAYMENT") String method,
                                           Principal principal) {
        String userEmail = principal.getName();
        // method là "QR_PAYMENT" hoặc "COD"
        PaymentDetails details = paymentService.CreateOrder(amount, userEmail, method);
        return new ResponseEntity<>(details, HttpStatus.OK);
    }

    // Upload ảnh chứng từ và cập nhật địa chỉ giao hàng (chỉ áp dụng với thanh toán online)
    @PostMapping("/proof")
    public ResponseEntity<ApiResponse> uploadPaymentProof(
            @RequestParam("orderId") Long orderId,
            @RequestParam(value = "proofImage", required = false) MultipartFile proofImage,
            @RequestParam("deliveryAddress") String deliveryAddress,
            Principal principal) {
        try {
            Optional<Order> orderOpt = orderRepo.findById(orderId);
            if (!orderOpt.isPresent()) {
                return new ResponseEntity<>(new ApiResponse("Đơn hàng không tồn tại"), HttpStatus.NOT_FOUND);
            }
            Order order = orderOpt.get();

            // Cập nhật địa chỉ giao hàng
            order.setDeliveryAddress(deliveryAddress);

            // Nếu có file ảnh chứng từ (chỉ bắt buộc khi thanh toán online)
            if (proofImage != null && !proofImage.isEmpty()) {
                String proofDir = "proofs/"; // Thư mục chứa ảnh xác thực
                File dir = new File(proofDir);
                if (!dir.exists()) {
                    dir.mkdirs();
                }

                String originalFilename = proofImage.getOriginalFilename();
                String fileExtension = (originalFilename != null && originalFilename.contains("."))
                        ? originalFilename.substring(originalFilename.lastIndexOf("."))
                        : "";
                String uniqueFileName = UUID.randomUUID().toString() + fileExtension;

                Path filePath = Paths.get(proofDir, uniqueFileName);
                Files.write(filePath, proofImage.getBytes());

                order.setProofImageUrl("/proofs/" + uniqueFileName);
            }
            // Nếu proofImage là null (ví dụ: thanh toán COD) thì không cập nhật proofImageUrl

            orderRepo.save(order);

            return new ResponseEntity<>(new ApiResponse("Đã nộp thông tin thanh toán thành công"), HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(new ApiResponse("Có lỗi xảy ra khi nộp thông tin thanh toán"), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

}
