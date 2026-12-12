// APIs for sales: POST /api/sales (add), GET /api/sales (list), DELETE /api/sales/{id}
package com.Khetdiary.controller;

import com.Khetdiary.model.Sale;
import com.Khetdiary.repository.SaleRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController // this class answers web requests and returns JSON
@RequestMapping("/api") // every URL here starts with /api
public class SaleController {
    private final SaleRepository repository; // reads and saves sales

    // Spring gives us the repository automatically
    public SaleController(SaleRepository repository) {
        this.repository = repository;
    }

    @PostMapping("/sales") // POST /api/sales with {"crop":"Tomato","amount":50000}
    public Sale save(@RequestBody Sale sale) {
        if (sale.crop == null || sale.crop.isBlank() || sale.amount == null || sale.amount <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop and amount are required");
        }
        String crop = sale.crop.trim(); // remove extra spaces
        sale.crop = crop.substring(0, 1).toUpperCase() + crop.substring(1); // first letter big
        sale.id = null; // always create a new row
        if (sale.saleDate == null) { // today's date in India
            sale.saleDate = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        }
        return repository.save(sale);
    }

    @GetMapping("/sales") // all sales, newest first
    public List<Sale> list() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @DeleteMapping("/sales/{id}") // removes one sale
    public void delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Sale not found");
        }
        repository.deleteById(id);
    }
}
