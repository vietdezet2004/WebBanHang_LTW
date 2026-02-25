// src/main/java/com/organica/entities/Cart.java
package com.organica.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;          // ← import thêm

import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = "user")      // ← exclude user để khỏi in vào User.toString()
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int Id;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    private float TotalAmount;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "cart")
    private List<CartDetalis> cartDetalis;
    // MỚI: implement setter cho cartDetalis (trước đây để trống)
    public void setCartDetalis(List<CartDetalis> cartDetalis) {
        this.cartDetalis = cartDetalis;
    }
}
