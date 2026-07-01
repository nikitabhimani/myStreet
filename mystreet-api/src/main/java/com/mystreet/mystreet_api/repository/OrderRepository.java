package com.mystreet.mystreet_api.repository;

import com.mystreet.mystreet_api.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserEmail(String userEmail);
    
    List<Order> findByUserEmailOrderByOrderDateDesc(String userEmail);
}
