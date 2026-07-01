package com.mystreet.mystreet_api.controller;

import com.mystreet.mystreet_api.dto.SignupRequest;
import com.mystreet.mystreet_api.dto
        .ApiResponse;
import com.mystreet.mystreet_api.entity.User;
import com.mystreet.mystreet_api.service.UserService;

import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.http.ResponseEntity;

@Tag(name = "Registration APIs")
@RestController
@RequestMapping("/api/auth")
public class SignupController {

    private final UserService userService;

    public SignupController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<User>> signup(
            @RequestBody SignupRequest request) {

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());

        // Set isAdmin logic
        if (Boolean.TRUE.equals(request.getIsAdmin())) {
            user.setAdmin(true);
        } else {
            user.setAdmin(false); // default
        }

        User savedUser = userService.registerUser(user, request.getPassword());

        // Remove sensitive fields before returning
        savedUser.setPasswordHash(null);

        return ResponseEntity.ok(
                ApiResponse.success("User registered successfully", savedUser)
        );
    }
}
