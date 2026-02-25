// // ========= ProductSearchCriteria.java =========
package com.organica.payload;

import lombok.Data;

@Data
public class ProductSearchCriteria {
    private String productName;
    private String category;
    private Integer minPlayers;
    private Integer maxPlayers;
    private String difficultyLevel;
    private Float minPrice;
    private Float maxPrice;
}
