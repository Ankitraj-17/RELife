package com.relife.note.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class NoteRequest {

    @NotBlank(message = "Note title is required")
    @Size(max = 200, message = "Note title must not exceed 200 characters")
    private String title;

    private String body;

    @Size(max = 200, message = "Tags must not exceed 200 characters")
    private String tags;

    private boolean pinned = false;

    public NoteRequest() {
    }

    public NoteRequest(String title, String body, String tags, boolean pinned) {
        this.title = title;
        this.body = body;
        this.tags = tags;
        this.pinned = pinned;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
    }

    public boolean isPinned() {
        return pinned;
    }

    public void setPinned(boolean pinned) {
        this.pinned = pinned;
    }
}

