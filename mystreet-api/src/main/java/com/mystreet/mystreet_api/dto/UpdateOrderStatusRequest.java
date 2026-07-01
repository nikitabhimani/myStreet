package com.mystreet.mystreet_api.dto;

import com.mystreet.mystreet_api.entity.OrderStatus;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateOrderStatusRequest {
    private OrderStatus status;
}
