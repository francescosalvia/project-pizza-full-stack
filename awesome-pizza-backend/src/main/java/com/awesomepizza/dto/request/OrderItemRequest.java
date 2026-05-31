package com.awesomepizza.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record OrderItemRequest(
    @NotBlank(message = "Pizza name must not be blank")
        @Size(max = 100, message = "Pizza name must not exceed 100 characters")
        String pizzaName,
    @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        Integer quantity,
    @Size(max = 255, message = "Notes must not exceed 255 characters") String notes) {}
