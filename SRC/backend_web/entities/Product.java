package com.organica.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = "images")
public class Product {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int ProductId;

    @Column(nullable = false)
    private String ProductName;

    @Column(length = 65555)
    private String Description;

    private Float Price;
    private Float Weight;

    @Column(length = 65555)
    private String imgUrl;

    private int viewCount = 0;

    // ======= MỚI: dùng enum phân loại BOARD_GAME / PUZZLE =======
    @Enumerated(EnumType.STRING)
    private ProductCategory category;

    // ======= MỚI: thông tin chung =======
    private String publisher;

    // ======= MỚI: thuộc tính riêng Board Game =======
    private Integer minPlayers;
    private Integer maxPlayers;
    private Integer playTimeMinutes;

    // ======= MỚI: thuộc tính riêng Puzzle =======
    private Integer ageRecommendation;
    private String difficultyLevel;
    private Integer pieceCount;
    // ======= MỚI: số lượng tồn kho =======
    private Integer stock;
    // Quan hệ vẫn giữ nguyên
    @OneToMany(mappedBy = "products", cascade = CascadeType.ALL)
    private List<CartDetalis> list;
    // === Quan hệ 1-n với ảnh ===
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProductImage> images = new ArrayList<>();

}