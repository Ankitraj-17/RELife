package com.relife.goal.dto;

import com.relife.goal.entity.Milestone;

import java.time.Instant;

public class MilestoneDto {
    private Long id;
    private Long goalId;
    private String title;
    private boolean completed;
    private Instant completedAt;
    private Instant createdAt;

    public MilestoneDto() {
    }

    public static MilestoneDto fromEntity(Milestone milestone) {
        MilestoneDto dto = new MilestoneDto();
        dto.setId(milestone.getId());
        dto.setGoalId(milestone.getGoalId());
        dto.setTitle(milestone.getTitle());
        dto.setCompleted(milestone.isCompleted());
        dto.setCompletedAt(milestone.getCompletedAt());
        dto.setCreatedAt(milestone.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getGoalId() {
        return goalId;
    }

    public void setGoalId(Long goalId) {
        this.goalId = goalId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(Instant completedAt) {
        this.completedAt = completedAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}

