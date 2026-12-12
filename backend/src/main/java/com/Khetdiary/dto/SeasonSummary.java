package com.Khetdiary.dto;

import java.util.List;

// everything the season summary screen shows
public record SeasonSummary(
        double investment, // total money spent on all expenses
        double sales, // total money received from selling crops
        double profit, // sales minus investment (negative means loss)
        double profitPercent, // profit as a percent of investment
        double budget, // season budget (0 if not set)
        double budgetLeft, // budget minus investment
        double dues, // balance still to pay on entries that had an advance
        List<CategoryTotal> byCategory) {} // where the money went
