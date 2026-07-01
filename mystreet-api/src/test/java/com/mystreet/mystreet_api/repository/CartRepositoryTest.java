package com.mystreet.mystreet_api.repository;

import com.mystreet.mystreet_api.entity.Cart;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class CartRepositoryTest {

    @Autowired
    private CartRepository cartRepository;

    @Test
    void findByUserEmail_shouldReturnMatchingCart() {
        Cart cart = new Cart();
        cart.setUserEmail("user1@mystreet.com");
        cart.setItems(new ArrayList<>());
        cartRepository.save(cart);

        Optional<Cart> foundCart = cartRepository.findByUserEmail("user1@mystreet.com");

        assertTrue(foundCart.isPresent());
        assertEquals("user1@mystreet.com", foundCart.get().getUserEmail());
    }
}
