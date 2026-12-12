// Two APIs: GET /api/budget (read) and POST /api/budget (set)
package com.Khetdiary.controller;

import com.Khetdiary.dto.BudgetStatus;
import com.Khetdiary.model.Budget;
import com.Khetdiary.model.Expense;
import com.Khetdiary.repository.BudgetRepository;
import com.Khetdiary.repository.ExpenseRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController // this class answers web requests and returns JSON
@RequestMapping("/api") // every URL here starts with /api
public class BudgetController {
    private static final Long BUDGET_ID = 1L; // the one and only budget row

    private final BudgetRepository budgetRepository; // reads and saves the budget
    private final ExpenseRepository expenseRepository; // reads expenses to add up the spent amount

    // Spring gives us both repositories automatically
    public BudgetController(BudgetRepository budgetRepository, ExpenseRepository expenseRepository) {
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
    }

    @GetMapping("/budget") // GET /api/budget
    public BudgetStatus status() {
        return buildStatus();
    }

    @PostMapping("/budget") // POST /api/budget with {"amount": 130000}
    public BudgetStatus set(@RequestBody Budget request) {
        if (request.amount == null || request.amount <= 0) { // reject missing or zero budget
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Budget amount is required");
        }
        Budget budget = new Budget(); // a new object for the one row
        budget.id = BUDGET_ID; // same id every time, so save() REPLACES the old budget
        budget.amount = request.amount;
        budgetRepository.save(budget);
        return buildStatus(); // send back the updated numbers
    }

    // adds up all expenses and compares with the budget
    private BudgetStatus buildStatus() {
        double budget = budgetRepository.findById(BUDGET_ID) // look for row 1
                .map(b -> b.amount) // if found, take its amount
                .orElse(0.0); // if not found, the budget is 0 (not set yet)
        double spent = 0;
        for (Expense expense : expenseRepository.findAll()) { // go through every saved expense
            spent += expense.amount; // add each amount
        }
        return new BudgetStatus(budget, spent, budget - spent); // left = budget - spent
    }
}
