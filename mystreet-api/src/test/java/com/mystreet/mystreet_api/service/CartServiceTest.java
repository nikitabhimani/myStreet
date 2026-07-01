package com.mystreet.mystreet_api.service;

import com.mystreet.mystreet_api.dto.CartResponse;
import com.mystreet.mystreet_api.entity.Cart;
import com.mystreet.mystreet_api.entity.CartItem;
import com.mystreet.mystreet_api.entity.Product;
import com.mystreet.mystreet_api.repository.CartRepository;
import com.mystreet.mystreet_api.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private CartService cartService;

    @Test
    void getCart_shouldCreateCartWhenMissing() {
        when(cartRepository.findByUserEmail("user1@mystreet.com")).thenReturn(Optional.empty());
        when(cartRepository.save(org.mockito.ArgumentMatchers.any(Cart.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Cart cart = cartService.getCart("user1@mystreet.com");

        assertEquals("user1@mystreet.com", cart.getUserEmail());
        assertNotNull(cart.getItems());
        assertTrue(cart.getItems().isEmpty());
    }

    @Test
    void getCartResponse_shouldIncludeProductNamesAndTotals() {
        Cart cart = new Cart();
        cart.setId(1L);
        cart.setUserEmail("user1@mystreet.com");
        cart.setItems(new ArrayList<>());

        CartItem item = new CartItem();
        item.setId(10L);
        item.setProductId(99L);
        item.setQuantity(2);
        item.setCart(cart);
        cart.getItems().add(item);

        Product product = new Product();
        product.setName("MacBook Air");
        product.setPrice(50000.0);

        when(cartRepository.findByUserEmail("user1@mystreet.com")).thenReturn(Optional.of(cart));
        when(productRepository.findById(99L)).thenReturn(Optional.of(product));

        CartResponse response = cartService.getCartResponse("user1@mystreet.com");

        assertEquals(1, response.getItems().size());
        assertEquals("MacBook Air", response.getItems().get(0).getProductName());
        assertEquals(100000.0, response.getTotalCost());
    }

    @Test
    void addItem_shouldIncreaseQuantityWhenProductAlreadyExists() {
        Cart cart = createCartWithItem(99L, 1);
        Product product = new Product();
        product.setName("Phone");
        product.setPrice(1000.0);

        when(cartRepository.findByUserEmail("user1@mystreet.com")).thenReturn(Optional.of(cart));
        when(cartRepository.save(cart)).thenReturn(cart);
        when(productRepository.findById(99L)).thenReturn(Optional.of(product));

        CartResponse response = cartService.addItem("user1@mystreet.com", 99L, 2);

        assertEquals(3, cart.getItems().get(0).getQuantity());
        assertEquals(3000.0, response.getTotalCost());
    }

    @Test
    void updateItemQuantity_shouldRemoveItemWhenQuantityIsZero() {
        Cart cart = createCartWithItem(99L, 2);

        when(cartRepository.findByUserEmail("user1@mystreet.com")).thenReturn(Optional.of(cart));
        when(cartRepository.save(cart)).thenReturn(cart);

        CartResponse response = cartService.updateItemQuantity("user1@mystreet.com", 99L, 0);

        assertTrue(cart.getItems().isEmpty());
        assertTrue(response.getItems().isEmpty());
    }

    @Test
    void clearCart_shouldRemoveAllItems() {
        Cart cart = createCartWithItem(99L, 2);

        when(cartRepository.findByUserEmail("user1@mystreet.com")).thenReturn(Optional.of(cart));
        when(cartRepository.save(cart)).thenReturn(cart);

        cartService.clearCart("user1@mystreet.com");

        assertTrue(cart.getItems().isEmpty());
        verify(cartRepository).save(cart);
    }

    private Cart createCartWithItem(Long productId, int quantity) {
        Cart cart = new Cart();
        cart.setId(1L);
        cart.setUserEmail("user1@mystreet.com");
        cart.setItems(new ArrayList<>());

        CartItem item = new CartItem();
        item.setId(11L);
        item.setProductId(productId);
        item.setQuantity(quantity);
        item.setCart(cart);
        cart.getItems().add(item);
        return cart;
    }
}
