package com.mystreet.mystreet_api.service;

import com.mystreet.mystreet_api.dto.ProductRequest;
import com.mystreet.mystreet_api.entity.Product;
import com.mystreet.mystreet_api.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void create_shouldPersistActiveProductFromRequest() {
        ProductRequest request = new ProductRequest();
        request.setName("Laptop");
        request.setDescription("Gaming laptop");
        request.setPrice(99999.0);

        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Product created = productService.create(request);

        assertEquals("Laptop", created.getName());
        assertEquals("Gaming laptop", created.getDescription());
        assertEquals(99999.0, created.getPrice());
        assertTrue(created.getActive());
    }

    @Test
    void update_shouldModifyExistingProduct() {
        Product existing = new Product();
        existing.setName("Old");
        existing.setDescription("Old desc");
        existing.setPrice(100.0);
        existing.setActive(true);

        Product updated = new Product();
        updated.setName("New");
        updated.setDescription("New desc");
        updated.setPrice(200.0);
        updated.setActive(false);

        when(productRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(productRepository.save(existing)).thenReturn(existing);

        Product result = productService.update(1L, updated);

        assertEquals("New", result.getName());
        assertEquals("New desc", result.getDescription());
        assertEquals(200.0, result.getPrice());
        assertFalse(result.getActive());
    }

    @Test
    void getById_shouldThrowWhenProductMissing() {
        when(productRepository.findById(1L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> productService.getById(1L));

        assertEquals("Product not found", exception.getMessage());
    }

    @Test
    void getAll_shouldUseCreatedAtDescendingSort() {
        List<Product> products = List.of(new Product(), new Product());
        Sort expectedSort = Sort.by(Sort.Direction.DESC, "createdAt");

        when(productRepository.findAll(expectedSort)).thenReturn(products);

        List<Product> result = productService.getAll();

        assertEquals(2, result.size());
        verify(productRepository).findAll(expectedSort);
    }

    @Test
    void delete_shouldThrowWhenProductDoesNotExist() {
        when(productRepository.existsById(1L)).thenReturn(false);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> productService.delete(1L));

        assertEquals("Product not found", exception.getMessage());
    }
}
