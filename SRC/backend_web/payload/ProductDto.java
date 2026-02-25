package com.organica.payload;

import com.organica.entities.ProductCategory;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ProductDto {
    private int Productid;
    private String ProductName;
    private String Description;
    private Float Price;
    private Float Weight;
    private String imgUrl;
    private ProductCategory category;

    // ======= MỚI =======
    private String publisher;
    private Integer minPlayers;
    private Integer maxPlayers;
    private Integer playTimeMinutes;
    private Integer ageRecommendation;
    private String difficultyLevel;
    private Integer pieceCount;
    private Integer stock;

    /** Danh sách URL ảnh */
    private List<String> images;
}