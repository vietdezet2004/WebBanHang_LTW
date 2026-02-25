package com.organica.repositories;

import com.organica.entities.Product;
import com.organica.entities.ProductCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
public interface ProductRepo extends JpaRepository<Product, Integer>, JpaSpecificationExecutor<Product> {
    // Lấy 5 sản phẩm có viewCount cao nhất
    List<Product> findTop5ByOrderByViewCountDesc();
    // Lọc sản phẩm theo danh mục
    List<Product> findByCategory(ProductCategory category);
}