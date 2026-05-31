package com.awesomepizza.rest;

import com.awesomepizza.dto.request.OrderRequest;
import com.awesomepizza.dto.response.CreateOrderResponse;
import com.awesomepizza.dto.response.KitchenOrderResponse;
import com.awesomepizza.dto.response.OrderTrackingResponse;
import com.awesomepizza.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "${app.cross.origin}")
public class OrderController {

  private final OrderService orderService;

  /** Creates a new pizza order. */
  @PostMapping
  @Operation(summary = "Create a new pizza order")
  @ApiResponses(
      value = {
        @ApiResponse(responseCode = "201", description = "Order created successfully"),
      })
  public ResponseEntity<CreateOrderResponse> createOrder(@Valid @RequestBody OrderRequest request) {
    CreateOrderResponse response = orderService.createOrder(request);

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  /** Retrieves an order by its order code (customer tracking). */
  @GetMapping("/track/{orderCode}")
  @Operation(summary = "Track an order by order code")
  @ApiResponses(
      value = {
        @ApiResponse(responseCode = "200", description = "Order found"),
        @ApiResponse(responseCode = "404", description = "Order not found"),
      })
  public ResponseEntity<OrderTrackingResponse> getOrderByCode(
      @PathVariable String orderCode) {
    return ResponseEntity.ok(orderService.getOrderByCode(orderCode));
  }

  /** Retrieves the queue of pending orders for the kitchen. */
  @GetMapping("/queue")
  @Operation(summary = "Get pending orders queue for the kitchen", security = @SecurityRequirement(name = "basicAuth"))
  @ApiResponses(
      value = {
        @ApiResponse(responseCode = "200", description = "Pending orders retrieved"),
      })
  public ResponseEntity<List<KitchenOrderResponse>> getPendingOrders() {
    return ResponseEntity.ok(orderService.getPendingOrders());
  }

  /** Retrieves completed orders, sorted by most recently completed. */
  @GetMapping("/completed")
  @Operation(summary = "Get completed orders", security = @SecurityRequirement(name = "basicAuth"))
  @ApiResponses(
      value = {
        @ApiResponse(responseCode = "200", description = "Completed orders retrieved"),
      })
  public ResponseEntity<List<KitchenOrderResponse>> getCompletedOrders() {
    return ResponseEntity.ok(orderService.getCompletedOrders());
  }

  /** Takes a pending order (moves to IN_PROGRESS). */
  @PatchMapping("/{orderId}/take")
  @Operation(summary = "Take a pending order", security = @SecurityRequirement(name = "basicAuth"))
  @ApiResponses(
      value = {
        @ApiResponse(responseCode = "200", description = "Order taken successfully"),
        @ApiResponse(responseCode = "400", description = "Order is not in PENDING status"),
        @ApiResponse(responseCode = "404", description = "Order not found"),
        @ApiResponse(responseCode = "409", description = "Another order is already in progress"),
      })
  public ResponseEntity<KitchenOrderResponse> takeOrder(@PathVariable Long orderId) {
    return ResponseEntity.ok(orderService.takeOrder(orderId));
  }

  /** Completes an in-progress order. */
  @PatchMapping("/{orderId}/complete")
  @Operation(summary = "Complete an in-progress order", security = @SecurityRequirement(name = "basicAuth"))
  @ApiResponses(
      value = {
        @ApiResponse(responseCode = "200", description = "Order completed successfully"),
        @ApiResponse(responseCode = "400", description = "Order is not in IN_PROGRESS status"),
        @ApiResponse(responseCode = "404", description = "Order not found"),
      })
  public ResponseEntity<KitchenOrderResponse> completeOrder(@PathVariable Long orderId) {
    return ResponseEntity.ok(orderService.completeOrder(orderId));
  }
}
