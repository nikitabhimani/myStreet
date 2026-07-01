package com.mystreet.mystreet_api.service;

import com.mystreet.mystreet_api.dto.OrderResponse;
import com.mystreet.mystreet_api.dto.PlaceOrderRequest;
import com.mystreet.mystreet_api.dto.ShippingAddressRequest;
import com.mystreet.mystreet_api.entity.Cart;
import com.mystreet.mystreet_api.entity.CartItem;
import com.mystreet.mystreet_api.entity.Order;
import com.mystreet.mystreet_api.entity.OrderStatus;
import com.mystreet.mystreet_api.entity.Product;
import com.mystreet.mystreet_api.repository.CartRepository;
import com.mystreet.mystreet_api.repository.OrderRepository;
import com.mystreet.mystreet_api.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    void placeOrder_shouldCreateOrderAndClearCart() {
        Cart cart = new Cart();
        cart.setUserEmail("user1@mystreet.com");
        cart.setItems(new ArrayList<>());

        CartItem cartItem = new CartItem();
        cartItem.setId(1L);
        cartItem.setProductId(5L);
        cartItem.setQuantity(2);
        cartItem.setCart(cart);
        cart.getItems().add(cartItem);

        Product product = new Product();
        product.setId(5L);
        product.setName("Laptop");
        product.setPrice(25000.0);

        when(cartRepository.findByUserEmail("user1@mystreet.com")).thenReturn(Optional.of(cart));
        when(productRepository.findById(5L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order order = invocation.getArgument(0);
            order.setId(100L);
            long itemId = 1L;
            for (var item : order.getItems()) {
                item.setId(itemId++);
            }
            return order;
        });
        when(cartRepository.save(cart)).thenReturn(cart);

        OrderResponse response = orderService.placeOrder("user1@mystreet.com", createPlaceOrderRequest());

        assertEquals(100L, response.getId());
        assertEquals(OrderStatus.PLACED.name(), response.getStatus());
        assertEquals(50000.0, response.getTotalCost());
        assertEquals("Laptop", response.getItems().get(0).getProductName());
        assertEquals("John Doe", response.getShippingAddress().getFullName());
        assertTrue(cart.getItems().isEmpty());
    }

    @Test
    void placeOrder_shouldThrowWhenCartIsEmpty() {
        Cart cart = new Cart();
        cart.setUserEmail("user1@mystreet.com");
        cart.setItems(new ArrayList<>());

        when(cartRepository.findByUserEmail("user1@mystreet.com")).thenReturn(Optional.of(cart));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> orderService.placeOrder("user1@mystreet.com", createPlaceOrderRequest()));

        assertEquals("Cart is empty", exception.getMessage());
    }

    @Test
    void getOrdersForUser_shouldDelegateToSortedRepositoryMethod() {
        Order order = new Order();
        order.setId(1L);
        order.setUserEmail("user1@mystreet.com");
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(OrderStatus.PLACED);
        order.setTotalCost(1000.0);
        order.setItems(new ArrayList<>());

        when(orderRepository.findByUserEmailOrderByOrderDateDesc("user1@mystreet.com"))
                .thenReturn(List.of(order));

        List<OrderResponse> responses = orderService.getOrdersForUser("user1@mystreet.com");

        assertEquals(1, responses.size());
        assertEquals("user1@mystreet.com", responses.get(0).getUserEmail());
    }

    @Test
    void getAllOrders_shouldUseDescendingSortByOrderDate() {
        when(orderRepository.findAll(Sort.by(Sort.Direction.DESC, "orderDate")))
                .thenReturn(List.of());

        orderService.getAllOrders();

        verify(orderRepository).findAll(Sort.by(Sort.Direction.DESC, "orderDate"));
    }

    @Test
    void cancelOrder_shouldRejectNonOwner() {
        Order order = new Order();
        order.setUserEmail("other@mystreet.com");
        order.setStatus(OrderStatus.PLACED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> orderService.cancelOrder("user1@mystreet.com", 1L));

        assertEquals("You are not allowed to cancel this order", exception.getMessage());
    }

    @Test
    void cancelOrder_shouldRejectNonPlacedOrders() {
        Order order = new Order();
        order.setUserEmail("user1@mystreet.com");
        order.setStatus(OrderStatus.SHIPPED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> orderService.cancelOrder("user1@mystreet.com", 1L));

        assertEquals("Only placed orders can be cancelled", exception.getMessage());
    }

    @Test
    void updateOrderStatus_shouldRejectInvalidTransition() {
        Order order = new Order();
        order.setStatus(OrderStatus.PLACED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> orderService.updateOrderStatus(1L, OrderStatus.DELIVERED));

        assertEquals("Order must be SHIPPED before DELIVERY", exception.getMessage());
    }

    @Test
    void cancelOrderAdmin_shouldRejectDeliveredOrders() {
        Order order = new Order();
        order.setStatus(OrderStatus.DELIVERED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> orderService.cancelOrderAdmin(1L));

        assertEquals("Delivered orders cannot be cancelled", exception.getMessage());
    }

    @Test
    void updateOrderStatus_shouldPersistNewStatus() {
        Order order = new Order();
        order.setId(1L);
        order.setUserEmail("user1@mystreet.com");
        order.setStatus(OrderStatus.PLACED);
        order.setOrderDate(LocalDateTime.now());
        order.setTotalCost(1000.0);
        order.setItems(new ArrayList<>());

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        OrderResponse response = orderService.updateOrderStatus(1L, OrderStatus.SHIPPED);

        assertEquals("SHIPPED", response.getStatus());
    }

    private PlaceOrderRequest createPlaceOrderRequest() {
        ShippingAddressRequest address = new ShippingAddressRequest();
        address.setFullName("John Doe");
        address.setPhoneNumber("9876543210");
        address.setAddressLine1("221B Baker Street");
        address.setAddressLine2("Landmark");
        address.setCity("Mumbai");
        address.setState("Maharashtra");
        address.setPostalCode("400001");
        address.setCountry("India");

        PlaceOrderRequest request = new PlaceOrderRequest();
        request.setShippingAddress(address);
        return request;
    }
}
