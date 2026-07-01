package com.mystreet.mystreet_api.controller;

import com.mystreet.mystreet_api.dto.ApiResponse;
import com.mystreet.mystreet_api.dto.OrderResponse;
import com.mystreet.mystreet_api.dto.PlaceOrderRequest;
import com.mystreet.mystreet_api.dto.UpdateOrderStatusRequest;
import com.mystreet.mystreet_api.service.OrderService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Orders")
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // USER APIs

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('USER')")
    @PostMapping("/place")
    public ApiResponse<OrderResponse> placeOrder(
            Authentication authentication,
            @Valid @RequestBody PlaceOrderRequest request
    ) {
        return ApiResponse.success(
                "Order placed successfully",
                orderService.placeOrder(authentication.getName(), request)
        );
    }

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/my")
    public ApiResponse<List<OrderResponse>> myOrders(Authentication authentication) {
        return ApiResponse.success(
                "Orders fetched successfully",
                orderService.getOrdersForUser(authentication.getName())
        );
    }

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('USER')")
    @PutMapping("/cancel/{id}")
    public ApiResponse<OrderResponse> cancelOrder(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return ApiResponse.success(
                "Order cancelled successfully",
                orderService.cancelOrder(authentication.getName(), id)
        );
    }

    // ADMIN APIs

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public ApiResponse<List<OrderResponse>> allOrders() {
        return ApiResponse.success(
                "All orders fetched",
                orderService.getAllOrders()
        );
    }

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/status/{id}")
    public ApiResponse<OrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody UpdateOrderStatusRequest request
    ) {
        return ApiResponse.success(
                "Order status updated successfully",
                orderService.updateOrderStatus(id, request.getStatus())
        );
    }

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/cancel-order-admin/{id}")
    public ApiResponse<OrderResponse> cancelOrderAdmin(@PathVariable Long id) {
        return ApiResponse.success(
                "Order cancelled successfully",
                orderService.cancelOrderAdmin(id)
        );
    }
}
