package com.relife.habit.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class HabitLogRequest {

    @NotNull(message = "Date is required")
    private LocalDate date;

    private boolean done = true;

    public HabitLogRequest() {
    }

    public HabitLogRequest(LocalDate date, boolean done) {
        this.date = date;
        this.done = done;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public boolean isDone() {
        return done;
    }

    public void setDone(boolean done) {
        this.done = done;
    }
}

