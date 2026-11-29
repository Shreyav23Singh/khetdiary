//saves and read rows from the database table for expense
package com.Khetdiary.repository;

import com.Khetdiary.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

// Spring writes the code for save() and findAll(); Long is the type of id
public interface ExpenseRepository extends JpaRepository<Expense, Long> {}