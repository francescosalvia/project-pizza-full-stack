package com.awesomepizza.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.awesomepizza.dto.request.OrderItemRequest;
import com.awesomepizza.dto.request.OrderRequest;
import com.awesomepizza.dto.response.CreateOrderResponse;
import com.awesomepizza.dto.response.KitchenOrderResponse;
import com.awesomepizza.dto.response.OrderTrackingResponse;
import com.awesomepizza.enumeration.OrderStatus;
import com.awesomepizza.exception.GlobalExceptionHandler;
import com.awesomepizza.exception.OrderAlreadyInProgressException;
import com.awesomepizza.exception.OrderNotFoundException;
import com.awesomepizza.rest.OrderController;
import com.awesomepizza.service.OrderService;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(OrderController.class)
@Import(GlobalExceptionHandler.class)
class OrderControllerTest extends AbstractOrderTest {

  @Autowired private MockMvc mockMvc;
  @MockitoBean private OrderService orderService;

  //  createOrder (public)

  @Test
  @DisplayName("POST /api/v1/orders - 201 Created")
  void createOrderReturn201() throws Exception {
    Mockito.when(orderService.createOrder(any()))
        .thenReturn(new CreateOrderResponse("AP-123", "Francesco"));

    OrderRequest request =
        new OrderRequest("Francesco", List.of(new OrderItemRequest("Margherita", 2, null)));

    String json = generateRequestJson(request);

    this.mockMvc
        .perform(post("/api/v1/orders").contentType(MediaType.APPLICATION_JSON).content(json))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.orderCode").value("AP-123"))
        .andExpect(jsonPath("$.customerName").value("Francesco"));
  }

  @Test
  @DisplayName("POST /api/v1/orders - 400 validation error")
  void createOrderReturn400WhenInvalid() throws Exception {
    OrderRequest request = new OrderRequest("", List.of());

    String json = generateRequestJson(request);

    this.mockMvc
        .perform(post("/api/v1/orders").contentType(MediaType.APPLICATION_JSON).content(json))
        .andExpect(status().isBadRequest());
  }

  //  getOrderByCode (public)

