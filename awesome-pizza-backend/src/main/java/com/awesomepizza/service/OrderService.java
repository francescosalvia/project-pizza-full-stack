package com.awesomepizza.service;

import com.awesomepizza.dto.request.OrderRequest;
import com.awesomepizza.dto.response.CreateOrderResponse;
import com.awesomepizza.dto.response.KitchenOrderResponse;
import com.awesomepizza.dto.response.OrderTrackingResponse;
import com.awesomepizza.entity.Order;
import com.awesomepizza.entity.OrderItem;
import com.awesomepizza.enumeration.OrderStatus;
import com.awesomepizza.exception.BadRequestException;
import com.awesomepizza.exception.OrderAlreadyInProgressException;
import com.awesomepizza.exception.OrderNotFoundException;
import com.awesomepizza.mapper.OrderMapper;
import com.awesomepizza.repository.OrderRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@RequiredArgsConstructor
public class OrderService {

  private final OrderRepository orderRepository;
  private final OrderMapper orderMapper;

  @Transactional
  public CreateOrderResponse createOrder(OrderRequest request) {
    Order order = orderMapper.toOrder(request);
    order.setOrderCode(generateOrderCode());
    order.setStatus(OrderStatus.PENDING);

    for (OrderItem item : orderMapper.toOrderItemList(request.items())) {
      order.addItem(item);
    }

    Order savedOrder = orderRepository.save(order);
    return orderMapper.toCreatedOrderResponse(savedOrder);
  }

  @Transactional(readOnly = true)
  public OrderTrackingResponse getOrderByCode(String orderCode) {
    Order order =
        orderRepository
            .findByOrderCode(orderCode)
            .orElseThrow(
                () ->
                    new OrderNotFoundException(
                        "Order not found with code: " + orderCode, "ORDER_NOT_FOUND"));
    return orderMapper.toOrderTrackingResponse(order);
  }

  @Transactional(readOnly = true)
  public List<KitchenOrderResponse> getPendingOrders() {
    List<Order> orders = orderRepository.findByStatusInOrderByCreatedAtAsc(
        List.of(OrderStatus.PENDING, OrderStatus.IN_PROGRESS));
    return orderMapper.toKitchenOrderResponseList(orders);
  }

  @Transactional(readOnly = true)
  public List<KitchenOrderResponse> getCompletedOrders() {
    List<Order> orders = orderRepository.findByStatusOrderByUpdatedAtDesc(OrderStatus.COMPLETED);
    return orderMapper.toKitchenOrderResponseList(orders);
  }

  @Transactional
  public KitchenOrderResponse takeOrder(Long orderId) {
    Order order =
        orderRepository
            .findById(orderId)
            .orElseThrow(
                () ->
                    new OrderNotFoundException(
                        "Order not found with id: " + orderId, "ORDER_NOT_FOUND"));

    if (order.getStatus() != OrderStatus.PENDING) {
      throw new BadRequestException("Order is not in PENDING status", "ORDER_NOT_PENDING") {};
    }

    List<Order> pendingOrders =
        orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.PENDING);
    if (!pendingOrders.isEmpty() && !pendingOrders.get(0).getId().equals(orderId)) {
      throw new BadRequestException(
          "You must take the first pending order (id: " + pendingOrders.get(0).getId() + ")",
          "ORDER_NOT_FIRST_IN_QUEUE") {};
    }

    boolean existsInProgress =
        !orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.IN_PROGRESS).isEmpty();
    if (existsInProgress) {
      throw new OrderAlreadyInProgressException(
          "There is already an order in progress", "ORDER_ALREADY_IN_PROGRESS");
    }

    order.setStatus(OrderStatus.IN_PROGRESS);
    Order saved = orderRepository.save(order);
    return orderMapper.toKitchenOrderResponse(saved);
  }

  @Transactional
  public KitchenOrderResponse completeOrder(Long orderId) {
    Order order =
        orderRepository
            .findById(orderId)
            .orElseThrow(
                () ->
                    new OrderNotFoundException(
                        "Order not found with id: " + orderId, "ORDER_NOT_FOUND"));

    if (order.getStatus() == OrderStatus.COMPLETED) {
      throw new BadRequestException("Order is already completed", "ORDER_ALREADY_COMPLETED") {};
    }

    if (order.getStatus() != OrderStatus.IN_PROGRESS) {
      throw new BadRequestException(
          "Order is not in IN_PROGRESS status", "ORDER_NOT_IN_PROGRESS") {};
    }

    order.setStatus(OrderStatus.COMPLETED);
    Order saved = orderRepository.save(order);
    return orderMapper.toKitchenOrderResponse(saved);
  }

  private String generateOrderCode() {
    return "AP-" + System.currentTimeMillis();
  }
}
