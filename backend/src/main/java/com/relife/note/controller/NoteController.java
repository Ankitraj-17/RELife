package com.relife.note.controller;

import com.relife.common.ApiResponse;
import com.relife.common.SecurityUtils;
import com.relife.note.dto.NoteDto;
import com.relife.note.dto.NoteRequest;
import com.relife.note.service.NoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
@Tag(name = "Notes", description = "Endpoints for personal note taking with tags, search, and pinning")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @PostMapping
    @Operation(summary = "Create a new note")
    public ResponseEntity<ApiResponse<NoteDto>> createNote(@Valid @RequestBody NoteRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        NoteDto created = noteService.createNote(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Note created successfully", created));
    }

    @GetMapping
    @Operation(summary = "Get user notes, optionally search by keyword or filter by tag")
    public ResponseEntity<ApiResponse<List<NoteDto>>> getNotes(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String tag) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<NoteDto> notes = noteService.getNotes(userId, q, tag);
        return ResponseEntity.ok(ApiResponse.success(notes));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get note by ID")
    public ResponseEntity<ApiResponse<NoteDto>> getNoteById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        NoteDto note = noteService.getNoteById(userId, id);
        return ResponseEntity.ok(ApiResponse.success(note));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing note")
    public ResponseEntity<ApiResponse<NoteDto>> updateNote(
            @PathVariable Long id,
            @Valid @RequestBody NoteRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        NoteDto updated = noteService.updateNote(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Note updated successfully", updated));
    }

    @PatchMapping("/{id}/pin")
    @Operation(summary = "Toggle pinned status for a note")
    public ResponseEntity<ApiResponse<NoteDto>> togglePin(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        NoteDto updated = noteService.togglePin(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Note pin status updated", updated));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a note")
    public ResponseEntity<ApiResponse<Void>> deleteNote(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        noteService.deleteNote(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Note deleted successfully", null));
    }
}

