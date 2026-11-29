package com.Khetdiary.dto;

public record ParseResult(String crop, String category, Double quantity,
        Double rate, Double amount, Double advance, String originalText) {}