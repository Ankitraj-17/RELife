package com.relife.habit.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "habit_logs", uniqueConstraints = {
        @UniqueConstraint(name = "uk_habit_date", columnNames = {"habit_id", "log_date"})
}, indexes = {
        @Index(name = "idx_habit_logs_habit_id", columnList = "habit_id"),
        @Index(name = "idx_habit_logs_date", columnList = "log_date")
})
public class HabitLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "habit_id", nullable = false)
    private Long habitId;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(nullable = false)
    private boolean done = true;

    public HabitLog() {
    }

    public HabitLog(Long habitId, LocalDate logDate, boolean done) {
        this.habitId = habitId;
        this.logDate = logDate;
        this.done = done;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getHabitId() {
        return habitId;
    }

    public void setHabitId(Long habitId) {
        this.habitId = habitId;
    }

    public LocalDate getLogDate() {
        return logDate;
    }

    public void setLogDate(LocalDate logDate) {
        this.logDate = logDate;
    }

    public boolean isDone() {
        return done;
    }

    public void setDone(boolean done) {
        this.done = done;
    }
}

