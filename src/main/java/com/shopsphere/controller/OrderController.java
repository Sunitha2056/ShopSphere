
package com.shopsphere.controller;

import com.shopsphere.model.Order;
import com.shopsphere.repository.OrderRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderRepository orderRepository;
    private final InventoryController inventoryController;

    public OrderController(
            OrderRepository orderRepository,
            InventoryController inventoryController) {
        this.orderRepository = orderRepository;
        this.inventoryController = inventoryController;
    }

    @PostMapping
    @Transactional
    public Order placeOrder(@RequestBody Order order) {

        boolean stockAvailable = inventoryController.reduceStock(
                order.getProductId(),
                order.getQuantity()
        );

        if (!stockAvailable) {
            throw new RuntimeException("Insufficient stock!");
        }

        order.setStatus("CONFIRMED");

        return orderRepository.save(order);
    }

    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @GetMapping("/{id}")
    public Order getOrderById(@PathVariable Long id) {
        return orderRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}/status")
    public Order updateOrderStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        Order order = orderRepository.findById(id).orElse(null);

        if (order == null) {
            return null;
        }

        order.setStatus(status);

        return orderRepository.save(order);
    }
}


   