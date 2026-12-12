// One row in the database table for the season budget.
// We keep only ONE budget row (id = 1) for the whole diary.
package com.Khetdiary.model;

import jakarta.persistence.Entity; // marks this class as a database table
import jakarta.persistence.Id; // marks the primary key column

@Entity // Spring creates a table called "budget" from this class
public class Budget {
    @Id // this column identifies the row
    public Long id; // we always use the number 1 here, so there is only one budget

    public Double amount; // the budget in rupees, e.g. 130000.0
}
