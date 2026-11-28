package com.relife.goal.dto;

import com.relife.goal.entity.Goal;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class GoalDto {
    private Long id;
    private String title;
    private String description;
    private LocalDate targetDate;
    private int totalMilestones;
    private int completedMilestones;
    private double progressPercentage;
    private List<MilestoneDto> milestones = new ArrayList<>();
    private Instant createdAt;

    public GoalDto() {
    }

    public static GoalDto fromEntity(Goal goal, List<MilestoneDto> milestones) {
        GoalDto dto = new GoalDto();
        dto.setId(goal.getId());
        dto.setTitle(goal.getTitle());
        dto.setDescription(goal.getDescription());
        dto.setTargetDate(goal.getTargetDate());
        dto.setCreatedAt(goal.getCreatedAt());
        dto.setMilestones(milestones);

        int total = milestones.size();
        int completed = (int) milestones.stream().filter(m -> m.isCompleted()).count();
        dto.setTotalMilestones(total);
        dto.setCompletedMilestones(completed);
        dto.setProgressPercentage(total > 0 ? Math.round(((double) completed / total) * 100.0) : 0.0);

        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getTargetDate() {
        return targetDate;
    }

    public void setTargetDate(LocalDate targetDate) {
        this.targetDate = targetDate;
    }

    public int getTotalMilestones() {
        return totalMilestones;
    }

    public void setTotalMilestones(int totalMilestones) {
        this.totalMilestones = totalMilestones;
    }

    public int getCompletedMilestones() {
        return completedMilestones;
    }

    public void setCompletedMilestones(int completedMilestones) {
        this.completedMilestones = completedMilestones;
    }

    public double getProgressPercentage() {
        return progressPercentage;
    }

    public void setProgressPercentage(double progressPercentage) {
        this.progressPercentage = progressPercentage;
    }

    public List<MilestoneDto> getMilestones() {
        return milestones;
    }

    public void setMilestones(List<MilestoneDto> milestones) {
        this.milestones = milestones;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}

