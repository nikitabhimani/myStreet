package com.mystreet.mystreet_api.repository;

import com.mystreet.mystreet_api.entity.Order;
import com.mystreet.mystreet_api.entity.OrderStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
class OrderRepositoryTest {

    @Autowired
    private OrderRepository orderRepository;

    @Test
    void findByUserEmailOrderByOrderDateDesc_shouldReturnNewestOrderFirst() {
        Order olderOrder = new Order();
        olderOrder.setUserEmail("user1@mystreet.com");
        olderOrder.setOrderDate(LocalDateTime.now().minusDays(2));
        olderOrder.setStatus(OrderStatus.PLACED);
        olderOrder.setTotalCost(100.0);
        orderRepository.save(olderOrder);

        Order newerOrder = new Order();
        newerOrder.setUserEmail("user1@mystreet.com");
        newerOrder.setOrderDate(LocalDateTime.now());
        newerOrder.setStatus(OrderStatus.SHIPPED);
        newerOrder.setTotalCost(200.0);
        orderRepository.save(newerOrder);

        List<Order> orders = orderRepository.findByUserEmailOrderByOrderDateDesc("user1@mystreet.com");

        assertEquals(2, orders.size());
        assertEquals(200.0, orders.get(0).getTotalCost());
        assertEquals(100.0, orders.get(1).getTotalCost());
    }
}
