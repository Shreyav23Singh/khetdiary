//save , list and totals APIs 
package com.Khetdiary.controller;

import com.Khetdiary.dto.CropTotal;
import com.Khetdiary.model.Expense;
import com.Khetdiary.repository.ExpenseRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController 
@RequestMapping ("/api")
public class ExpenseController {
    private final ExpenseRepository repository;

    public ExpenseController(ExpenseRepository repository) {
        this.repository = repository;
    }

    @PostMapping ("/expenses")
    public Expense save(@RequestBody Expense expense){
        if(expense.crop == null || expense.crop.isBlank() || expense.amount == null || expense.amount <= 0){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Crop and amount are required");

        }
        String crop = expense.crop.trim(); // remove extra spaces

        expense.crop = crop.substring(0 , 1).toUpperCase() + crop.substring(1);
        if(expense.category == null || expense.category.isBlank()){
            expense.category = "Other";
        }

        expense.id = null; // always create a new row, do not update an existing row
        if(expense.expenseDate == null){ // a new entry gets today's date; a restored entry keeps its old date
            expense.expenseDate = LocalDate.now(ZoneId.of("Asia/Kolkata")); // current date in India
        }
        return repository.save(expense); // save to database and return the saved row

    }

    @DeleteMapping ("/expenses/{id}") // DELETE /api/expenses/5 removes expense number 5
    public void delete(@PathVariable Long id){
        if(!repository.existsById(id)){ // no such expense: answer "not found"
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found");
        }
        repository.deleteById(id); // remove the row from the database
    }

    // PUT /api/expenses/5/confirmation with {"status":"Yes"}: the labourer's spoken answer
    @PutMapping ("/expenses/{id}/confirmation")
    public Expense confirm(@PathVariable Long id, @RequestBody Map<String, String> body){
        Expense expense = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found"));
        String status = body.get("status");
        if(!"Yes".equals(status) && !"No".equals(status)){ // only these two answers are allowed
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be Yes or No");
        }
        expense.confirmation = status;
        return repository.save(expense);
    }

    @GetMapping ("/expenses") // all expenses , newest first
    public List<Expense> list(){
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    } 

    @GetMapping ("/totals") // total amount for each crop, newest first
    public List<CropTotal> totals(){
        Map<String , Double> sums = new LinkedHashMap<>();
        for(Expense expense : repository.findAll()){
            sums.merge(expense.crop, expense.amount, Double::sum); // add amount to the sum for this crop
        }
        return sums.entrySet().stream()
                .map(entry -> new CropTotal(entry.getKey(), entry.getValue()))
                .sorted((a, b) -> Double.compare(b.total(), a.total())) 
                .toList();// sort by total amount descending
    }





    


    
}
