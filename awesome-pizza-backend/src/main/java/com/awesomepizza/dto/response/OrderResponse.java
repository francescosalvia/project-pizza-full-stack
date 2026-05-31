package com.awesomepizza.dto.response;

import com.awesomepizza.enumeration.OrderStatus;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
    Long id,
    String orderCode,
    String customerName,
    OrderStatus status,
    List<OrderItemResponse> items,
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createdAt,
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime updatedAt) {}
