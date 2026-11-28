package com.relife.dashboard.service;

import com.relife.dashboard.dto.DashboardDto;
import com.relife.dashboard.dto.SimpleSearchDto;
import com.relife.event.dto.EventDto;
import com.relife.event.repository.EventRepository;
import com.relife.expense.repository.ExpenseRepository;
import com.relife.goal.dto.GoalDto;
import com.relife.goal.service.GoalService;
import com.relife.habit.dto.HabitDto;
import com.relife.habit.service.HabitService;
import com.relife.note.dto.NoteDto;
import com.relife.note.service.NoteService;
import com.relife.task.dto.TaskDto;
import com.relife.task.entity.TaskStatus;
import com.relife.task.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final TaskRepository taskRepository;
    private final EventRepository eventRepository;
    private final HabitService habitService;
    private final ExpenseRepository expenseRepository;
    private final NoteService noteService;
    private final GoalService goalService;

    public DashboardService(TaskRepository taskRepository,
                            EventRepository eventRepository,
                            HabitService habitService,
                            ExpenseRepository expenseRepository,
                            NoteService noteService,
                            GoalService goalService) {
        this.taskRepository = taskRepository;
        this.eventRepository = eventRepository;
        this.habitService = habitService;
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
}

