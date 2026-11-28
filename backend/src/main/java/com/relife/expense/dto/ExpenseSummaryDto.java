package com.relife.expense.dto;

import java.math.BigDecimal;
import java.util.List;

public class ExpenseSummaryDto {
    private BigDecimal todayTotal;
    private BigDecimal weekTotal;
    private BigDecimal monthTotal;
    private List<CategorySpendingDto> categoryBreakdown;

    public ExpenseSummaryDto() {
    }

    public ExpenseSummaryDto(BigDecimal todayTotal, BigDecimal weekTotal, BigDecimal monthTotal, List<CategorySpendingDto> categoryBreakdown) {
        this.todayTotal = todayTotal;
        this.weekTotal = weekTotal;
        this.monthTotal = monthTotal;
        this.categoryBreakdown = categoryBreakdown;
    }

    public BigDecimal getTodayTotal() {
        return todayTotal;
    }

    public void setTodayTotal(BigDecimal todayTotal) {
        this.todayTotal = todayTotal;
    }

    public BigDecimal getWeekTotal() {
        return weekTotal;
    }

    public void setWeekTotal(BigDecimal weekTotal) {
        this.weekTotal = weekTotal;
    }

    public BigDecimal getMonthTotal() {
        return monthTotal;
    }

    public void setMonthTotal(BigDecimal monthTotal) {
        this.monthTotal = monthTotal;
    }

    public List<CategorySpendingDto> getCategoryBreakdown() {
        return categoryBreakdown;
    }

    public void setCategoryBreakdown(List<CategorySpendingDto> categoryBreakdown) {
        this.categoryBreakdown = categoryBreakdown;
    }
}

