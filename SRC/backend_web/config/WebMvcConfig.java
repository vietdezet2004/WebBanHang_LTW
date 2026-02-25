package com.organica.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Cấu hình cho thư mục "uploads" (nếu vẫn dùng cho các file khác)
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");

        // Cấu hình phục vụ các file chứng thực từ thư mục "proofs"
        registry.addResourceHandler("/proofs/**")
                .addResourceLocations("file:proofs/");

    }
}
