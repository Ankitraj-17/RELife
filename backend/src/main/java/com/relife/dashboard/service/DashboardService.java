package com.relife.dashboard.service;

import com.relife.dashboard.dto.DashboardDto;
import com.relife.dashboard.dto.SimpleSearchDto;
import com.relife.dashboard.dto.WeeklyReportDto;
import com.relife.event.dto.EventDto;
import com.relife.event.repository.EventRepository;
import com.relife.expense.dto.CategorySpendingDto;
import com.relife.expense.repository.ExpenseRepository;
import com.relife.goal.dto.GoalDto;
import com.relife.goal.dto.MilestoneDto;
import com.relife.goal.service.GoalService;
import com.relife.habit.dto.HabitDto;
import com.relife.habit.entity.HabitLog;
import com.relife.habit.repository.HabitLogRepository;
import com.relife.habit.service.HabitService;
import com.relife.note.dto.NoteDto;
import com.relife.note.service.NoteService;
import com.relife.task.dto.TaskDto;
import com.relife.task.entity.Task;
import com.relife.task.entity.TaskStatus;
import com.relife.task.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final TaskRepository taskRepository;
    private final EventRepository eventRepository;
    private final HabitService habitService;
    private final HabitLogRepository habitLogRepository;
    private final ExpenseRepository expenseRepository;
    private final NoteService noteService;
    private final GoalService goalService;

    public DashboardService(TaskRepository taskRepository,
                            EventRepository eventRepository,
                            HabitService habitService,
                            HabitLogRepository habitLogRepository,
                            ExpenseRepository expenseRepository,
                            NoteService noteService,
                            GoalService goalService) {
        this.taskRepository = taskRepository;
        this.eventRepository = eventRepository;
        this.habitService = habitService;
        this.habitLogRepository = habitLogRepository;
        this.expenseRepository = expenseRepository;
        this.noteService = noteService;
        this.goalService = goalService;
    }

    @Transactional(readOnly = true)
    public DashboardDto getDashboardSummary(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = today.with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY));
        LocalDate monthStart = today.with(TemporalAdjusters.firstDayOfMonth());
        LocalDate monthEnd = today.with(TemporalAdjusters.lastDayOfMonth());

        // Tasks
        List<TaskDto> todayTasks = taskRepository.findByUserIdAndDueDateAndStatus(userId, today, TaskStatus.PENDING)
                .stream()
                .map(TaskDto::fromEntity)
                .collect(Collectors.toList());

        long pendingTasksCount = taskRepository.countByUserIdAndStatus(userId, TaskStatus.PENDING);
        long completedTasksTodayCount = taskRepository.findByUserIdAndDueDateAndStatus(userId, today, TaskStatus.COMPLETED).size();
        long overdueTasksCount = taskRepository.findOverdueTasks(userId, TaskStatus.PENDING, today).size();

        // Events (Next 7 days)
        LocalDate nextWeek = today.plusDays(7);
        List<EventDto> upcomingEvents = eventRepository.findEventsInRange(userId, today, nextWeek)
                .stream()
                .map(EventDto::fromEntity)
                .collect(Collectors.toList());

        // Habits
        List<HabitDto> habits = habitService.getHabits(userId);
        long habitsDoneToday = habits.stream().filter(h -> h.isCompletedToday()).count();

        // Expenses
        BigDecimal weeklySpending = expenseRepository.sumExpensesBetweenDates(userId, weekStart, weekEnd);
        BigDecimal monthlySpending = expenseRepository.sumExpensesBetweenDates(userId, monthStart, monthEnd);

        // Counts
        long totalGoals = goalService.getGoals(userId).size();
        long totalNotes = noteService.getNotes(userId, null, null).size();

        DashboardDto dto = new DashboardDto();
        dto.setTodayTasks(todayTasks);
        dto.setPendingTasksCount(pendingTasksCount);
        dto.setCompletedTasksTodayCount(completedTasksTodayCount);
        dto.setOverdueTasksCount(overdueTasksCount);
        dto.setUpcomingEvents(upcomingEvents);
        dto.setTodayHabits(habits);
        dto.setHabitsCompletedTodayCount(habitsDoneToday);
        dto.setTotalHabitsCount(habits.size());
        dto.setWeeklySpending(weeklySpending != null ? weeklySpending : BigDecimal.ZERO);
        dto.setMonthlySpending(monthlySpending != null ? monthlySpending : BigDecimal.ZERO);
        dto.setTotalGoalsCount(totalGoals);
        dto.setTotalNotesCount(totalNotes);

        return dto;
    }

    @Transactional(readOnly = true)
    public SimpleSearchDto searchAll(Long userId, String query) {
        SimpleSearchDto result = new SimpleSearchDto(query);
        if (query == null || query.isBlank()) {
            return result;
        }

        String q = query.trim().toLowerCase();

        // Tasks
        List<TaskDto> matchedTasks = taskRepository.findByUserIdOrderByDueDateAscCreatedAtDesc(userId)
                .stream()
                .filter(t -> (t.getTitle() != null && t.getTitle().toLowerCase().contains(q)) ||
                             (t.getDescription() != null && t.getDescription().toLowerCase().contains(q)) ||
                             (t.getCategory() != null && t.getCategory().toLowerCase().contains(q)))
                .map(TaskDto::fromEntity)
                .collect(Collectors.toList());
        result.setTasks(matchedTasks);

        // Notes
        List<NoteDto> matchedNotes = noteService.getNotes(userId, q, null);
        result.setNotes(matchedNotes);

        // Events
        List<EventDto> matchedEvents = eventRepository.findByUserIdOrderByEventDateAscStartTimeAsc(userId)
                .stream()
                .filter(e -> (e.getTitle() != null && e.getTitle().toLowerCase().contains(q)) ||
                             (e.getLocation() != null && e.getLocation().toLowerCase().contains(q)) ||
                             (e.getDescription() != null && e.getDescription().toLowerCase().contains(q)))
                .map(EventDto::fromEntity)
                .collect(Collectors.toList());
        result.setEvents(matchedEvents);

        // Goals
        List<GoalDto> matchedGoals = goalService.getGoals(userId)
                .stream()
                .filter(g -> (g.getTitle() != null && g.getTitle().toLowerCase().contains(q)) ||
                             (g.getDescription() != null && g.getDescription().toLowerCase().contains(q)))
                .collect(Collectors.toList());
        result.setGoals(matchedGoals);

        return result;
    }

    @Transactional(readOnly = true)
    public WeeklyReportDto getWeeklyReport(Long userId, LocalDate referenceDate) {
        LocalDate ref = referenceDate != null ? referenceDate : LocalDate.now();
        LocalDate weekStart = ref.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = ref.with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY));
        LocalDate prevWeekStart = weekStart.minusWeeks(1);
        LocalDate prevWeekEnd = weekEnd.minusWeeks(1);
        ZoneId zone = ZoneId.systemDefault();

        WeeklyReportDto report = new WeeklyReportDto();
        report.setWeekStart(weekStart);
        report.setWeekEnd(weekEnd);

        // 1. Tasks
        List<Task> allTasks = taskRepository.findByUserIdOrderByDueDateAscCreatedAtDesc(userId);
        List<TaskDto> completedInWeek = new ArrayList<>();
        long pendingInWeek = 0;

        for (Task t : allTasks) {
            if (t.getStatus() == TaskStatus.COMPLETED) {
                LocalDate compDate = t.getCompletedAt() != null
                        ? t.getCompletedAt().atZone(zone).toLocalDate()
                        : t.getDueDate();
                if (compDate != null && !compDate.isBefore(weekStart) && !compDate.isAfter(weekEnd)) {
                    completedInWeek.add(TaskDto.fromEntity(t));
                }
            } else if (t.getStatus() == TaskStatus.PENDING) {
                if (t.getDueDate() != null && !t.getDueDate().isBefore(weekStart) && !t.getDueDate().isAfter(weekEnd)) {
                    pendingInWeek++;
                }
            }
        }

        long overdueCount = taskRepository.findOverdueTasks(userId, TaskStatus.PENDING, LocalDate.now()).size();
        long totalRelevantTasks = completedInWeek.size() + pendingInWeek;
        int taskRate = totalRelevantTasks > 0 ? (int) Math.round((completedInWeek.size() * 100.0) / totalRelevantTasks) : 0;

        report.setCompletedTasks(completedInWeek);
        report.setTasksCompletedCount(completedInWeek.size());
        report.setTasksPendingCount(pendingInWeek);
        report.setTasksOverdueCount(overdueCount);
        report.setTaskCompletionRate(taskRate);

        // 2. Habits
        List<HabitDto> habits = habitService.getHabits(userId);
        List<WeeklyReportDto.HabitWeeklySummaryDto> habitSummaries = new ArrayList<>();
        long totalCheckIns = 0;
        int bestStreak = 0;

        for (HabitDto h : habits) {
            List<HabitLog> logs = habitLogRepository.findLogsInRange(h.getId(), weekStart, weekEnd);
            int checkIns = (int) logs.stream().filter(HabitLog::isDone).count();
            totalCheckIns += checkIns;
            if (h.getLongestStreak() > bestStreak) {
                bestStreak = h.getLongestStreak();
            }
            habitSummaries.add(new WeeklyReportDto.HabitWeeklySummaryDto(
                    h.getId(),
                    h.getName(),
                    h.getFrequency(),
                    checkIns,
                    h.getCurrentStreak(),
                    h.getLongestStreak()
            ));
        }

        long possibleCheckIns = habits.size() * 7L;
        int consistencyRate = possibleCheckIns > 0
                ? (int) Math.min(100, Math.round((totalCheckIns * 100.0) / possibleCheckIns))
                : 0;

        report.setTotalHabitsCount(habits.size());
        report.setHabitCheckInsCount(totalCheckIns);
        report.setHabitConsistencyRate(consistencyRate);
        report.setBestStreak(bestStreak);
        report.setHabitSummaries(habitSummaries);

        // 3. Events
        List<EventDto> weekEvents = eventRepository.findEventsInRange(userId, weekStart, weekEnd)
                .stream()
                .map(EventDto::fromEntity)
                .collect(Collectors.toList());
        report.setEvents(weekEvents);
        report.setEventsCount(weekEvents.size());

        // 4. Expenses
        BigDecimal weeklySpending = expenseRepository.sumExpensesBetweenDates(userId, weekStart, weekEnd);
        BigDecimal prevSpending = expenseRepository.sumExpensesBetweenDates(userId, prevWeekStart, prevWeekEnd);
        BigDecimal safeWeekly = weeklySpending != null ? weeklySpending : BigDecimal.ZERO;
        BigDecimal safePrev = prevSpending != null ? prevSpending : BigDecimal.ZERO;

        List<Object[]> rawBreakdown = expenseRepository.getCategorySpendingBetweenDates(userId, weekStart, weekEnd);
        List<CategorySpendingDto> breakdown = new ArrayList<>();
        if (rawBreakdown != null) {
            for (Object[] row : rawBreakdown) {
                String cat = (String) row[0];
                BigDecimal amt = (BigDecimal) row[1];
                double pct = safeWeekly.compareTo(BigDecimal.ZERO) > 0
                        ? amt.multiply(BigDecimal.valueOf(100)).divide(safeWeekly, 1, RoundingMode.HALF_UP).doubleValue()
                        : 0.0;
                breakdown.add(new CategorySpendingDto(cat, amt, pct));
            }
        }

        report.setWeeklySpending(safeWeekly);
        report.setPreviousWeekSpending(safePrev);
        report.setCategoryBreakdown(breakdown);

        // 5. Goals & Notes
        List<GoalDto> goals = goalService.getGoals(userId);
        long milestonesCompleted = 0;
        for (GoalDto g : goals) {
            if (g.getMilestones() != null) {
                for (MilestoneDto m : g.getMilestones()) {
                    if (m.isCompleted() && m.getCompletedAt() != null) {
                        LocalDate mDate = m.getCompletedAt().atZone(zone).toLocalDate();
                        if (!mDate.isBefore(weekStart) && !mDate.isAfter(weekEnd)) {
                            milestonesCompleted++;
                        }
                    }
                }
            }
        }

        List<NoteDto> notes = noteService.getNotes(userId, null, null);
        long notesInWeek = notes.stream()
                .filter(n -> n.getCreatedAt() != null)
                .filter(n -> {
                    LocalDate nDate = n.getCreatedAt().atZone(zone).toLocalDate();
                    return !nDate.isBefore(weekStart) && !nDate.isAfter(weekEnd);
                })
                .count();

        report.setTotalGoalsCount(goals.size());
        report.setMilestonesCompletedCount(milestonesCompleted);
        report.setNotesCreatedCount(notesInWeek);
        report.setNotesTotalCount(notes.size());

        return report;
    }
}

