package com.awesomepizza.dto.response;

public record OrderItemResponse(Long id, String pizzaName, Integer quantity, String notes) {}
