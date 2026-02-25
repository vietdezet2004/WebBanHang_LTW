// ========= ProductService.java =========
package com.organica.services;

import com.organica.entities.ProductCategory;
import com.organica.payload.ProductDto;
import com.organica.payload.ProductSearchCriteria;
import org.springframework.data.domain.Page;
import java.util.List;

public interface ProductService {
    /* CRUD cũ */
    ProductDto CreateProduct(ProductDto productDto);
    ProductDto ReadProduct(Integer productId);
    List<ProductDto> ReadAllProduct();
    void DeleteProduct(Integer productId);
    ProductDto UpdateProduct(ProductDto productDto, Integer productId);

    /* Tính năng cũ */
    List<ProductDto> getFeaturedProducts();
    List<ProductDto> getProductsByCategory(ProductCategory category);
    void deleteProductImage(Integer productId, String imageUrl);

    /* ========= MỚI: tìm kiếm đa tiêu chí ========= */
    Page<ProductDto> searchProducts(ProductSearchCriteria criteria, int page, int size);
}