package com.relife.habit.dto;

import java.time.Instant;

public class HabitDto {
    private Long id;
    private String name;
    private String frequency;
    private int currentStreak;
    private int longestStreak;
    private boolean completedToday;
    private Instant createdAt;

    public HabitDto() {
    }

    public HabitDto(Long id, String name, String frequency, int currentStreak, int longestStreak, boolean completedToday, Instant createdAt) {
        this.id = id;
        this.name = name;
        this.frequency = frequency;
        this.currentStreak = currentStreak;
        this.longestStreak = longestStreak;
        this.completedToday = completedToday;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public int getCurrentStreak() {
        return currentStreak;
    }

    public void setCurrentStreak(int currentStreak) {
        this.currentStreak = currentStreak;
    }

    public int getLongestStreak() {
        return longestStreak;
    }

    public void setLongestStreak(int longestStreak) {
        this.longestStreak = longestStreak;
    }

    public boolean isCompletedToday() {
        return completedToday;
    }

    public void setCompletedToday(boolean completedToday) {
        this.completedToday = completedToday;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}

