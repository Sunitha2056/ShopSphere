
package com.shopsphere.controller;

import com.shopsphere.model.Payment;
import com.shopsphere.repository.PaymentRepository;
import com.shopsphere.repository.OrderRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    public PaymentController(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
    }

    @PostMapping
    public Payment createPayment(@RequestBody Payment payment) {

        if (payment.getOrderId() == null ||
                !orderRepository.existsById(payment.getOrderId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Valid Order ID is required");
        }

        payment.setStatus("SUCCESS");
        payment.setTransactionId(UUID.randomUUID().toString());

        return paymentRepository.save(payment);
    }

    @GetMapping
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    @GetMapping("/{id}")
    public Payment getPaymentById(@PathVariable Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Payment not found"));
    }

    @PutMapping("/{id}/status")
    public Payment updatePaymentStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Payment not found"));

        payment.setStatus(status);
        return paymentRepository.save(payment);
    }

    @DeleteMapping("/{id}")
    public String deletePayment(@PathVariable Long id) {

        if (!paymentRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Payment not found");
        }

        paymentRepository.deleteById(id);
        return "Payment deleted successfully!";
    }
}

