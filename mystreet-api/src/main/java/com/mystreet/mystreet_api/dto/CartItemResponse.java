package com.mystreet.mystreet_api.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CartItemResponse {

    private Long id;
    private Long productId;
    private String productName;
    private int quantity;
    private Double price;
    private Double itemTotal;
}
