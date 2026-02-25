package com.organica.services.impl;

import com.organica.entities.Cart;
import com.organica.entities.CartDetalis;
import com.organica.entities.Product;
import com.organica.entities.User;
import com.organica.payload.CartDto;
import com.organica.payload.CartHelp;
import com.organica.repositories.CartDetailsRepo;
import com.organica.repositories.CartRepo;
import com.organica.repositories.ProductRepo;
import com.organica.repositories.UserRepo;
import com.organica.services.CartService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Collectors;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CartRepo cartRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private CartDetailsRepo cartDetailsRepo;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public CartDto addProductToCart(CartHelp cartHelp) {
        int productId = cartHelp.getProductId();
        int quantity  = cartHelp.getQuantity();
        String userEmail = cartHelp.getUserEmail();
        AtomicReference<Integer> totalAmount = new AtomicReference<>(0);

        // Lấy user & sản phẩm
        User user = this.userRepo.findByEmail(userEmail);
        Product product = this.productRepo.findById(productId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy sản phẩm: " + productId));

        // KIỂM TRA tồn kho trước khi thêm
        if (quantity > product.getStock()) {
            throw new IllegalArgumentException(
                    "Số lượng yêu cầu (" + quantity + ") vượt quá số lượng còn lại (" + product.getStock() + ")"
            );
        }

        // Tạo CartDetalis tạm
        CartDetalis cartDetalis = new CartDetalis();
        cartDetalis.setProducts(product);
        cartDetalis.setQuantity(quantity);
        cartDetalis.setAmount((int) (product.getPrice() * quantity));

        Cart cart = user.getCart();

        // Nếu chưa có giỏ thì tạo mới
        if (cart == null) {
            Cart newCart = new Cart();
            newCart.setUser(user);

            cartDetalis.setCart(newCart);
            newCart.setCartDetalis(List.of(cartDetalis));
            newCart.setTotalAmount(cartDetalis.getAmount());

            Cart saved = this.cartRepo.save(newCart);
            return modelMapper.map(saved, CartDto.class);
        }

        // Đã có giỏ: cập nhật hoặc thêm mới detail
        cartDetalis.setCart(cart);
        List<CartDetalis> details = cart.getCartDetalis();
        AtomicReference<Boolean> exists = new AtomicReference<>(false);

        // Tính tổng & cập nhật nếu đã tồn tại
        List<CartDetalis> updated = details.stream().map(cd -> {
            if (cd.getProducts().getProductId() == productId) {
                // KIỂM TRA tồn kho khi update số lượng
                if (quantity > cd.getProducts().getStock()) {
                    throw new IllegalArgumentException(
                            "Số lượng yêu cầu (" + quantity + ") vượt quá số lượng còn lại (" + cd.getProducts().getStock() + ")"
                    );
                }
                cd.setQuantity(quantity);
                cd.setAmount((int) (cd.getProducts().getPrice() * quantity));
                exists.set(true);
            }
            totalAmount.set(totalAmount.get() + cd.getAmount());
            return cd;
        }).collect(Collectors.toList());

        if (exists.get()) {
            details.clear();
            details.addAll(updated);
        } else {
            details.add(cartDetalis);
            totalAmount.set(totalAmount.get() + cartDetalis.getAmount());
        }

        cart.setCartDetalis(details);
        cart.setTotalAmount(totalAmount.get());

        Cart savedCart = this.cartRepo.save(cart);
        return modelMapper.map(savedCart, CartDto.class);
    }

    @Override
    public CartDto GetCart(String userEmail) {
        User user = this.userRepo.findByEmail(userEmail);
        Cart cart = this.cartRepo.findByUser(user);
        return modelMapper.map(cart, CartDto.class);
    }

    @Override
    public void RemoveById(Integer productId, String userEmail) {
        User user = this.userRepo.findByEmail(userEmail);
        Product product = this.productRepo.findById(productId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy sản phẩm: " + productId));
        Cart cart = this.cartRepo.findByUser(user);

        CartDetalis detail = this.cartDetailsRepo.findByProductsAndCart(product, cart);
        cart.setTotalAmount(cart.getTotalAmount() - detail.getAmount());
        this.cartDetailsRepo.delete(detail);
        this.cartRepo.save(cart);
    }

    @Override
    public CartDto updateQuantity(Integer productId, Integer quantity, String userEmail) {
        User user = this.userRepo.findByEmail(userEmail);
        Cart cart = this.cartRepo.findByUser(user);

        List<CartDetalis> details = cart.getCartDetalis();
        int newTotal = 0;
        boolean found = false;

        for (CartDetalis cd : details) {
            if (cd.getProducts().getProductId() == productId) {
                // KIỂM TRA tồn kho trước khi update
                if (quantity > cd.getProducts().getStock()) {
                    throw new IllegalArgumentException(
                            "Số lượng yêu cầu (" + quantity + ") vượt quá số lượng còn lại (" + cd.getProducts().getStock() + ")"
                    );
                }
                cd.setQuantity(quantity);
                cd.setAmount((int) (cd.getProducts().getPrice() * quantity));
                found = true;
            }
            newTotal += cd.getAmount();
        }

        if (!found) {
            throw new NoSuchElementException("Sản phẩm không có trong giỏ hàng: " + productId);
        }

        cart.setTotalAmount(newTotal);
        Cart savedCart = this.cartRepo.save(cart);
        return modelMapper.map(savedCart, CartDto.class);
    }
}
