package com.mystreet.mystreet_api.service;

import com.mystreet.mystreet_api.dto.PlaceOrderRequest;
import com.mystreet.mystreet_api.dto.OrderResponse;
import com.mystreet.mystreet_api.dto.ShippingAddressRequest;
import com.mystreet.mystreet_api.dto.ShippingAddressResponse;
import com.mystreet.mystreet_api.entity.Cart;
import com.mystreet.mystreet_api.entity.CartItem;
import com.mystreet.mystreet_api.entity.Order;
import com.mystreet.mystreet_api.entity.OrderItem;
import com.mystreet.mystreet_api.entity.OrderStatus;
import com.mystreet.mystreet_api.entity.Product;
import com.mystreet.mystreet_api.entity.ShippingAddress;
import com.mystreet.mystreet_api.dto.OrderItemResponse;
import com.mystreet.mystreet_api.repository.CartRepository;
import com.mystreet.mystreet_api.repository.OrderRepository;
import com.mystreet.mystreet_api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    private OrderResponse mapToResponse(Order order) {

        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setUserEmail(order.getUserEmail());
        response.setOrderDate(order.getOrderDate());
        response.setStatus(order.getStatus().name());
        response.setTotalCost(order.getTotalCost());
        response.setShippingAddress(mapAddressToResponse(order.getShippingAddress()));

        response.setItems(
                order.getItems().stream().map(item -> {

                    OrderItemResponse dto = new OrderItemResponse();
                    dto.setId(item.getId());
                    dto.setProductId(item.getProductId());
                    dto.setProductName(item.getProductName());         // from snapshot
                    dto.setQuantity(item.getQuantity());
                    dto.setPrice(item.getPrice());         // from snapshot
                    dto.setItemTotal(item.getItemTotal()); // from snapshot

                    return dto;
                }).toList()
        );

        return response;
    }

    private ShippingAddress mapAddress(ShippingAddressRequest request) {
        ShippingAddress address = new ShippingAddress();
        address.setFullName(request.getFullName().trim());
        address.setPhoneNumber(request.getPhoneNumber().trim());
        address.setAddressLine1(request.getAddressLine1().trim());
        address.setAddressLine2(request.getAddressLine2() == null ? null : request.getAddressLine2().trim());
        address.setCity(request.getCity().trim());
        address.setState(request.getState().trim());
        address.setPostalCode(request.getPostalCode().trim());
        address.setCountry(request.getCountry().trim());
        return address;
    }

    private ShippingAddressResponse mapAddressToResponse(ShippingAddress address) {
        if (address == null) {
            return null;
        }

        ShippingAddressResponse response = new ShippingAddressResponse();
        response.setFullName(address.getFullName());
        response.setPhoneNumber(address.getPhoneNumber());
        response.setAddressLine1(address.getAddressLine1());
        response.setAddressLine2(address.getAddressLine2());
        response.setCity(address.getCity());
        response.setState(address.getState());
        response.setPostalCode(address.getPostalCode());
        response.setCountry(address.getCountry());
        return response;
    }

    public OrderResponse placeOrder(String email, PlaceOrderRequest request) {

        Cart cart = cartRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();
        order.setUserEmail(email);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(OrderStatus.PLACED);
        order.setShippingAddress(mapAddress(request.getShippingAddress()));

        List<OrderItem> orderItems = new ArrayList<>();
        double totalCost = 0.0;

        for (CartItem cartItem : cart.getItems()) {

            Product product = productRepository.findById(cartItem.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            String name = product.getName();
            double price = product.getPrice();
            double itemTotal = price * cartItem.getQuantity();

            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(cartItem.getProductId());
            orderItem.setQuantity(cartItem.getQuantity());

            // SNAPSHOT DATA
            orderItem.setProductName(name);
            orderItem.setPrice(product.getPrice());

            orderItem.setItemTotal(itemTotal);
            orderItem.setOrder(order);

            totalCost += itemTotal;
            orderItems.add(orderItem);
        }

        order.setItems(orderItems);
        order.setTotalCost(totalCost);  // ✅ snapshot

        Order savedOrder = orderRepository.save(order);

        // clear cart
        cart.getItems().clear();
        cartRepository.save(cart);

        return mapToResponse(savedOrder);
    }

    public List<OrderResponse> getOrdersForUser(String email) {
        return orderRepository.findByUserEmailOrderByOrderDateDesc(email)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll(Sort.by(Sort.Direction.DESC, "orderDate"))
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public OrderResponse cancelOrder(String email, Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Check ownership
        if (!order.getUserEmail().equals(email)) {
            throw new RuntimeException("You are not allowed to cancel this order");
        }

        // Only PLACED orders can be cancelled
        if (order.getStatus() != OrderStatus.PLACED) {
            throw new RuntimeException("Only placed orders can be cancelled");
        }

        order.setStatus(OrderStatus.CANCELLED);

        return mapToResponse(orderRepository.save(order));
    }

    private void validateStatusTransition(OrderStatus current, OrderStatus next) {

        if (current == OrderStatus.CANCELLED || current == OrderStatus.DELIVERED) {
            throw new RuntimeException("Order cannot be modified once completed or cancelled");
        }

        if (current == OrderStatus.PLACED && next == OrderStatus.DELIVERED) {
            throw new RuntimeException("Order must be SHIPPED before DELIVERY");
        }
    }

    public OrderResponse updateOrderStatus(Long orderId, OrderStatus newStatus) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        validateStatusTransition(order.getStatus(), newStatus);

        try {
           order.setStatus(newStatus);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid order status");
        }

        Order updatedOrder = orderRepository.save(order);

        return mapToResponse(updatedOrder);
    }

    public OrderResponse cancelOrderAdmin(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (order.getStatus() == OrderStatus.DELIVERED) {
            throw new RuntimeException("Delivered orders cannot be cancelled");
        }

        order.setStatus(OrderStatus.CANCELLED);

        return mapToResponse(orderRepository.save(order));
    }
}
