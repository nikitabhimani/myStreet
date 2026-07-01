package com.mystreet.mystreet_api.controller;

import com.mystreet.mystreet_api.dto.ApiResponse;
import com.mystreet.mystreet_api.dto.CartResponse;
import com.mystreet.mystreet_api.dto.AddToCartRequest;
import com.mystreet.mystreet_api.dto.UpdateCartRequest;
import com.mystreet.mystreet_api.service.CartService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@Tag(name = "User - Cart")
@SecurityRequirement(name = "BearerAuth")
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('USER')")
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ApiResponse<CartResponse> getCart(Authentication authentication) {
        return ApiResponse.success(
                "Cart fetched successfully",
                cartService.getCartResponse(authentication.getName())
        );
    }

    @PostMapping("/add")
    public ApiResponse<CartResponse> addItem(
            Authentication authentication,
            @RequestBody AddToCartRequest request
    ) {
        return ApiResponse.success(
                "Item added to cart",
                cartService.addItem(
                        authentication.getName(),
                        request.getProductId(),
                        request.getQuantity()
                )
        );
    }

    @PutMapping("/update")
    public ApiResponse<CartResponse> updateItemQuantity(
            Authentication authentication,
            @RequestBody UpdateCartRequest request
    ) {
        return ApiResponse.success(
                "Cart updated successfully",
                cartService.updateItemQuantity(
                        authentication.getName(),
                        request.getProductId(),
                        request.getQuantity()
                )
        );
    }

    @DeleteMapping("/remove/{productId}")
    public ApiResponse<CartResponse> removeItem(
            Authentication authentication,
            @PathVariable Long productId
    ) {
        return ApiResponse.success(
                "Item removed from cart",
                cartService.removeItem(authentication.getName(), productId)
        );
    }

    @DeleteMapping("/clear")
    public ApiResponse<String> clearCart(Authentication authentication) {
        cartService.clearCart(authentication.getName());
        return ApiResponse.success(
                "Cart cleared successfully",
                "OK"
        );
    }
}
