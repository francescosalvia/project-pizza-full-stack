package com.awesomepizza.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.awesomepizza.dto.request.OrderItemRequest;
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
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

  @Mock private OrderRepository orderRepository;
  @Mock private OrderMapper orderMapper;
  @InjectMocks private OrderService orderService;

  // helpers

  private Order buildOrder(Long id, String code, OrderStatus status) {
    return Order.builder()
        .id(id)
        .orderCode(code)
        .customerName("Francesco")
        .status(status)
        .createdAt(LocalDateTime.of(2026, 5, 29, 10, 0))
        .updatedAt(LocalDateTime.of(2026, 5, 29, 10, 0))
        .build();
  }

  private OrderItem buildItem() {
    return OrderItem.builder()
        .id(1L)
        .pizzaName("Margherita")
        .quantity(2)
        .notes("Extra mozzarella")
        .build();
  }

  // createOrder

  @Nested
  @DisplayName("createOrder")
  class CreateOrderTests {

    @Test
    @DisplayName("should create order successfully")
    void shouldCreateOrder() {
      OrderRequest request =
          new OrderRequest(
              "Francesco", List.of(new OrderItemRequest("Margherita", 2, "Extra mozzarella")));

      Order order = buildOrder(null, null, null);
      Order saved = buildOrder(1L, "AP-123", OrderStatus.PENDING);
      List<OrderItem> items = List.of(buildItem());

      Mockito.when(orderMapper.toOrder(request)).thenReturn(order);
      Mockito.when(orderMapper.toOrderItemList(request.items())).thenReturn(items);
      Mockito.when(orderRepository.save(any(Order.class))).thenReturn(saved);
      Mockito.when(orderMapper.toCreatedOrderResponse(saved))
          .thenReturn(new CreateOrderResponse("AP-123", "Francesco"));

      CreateOrderResponse response = orderService.createOrder(request);

      assertThat(response.orderCode()).isEqualTo("AP-123");
      assertThat(response.customerName()).isEqualTo("Francesco");
      verify(orderRepository).save(any(Order.class));
    }
  }

  // getOrderByCode

  @Nested
  @DisplayName("getOrderByCode")
  class GetOrderByCodeTests {

    @Test
    @DisplayName("should return tracking response when order exists")
    void shouldReturnOrder() {
      Order order = buildOrder(1L, "AP-123", OrderStatus.PENDING);
      OrderTrackingResponse expected =
          new OrderTrackingResponse(
              "AP-123",
              "Francesco",
              OrderStatus.PENDING,
              List.of(),
              LocalDateTime.of(2026, 5, 29, 10, 0));

      Mockito.when(orderRepository.findByOrderCode("AP-123")).thenReturn(Optional.of(order));
      Mockito.when(orderMapper.toOrderTrackingResponse(order)).thenReturn(expected);

      OrderTrackingResponse result = orderService.getOrderByCode("AP-123");

      assertThat(result.orderCode()).isEqualTo("AP-123");
      assertThat(result.status()).isEqualTo(OrderStatus.PENDING);
    }

    @Test
    @DisplayName("should throw OrderNotFoundException when order does not exist")
    void shouldThrowWhenNotFound() {
      Mockito.when(orderRepository.findByOrderCode("INVALID")).thenReturn(Optional.empty());

      assertThatThrownBy(() -> orderService.getOrderByCode("INVALID"))
          .isInstanceOf(OrderNotFoundException.class);
    }
  }

  // getPendingOrders

  @Nested
  @DisplayName("getPendingOrders")
  class GetPendingOrdersTests {

    @Test
    @DisplayName("should return pending orders sorted by createdAt")
    void shouldReturnPendingOrders() {
      Order o1 = buildOrder(1L, "AP-1", OrderStatus.PENDING);
      Order o2 = buildOrder(2L, "AP-2", OrderStatus.PENDING);

      KitchenOrderResponse r1 =
          new KitchenOrderResponse(
              1L, "AP-1","Francesco", OrderStatus.PENDING, List.of(), LocalDateTime.of(2026, 5, 29, 10, 0));
      KitchenOrderResponse r2 =
          new KitchenOrderResponse(
              2L, "AP-2","Francesco", OrderStatus.PENDING, List.of(), LocalDateTime.of(2026, 5, 29, 10, 5));

      Mockito.when(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.PENDING))
          .thenReturn(List.of(o1, o2));
      Mockito.when(orderMapper.toKitchenOrderResponseList(List.of(o1, o2))).thenReturn(List.of(r1, r2));

      List<KitchenOrderResponse> result = orderService.getPendingOrders();

      assertThat(result).hasSize(2);
      assertThat(result.get(0).id()).isEqualTo(1L);
    }

    @Test
    @DisplayName("should return empty list when no pending orders")
    void shouldReturnEmptyList() {
      Mockito.when(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.PENDING))
          .thenReturn(List.of());
      Mockito.when(orderMapper.toKitchenOrderResponseList(List.of())).thenReturn(List.of());

      List<KitchenOrderResponse> result = orderService.getPendingOrders();

      assertThat(result).isEmpty();
    }
  }

  // takeOrder

  @Nested
  @DisplayName("takeOrder")
  class TakeOrderTests {

    @Test
    @DisplayName(
        "should take order successfully when it is first pending and no in-progress exists")
    void shouldTakeOrder() {
      Order order = buildOrder(1L, "AP-1", OrderStatus.PENDING);
      KitchenOrderResponse expected =
          new KitchenOrderResponse(
              1L, "AP-1","Francesco", OrderStatus.IN_PROGRESS, List.of(), LocalDateTime.of(2026, 5, 29, 10, 0));

      Mockito.when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
      Mockito.when(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.PENDING))
          .thenReturn(List.of(order));
      Mockito.when(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.IN_PROGRESS))
          .thenReturn(List.of());
      Mockito.when(orderRepository.save(order)).thenReturn(order);
      Mockito.when(orderMapper.toKitchenOrderResponse(order)).thenReturn(expected);

      KitchenOrderResponse result = orderService.takeOrder(1L);

      assertThat(result.status()).isEqualTo(OrderStatus.IN_PROGRESS);
      verify(orderRepository).save(order);
    }

    @Test
    @DisplayName("should throw when order not found")
    void shouldThrowWhenNotFound() {
      Mockito.when(orderRepository.findById(99L)).thenReturn(Optional.empty());

      assertThatThrownBy(() -> orderService.takeOrder(99L))
          .isInstanceOf(OrderNotFoundException.class);
    }

    @Test
    @DisplayName("should throw when order is not PENDING")
    void shouldThrowWhenNotPending() {
      Order order = buildOrder(1L, "AP-1", OrderStatus.IN_PROGRESS);
      Mockito.when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

      assertThatThrownBy(() -> orderService.takeOrder(1L)).isInstanceOf(BadRequestException.class);
    }

    @Test
    @DisplayName("should throw when order is not first in queue")
    void shouldThrowWhenNotFirstInQueue() {
      Order first = buildOrder(1L, "AP-1", OrderStatus.PENDING);
      Order second = buildOrder(2L, "AP-2", OrderStatus.PENDING);

      Mockito.when(orderRepository.findById(2L)).thenReturn(Optional.of(second));
      Mockito.when(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.PENDING))
          .thenReturn(List.of(first, second));

      assertThatThrownBy(() -> orderService.takeOrder(2L))
          .isInstanceOf(BadRequestException.class)
          .hasMessageContaining("first pending order");
    }

    @Test
    @DisplayName("should throw when another order is already in progress")
    void shouldThrowWhenAlreadyInProgress() {
      Order order = buildOrder(1L, "AP-1", OrderStatus.PENDING);
      Order inProgress = buildOrder(3L, "AP-3", OrderStatus.IN_PROGRESS);

      Mockito.when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
      Mockito.when(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.PENDING))
          .thenReturn(List.of(order));
      Mockito.when(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.IN_PROGRESS))
          .thenReturn(List.of(inProgress));

      assertThatThrownBy(() -> orderService.takeOrder(1L))
          .isInstanceOf(OrderAlreadyInProgressException.class);
    }
  }

  // completeOrder

  @Nested
  @DisplayName("completeOrder")
  class CompleteOrderTests {

    @Test
    @DisplayName("should complete order successfully")
    void shouldCompleteOrder() {
      Order order = buildOrder(1L, "AP-1", OrderStatus.IN_PROGRESS);
      KitchenOrderResponse expected =
          new KitchenOrderResponse(
              1L, "AP-1","Francesco", OrderStatus.COMPLETED, List.of(), LocalDateTime.of(2026, 5, 29, 10, 0));

      Mockito.when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
      Mockito.when(orderRepository.save(order)).thenReturn(order);
      Mockito.when(orderMapper.toKitchenOrderResponse(order)).thenReturn(expected);

      KitchenOrderResponse result = orderService.completeOrder(1L);

      assertThat(result.status()).isEqualTo(OrderStatus.COMPLETED);
      verify(orderRepository).save(order);
    }

    @Test
    @DisplayName("should throw when order not found")
    void shouldThrowWhenNotFound() {
      Mockito.when(orderRepository.findById(99L)).thenReturn(Optional.empty());

      assertThatThrownBy(() -> orderService.completeOrder(99L))
          .isInstanceOf(OrderNotFoundException.class);
    }

    @Test
    @DisplayName("should throw when order is already completed")
    void shouldThrowWhenAlreadyCompleted() {
      Order order = buildOrder(1L, "AP-1", OrderStatus.COMPLETED);
      Mockito.when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

      assertThatThrownBy(() -> orderService.completeOrder(1L))
          .isInstanceOf(BadRequestException.class)
          .hasMessageContaining("already completed");
    }

    @Test
    @DisplayName("should throw when order is not IN_PROGRESS")
    void shouldThrowWhenNotInProgress() {
      Order order = buildOrder(1L, "AP-1", OrderStatus.PENDING);
      Mockito.when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

      assertThatThrownBy(() -> orderService.completeOrder(1L))
          .isInstanceOf(BadRequestException.class)
          .hasMessageContaining("not in IN_PROGRESS");
    }
  }
}
