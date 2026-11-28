package com.relife.expense.service;

import com.relife.common.ResourceNotFoundException;
import com.relife.expense.dto.CategorySpendingDto;
import com.relife.expense.dto.ExpenseDto;
import com.relife.expense.dto.ExpenseRequest;
import com.relife.expense.dto.ExpenseSummaryDto;
import com.relife.expense.entity.Expense;
import com.relife.expense.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    @Transactional
    public ExpenseDto createExpense(Long userId, ExpenseRequest request) {
        Expense expense = new Expense(
                userId,
                request.getAmount(),
                request.getCategory().trim(),
                request.getExpenseDate(),
                request.getNote()
        );
        Expense saved = expenseRepository.save(expense);
        return ExpenseDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<ExpenseDto> getExpenses(Long userId, String category, LocalDate startDate, LocalDate endDate) {
        List<Expense> all = expenseRepository.findByUserIdOrderByExpenseDateDescCreatedAtDesc(userId);
        return all.stream()
                .filter(e -> category == null || category.isBlank() || (e.getCategory() != null && e.getCategory().equalsIgnoreCase(category.trim())))
                .filter(e -> startDate == null || (e.getExpenseDate() != null && !e.getExpenseDate().isBefore(startDate)))
                .filter(e -> endDate == null || (e.getExpenseDate() != null && !e.getExpenseDate().isAfter(endDate)))
                .map(ExpenseDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExpenseDto getExpenseById(Long userId, Long expenseId) {
        Expense expense = getExpenseEntity(userId, expenseId);
        return ExpenseDto.fromEntity(expense);
    }

    @Transactional
    public ExpenseDto updateExpense(Long userId, Long expenseId, ExpenseRequest request) {
        Expense expense = getExpenseEntity(userId, expenseId);
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory().trim());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setNote(request.getNote());

        Expense updated = expenseRepository.save(expense);
        return ExpenseDto.fromEntity(updated);
    }

    @Transactional
    public void deleteExpense(Long userId, Long expenseId) {
        Expense expense = getExpenseEntity(userId, expenseId);
        expenseRepository.delete(expense);
    }

    @Transactional(readOnly = true)
    public ExpenseSummaryDto getSpendingSummary(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = today.with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY));
        LocalDate monthStart = today.with(TemporalAdjusters.firstDayOfMonth());
        LocalDate monthEnd = today.with(TemporalAdjusters.lastDayOfMonth());

        BigDecimal todayTotal = expenseRepository.sumExpensesForDate(userId, today);
        BigDecimal weekTotal = expenseRepository.sumExpensesBetweenDates(userId, weekStart, weekEnd);
        BigDecimal monthTotal = expenseRepository.sumExpensesBetweenDates(userId, monthStart, monthEnd);

        List<Object[]> rawCategoryData = expenseRepository.getCategorySpendingBetweenDates(userId, monthStart, monthEnd);
        List<CategorySpendingDto> breakdown = new ArrayList<>();

        if (monthTotal.compareTo(BigDecimal.ZERO) > 0) {
            for (Object[] row : rawCategoryData) {
                String cat = (String) row[0];
                BigDecimal amount = (BigDecimal) row[1];
                double pct = amount.multiply(BigDecimal.valueOf(100))
                        .divide(monthTotal, 2, RoundingMode.HALF_UP)
                        .doubleValue();
                breakdown.add(new CategorySpendingDto(cat, amount, pct));
            }
        }

        return new ExpenseSummaryDto(todayTotal, weekTotal, monthTotal, breakdown);
    }

    public Expense getExpenseEntity(Long userId, Long expenseId) {
        return expenseRepository.findByIdAndUserId(expenseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + expenseId));
    }
}

