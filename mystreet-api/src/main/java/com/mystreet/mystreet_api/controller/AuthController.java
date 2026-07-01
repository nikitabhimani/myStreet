package com.mystreet.mystreet_api.controller;

import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;

import com.mystreet.mystreet_api.dto.LoginRequest;
import com.mystreet.mystreet_api.dto.LoginResponse;
import com.mystreet.mystreet_api.dto.RefreshTokenRequest;
import com.mystreet.mystreet_api.dto.ApiResponse;
import com.mystreet.mystreet_api.security.JwtUtil;
import com.mystreet.mystreet_api.entity.User;
import com.mystreet.mystreet_api.repository.UserRepository;

@Tag(name = "Authentication")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final UserDetailsService userDetailsService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtUtil jwtUtil,
                          UserRepository userRepository, UserDetailsService userDetailsService) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.userDetailsService = userDetailsService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @RequestBody LoginRequest request) {

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            User user = userRepository.findByEmail(request.getEmail()).orElseThrow();

            String token = jwtUtil.generateToken(user.getEmail());
            String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());
            String role = user.isAdmin() ? "ADMIN" : "USER";

            return ResponseEntity.ok(
                    ApiResponse.success(
                            "Login successful",
                            new LoginResponse(
                                    token,
                                    refreshToken,
                                    user.getName(),
                                    user.getEmail(),
                                    role
                            )
                    )
            );

        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.failure("Invalid email or password"));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @RequestBody RefreshTokenRequest request) {

        String refreshToken = request.getRefreshToken();
        String email = jwtUtil.extractUsername(refreshToken);

        System.out.println("email: " + email);

        if (email != null) {

            UserDetails userDetails = userDetailsService.loadUserByUsername(email);

            if (!jwtUtil.validateToken(refreshToken, userDetails)) {
                System.out.println("inside validate token");
                throw new RuntimeException("Invalid refresh token");
            }

            User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

            String newAccessToken = jwtUtil.generateToken(email);
            String role = user.isAdmin() ? "ADMIN" : "USER";

            return ResponseEntity.ok(
                    ApiResponse.success(
                            "Login successful",
                            new LoginResponse(
                                    newAccessToken,
                                    refreshToken,
                                    user.getName(),
                                    user.getEmail(),
                                    role
                            )
                    )
            );
        } else {
            throw new RuntimeException("Invalid refresh token");
        }
    }
}
