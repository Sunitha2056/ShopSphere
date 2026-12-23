
package com.shopsphere.controller;

import com.shopsphere.model.Inventory;
import com.shopsphere.repository.InventoryRepository;
import org.springframework.web.bind.annotation.*;
import java.util.Collection;

@RestController
@RequestMapping("/api/v1/inventory")
public class InventoryController {

    private final InventoryRepository inventoryRepository;

    public InventoryController(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    @PostMapping("/{productId}")
    public Inventory addStock(
            @PathVariable Long productId,
            @RequestParam int quantity) {

        Inventory item = new Inventory(productId, quantity);
        return inventoryRepository.save(item);
    }

    @GetMapping
    public Collection<Inventory> getAllStock() {
        return inventoryRepository.findAll();
    }

    @GetMapping("/{productId}")
    public Inventory getStock(@PathVariable Long productId) {
        return inventoryRepository.findById(productId).orElse(null);
    }

    @PutMapping("/{productId}")
    public Inventory updateStock(
            @PathVariable Long productId,
            @RequestParam int quantity) {

        Inventory item = inventoryRepository.findById(productId)
                .orElse(null);

        if (item == null) {
            return null;
        }

        item.setQuantity(quantity);
        return inventoryRepository.save(item);
    }

    public boolean reduceStock(Long productId, int quantity) {

        Inventory item = inventoryRepository.findById(productId)
                .orElse(null);

        if (item == null || quantity <= 0
                || item.getQuantity() < quantity) {
            return false;
        }

        item.setQuantity(item.getQuantity() - quantity);
        inventoryRepository.save(item);

        return true;
    }
}
