package com.relife.task.repository;

import com.relife.task.entity.Priority;
import com.relife.task.entity.Task;
import com.relife.task.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserIdOrderByDueDateAscCreatedAtDesc(Long userId);

    Optional<Task> findByIdAndUserId(Long id, Long userId);

    long countByUserIdAndStatus(Long userId, TaskStatus status);

    List<Task> findByUserIdAndDueDateAndStatus(Long userId, LocalDate dueDate, TaskStatus status);

    @Query("SELECT t FROM Task t WHERE t.userId = :userId AND t.status = :status AND t.dueDate < :date")
    List<Task> findOverdueTasks(@Param("userId") Long userId,
                               @Param("status") TaskStatus status,
                               @Param("date") LocalDate date);

    @Query("SELECT t FROM Task t WHERE t.userId = :userId AND (" +
            "(:status IS NULL OR t.status = :status) AND " +
            "(:priority IS NULL OR t.priority = :priority) AND " +
            "(:category IS NULL OR LOWER(t.category) = LOWER(:category)) AND " +
            "(:dueDate IS NULL OR t.dueDate = :dueDate)) ORDER BY t.dueDate ASC, t.createdAt DESC")
    List<Task> findTasksWithFilters(@Param("userId") Long userId,
                                   @Param("status") TaskStatus status,
                                   @Param("priority") Priority priority,
                                   @Param("category") String category,
                                   @Param("dueDate") LocalDate dueDate);
}

