package com.mystreet.mystreet_api.service;

import com.mystreet.mystreet_api.entity.User;
import com.mystreet.mystreet_api.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void registerUser_shouldEncodePasswordAndSaveUser() {
        User user = new User();
        user.setEmail("user1@mystreet.com");

        when(userRepository.findByEmail("user1@mystreet.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("secret123")).thenReturn("encoded-secret");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        User savedUser = userService.registerUser(user, "secret123");

        assertEquals("encoded-secret", savedUser.getPasswordHash());
        verify(userRepository).save(user);
    }

    @Test
    void registerUser_shouldThrowWhenEmailAlreadyExists() {
        User user = new User();
        user.setEmail("user1@mystreet.com");

        when(userRepository.findByEmail("user1@mystreet.com")).thenReturn(Optional.of(new User()));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> userService.registerUser(user, "secret123"));

        assertEquals("Email already registered", exception.getMessage());
    }

    @Test
    void authenticate_shouldReturnUserWhenPasswordMatches() {
        User user = new User();
        user.setEmail("user1@mystreet.com");
        user.setPasswordHash("encoded");

        when(userRepository.findByEmail("user1@mystreet.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret123", "encoded")).thenReturn(true);

        User authenticatedUser = userService.authenticate("user1@mystreet.com", "secret123");

        assertSame(user, authenticatedUser);
    }

    @Test
    void authenticate_shouldThrowWhenUserNotFound() {
        when(userRepository.findByEmail("missing@mystreet.com")).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> userService.authenticate("missing@mystreet.com", "secret123"));

        assertEquals("User not found", exception.getMessage());
    }

    @Test
    void authenticate_shouldThrowWhenPasswordDoesNotMatch() {
        User user = new User();
        user.setEmail("user1@mystreet.com");
        user.setPasswordHash("encoded");

        when(userRepository.findByEmail("user1@mystreet.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encoded")).thenReturn(false);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> userService.authenticate("user1@mystreet.com", "wrong"));

        assertEquals("Invalid password", exception.getMessage());
    }
}
