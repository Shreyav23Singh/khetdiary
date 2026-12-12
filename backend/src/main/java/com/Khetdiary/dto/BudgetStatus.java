package com.Khetdiary.dto;

// What the budget API sends back: budget, spent so far, and what is left
// e.g. BudgetStatus(130000, 125000, 5000)
public record BudgetStatus(double budget, double spent, double left) {}
