// One row in the database table for a sale (money earned from selling a crop).
package com.Khetdiary.model;

import jakarta.persistence.Entity; // marks this class as a database table
import jakarta.persistence.GeneratedValue; // the id is made automatically
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id; // marks the primary key column
import java.time.LocalDate; // date without time

@Entity // Spring creates a table called "sale" from this class
public class Sale {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id; // primary key

    public String crop; // e.g. Tomato
    public Double amount; // money received, e.g. 50000.0
    public LocalDate saleDate; // the day of the sale
}
