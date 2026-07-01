package com.mystreet.mystreet_api.repository;

import com.mystreet.mystreet_api.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
}
