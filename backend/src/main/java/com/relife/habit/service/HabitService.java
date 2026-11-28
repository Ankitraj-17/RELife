package com.relife.habit.service;

import com.relife.common.ResourceNotFoundException;
import com.relife.habit.dto.HabitDto;
import com.relife.habit.dto.HabitLogDto;
import com.relife.habit.dto.HabitLogRequest;
import com.relife.habit.dto.HabitRequest;
import com.relife.habit.entity.Habit;
import com.relife.habit.entity.HabitLog;
import com.relife.habit.repository.HabitLogRepository;
import com.relife.habit.repository.HabitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class HabitService {

    private final HabitRepository habitRepository;
    private final HabitLogRepository habitLogRepository;

    public HabitService(HabitRepository habitRepository, HabitLogRepository habitLogRepository) {
        this.habitRepository = habitRepository;
        this.habitLogRepository = habitLogRepository;
    }

    @Transactional
    public HabitDto createHabit(Long userId, HabitRequest request) {
        Habit habit = new Habit(userId, request.getName().trim(), request.getFrequency());
        Habit saved = habitRepository.save(habit);
        return buildDto(saved);
    }

    @Transactional(readOnly = true)
    public List<HabitDto> getHabits(Long userId) {
        return habitRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::buildDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public HabitDto getHabitById(Long userId, Long habitId) {
        Habit habit = getHabitEntity(userId, habitId);
        return buildDto(habit);
    }

    @Transactional
    public HabitDto updateHabit(Long userId, Long habitId, HabitRequest request) {
        Habit habit = getHabitEntity(userId, habitId);
        habit.setName(request.getName().trim());
        if (request.getFrequency() != null) {
            habit.setFrequency(request.getFrequency());
        }
        Habit updated = habitRepository.save(habit);
        return buildDto(updated);
    }

    @Transactional
    public void deleteHabit(Long userId, Long habitId) {
        Habit habit = getHabitEntity(userId, habitId);
        habitLogRepository.deleteByHabitId(habit.getId());
        habitRepository.delete(habit);
    }

    @Transactional
    public HabitLogDto logHabit(Long userId, Long habitId, HabitLogRequest request) {
        Habit habit = getHabitEntity(userId, habitId);
        LocalDate date = request.getDate();

        HabitLog log = habitLogRepository.findByHabitIdAndLogDate(habit.getId(), date)
                .orElse(new HabitLog(habit.getId(), date, request.isDone()));

        log.setDone(request.isDone());
        HabitLog saved = habitLogRepository.save(log);
        return HabitLogDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<HabitLogDto> getMonthlyLogs(Long userId, Long habitId, YearMonth month) {
        Habit habit = getHabitEntity(userId, habitId);
        YearMonth targetMonth = (month != null) ? month : YearMonth.now();
        LocalDate start = targetMonth.atDay(1);
        LocalDate end = targetMonth.atEndOfMonth();

        return habitLogRepository.findLogsInRange(habit.getId(), start, end)
                .stream()
                .map(HabitLogDto::fromEntity)
                .collect(Collectors.toList());
    }

    public Habit getHabitEntity(Long userId, Long habitId) {
        return habitRepository.findByIdAndUserId(habitId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found with id: " + habitId));
    }

    private HabitDto buildDto(Habit habit) {
        List<HabitLog> logs = habitLogRepository.findByHabitIdOrderByLogDateDesc(habit.getId());

        Set<LocalDate> doneDates = new TreeSet<>(Comparator.reverseOrder());
        for (HabitLog log : logs) {
            if (log.isDone()) {
                doneDates.add(log.getLogDate());
            }
        }

        LocalDate today = LocalDate.now();
        boolean completedToday = doneDates.contains(today);

        // Calculate current streak
        int currentStreak = 0;
        LocalDate checkDate = completedToday ? today : today.minusDays(1);
        while (doneDates.contains(checkDate)) {
            currentStreak++;
            checkDate = checkDate.minusDays(1);
        }

        // Calculate longest streak
        int longestStreak = 0;
        int runningStreak = 0;
        LocalDate previousDate = null;

        // Sort ascending for longest streak calculation
        List<LocalDate> sortedDates = new ArrayList<>(doneDates);
        Collections.reverse(sortedDates);

        for (LocalDate date : sortedDates) {
            if (previousDate == null || date.equals(previousDate.plusDays(1))) {
                runningStreak++;
            } else {
                runningStreak = 1;
            }
            if (runningStreak > longestStreak) {
                longestStreak = runningStreak;
            }
            previousDate = date;
        }

        return new HabitDto(
                habit.getId(),
                habit.getName(),
                habit.getFrequency(),
                currentStreak,
                longestStreak,
                completedToday,
                habit.getCreatedAt()
        );
    }
}

