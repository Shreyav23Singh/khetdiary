// One API: GET /api/summary gives the whole season in numbers
package com.Khetdiary.controller;

import com.Khetdiary.dto.CategoryTotal;
import com.Khetdiary.dto.SeasonSummary;
import com.Khetdiary.model.Expense;
import com.Khetdiary.model.Sale;
import com.Khetdiary.repository.BudgetRepository;
import com.Khetdiary.repository.ExpenseRepository;
import com.Khetdiary.repository.SaleRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class SummaryController {
    private final ExpenseRepository expenseRepository;
    private final SaleRepository saleRepository;
    private final BudgetRepository budgetRepository;

    // Spring gives us the three repositories automatically
    public SummaryController(ExpenseRepository expenseRepository, SaleRepository saleRepository,
            BudgetRepository budgetRepository) {
        this.expenseRepository = expenseRepository;
        this.saleRepository = saleRepository;
        this.budgetRepository = budgetRepository;
    }

    @GetMapping("/summary") // GET /api/summary
    public SeasonSummary summary() {
        double investment = 0;
        double dues = 0;
        Map<String, Double> byCategory = new LinkedHashMap<>();
        for (Expense expense : expenseRepository.findAll()) {
            investment += expense.amount; // add every expense
            byCategory.merge(expense.category, expense.amount, Double::sum); // total per kind
            if (expense.advance != null && expense.advance > 0) { // an advance was paid
                dues += Math.max(expense.amount - expense.advance, 0); // the rest is still due
            }
        }
        double sales = 0;
        for (Sale sale : saleRepository.findAll()) {
            sales += sale.amount;
        }
        double budget = budgetRepository.findById(1L).map(b -> b.amount).orElse(0.0);
        double profit = sales - investment;
        // percent of investment; 0 when nothing is spent yet (no dividing by zero)
        double percent = investment > 0 ? Math.round(profit / investment * 1000.0) / 10.0 : 0;
        var categories = byCategory.entrySet().stream()
                .map(entry -> new CategoryTotal(entry.getKey(), entry.getValue()))
                .sorted((a, b) -> Double.compare(b.total(), a.total())) // biggest first
                .toList();
        return new SeasonSummary(investment, sales, profit, percent, budget, budget - investment,
                dues, categories);
    }
}
