package com.relife.habit.controller;

import com.relife.common.ApiResponse;
import com.relife.common.SecurityUtils;
import com.relife.habit.dto.HabitDto;
import com.relife.habit.dto.HabitLogDto;
import com.relife.habit.dto.HabitLogRequest;
import com.relife.habit.dto.HabitRequest;
import com.relife.habit.service.HabitService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/habits")
@Tag(name = "Habits", description = "Endpoints for managing habits and tracking daily completion streaks")
public class HabitController {

    private final HabitService habitService;

    public HabitController(HabitService habitService) {
        this.habitService = habitService;
    }

    @PostMapping
    @Operation(summary = "Create a new habit")
    public ResponseEntity<ApiResponse<HabitDto>> createHabit(@Valid @RequestBody HabitRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        HabitDto created = habitService.createHabit(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Habit created successfully", created));
    }

    @GetMapping
    @Operation(summary = "Get all habits with streak calculations")
    public ResponseEntity<ApiResponse<List<HabitDto>>> getHabits() {
        Long userId = SecurityUtils.getCurrentUserId();
        List<HabitDto> habits = habitService.getHabits(userId);
        return ResponseEntity.ok(ApiResponse.success(habits));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get habit details by ID")
    public ResponseEntity<ApiResponse<HabitDto>> getHabitById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        HabitDto habit = habitService.getHabitById(userId, id);
        return ResponseEntity.ok(ApiResponse.success(habit));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a habit")
    public ResponseEntity<ApiResponse<HabitDto>> updateHabit(
            @PathVariable Long id,
            @Valid @RequestBody HabitRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        HabitDto updated = habitService.updateHabit(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Habit updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a habit")
    public ResponseEntity<ApiResponse<Void>> deleteHabit(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        habitService.deleteHabit(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Habit deleted successfully", null));
    }

    @PostMapping("/{id}/log")
    @Operation(summary = "Mark habit as done or undone for a specific date")
    public ResponseEntity<ApiResponse<HabitLogDto>> logHabit(
            @PathVariable Long id,
            @Valid @RequestBody HabitLogRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        HabitLogDto log = habitService.logHabit(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Habit log updated", log));
    }

    @GetMapping("/{id}/logs")
    @Operation(summary = "Get monthly completion logs for a habit")
    public ResponseEntity<ApiResponse<List<HabitLogDto>>> getMonthlyLogs(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM") YearMonth month) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<HabitLogDto> logs = habitService.getMonthlyLogs(userId, id, month);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }
}

