package com.relife.goal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class MilestoneRequest {

    @NotBlank(message = "Milestone title is required")
    @Size(max = 200, message = "Milestone title must not exceed 200 characters")
    private String title;

    private Boolean completed;

    public MilestoneRequest() {
    }

    public MilestoneRequest(String title, Boolean completed) {
        this.title = title;
        this.completed = completed;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }
}

