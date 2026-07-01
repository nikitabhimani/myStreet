package com.mystreet.mystreet_api.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class OrderResponse {

    private Long id;
    private String userEmail;
    private LocalDateTime orderDate;
    private String status;
    private Double totalCost;
    private ShippingAddressResponse shippingAddress;
    private List<OrderItemResponse> items;
}
