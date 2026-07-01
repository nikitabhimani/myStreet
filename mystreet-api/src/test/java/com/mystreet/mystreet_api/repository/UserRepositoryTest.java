package com.mystreet.mystreet_api.repository;

import com.mystreet.mystreet_api.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void findByEmail_shouldReturnMatchingUser() {
        User user = new User();
        user.setName("Test User");
        user.setEmail("user1@mystreet.com");
        user.setPasswordHash("encoded");
        user.setAdmin(false);
        userRepository.save(user);

        Optional<User> foundUser = userRepository.findByEmail("user1@mystreet.com");

        assertTrue(foundUser.isPresent());
        assertEquals("Test User", foundUser.get().getName());
    }
}
