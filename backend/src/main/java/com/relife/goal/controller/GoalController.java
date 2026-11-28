package com.relife.goal.controller;

import com.relife.common.ApiResponse;
import com.relife.common.SecurityUtils;
import com.relife.goal.dto.GoalDto;
import com.relife.goal.dto.GoalRequest;
import com.relife.goal.dto.MilestoneDto;
import com.relife.goal.dto.MilestoneRequest;
import com.relife.goal.service.GoalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
@Tag(name = "Goals & Milestones", description = "Endpoints for goal setting, milestones, and progress tracking")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PostMapping
    @Operation(summary = "Create a new goal")
    public ResponseEntity<ApiResponse<GoalDto>> createGoal(@Valid @RequestBody GoalRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        GoalDto created = goalService.createGoal(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Goal created successfully", created));
    }

    @GetMapping
    @Operation(summary = "Get all user goals with calculated milestone progress")
    public ResponseEntity<ApiResponse<List<GoalDto>>> getGoals() {
        Long userId = SecurityUtils.getCurrentUserId();
        List<GoalDto> goals = goalService.getGoals(userId);
        return ResponseEntity.ok(ApiResponse.success(goals));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get goal by ID with milestones")
    public ResponseEntity<ApiResponse<GoalDto>> getGoalById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        GoalDto goal = goalService.getGoalById(userId, id);
        return ResponseEntity.ok(ApiResponse.success(goal));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a goal")
    public ResponseEntity<ApiResponse<GoalDto>> updateGoal(
            @PathVariable Long id,
            @Valid @RequestBody GoalRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        GoalDto updated = goalService.updateGoal(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Goal updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a goal and its milestones")
    public ResponseEntity<ApiResponse<Void>> deleteGoal(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        goalService.deleteGoal(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Goal deleted successfully", null));
    }

    @PostMapping("/{id}/milestones")
    @Operation(summary = "Add a milestone to a goal")
    public ResponseEntity<ApiResponse<MilestoneDto>> addMilestone(
            @PathVariable Long id,
            @Valid @RequestBody MilestoneRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        MilestoneDto created = goalService.addMilestone(userId, id, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Milestone added successfully", created));
    }

    @PutMapping("/{id}/milestones/{milestoneId}")
    @Operation(summary = "Update a milestone")
    public ResponseEntity<ApiResponse<MilestoneDto>> updateMilestone(
            @PathVariable Long id,
            @PathVariable Long milestoneId,
            @Valid @RequestBody MilestoneRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        MilestoneDto updated = goalService.updateMilestone(userId, id, milestoneId, request);
        return ResponseEntity.ok(ApiResponse.success("Milestone updated successfully", updated));
    }

    @PatchMapping("/{id}/milestones/{milestoneId}/toggle")
    @Operation(summary = "Toggle milestone completed status")
    public ResponseEntity<ApiResponse<MilestoneDto>> toggleMilestone(
            @PathVariable Long id,
            @PathVariable Long milestoneId) {
        Long userId = SecurityUtils.getCurrentUserId();
        MilestoneDto updated = goalService.toggleMilestone(userId, id, milestoneId);
        return ResponseEntity.ok(ApiResponse.success("Milestone status updated", updated));
    }

    @DeleteMapping("/{id}/milestones/{milestoneId}")
    @Operation(summary = "Delete a milestone")
    public ResponseEntity<ApiResponse<Void>> deleteMilestone(
            @PathVariable Long id,
            @PathVariable Long milestoneId) {
        Long userId = SecurityUtils.getCurrentUserId();
        goalService.deleteMilestone(userId, id, milestoneId);
        return ResponseEntity.ok(ApiResponse.success("Milestone deleted successfully", null));
    }
}

