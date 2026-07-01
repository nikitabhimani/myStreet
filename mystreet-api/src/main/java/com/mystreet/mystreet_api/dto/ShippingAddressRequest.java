package com.mystreet.mystreet_api.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ShippingAddressRequest {

    @NotBlank(message = "is required")
    private String fullName;

    @NotBlank(message = "is required")
    private String phoneNumber;

    @NotBlank(message = "is required")
    private String addressLine1;

    private String addressLine2;

    @NotBlank(message = "is required")
    private String city;

    @NotBlank(message = "is required")
    private String state;

    @NotBlank(message = "is required")
    private String postalCode;

    @NotBlank(message = "is required")
    private String country;
}
