package com.relife.expense.controller;

import com.relife.common.ApiResponse;
import com.relife.common.SecurityUtils;
import com.relife.expense.dto.ExpenseDto;
import com.relife.expense.dto.ExpenseRequest;
import com.relife.expense.dto.ExpenseSummaryDto;
import com.relife.expense.service.ExpenseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@Tag(name = "Expenses", description = "Endpoints for expense tracking and category summaries")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    @Operation(summary = "Record a new expense")
    public ResponseEntity<ApiResponse<ExpenseDto>> createExpense(@Valid @RequestBody ExpenseRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        ExpenseDto created = expenseService.createExpense(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Expense recorded successfully", created));
    }

    @GetMapping
    @Operation(summary = "Get user expenses with optional category and date filtering")
    public ResponseEntity<ApiResponse<List<ExpenseDto>>> getExpenses(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<ExpenseDto> expenses = expenseService.getExpenses(userId, category, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(expenses));
    }

    @GetMapping("/summary")
    @Operation(summary = "Get expense summary (today, week, month) and category breakdown")
    public ResponseEntity<ApiResponse<ExpenseSummaryDto>> getExpenseSummary() {
        Long userId = SecurityUtils.getCurrentUserId();
        ExpenseSummaryDto summary = expenseService.getSpendingSummary(userId);
        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get expense by ID")
    public ResponseEntity<ApiResponse<ExpenseDto>> getExpenseById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        ExpenseDto expense = expenseService.getExpenseById(userId, id);
        return ResponseEntity.ok(ApiResponse.success(expense));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an expense record")
    public ResponseEntity<ApiResponse<ExpenseDto>> updateExpense(
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        ExpenseDto updated = expenseService.updateExpense(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Expense updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an expense record")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        expenseService.deleteExpense(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Expense deleted successfully", null));
    }
}

