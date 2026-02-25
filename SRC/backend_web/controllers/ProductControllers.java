package com.organica.controllers;

import com.organica.entities.ProductCategory;
import com.organica.payload.ProductDto;
import com.organica.payload.ApiResponse;
import com.organica.services.FileStorageService;
import com.organica.services.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.organica.payload.ProductSearchCriteria;
import org.springframework.data.domain.Page;

import java.io.IOException;
import java.util.*;

@RestController
@CrossOrigin
@RequestMapping("/product")
public class ProductControllers {

    @Autowired private ProductService productService;
    @Autowired private FileStorageService fileStorageService;


    // ===== Helper parse =====
    private Float parseFloat(MultiValueMap<String,String> map, String key){
        String v = map.getFirst(key);
        return (v==null || v.isBlank()) ? null : Float.valueOf(v);
    }
    private Integer parseInt(MultiValueMap<String,String> map, String key){
        String v = map.getFirst(key);
        return (v==null || v.isBlank()) ? null : Integer.valueOf(v);
    }
    private String safe(MultiValueMap<String,String> map, String key){
        return Optional.ofNullable(map.getFirst(key)).orElse(null);
    }

    // ===== Create Product =====
    @PostMapping("/add")
    public ResponseEntity<ProductDto> createProduct(
            @RequestParam MultiValueMap<String,String> formData,
            @RequestParam(value="images", required=false) List<MultipartFile> files
    ) throws IOException {

        ProductDto dto = buildDtoFromForm(formData, files);
        return ResponseEntity.ok(productService.CreateProduct(dto));
    }
    /** POST JSON body */
    @PostMapping("/search")
    public ResponseEntity<Page<ProductDto>> searchProductsJson(
            @RequestBody(required = false) ProductSearchCriteria criteria,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (criteria == null) {
            criteria = new ProductSearchCriteria();
        }
        return ResponseEntity.ok(productService.searchProducts(criteria, page, size));
    }/** GET query-params */
    @GetMapping("/search")
    public ResponseEntity<Page<ProductDto>> searchProducts(
            @RequestParam(required = false) String productName,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer minPlayers,
            @RequestParam(required = false) Integer maxPlayers,
            @RequestParam(required = false) String difficultyLevel,
            @RequestParam(required = false) Float minPrice,
            @RequestParam(required = false) Float maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        ProductSearchCriteria criteria = new ProductSearchCriteria();
        criteria.setProductName(productName);
        criteria.setCategory(category);
        criteria.setMinPlayers(minPlayers);
        criteria.setMaxPlayers(maxPlayers);
        criteria.setDifficultyLevel(difficultyLevel);
        criteria.setMinPrice(minPrice);
        criteria.setMaxPrice(maxPrice);

        return ResponseEntity.ok(productService.searchProducts(criteria, page, size));
    }
    // ===== Update Product =====
    @PutMapping("/{productId}")
    public ResponseEntity<ProductDto> updateProduct(
            @RequestParam MultiValueMap<String,String> formData,
            @RequestParam(value="images", required=false) List<MultipartFile> files,
            @PathVariable Integer productId
    ) throws IOException {

        ProductDto dto = buildDtoFromForm(formData, files);
        return ResponseEntity.ok(productService.UpdateProduct(dto, productId));
    }

    // ===== Build DTO common =====
    private ProductDto buildDtoFromForm(MultiValueMap<String,String> formData, List<MultipartFile> files) throws IOException {
        ProductDto dto = new ProductDto();
        dto.setProductName(safe(formData,"productName"));
        dto.setDescription(safe(formData,"description"));
        dto.setWeight(parseFloat(formData,"weight"));
        dto.setPrice(parseFloat(formData,"price"));
        dto.setPublisher(safe(formData,"publisher"));

        String cat = safe(formData,"category");
        dto.setCategory(cat!=null ? ProductCategory.valueOf(cat) : ProductCategory.KHAC);

        dto.setMinPlayers(parseInt(formData,"minPlayers"));
        dto.setMaxPlayers(parseInt(formData,"maxPlayers"));
        dto.setPlayTimeMinutes(parseInt(formData,"playTimeMinutes"));

        dto.setAgeRecommendation(parseInt(formData,"ageRecommendation"));
        dto.setDifficultyLevel(safe(formData,"difficultyLevel"));
        dto.setPieceCount(parseInt(formData,"pieceCount"));
        dto.setStock(parseInt(formData,"stock"));

        // handle images
        List<String> urls = new ArrayList<>();
        if(files != null){
            for(MultipartFile f : files){
                if(!f.isEmpty()) urls.add(fileStorageService.storeFile(f));
            }
        }
        dto.setImages(urls);
        return dto;
    }

    // ===== Read / Delete / Others =====
    @GetMapping("/{id}")
    public ResponseEntity<ProductDto> getById(@PathVariable Integer id){
        return ResponseEntity.ok(productService.ReadProduct(id));
    }

    @GetMapping("/")
    public ResponseEntity<List<ProductDto>> getAll(){
        return ResponseEntity.ok(productService.ReadAllProduct());
    }

    @DeleteMapping("/del/{id}")
    public ResponseEntity<ApiResponse> delete(@PathVariable Integer id){
        productService.DeleteProduct(id);
        return ResponseEntity.ok(new ApiResponse("Product deleted"));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<ProductDto>> byCategory(@PathVariable String category){
        return ResponseEntity.ok(productService.getProductsByCategory(ProductCategory.valueOf(category)));
    }

    @GetMapping("/featured")
    public ResponseEntity<List<ProductDto>> featured(){
        return ResponseEntity.ok(productService.getFeaturedProducts());
    }

    @DeleteMapping("/{productId}/images")
    public ResponseEntity<ApiResponse> deleteImage(@PathVariable Integer productId, @RequestParam("url") String imageUrl){
        productService.deleteProductImage(productId, imageUrl);
        return ResponseEntity.ok(new ApiResponse("Image deleted"));
    }
}
