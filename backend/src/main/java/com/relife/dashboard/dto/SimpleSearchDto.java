package com.relife.dashboard.dto;

import com.relife.event.dto.EventDto;
import com.relife.goal.dto.GoalDto;
import com.relife.note.dto.NoteDto;
import com.relife.task.dto.TaskDto;

import java.util.ArrayList;
import java.util.List;

public class SimpleSearchDto {
    private String query;
    private List<TaskDto> tasks = new ArrayList<>();
    private List<NoteDto> notes = new ArrayList<>();
    private List<EventDto> events = new ArrayList<>();
    private List<GoalDto> goals = new ArrayList<>();

    public SimpleSearchDto() {
    }

    public SimpleSearchDto(String query) {
        this.query = query;
    }

    public String getQuery() {
        return query;
    }

    public void setQuery(String query) {
        this.query = query;
    }

    public List<TaskDto> getTasks() {
        return tasks;
    }

    public void setTasks(List<TaskDto> tasks) {
        this.tasks = tasks;
    }

    public List<NoteDto> getNotes() {
        return notes;
    }

    public void setNotes(List<NoteDto> notes) {
        this.notes = notes;
    }

    public List<EventDto> getEvents() {
        return events;
    }

    public void setEvents(List<EventDto> events) {
        this.events = events;
    }

    public List<GoalDto> getGoals() {
        return goals;
    }

    public void setGoals(List<GoalDto> goals) {
        this.goals = goals;
    }
}

