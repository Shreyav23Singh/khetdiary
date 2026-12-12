//One row in the datavase table for expense

package com.Khetdiary.model;

import jakarta.persistence.Entity; // marks a database table
import jakarta.persistence.GeneratedValue; // value made automatically
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id; // primary key
import java.time.LocalDate; // date without time
import jakarta.persistence.Column;

@Entity 
public class Expense {
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)

    public Long id; // primary key
    //each field is a column in the database table
    public String crop;
    public String category;
    public Double quantity;
    public Double rate;
    public Double amount;
    public LocalDate expenseDate;
    @Column(length = 2000) 
    public String originalText;
    public Double advance;
    public String confirmation; // labourer's spoken answer: "Yes", "No", or empty if not asked

}
