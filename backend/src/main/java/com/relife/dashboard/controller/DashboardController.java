package com.relife.dashboard.controller;

import com.relife.common.ApiResponse;
import com.relife.common.SecurityUtils;
import com.relife.dashboard.dto.DashboardDto;
import com.relife.dashboard.dto.SimpleSearchDto;
import com.relife.dashboard.dto.WeeklyReportDto;
import com.relife.dashboard.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard", description = "Endpoints for central dashboard summary and global quick search")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    @Operation(summary = "Get user dashboard summary (tasks, events, habits, spending, counts)")
    public ResponseEntity<ApiResponse<DashboardDto>> getDashboardSummary() {
        Long userId = SecurityUtils.getCurrentUserId();
        DashboardDto dashboard = dashboardService.getDashboardSummary(userId);
        return ResponseEntity.ok(ApiResponse.success(dashboard));
    }

    @GetMapping("/search")
    @Operation(summary = "Simple global search across tasks, notes, events, and goals")
    public ResponseEntity<ApiResponse<SimpleSearchDto>> search(@RequestParam String q) {
        Long userId = SecurityUtils.getCurrentUserId();
        SimpleSearchDto searchResults = dashboardService.searchAll(userId, q);
        return ResponseEntity.ok(ApiResponse.success(searchResults));
    }

    @GetMapping("/weekly-report")
    @Operation(summary = "Get weekly summary report across tasks, habits, events, expenses, goals, and notes")
    public ResponseEntity<ApiResponse<WeeklyReportDto>> getWeeklyReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        Long userId = SecurityUtils.getCurrentUserId();
        WeeklyReportDto report = dashboardService.getWeeklyReport(userId, weekStart);
        return ResponseEntity.ok(ApiResponse.success(report));
    }
}

