package com.relife.habit.dto;

import com.relife.habit.entity.HabitLog;

import java.time.LocalDate;

public class HabitLogDto {
    private Long id;
    private Long habitId;
    private LocalDate logDate;
    private boolean done;

    public HabitLogDto() {
    }

    public static HabitLogDto fromEntity(HabitLog log) {
        HabitLogDto dto = new HabitLogDto();
        dto.setId(log.getId());
        dto.setHabitId(log.getHabitId());
        dto.setLogDate(log.getLogDate());
        dto.setDone(log.isDone());
        return dto;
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

