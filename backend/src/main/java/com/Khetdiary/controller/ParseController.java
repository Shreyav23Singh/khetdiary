package com.Khetdiary.controller;
import com.Khetdiary.dto.ParseRequest;
import com.Khetdiary.dto.ParseResult;
import com.Khetdiary.service.ParserService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController 
public class ParseController {
    private final ParserService parserService;


    public ParseController(ParserService parserService) {
        this.parserService = parserService;
    }

    @PostMapping("/api/parse")
    public ParseResult parse(@RequestBody ParseRequest request) {
        return parserService.parse(request.text());
    }

    
}
