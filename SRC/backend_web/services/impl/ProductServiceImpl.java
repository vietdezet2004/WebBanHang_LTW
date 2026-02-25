package com.organica.services.impl;

import com.organica.entities.*;
import com.organica.payload.ProductDto;
import com.organica.repositories.ProductRepo;
import com.organica.services.FileStorageService;
import com.organica.services.ProductService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.organica.services.ProductSpecification;
import com.organica.payload.ProductSearchCriteria;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import jakarta.annotation.PostConstruct;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired private ModelMapper mapper;
    @Autowired private ProductRepo productRepo;
    @Autowired private FileStorageService fileStorageService;

    /* ------------------------------------------------------------------ */
    /*  Configure ModelMapper so it DOES NOT try to map images <String>   */
    /*  <=> images <ProductImage>. We manage that manually.               */
    /* ------------------------------------------------------------------ */
    @PostConstruct
    private void configureMapper() {
        // DTO -> Entity
        mapper.typeMap(ProductDto.class, Product.class)
                .addMappings(m -> m.skip(Product::setImages));
        // Entity -> DTO
        mapper.typeMap(Product.class, ProductDto.class)
                .addMappings(m -> m.skip(ProductDto::setImages));
    }

    /* ----------------------------- HELPERS ---------------------------- */
    private static String safeTrim(String s) {
        return (s == null) ? null : s.trim();
    }

    private void copyBasicFields(ProductDto src, Product tgt) {
        tgt.setProductName(safeTrim(src.getProductName()));
        tgt.setDescription(safeTrim(src.getDescription()));
        tgt.setPrice(src.getPrice());
        tgt.setWeight(src.getWeight());
        tgt.setCategory(src.getCategory());
        tgt.setPublisher(safeTrim(src.getPublisher()));
        // Board‑game specific
        tgt.setMinPlayers(src.getMinPlayers());
        tgt.setMaxPlayers(src.getMaxPlayers());
        tgt.setPlayTimeMinutes(src.getPlayTimeMinutes());
        // Puzzle specific
        tgt.setAgeRecommendation(src.getAgeRecommendation());
        tgt.setDifficultyLevel(safeTrim(src.getDifficultyLevel()));
        tgt.setPieceCount(src.getPieceCount());
        // Stock
        tgt.setStock(src.getStock());
    }

    private ProductDto toDto(Product entity) {
        ProductDto dto = mapper.map(entity, ProductDto.class);
        dto.setImages(entity.getImages().stream()
                .map(ProductImage::getUrl)
                .collect(Collectors.toList()));
        return dto;
    }

    /* ----------------------------- CREATE ----------------------------- */

    @Override
    public ProductDto CreateProduct(ProductDto dto) {
        Product entity = new Product();
        copyBasicFields(dto, entity);
        entity.setViewCount(0);

        // Handle image URLs (multiple)
        if (dto.getImages() != null) {
            dto.getImages().forEach(u -> entity.getImages().add(new ProductImage(u, entity)));
        }
        Product saved = productRepo.save(entity);
        return toDto(saved);
    }

    /* ------------------------------ READ ------------------------------ */

    @Override
    public ProductDto ReadProduct(Integer id) {
        Product p = productRepo.findById(id).orElseThrow();
        p.setViewCount(p.getViewCount() + 1);
        productRepo.save(p);
        return toDto(p);
    }

    @Override
    public List<ProductDto> ReadAllProduct() {
        return productRepo.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    /* ----------------------------- UPDATE ----------------------------- */

    @Override
    public ProductDto UpdateProduct(ProductDto dto, Integer id) {
        Product entity = productRepo.findById(id).orElseThrow();
        copyBasicFields(dto, entity);

        // Thêm các URL ảnh mới (nếu có)
        if (dto.getImages() != null && !dto.getImages().isEmpty()) {
            dto.getImages().forEach(u -> entity.getImages().add(new ProductImage(u, entity)));
        }

        Product updated = productRepo.save(entity);
        return toDto(updated);
    }

    /* ----------------------------- DELETE ----------------------------- */

    @Override
    public void DeleteProduct(Integer id) {
        productRepo.deleteById(id);
    }

    /* ---------------------- FEATURED & CATEGORY ---------------------- */

    @Override
    public List<ProductDto> getProductsByCategory(ProductCategory category) {
        return productRepo.findByCategory(category).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public List<ProductDto> getFeaturedProducts() {
        return productRepo.findTop5ByOrderByViewCountDesc().stream().map(this::toDto).collect(Collectors.toList());
    }

    /* ---------------------------- IMG DELETE -------------------------- */

    @Override
    public void deleteProductImage(Integer productId, String imageUrl) {
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new NoSuchElementException("Product not found: " + productId));

        Iterator<ProductImage> it = product.getImages().iterator();
        while (it.hasNext()) {
            ProductImage img = it.next();
            if (img.getUrl().equals(imageUrl)) {
                it.remove();
                try { fileStorageService.deleteFile(imageUrl); } catch (Exception ex) { ex.printStackTrace(); }
                break;
            }
        }
        productRepo.save(product);
    }

    @Override
    public Page<ProductDto> searchProducts(ProductSearchCriteria criteria, int page, int size) {
        return productRepo.findAll(ProductSpecification.getSpecification(criteria), PageRequest.of(page, size))
                .map(this::toDto);
    }
}
