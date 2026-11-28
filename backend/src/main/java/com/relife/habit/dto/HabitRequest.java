package com.relife.habit.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class HabitRequest {

    @NotBlank(message = "Habit name is required")
    @Size(max = 150, message = "Habit name must not exceed 150 characters")
    private String name;

    @Size(max = 50, message = "Frequency must not exceed 50 characters")
    private String frequency = "DAILY";

    public HabitRequest() {
    }

    public HabitRequest(String name, String frequency) {
        this.name = name;
        this.frequency = frequency;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getFrequency() {
        return frequency;
    }

    public void setFrequency(String frequency) {
        this.frequency = frequency;
    }
}

