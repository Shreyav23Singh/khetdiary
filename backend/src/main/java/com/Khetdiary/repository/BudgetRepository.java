package com.Khetdiary.repository;  //saves and reads data(budget row) from the database


import com.Khetdiary.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;


//// Spring writes save() and findById() for us. Budget = the table, Long = the type of id
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    
}
