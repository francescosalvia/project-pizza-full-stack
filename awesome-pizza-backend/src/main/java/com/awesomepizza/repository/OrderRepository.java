package com.awesomepizza.repository;

import com.awesomepizza.entity.Order;
import com.awesomepizza.enumeration.OrderStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

  @EntityGraph(attributePaths = "items")
  Optional<Order> findByOrderCode(String orderCode);

  @EntityGraph(attributePaths = "items")
  List<Order> findByStatusOrderByCreatedAtAsc(OrderStatus status);

  @EntityGraph(attributePaths = "items")
  List<Order> findByStatusInOrderByCreatedAtAsc(List<OrderStatus> statuses);

  @EntityGraph(attributePaths = "items")
  List<Order> findByStatusOrderByUpdatedAtDesc(OrderStatus status);
}
