// saves and reads the rows of the sale table
package com.Khetdiary.repository;

import com.Khetdiary.model.Sale;
import org.springframework.data.jpa.repository.JpaRepository;

// Spring writes the code for save(), findAll() and deleteById()
public interface SaleRepository extends JpaRepository<Sale, Long> {}
