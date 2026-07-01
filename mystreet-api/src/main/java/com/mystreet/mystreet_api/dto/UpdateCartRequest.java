package com.mystreet.mystreet_api.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateCartRequest {
    private Long productId;
    private Integer quantity;
}