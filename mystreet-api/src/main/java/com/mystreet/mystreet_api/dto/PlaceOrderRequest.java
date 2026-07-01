package com.mystreet.mystreet_api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PlaceOrderRequest {

    @Valid
    @NotNull(message = "is required")
    private ShippingAddressRequest shippingAddress;
}
