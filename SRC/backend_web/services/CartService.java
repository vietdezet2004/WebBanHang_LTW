package com.organica.services;

import com.organica.entities.Cart;
import com.organica.payload.CartDto;
import com.organica.payload.CartHelp;
import com.organica.payload.UserDto;

public interface CartService {

    /**
     * Thêm sản phẩm vào giỏ hàng của người dùng.
     *
     * @param cartHelp chứa thông tin sản phẩm và số lượng cần thêm.
     * @return CartDto giỏ hàng sau khi thêm sản phẩm.
     */
    CartDto addProductToCart(CartHelp cartHelp);

    /**
     * Lấy giỏ hàng hiện tại của người dùng theo email.
     *
     * @param userEmail email của người dùng.
     * @return CartDto giỏ hàng hiện tại của người dùng.
     */
    CartDto GetCart(String userEmail);

    /**
     * Xóa sản phẩm khỏi giỏ hàng dựa trên ID sản phẩm.
     *
     * @param productId ID sản phẩm cần xóa.
     * @param userEmail email của người dùng.
     */
    void RemoveById(Integer productId, String userEmail);

    /**
     * Cập nhật số lượng sản phẩm trong giỏ hàng.
     *
     * @param productId ID sản phẩm cần cập nhật.
     * @param quantity số lượng mới.
     * @param userEmail email của người dùng.
     * @return CartDto giỏ hàng sau khi cập nhật.
     */
    CartDto updateQuantity(Integer productId, Integer quantity, String userEmail);
}
