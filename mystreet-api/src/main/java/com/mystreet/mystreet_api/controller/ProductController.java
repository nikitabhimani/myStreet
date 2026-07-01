package com.mystreet.mystreet_api.controller;

import com.mystreet.mystreet_api.dto.ApiResponse;
import com.mystreet.mystreet_api.dto.ProductRequest;
import com.mystreet.mystreet_api.entity.Product;
import com.mystreet.mystreet_api.service.ProductService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Products")
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // PUBLIC - anyone can view products
    @GetMapping
    public ApiResponse<List<Product>> getAll() {
        return ApiResponse.success(
                "Products fetched successfully",
                productService.getAll()
        );
    }

    @GetMapping("/{id}")
    public ApiResponse<Product> getById(@PathVariable Long id) {
        return ApiResponse.success(
                "Product fetched successfully",
                productService.getById(id)
        );
    }

    // ADMIN ONLY
    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ApiResponse<Product> create(@RequestBody ProductRequest request) {
        return ApiResponse.success(
                "Product created successfully",
                productService.create(request)
        );
    }

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<Product> update(
            @PathVariable Long id,
            @RequestBody Product product
    ) {
        return ApiResponse.success(
                "Product updated successfully",
                productService.update(id, product)
        );
    }

    @SecurityRequirement(name = "BearerAuth")
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ApiResponse<String> delete(@PathVariable Long id) {
        productService.delete(id);
        return ApiResponse.success(
                "Product deleted successfully",
                "OK"
        );
    }
}
