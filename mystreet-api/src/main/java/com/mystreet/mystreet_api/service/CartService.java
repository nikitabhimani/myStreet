package com.mystreet.mystreet_api.service;

import com.mystreet.mystreet_api.entity.Cart;
import com.mystreet.mystreet_api.entity.CartItem;
import com.mystreet.mystreet_api.entity.Product;
import com.mystreet.mystreet_api.repository.CartRepository;
import com.mystreet.mystreet_api.repository.ProductRepository;
import com.mystreet.mystreet_api.dto.CartResponse;
import com.mystreet.mystreet_api.dto.CartItemResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    public Cart getCart(String email) {

        return cartRepository.findByUserEmail(email)
                .orElseGet(() -> {
                    Cart cart = new Cart();
                    cart.setUserEmail(email);
                    cart.setItems(new ArrayList<>());
                    return cartRepository.save(cart);
                });
    }

    public CartResponse getCartResponse(String email) {
        return mapToResponse(getCart(email));
    }

    private CartResponse mapToResponse(Cart cart) {

        CartResponse response = new CartResponse();
        response.setId(cart.getId());
        response.setUserEmail(cart.getUserEmail());

        List<CartItemResponse> itemResponses = new ArrayList<>();
        double totalCost = 0.0;

        for (CartItem item : cart.getItems()) {

            CartItemResponse itemDto = new CartItemResponse();
            itemDto.setId(item.getId());
            itemDto.setProductId(item.getProductId());
            itemDto.setQuantity(item.getQuantity());

            // Fetch product price
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            double itemTotal = product.getPrice() * item.getQuantity();
            totalCost += itemTotal;

            itemDto.setPrice(product.getPrice());
            itemDto.setProductName(product.getName());
            itemDto.setItemTotal(itemTotal);

            itemResponses.add(itemDto);
        }

        response.setItems(itemResponses);
        response.setTotalCost(totalCost);

        return response;
    }

    public CartResponse addItem(String email, Long productId, int quantity) {

        Cart cart = getCart(email);

        cart.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst()
                .ifPresentOrElse(
                        item -> item.setQuantity(item.getQuantity() + quantity),
                        () -> {
                            CartItem item = new CartItem();
                            item.setProductId(productId);
                            item.setQuantity(quantity);
                            item.setCart(cart);
                            cart.getItems().add(item);
                        }
                );

        Cart savedCart = cartRepository.save(cart);

        return mapToResponse(savedCart);
    }

    public CartResponse updateItemQuantity(String email, Long productId, int quantity) {

        Cart cart = getCart(email);

        cart.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst()
                .ifPresentOrElse(
                        item -> {
                            if (quantity <= 0) {
                                cart.getItems().remove(item);
                            } else {
                                item.setQuantity(quantity);
                            }
                        },
                        () -> {
                            if (quantity > 0) {
                                CartItem item = new CartItem();
                                item.setProductId(productId);
                                item.setQuantity(quantity);
                                item.setCart(cart);
                                cart.getItems().add(item);
                            }
                        }
                );

        Cart savedCart = cartRepository.save(cart);

        return mapToResponse(savedCart);
    }

    public CartResponse removeItem(String email, Long productId) {

        Cart cart = getCart(email);
        cart.getItems().removeIf(
                item -> item.getProductId().equals(productId)
        );

        Cart savedCart = cartRepository.save(cart);

        return  mapToResponse(savedCart);
    }

    public void clearCart(String email) {

        Cart cart = getCart(email);
        cart.getItems().clear();
        cartRepository.save(cart);
    }
}
