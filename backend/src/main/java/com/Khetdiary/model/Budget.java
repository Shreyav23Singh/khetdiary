package com.Khetdiary.model;


import jakarta.persistence.Entity;
import jakarta.persistence.Id;


@Entity 
public class Budget {
    
    @Id
    public Long id;
    public Double amount;
}