  @Test
  @DisplayName("GET /api/v1/orders/track/{orderCode} - 200 OK")
  void getOrderByCodeReturn200() throws Exception {
    OrderTrackingResponse response =
        new OrderTrackingResponse(
            "AP-123",
            "Francesco",
            OrderStatus.PENDING,
            List.of(),
            LocalDateTime.of(2026, 5, 29, 10, 0));

    Mockito.when(orderService.getOrderByCode("AP-123")).thenReturn(response);

    this.mockMvc
        .perform(get("/api/v1/orders/track/AP-123"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.orderCode").value("AP-123"))
        .andExpect(jsonPath("$.status").value("PENDING"));
  }

  @Test
  @DisplayName("GET /api/v1/orders/track/{orderCode} - 404 Not Found")
  void getOrderByCodeReturn404() throws Exception {
    Mockito.when(orderService.getOrderByCode("INVALID"))
        .thenThrow(new OrderNotFoundException("Order not found", "ORDER_NOT_FOUND"));

    this.mockMvc.perform(get("/api/v1/orders/track/INVALID")).andExpect(status().isNotFound());
  }

  //  getPendingOrders (protected)

  @Test
  @DisplayName("GET /api/v1/orders/queue - 200 OK (authenticated)")
  void getPendingOrdersReturn200() throws Exception {
    KitchenOrderResponse r =
        new KitchenOrderResponse(
            1L,
            "AP-1",
            "Francesco",
            OrderStatus.PENDING,
            List.of(),
            LocalDateTime.of(2026, 5, 29, 10, 0));

    Mockito.when(orderService.getPendingOrders()).thenReturn(List.of(r));

    this.mockMvc
        .perform(get("/api/v1/orders/queue").with(user("pizzaiolo").roles("EMPLOYEE")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].orderCode").value("AP-1"))
        .andExpect(jsonPath("$[0].status").value("PENDING"));
  }

  @Test
  @DisplayName("GET /api/v1/orders/queue - 401 Unauthorized")
  void getPendingOrdersReturn401WhenNotAuthenticated() throws Exception {
    this.mockMvc.perform(get("/api/v1/orders/queue")).andExpect(status().isUnauthorized());
  }

  // takeOrder (protected)

  @Test
  @DisplayName("PATCH /api/orders/{orderId}/take - 200 OK (authenticated)")
  void takeOrderReturn200() throws Exception {
    KitchenOrderResponse response =
        new KitchenOrderResponse(
            1L,
            "AP-1",
            "Francesco",
            OrderStatus.IN_PROGRESS,
            List.of(),
            LocalDateTime.of(2026, 5, 29, 10, 0));

    Mockito.when(orderService.takeOrder(1L)).thenReturn(response);

    this.mockMvc
        .perform(patch("/api/v1/orders/1/take").with(user("pizzaiolo").roles("EMPLOYEE")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("IN_PROGRESS"));
  }

  @Test
  @DisplayName("PATCH /api/v1/orders/{orderId}/take - 401 Unauthorized")
  void takeOrderReturn401WhenNotAuthenticated() throws Exception {
    this.mockMvc.perform(patch("/api/v1/orders/1/take")).andExpect(status().isUnauthorized());
  }

  @Test
  @DisplayName("PATCH /api/v1/orders/{orderId}/take - 404 Not Found")
  void takeOrderReturn404() throws Exception {
    Mockito.when(orderService.takeOrder(99L))
        .thenThrow(new OrderNotFoundException("Order not found", "ORDER_NOT_FOUND"));

    this.mockMvc
        .perform(patch("/api/v1/orders/99/take").with(user("pizzaiolo").roles("EMPLOYEE")))
        .andExpect(status().isNotFound());
  }

  @Test
  @DisplayName("PATCH /api/v1/orders/{orderId}/take - 409 Conflict")
  void takeOrderReturn409() throws Exception {
    Mockito.when(orderService.takeOrder(1L))
        .thenThrow(
            new OrderAlreadyInProgressException(
                "There is already an order in progress", "ORDER_ALREADY_IN_PROGRESS"));

    this.mockMvc
        .perform(patch("/api/v1/orders/1/take").with(user("pizzaiolo").roles("EMPLOYEE")))
        .andExpect(status().isConflict());
  }

  //  completeOrder (protected)

  @Test
  @DisplayName("PATCH /api/v1/orders/{orderId}/complete - 200 OK (authenticated)")
  void completeOrderReturn200() throws Exception {
    KitchenOrderResponse response =
        new KitchenOrderResponse(
            1L,
            "AP-1",
            "Francesco",
            OrderStatus.COMPLETED,
            List.of(),
            LocalDateTime.of(2026, 5, 29, 10, 0));

    Mockito.when(orderService.completeOrder(1L)).thenReturn(response);

    this.mockMvc
        .perform(patch("/api/v1/orders/1/complete").with(user("pizzaiolo").roles("EMPLOYEE")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("COMPLETED"));
  }

  @Test
  @DisplayName("PATCH /api/v1/orders/{orderId}/complete - 401 Unauthorized")
  void completeOrderReturn401WhenNotAuthenticated() throws Exception {
    this.mockMvc.perform(patch("/api/v1/orders/1/complete")).andExpect(status().isUnauthorized());
  }

  @Test
  @DisplayName("PATCH /api/v1/orders/{orderId}/complete - 404 Not Found")
  void completeOrderReturn404() throws Exception {
    Mockito.when(orderService.completeOrder(99L))
        .thenThrow(new OrderNotFoundException("Order not found", "ORDER_NOT_FOUND"));

    this.mockMvc
        .perform(patch("/api/v1/orders/99/complete").with(user("pizzaiolo").roles("EMPLOYEE")))
        .andExpect(status().isNotFound());
  }
}
