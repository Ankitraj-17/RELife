package com.relife.dashboard.dto;

import com.relife.event.dto.EventDto;
import com.relife.expense.dto.CategorySpendingDto;
import com.relife.task.dto.TaskDto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class WeeklyReportDto {
    private LocalDate weekStart;
    private LocalDate weekEnd;

    // Tasks
    private long tasksCompletedCount;
    private long tasksPendingCount;
    private long tasksOverdueCount;
    private int taskCompletionRate;
    private List<TaskDto> completedTasks;

    // Habits
    private long totalHabitsCount;
    private long habitCheckInsCount;
    private int habitConsistencyRate;
    private int bestStreak;
    private List<HabitWeeklySummaryDto> habitSummaries;

    // Events
    private long eventsCount;
    private List<EventDto> events;

    // Expenses
    private BigDecimal weeklySpending;
    private BigDecimal previousWeekSpending;
    private List<CategorySpendingDto> categoryBreakdown;

    // Goals & Notes
    private long totalGoalsCount;
    private long milestonesCompletedCount;
    private long notesCreatedCount;
    private long notesTotalCount;

    public static class HabitWeeklySummaryDto {
        private Long id;
        private String name;
        private String frequency;
        private int checkInsThisWeek;
        private int currentStreak;
        private int longestStreak;

        public HabitWeeklySummaryDto() {
        }

        public HabitWeeklySummaryDto(Long id, String name, String frequency, int checkInsThisWeek, int currentStreak, int longestStreak) {
            this.id = id;
            this.name = name;
            this.frequency = frequency;
            this.checkInsThisWeek = checkInsThisWeek;
            this.currentStreak = currentStreak;
            this.longestStreak = longestStreak;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getFrequency() { return frequency; }
        public void setFrequency(String frequency) { this.frequency = frequency; }
        public int getCheckInsThisWeek() { return checkInsThisWeek; }
        public void setCheckInsThisWeek(int checkInsThisWeek) { this.checkInsThisWeek = checkInsThisWeek; }
        public int getCurrentStreak() { return currentStreak; }
        public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
        public int getLongestStreak() { return longestStreak; }
        public void setLongestStreak(int longestStreak) { this.longestStreak = longestStreak; }
    }

    public WeeklyReportDto() {
    }

    public LocalDate getWeekStart() { return weekStart; }
    public void setWeekStart(LocalDate weekStart) { this.weekStart = weekStart; }

    public LocalDate getWeekEnd() { return weekEnd; }
    public void setWeekEnd(LocalDate weekEnd) { this.weekEnd = weekEnd; }

    public long getTasksCompletedCount() { return tasksCompletedCount; }
    public void setTasksCompletedCount(long tasksCompletedCount) { this.tasksCompletedCount = tasksCompletedCount; }

    public long getTasksPendingCount() { return tasksPendingCount; }
    public void setTasksPendingCount(long tasksPendingCount) { this.tasksPendingCount = tasksPendingCount; }

    public long getTasksOverdueCount() { return tasksOverdueCount; }
    public void setTasksOverdueCount(long tasksOverdueCount) { this.tasksOverdueCount = tasksOverdueCount; }

    public int getTaskCompletionRate() { return taskCompletionRate; }
    public void setTaskCompletionRate(int taskCompletionRate) { this.taskCompletionRate = taskCompletionRate; }

    public List<TaskDto> getCompletedTasks() { return completedTasks; }
    public void setCompletedTasks(List<TaskDto> completedTasks) { this.completedTasks = completedTasks; }

    public long getTotalHabitsCount() { return totalHabitsCount; }
    public void setTotalHabitsCount(long totalHabitsCount) { this.totalHabitsCount = totalHabitsCount; }

    public long getHabitCheckInsCount() { return habitCheckInsCount; }
    public void setHabitCheckInsCount(long habitCheckInsCount) { this.habitCheckInsCount = habitCheckInsCount; }

    public int getHabitConsistencyRate() { return habitConsistencyRate; }
    public void setHabitConsistencyRate(int habitConsistencyRate) { this.habitConsistencyRate = habitConsistencyRate; }

    public int getBestStreak() { return bestStreak; }
    public void setBestStreak(int bestStreak) { this.bestStreak = bestStreak; }

    public List<HabitWeeklySummaryDto> getHabitSummaries() { return habitSummaries; }
    public void setHabitSummaries(List<HabitWeeklySummaryDto> habitSummaries) { this.habitSummaries = habitSummaries; }

    public long getEventsCount() { return eventsCount; }
    public void setEventsCount(long eventsCount) { this.eventsCount = eventsCount; }

    public List<EventDto> getEvents() { return events; }
    public void setEvents(List<EventDto> events) { this.events = events; }

    public BigDecimal getWeeklySpending() { return weeklySpending; }
    public void setWeeklySpending(BigDecimal weeklySpending) { this.weeklySpending = weeklySpending; }

    public BigDecimal getPreviousWeekSpending() { return previousWeekSpending; }
    public void setPreviousWeekSpending(BigDecimal previousWeekSpending) { this.previousWeekSpending = previousWeekSpending; }

    public List<CategorySpendingDto> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(List<CategorySpendingDto> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

    public long getTotalGoalsCount() { return totalGoalsCount; }
    public void setTotalGoalsCount(long totalGoalsCount) { this.totalGoalsCount = totalGoalsCount; }

    public long getMilestonesCompletedCount() { return milestonesCompletedCount; }
    public void setMilestonesCompletedCount(long milestonesCompletedCount) { this.milestonesCompletedCount = milestonesCompletedCount; }

    public long getNotesCreatedCount() { return notesCreatedCount; }
    public void setNotesCreatedCount(long notesCreatedCount) { this.notesCreatedCount = notesCreatedCount; }

    public long getNotesTotalCount() { return notesTotalCount; }
    public void setNotesTotalCount(long notesTotalCount) { this.notesTotalCount = notesTotalCount; }
}
