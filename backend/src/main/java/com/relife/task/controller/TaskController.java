package com.relife.task.controller;

import com.relife.common.ApiResponse;
import com.relife.common.SecurityUtils;
import com.relife.task.dto.TaskDto;
import com.relife.task.dto.TaskRequest;
import com.relife.task.entity.Priority;
import com.relife.task.entity.TaskStatus;
import com.relife.task.service.TaskService;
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
@RequestMapping("/api/tasks")
@Tag(name = "Tasks", description = "Endpoints for managing personal tasks and priorities")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @Operation(summary = "Create a new task")
    public ResponseEntity<ApiResponse<TaskDto>> createTask(@Valid @RequestBody TaskRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        TaskDto created = taskService.createTask(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Task created successfully", created));
    }

    @GetMapping
    @Operation(summary = "Get user tasks with optional filtering")
    public ResponseEntity<ApiResponse<List<TaskDto>>> getTasks(
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueDate,
            @RequestParam(required = false) Boolean overdue) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<TaskDto> tasks = taskService.getTasks(userId, status, priority, category, dueDate, overdue);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a task by ID")
    public ResponseEntity<ApiResponse<TaskDto>> getTaskById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        TaskDto task = taskService.getTaskById(userId, id);
        return ResponseEntity.ok(ApiResponse.success(task));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing task")
    public ResponseEntity<ApiResponse<TaskDto>> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        TaskDto updated = taskService.updateTask(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Task updated successfully", updated));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Mark task completed or pending")
    public ResponseEntity<ApiResponse<TaskDto>> updateTaskStatus(
            @PathVariable Long id,
            @RequestParam boolean completed) {
        Long userId = SecurityUtils.getCurrentUserId();
        TaskDto updated = taskService.setTaskStatus(userId, id, completed);
        return ResponseEntity.ok(ApiResponse.success("Task status updated", updated));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a task")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        taskService.deleteTask(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Task deleted successfully", null));
    }
}

