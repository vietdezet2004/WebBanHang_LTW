package com.organica.services;

import com.organica.entities.Product;
import com.organica.entities.ProductCategory;
import com.organica.payload.ProductSearchCriteria;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import java.util.ArrayList;
import java.util.List;

public class ProductSpecification {

    public static Specification<Product> getSpecification(ProductSearchCriteria c) {
        return (Root<Product> root, CriteriaQuery<?> query, CriteriaBuilder builder) -> {
            List<Predicate> preds = new ArrayList<>();

            // Lọc theo tên sản phẩm — đúng attribute "ProductName"
            if (StringUtils.hasText(c.getProductName())) {
                preds.add(
                        builder.like(
                                builder.lower(root.get("ProductName")),
                                "%" + c.getProductName().trim().toLowerCase() + "%"
                        )
                );
            }
            // Lọc theo danh mục — attribute "category"
            if (StringUtils.hasText(c.getCategory())) {
                try {
                    String norm = c.getCategory().trim().toUpperCase().replace(' ', '_');
                    preds.add(
                            builder.equal(
                                    root.get("category"),
                                    ProductCategory.valueOf(norm)
                            )
                    );
                } catch (IllegalArgumentException ignored) {}
            }
            // Lọc theo độ khó — attribute "difficultyLevel"
            if (StringUtils.hasText(c.getDifficultyLevel())) {
                preds.add(
                        builder.equal(
                                root.get("difficultyLevel"),
                                c.getDifficultyLevel().trim()
                        )
                );
            }
            // Lọc theo số người chơi tối thiểu/tối đa — attributes "minPlayers", "maxPlayers"
            if (c.getMinPlayers() != null) {
                preds.add(builder.ge(root.get("minPlayers"), c.getMinPlayers()));
            }
            if (c.getMaxPlayers() != null) {
                preds.add(builder.le(root.get("maxPlayers"), c.getMaxPlayers()));
            }
            // Lọc theo giá từ/đến — đúng attribute "Price"
            if (c.getMinPrice() != null) {
                preds.add(builder.ge(root.get("Price"), c.getMinPrice()));
            }
            if (c.getMaxPrice() != null) {
                preds.add(builder.le(root.get("Price"), c.getMaxPrice()));
            }

            // Nếu không có điều kiện nào, trả về tất cả
            if (preds.isEmpty()) {
                return builder.conjunction();
            }
            return builder.and(preds.toArray(new Predicate[0]));
        };
    }
}
