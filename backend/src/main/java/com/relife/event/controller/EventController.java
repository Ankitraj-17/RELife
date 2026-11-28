package com.relife.event.controller;

import com.relife.common.ApiResponse;
import com.relife.common.SecurityUtils;
import com.relife.event.dto.EventDto;
import com.relife.event.dto.EventRequest;
import com.relife.event.service.EventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@Tag(name = "Calendar & Events", description = "Endpoints for managing schedule and calendar events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    @Operation(summary = "Create a new event")
    public ResponseEntity<ApiResponse<EventDto>> createEvent(@Valid @RequestBody EventRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        EventDto created = eventService.createEvent(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Event created successfully", created));
    }

    @GetMapping
    @Operation(summary = "Get user events, optionally filtered by date range (daily, weekly, monthly views)")
    public ResponseEntity<ApiResponse<List<EventDto>>> getEvents(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<EventDto> events = eventService.getEvents(userId, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(events));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get event by ID")
    public ResponseEntity<ApiResponse<EventDto>> getEventById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        EventDto event = eventService.getEventById(userId, id);
        return ResponseEntity.ok(ApiResponse.success(event));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing event")
    public ResponseEntity<ApiResponse<EventDto>> updateEvent(
            @PathVariable Long id,
            @Valid @RequestBody EventRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        EventDto updated = eventService.updateEvent(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Event updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an event")
    public ResponseEntity<ApiResponse<Void>> deleteEvent(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        eventService.deleteEvent(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Event deleted successfully", null));
    }
}

