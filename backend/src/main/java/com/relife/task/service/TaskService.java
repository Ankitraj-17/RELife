package com.relife.task.service;

import com.relife.common.ResourceNotFoundException;
import com.relife.task.dto.TaskDto;
import com.relife.task.dto.TaskRequest;
import com.relife.task.entity.Priority;
import com.relife.task.entity.Task;
import com.relife.task.entity.TaskStatus;
import com.relife.task.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional
    public TaskDto createTask(Long userId, TaskRequest request) {
        Task task = new Task(
                userId,
                request.getTitle().trim(),
                request.getDescription(),
                request.getCategory(),
                request.getPriority(),
                request.getDueDate(),
                request.getRecurrence()
        );
        Task saved = taskRepository.save(task);
        return TaskDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<TaskDto> getTasks(Long userId, TaskStatus status, Priority priority, String category, LocalDate dueDate, Boolean overdue) {
        if (Boolean.TRUE.equals(overdue)) {
            LocalDate today = LocalDate.now();
            return taskRepository.findByUserIdOrderByDueDateAscCreatedAtDesc(userId)
                    .stream()
                    .filter(t -> t.getStatus() == TaskStatus.PENDING && t.getDueDate() != null && t.getDueDate().isBefore(today))
                    .map(TaskDto::fromEntity)
                    .collect(Collectors.toList());
        }

        List<Task> all = taskRepository.findByUserIdOrderByDueDateAscCreatedAtDesc(userId);
        return all.stream()
                .filter(t -> status == null || t.getStatus() == status)
                .filter(t -> priority == null || t.getPriority() == priority)
                .filter(t -> category == null || category.isBlank() || (t.getCategory() != null && t.getCategory().equalsIgnoreCase(category.trim())))
                .filter(t -> dueDate == null || (t.getDueDate() != null && t.getDueDate().equals(dueDate)))
                .map(TaskDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TaskDto getTaskById(Long userId, Long taskId) {
        Task task = getTaskEntity(userId, taskId);
        return TaskDto.fromEntity(task);
    }

    @Transactional
    public TaskDto updateTask(Long userId, Long taskId, TaskRequest request) {
        Task task = getTaskEntity(userId, taskId);
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        if (request.getCategory() != null) {
            task.setCategory(request.getCategory().trim());
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        task.setDueDate(request.getDueDate());
        if (request.getRecurrence() != null) {
            task.setRecurrence(request.getRecurrence());
        }

        Task updated = taskRepository.save(task);
        return TaskDto.fromEntity(updated);
    }

    @Transactional
    public TaskDto setTaskStatus(Long userId, Long taskId, boolean completed) {
        Task task = getTaskEntity(userId, taskId);
        task.setStatus(completed ? TaskStatus.COMPLETED : TaskStatus.PENDING);
        Task updated = taskRepository.save(task);
        return TaskDto.fromEntity(updated);
    }

    @Transactional
    public void deleteTask(Long userId, Long taskId) {
        Task task = getTaskEntity(userId, taskId);
        taskRepository.delete(task);
    }

    public Task getTaskEntity(Long userId, Long taskId) {
        return taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
    }
}

