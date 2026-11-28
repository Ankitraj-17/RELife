package com.relife.habit.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "habits", indexes = {
        @Index(name = "idx_habit_user_id", columnList = "user_id")
})
public class Habit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 50)
    private String frequency = "DAILY"; // "DAILY", or comma-separated weekdays

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Habit() {
    }

    public Habit(Long userId, String name, String frequency) {
        this.userId = userId;
        this.name = name;
        this.frequency = (frequency != null && !frequency.isBlank()) ? frequency : "DAILY";
        this.createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}

