package com.shopsphere.controller;

import com.shopsphere.model.Inventory;
import com.shopsphere.model.Product;
import com.shopsphere.repository.InventoryRepository;
import com.shopsphere.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;

    public ProductController(
            ProductRepository productRepository,
            InventoryRepository inventoryRepository) {
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PostMapping
    @Transactional
    public Product addProduct(@RequestBody Product product) {
        Product savedProduct = productRepository.save(product);
        inventoryRepository.save(new Inventory(savedProduct.getId(), savedProduct.getQuantity()));
        return savedProduct;
    }

    @GetMapping("/{id}")
    public Product getProductById(@PathVariable Long id) {
        return productRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    @Transactional
    public Product updateProduct(
            @PathVariable Long id,
            @RequestBody Product updatedProduct) {

        return productRepository.findById(id)
                .map(product -> {
                    product.setName(updatedProduct.getName());
                    product.setPrice(updatedProduct.getPrice());
                    product.setQuantity(updatedProduct.getQuantity());
                    Product savedProduct = productRepository.save(product);

                    Inventory inventory = inventoryRepository.findById(id)
                            .orElseGet(() -> new Inventory(id, savedProduct.getQuantity()));
                    inventory.setQuantity(savedProduct.getQuantity());
                    inventoryRepository.save(inventory);

                    return savedProduct;
                })
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public String deleteProduct(@PathVariable Long id) {
        if (!productRepository.existsById(id)) {
            return "Product not found!";
        }

        inventoryRepository.deleteById(id);
        productRepository.deleteById(id);
        return "Product deleted successfully!";
    }
}
