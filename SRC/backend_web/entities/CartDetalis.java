// src/main/java/com/organica/entities/CartDetalis.java
package com.organica.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartDetalis {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int CartDetalisId;

    @ManyToOne
    @JoinColumn(name = "product_id")  // MỚI: chỉ rõ khóa ngoại
    private Product products;

    private int Quantity;
    private int Amount;

    @ManyToOne
    @JoinColumn(name = "cart_id")     // MỚI: chỉ rõ khóa ngoại
    private Cart cart;
}
