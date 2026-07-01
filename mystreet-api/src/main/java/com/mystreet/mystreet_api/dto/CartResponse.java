package com.mystreet.mystreet_api.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CartResponse {

    private Long id;
    private String userEmail;
    private List<CartItemResponse> items;
    private Double totalCost;
}
