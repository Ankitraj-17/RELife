package com.relife.dashboard.dto;

import com.relife.event.dto.EventDto;
import com.relife.habit.dto.HabitDto;
import com.relife.task.dto.TaskDto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardDto {
    private List<TaskDto> todayTasks;
    private long pendingTasksCount;
    private long completedTasksTodayCount;
    private long overdueTasksCount;

    private List<EventDto> upcomingEvents;

    private List<HabitDto> todayHabits;
    private long habitsCompletedTodayCount;
    private long totalHabitsCount;

    private BigDecimal weeklySpending;
    private BigDecimal monthlySpending;

    private long totalGoalsCount;
    private long totalNotesCount;

    public DashboardDto() {
    }

    public List<TaskDto> getTodayTasks() {
        return todayTasks;
    }

    public void setTodayTasks(List<TaskDto> todayTasks) {
        this.todayTasks = todayTasks;
    }

    public long getPendingTasksCount() {
        return pendingTasksCount;
    }

    public void setPendingTasksCount(long pendingTasksCount) {
        this.pendingTasksCount = pendingTasksCount;
    }

    public long getCompletedTasksTodayCount() {
        return completedTasksTodayCount;
    }

    public void setCompletedTasksTodayCount(long completedTasksTodayCount) {
        this.completedTasksTodayCount = completedTasksTodayCount;
    }

    public long getOverdueTasksCount() {
        return overdueTasksCount;
    }

    public void setOverdueTasksCount(long overdueTasksCount) {
        this.overdueTasksCount = overdueTasksCount;
    }

    public List<EventDto> getUpcomingEvents() {
        return upcomingEvents;
    }

    public void setUpcomingEvents(List<EventDto> upcomingEvents) {
        this.upcomingEvents = upcomingEvents;
    }

    public List<HabitDto> getTodayHabits() {
        return todayHabits;
    }

    public void setTodayHabits(List<HabitDto> todayHabits) {
        this.todayHabits = todayHabits;
    }

    public long getHabitsCompletedTodayCount() {
        return habitsCompletedTodayCount;
    }

    public void setHabitsCompletedTodayCount(long habitsCompletedTodayCount) {
        this.habitsCompletedTodayCount = habitsCompletedTodayCount;
    }

    public long getTotalHabitsCount() {
        return totalHabitsCount;
    }

    public void setTotalHabitsCount(long totalHabitsCount) {
        this.totalHabitsCount = totalHabitsCount;
    }

    public BigDecimal getWeeklySpending() {
        return weeklySpending;
    }

    public void setWeeklySpending(BigDecimal weeklySpending) {
        this.weeklySpending = weeklySpending;
    }

    public BigDecimal getMonthlySpending() {
        return monthlySpending;
    }

    public void setMonthlySpending(BigDecimal monthlySpending) {
        this.monthlySpending = monthlySpending;
    }

    public long getTotalGoalsCount() {
        return totalGoalsCount;
    }

    public void setTotalGoalsCount(long totalGoalsCount) {
        this.totalGoalsCount = totalGoalsCount;
    }

    public long getTotalNotesCount() {
        return totalNotesCount;
    }

    public void setTotalNotesCount(long totalNotesCount) {
        this.totalNotesCount = totalNotesCount;
    }
}

