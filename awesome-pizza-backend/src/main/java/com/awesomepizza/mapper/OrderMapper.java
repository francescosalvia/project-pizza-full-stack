package com.awesomepizza.mapper;

import com.awesomepizza.dto.request.OrderItemRequest;
import com.awesomepizza.dto.request.OrderRequest;
import com.awesomepizza.dto.response.CreateOrderResponse;
import com.awesomepizza.dto.response.KitchenOrderResponse;
import com.awesomepizza.dto.response.OrderItemResponse;
import com.awesomepizza.dto.response.OrderTrackingResponse;
import com.awesomepizza.entity.Order;
import com.awesomepizza.entity.OrderItem;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface OrderMapper {

  CreateOrderResponse toCreatedOrderResponse(Order order);

  OrderItemResponse toOrderItemResponse(OrderItem item);

  List<OrderItemResponse> toOrderItemResponseList(List<OrderItem> items);

  @Mapping(target = "id", ignore = true)
  @Mapping(target = "orderCode", ignore = true)
  @Mapping(target = "status", ignore = true)
  @Mapping(target = "items", ignore = true)
  @Mapping(target = "createdAt", ignore = true)
  @Mapping(target = "updatedAt", ignore = true)
  Order toOrder(OrderRequest request);

  @Mapping(target = "id", ignore = true)
  @Mapping(target = "order", ignore = true)
  OrderItem toOrderItem(OrderItemRequest request);

  List<OrderItem> toOrderItemList(List<OrderItemRequest> items);

  OrderTrackingResponse toOrderTrackingResponse(Order order);

  KitchenOrderResponse toKitchenOrderResponse(Order order);

  List<KitchenOrderResponse> toKitchenOrderResponseList(List<Order> orders);
}
