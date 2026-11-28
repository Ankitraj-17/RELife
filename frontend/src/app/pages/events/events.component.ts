import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../core/services/event.service';
import { EventItem, EventRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relife-page-container">
      <!-- Header with View Mode Switcher -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">Calendar</h1>
          <p class="page-desc">Schedule focus sessions, deadlines, and commitments.</p>
        </div>
        <div class="header-right-actions">
          <!-- View Mode Toggle -->
          <div class="view-toggle-pill">
            <button 
              type="button" 
              class="v-tab" 
              [class.active]="activeView === 'agenda'" 
              (click)="activeView = 'agenda'"
            >
              <span class="material-symbols-outlined">view_agenda</span>
              <span>Agenda</span>
            </button>
            <button 
              type="button" 
              class="v-tab" 
              [class.active]="activeView === 'week'" 
              (click)="activeView = 'week'"
            >
              <span class="material-symbols-outlined">calendar_view_week</span>
              <span>Week</span>
            </button>
          </div>

          <button class="btn btn-primary btn-add-pill" (click)="openCreateModal()">
            <span class="material-symbols-outlined">add</span>
            <span>Schedule Event</span>
          </button>
        </div>
      </header>

      <!-- 4-Stat Metric Ribbon -->
      <section class="metrics-ribbon">
        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">calendar_month</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ events.length }}</span>
            <span class="m-label">Scheduled</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">today</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getTodayCount() }}</span>
            <span class="m-label">Today</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">date_range</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getThisWeekCount() }}</span>
            <span class="m-label">Next 7 Days</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">timer</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getDeepWorkBlocks() }}</span>
            <span class="m-label">Focus Blocks</span>
          </div>
        </div>
      </section>

      <!-- Loading State -->
      <div *ngIf="loading" class="fancy-loading-card card">
        <span class="material-symbols-outlined spin">progress_activity</span>
        <span>Synchronizing calendar...</span>
      </div>

      <!-- Empty State with One-Click Starters -->
      <div *ngIf="!loading && !events.length" class="empty-starter-card card">
        <div class="starter-hero">
          <div class="spark-icon-circle">
            <span class="material-symbols-outlined">event_available</span>
          </div>
          <h2>Your Schedule is Open</h2>
          <p>Protect your cognitive bandwidth by time-blocking deep focus sprints, reviews, and health routines.</p>
        </div>

        <div class="templates-grid">
          <div class="template-item" (click)="seedEvent('Deep Focus Sprint', '90m undisturbed high-velocity focus block', '09:00', '10:30')">
            <div class="t-icon-box terracotta">
              <span class="material-symbols-outlined">timer</span>
            </div>
            <div class="t-text">
              <span class="t-name">Focus Sprint</span>
              <span class="t-sub">9:00 AM - 10:30 AM</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedEvent('Weekly Operating Review', 'Reflect on accomplishments and architect the coming week', '17:00', '18:00')">
            <div class="t-icon-box amber">
              <span class="material-symbols-outlined">checklist</span>
            </div>
            <div class="t-text">
              <span class="t-name">Weekly Review</span>
              <span class="t-sub">5:00 PM - 6:00 PM</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedEvent('Daily Conditioning & Health', 'Physical fitness, mobility, and recovery', '07:30', '08:30')">
            <div class="t-icon-box green">
              <span class="material-symbols-outlined">fitness_center</span>
            </div>
            <div class="t-text">
              <span class="t-name">Physical Training</span>
              <span class="t-sub">7:30 AM - 8:30 AM</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>
        </div>
      </div>

      <!-- 7-DAY WEEK HORIZON VIEW -->
      <div *ngIf="!loading && events.length && activeView === 'week'" class="week-horizon-grid">
        <div *ngFor="let day of getWeekDays()" class="week-day-column card" [class.is-today]="day.isToday">
          <div class="week-day-header">
            <span class="w-day-name">{{ day.name }}</span>
            <span class="w-day-date" [class.today-badge]="day.isToday">{{ day.dateNumber }}</span>
          </div>

          <div class="day-events-stack">
            <div 
              *ngFor="let e of getEventsForDate(day.isoString)" 
              class="horizon-event-chip"
              (click)="openEditModal(e)"
            >
              <div class="chip-accent-bar"></div>
              <div class="chip-info">
                <span class="chip-time" *ngIf="e.startTime">{{ e.startTime }}</span>
                <span class="chip-title">{{ e.title }}</span>
                <span class="chip-loc" *ngIf="e.location">{{ e.location }}</span>
              </div>
            </div>

            <div *ngIf="!getEventsForDate(day.isoString).length" class="empty-day-slot">
              <span class="empty-slot-text">Open</span>
            </div>
          </div>
        </div>
      </div>

      <!-- CHRONOLOGICAL AGENDA VIEW -->
      <div *ngIf="!loading && events.length && activeView === 'agenda'" class="events-timeline-container">
        <div *ngFor="let e of events" class="event-modern-card card">
          <div class="event-date-column">
            <span class="event-day">{{ e.eventDate | date:'d' }}</span>
            <span class="event-month">{{ e.eventDate | date:'MMM' }}</span>
            <span class="event-weekday">{{ e.eventDate | date:'EEE' }}</span>
          </div>

          <div class="event-info-column">
            <div class="event-top-row">
              <h3 class="event-title">{{ e.title }}</h3>
              <div class="event-action-btns">
                <button class="icon-action-btn" (click)="openEditModal(e)" title="Edit Event">
                  <span class="material-symbols-outlined">edit</span>
                </button>
                <button class="icon-action-btn danger" (click)="deleteEvent(e.id)" title="Delete Event">
                  <span class="material-symbols-outlined">delete</span>
                </button>
              </div>
            </div>

            <div class="event-meta-tags">
              <span class="meta-tag time-tag" *ngIf="e.startTime">
                <span class="material-symbols-outlined">schedule</span>
                <span>{{ e.startTime }}<span *ngIf="e.endTime"> - {{ e.endTime }}</span></span>
              </span>
              <span class="meta-tag location-tag" *ngIf="e.location">
                <span class="material-symbols-outlined">location_on</span>
                <span>{{ e.location }}</span>
              </span>
              <span class="meta-tag date-tag">
                <span class="material-symbols-outlined">calendar_today</span>
                <span>{{ e.eventDate | date:'mediumDate' }}</span>
              </span>
            </div>

            <p class="event-description" *ngIf="e.description">{{ e.description }}</p>
          </div>
        </div>
      </div>

      <!-- Add / Edit Modal -->
      <div *ngIf="showModal" class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-head">
            <h3>{{ editingId ? 'Edit Event' : 'Schedule New Event' }}</h3>
            <button class="modal-close-btn" (click)="closeModal()">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form (ngSubmit)="saveEvent()" class="modal-form">
            <div class="form-field">
              <label>Event Title *</label>
              <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="e.g. Deep Work Sprint, Team Demo, Dentist" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Date *</label>
              <input type="date" [(ngModel)]="formEventDate" name="eventDate" required class="input-ctrl" />
            </div>

            <div class="form-row-2">
              <div class="form-field">
                <label>Start Time</label>
                <input type="time" [(ngModel)]="formStartTime" name="startTime" class="input-ctrl" />
              </div>
              <div class="form-field">
                <label>End Time</label>
                <input type="time" [(ngModel)]="formEndTime" name="endTime" class="input-ctrl" />
              </div>
            </div>

            <div class="form-field">
              <label>Location or Meeting Link</label>
              <input type="text" [(ngModel)]="formLocation" name="location" placeholder="e.g. Zoom, Google Meet, Office Room B" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Description & Notes</label>
              <textarea [(ngModel)]="formDescription" name="description" rows="3" placeholder="Context, agenda items, or preparation notes..." class="input-ctrl"></textarea>
            </div>

            <div class="modal-foot">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="!formTitle.trim()">
                {{ editingId ? 'Update Event' : 'Confirm Event' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .relife-page-container {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .brand-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.3rem 0.8rem;
      border-radius: 9999px;
      background: #fef3c7;
      border: 1px solid #fde68a;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #b45309;
      background: #fef3c7;
      border: 1px solid #fde68a;
      margin-bottom: 0.5rem;
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #d97706;
      animation: pulseGlow 2s infinite ease-in-out;
    }

    @keyframes pulseGlow {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.4); opacity: 0.6; }
    }

    .page-title {
      font-size: 1.875rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.025em;
      margin-bottom: 0.25rem;
    }

    .page-desc {
      font-size: 0.9375rem;
      color: #6b7280;
    }

    .btn-add-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem 1.25rem;
      background: #18191b;
      color: #ffffff;
      border: none;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 4px 14px rgba(24, 25, 27, 0.25);
    }
    .btn-add-pill:hover {
      background: #2b2c30;
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(24, 25, 27, 0.35);
    }

    /* 4-Stat Metric Ribbon */
    .metrics-ribbon {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.25rem;
    }
    @media (max-width: 900px) {
      .metrics-ribbon { grid-template-columns: repeat(2, 1fr); }
    }

    .metric-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 18px;
      padding: 1.15rem 1.35rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 2px 10px rgba(0,0,0,0.02);
      transition: transform 0.15s ease, border-color 0.15s ease;
    }
    .metric-card:hover {
      transform: translateY(-2px);
      border-color: #e5e7eb;
    }

    .metric-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    /* View Toggle Pill */
    .header-right-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .view-toggle-pill {
      display: flex;
      background: #f7f3ec;
      border: 1px solid var(--border-medium);
      border-radius: 12px;
      padding: 3px;
    }

    .v-tab {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.45rem 0.85rem;
      border-radius: 9px;
      border: none;
      background: transparent;
      font-size: 0.8125rem;
      font-weight: 700;
      color: #78736a;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .v-tab .material-symbols-outlined {
      font-size: 1.05rem;
    }
    .v-tab.active {
      background: #ffffff;
      color: #18191b;
      box-shadow: 0 2px 6px rgba(24, 25, 27, 0.08);
    }

    /* 7-Day Week Horizon Grid */
    .week-horizon-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.75rem;
      animation: fadeIn 0.25s ease-out;
    }
    @media (max-width: 1024px) {
      .week-horizon-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    @media (max-width: 640px) {
      .week-horizon-grid {
        grid-template-columns: 1fr;
      }
    }

    .week-day-column {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 16px;
      padding: 1rem 0.85rem;
      min-height: 280px;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      box-shadow: 0 2px 8px rgba(24, 25, 27, 0.03);
    }
    .week-day-column.is-today {
      border-color: #ff5833;
      background: #fffdfc;
      box-shadow: 0 0 0 1px #ff5833, 0 8px 20px rgba(255, 88, 51, 0.08);
    }

    .week-day-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 0.65rem;
      border-bottom: 1px solid #efeae2;
    }

    .w-day-name {
      font-size: 0.75rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #78736a;
    }

    .w-day-date {
      font-size: 0.95rem;
      font-weight: 800;
      color: #18191b;
    }
    .w-day-date.today-badge {
      background: #ff5833;
      color: #ffffff;
      padding: 0.15rem 0.45rem;
      border-radius: 6px;
      font-size: 0.8125rem;
    }

    .day-events-stack {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      flex: 1;
    }

    .horizon-event-chip {
      display: flex;
      background: var(--bg-app);
      border: 1px solid var(--border-medium);
      border-radius: 10px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.15s ease;
      text-align: left;
    }
    .horizon-event-chip:hover {
      background: #ffffff;
      border-color: #d4cbc0;
      transform: translateY(-1px);
      box-shadow: 0 4px 10px rgba(24, 25, 27, 0.06);
    }

    .chip-accent-bar {
      width: 4px;
      background: #d9822b;
      flex-shrink: 0;
    }
    .week-day-column.is-today .chip-accent-bar {
      background: #ff5833;
    }

    .chip-info {
      padding: 0.5rem 0.65rem;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      min-width: 0;
    }

    .chip-time {
      font-size: 0.6875rem;
      font-weight: 700;
      color: #78736a;
    }

    .chip-title {
      font-size: 0.8125rem;
      font-weight: 750;
      color: #18191b;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .chip-loc {
      font-size: 0.6875rem;
      color: #948e83;
    }

    .empty-day-slot {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1;
      border: 1px dashed var(--border-medium);
      border-radius: 10px;
      min-height: 60px;
    }
    .empty-slot-text {
      font-size: 0.6875rem;
      color: #b5ad9e;
      font-weight: 600;
    }

    /* Metric Icon Boxes - Balanced Harmony */
    .metric-icon-box.amber { background: #fef6ec; color: #d9822b; }
    .metric-icon-box.green { background: #ecf7f1; color: #1d7c54; }
    .metric-icon-box.slate { background: #f7f3ec; color: #18191b; }
    .metric-icon-box.terracotta { background: #fff1ed; color: #ff5833; }
    .t-icon-box.terracotta { background: #fff1ed; color: #ff5833; }
    .t-icon-box.amber { background: #fef6ec; color: #d9822b; }
    .t-icon-box.green { background: #ecf7f1; color: #1d7c54; }
    .metric-icon-box .material-symbols-outlined { font-size: 22px; }

    .metric-data {
      display: flex;
      flex-direction: column;
    }
    .m-val {
      font-size: 1.45rem;
      font-weight: 800;
      color: #111827;
      line-height: 1.1;
    }
    .m-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 0.15rem;
    }

    /* Loading Card */
    .fancy-loading-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 20px;
      padding: 3.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      color: #6b7280;
      font-size: 0.95rem;
    }
    .spin {
      font-size: 28px;
      color: #d97706;
      animation: spinAnim 1s linear infinite;
    }
    @keyframes spinAnim {
      to { transform: rotate(360deg); }
    }

    /* Empty State */
    .empty-starter-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 24px;
      padding: 2.75rem 2rem;
      box-shadow: 0 4px 25px rgba(0,0,0,0.03);
      text-align: center;
    }
    .starter-hero {
      max-width: 480px;
      margin: 0 auto 2.25rem;
    }
    .spark-icon-circle {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      color: var(--text-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.25rem;
    }
    .spark-icon-circle .material-symbols-outlined { font-size: 26px; }
    .starter-hero h2 {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
    .starter-hero p {
      font-size: 0.875rem;
      color: var(--text-secondary);
      line-height: 1.5;
    }

    .templates-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      max-width: 820px;
      margin: 0 auto;
    }
    @media (max-width: 768px) {
      .templates-grid { grid-template-columns: 1fr; }
    }
    .template-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 1rem 1.15rem;
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-md);
      cursor: pointer;
      text-align: left;
      transition: all 0.15s ease;
    }
    .template-item:hover {
      background: var(--bg-surface-hover);
      border-color: var(--border-bright);
      transform: translateY(-1px);
    }
    .t-icon-box {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      color: var(--text-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .t-icon-box .material-symbols-outlined { font-size: 20px; }
    .t-text { flex: 1; min-width: 0; }
    .t-name { display: block; font-size: 0.875rem; font-weight: 700; color: var(--text-primary); }
    .t-sub { font-size: 0.75rem; color: var(--text-muted); }
    .t-add { color: var(--text-secondary); font-size: 20px; }

    /* Timeline Container */
    .events-timeline-container {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .event-modern-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 18px;
      padding: 1.35rem 1.5rem;
      display: flex;
      gap: 1.5rem;
      align-items: center;
      box-shadow: 0 2px 12px rgba(0,0,0,0.02);
      transition: all 0.15s ease;
    }
    .event-modern-card:hover {
      border-color: #e5e7eb;
      box-shadow: 0 8px 24px -4px rgba(0,0,0,0.05);
      transform: translateY(-1px);
    }

    .event-date-column {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 62px;
      height: 72px;
      background: #f9fafb;
      border: 1px solid #f0f0f0;
      border-radius: 14px;
      flex-shrink: 0;
    }
    .event-day {
      font-size: 1.4rem;
      font-weight: 900;
      color: #111827;
      line-height: 1;
    }
    .event-month {
      font-size: 0.6875rem;
      font-weight: 800;
      color: #d97706;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-top: 0.2rem;
    }
    .event-weekday {
      font-size: 0.625rem;
      font-weight: 600;
      color: #9ca3af;
      text-transform: uppercase;
    }

    .event-info-column {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .event-top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .event-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: #111827;
    }

    .event-action-btns {
      display: flex;
      gap: 0.35rem;
    }
    .icon-action-btn {
      background: transparent;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .icon-action-btn:hover {
      background: #f9fafb;
      color: #111827;
      border-color: #d1d5db;
    }
    .icon-action-btn.danger:hover {
      background: #fee2e2;
      color: #ef4444;
      border-color: #fca5a5;
    }
    .icon-action-btn .material-symbols-outlined { font-size: 16px; }

    .event-meta-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .meta-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.2rem 0.6rem;
      border-radius: 9999px;
      background: #f9fafb;
      color: #4b5563;
      border: 1px solid #f0f0f0;
    }
    .meta-tag .material-symbols-outlined { font-size: 14px; color: #6b7280; }
    .meta-tag.time-tag { background: var(--bg-surface-hover); color: var(--text-secondary); border-color: var(--border-medium); }
    .meta-tag.time-tag .material-symbols-outlined { color: var(--text-secondary); }

    .event-description {
      font-size: 0.85rem;
      color: #6b7280;
      line-height: 1.4;
    }

    /* Modal Backdrop */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(17, 24, 39, 0.4);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .modal-card {
      background: #ffffff;
      border-radius: 24px;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
      border: 1px solid #f0f0f0;
      overflow: hidden;
      animation: modalSlide 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes modalSlide {
      from { transform: translateY(12px) scale(0.97); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 1.75rem;
      border-bottom: 1px solid #f0f0f0;
    }
    .modal-head h3 {
      font-size: 1.15rem;
      font-weight: 800;
      color: #111827;
    }
    .modal-close-btn {
      background: transparent;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0.25rem;
      border-radius: 6px;
    }
    .modal-close-btn:hover { color: #111827; background: #f3f4f6; }

    .modal-form {
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .form-field label {
      font-size: 0.8125rem;
      font-weight: 700;
      color: #374151;
    }
    .input-ctrl {
      padding: 0.75rem 1rem;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      font-size: 0.875rem;
      color: #111827;
      font-family: inherit;
      transition: all 0.15s ease;
    }
    .input-ctrl:focus {
      outline: none;
      background: #ffffff;
      border-color: #111111;
      box-shadow: 0 0 0 2px rgba(17, 17, 17, 0.08);
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .modal-foot {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 0.75rem;
      border-top: 1px solid #f0f0f0;
    }
    .btn {
      padding: 0.65rem 1.25rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.15s ease;
    }
    .btn-secondary {
      background: #f3f4f6;
      color: #4b5563;
    }
    .btn-secondary:hover { background: #e5e7eb; color: #111827; }
    .btn-primary {
      background: #18191b;
      color: #ffffff;
      box-shadow: 0 4px 14px rgba(24, 25, 27, 0.2);
    }
    .btn-primary:hover:not(:disabled) { background: #2b2c30; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class EventsComponent implements OnInit {
  private eventService = inject(EventService);
  private cdr = inject(ChangeDetectorRef);

  events: EventItem[] = [];
  loading = false;
  activeView: 'agenda' | 'week' = 'agenda';

  showModal = false;
  editingId: number | null = null;
  formTitle = '';
  formEventDate = '';
  formStartTime = '';
  formEndTime = '';
  formLocation = '';
  formDescription = '';

  getWeekDays(): { name: string; dateNumber: string; isoString: string; isToday: boolean }[] {
    const days: { name: string; dateNumber: string; isoString: string; isToday: boolean }[] = [];
    const today = new Date();
    const todayIso = today.toISOString().split('T')[0];
    
    // Find Monday of the current week
    const currentDay = today.getDay(); // 0 is Sun, 1 is Mon...
    const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      days.push({
        name: dayNames[i],
        dateNumber: d.getDate().toString(),
        isoString: iso,
        isToday: iso === todayIso
      });
    }
    return days;
  }

  getEventsForDate(isoString: string): EventItem[] {
    return this.events.filter(e => e.eventDate === isoString);
  }

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.eventService.getEvents().subscribe({
      next: res => {
        this.events = res?.data || [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });

    // Fallback safety to ensure never stuck
    setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.cdr.markForCheck();
      }
    }, 1500);
  }

  getTodayCount(): number {
    const today = new Date().toISOString().split('T')[0];
    return this.events.filter(e => e.eventDate === today).length;
  }

  getThisWeekCount(): number {
    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(now.getDate() + 7);
    const nowStr = now.toISOString().split('T')[0];
    const nextWeekStr = nextWeek.toISOString().split('T')[0];
    return this.events.filter(e => e.eventDate >= nowStr && e.eventDate <= nextWeekStr).length;
  }

  getDeepWorkBlocks(): number {
    return this.events.filter(e => 
      e.title.toLowerCase().includes('deep') || 
      e.title.toLowerCase().includes('focus') || 
      e.title.toLowerCase().includes('sprint')
    ).length;
  }

  seedEvent(title: string, description: string, startTime: string, endTime: string): void {
    const today = new Date().toISOString().split('T')[0];
    const payload: EventRequest = {
      title,
      description,
      startTime,
      endTime,
      eventDate: today,
      location: 'Workspace'
    };

    this.eventService.createEvent(payload).subscribe({
      next: res => {
        if (res?.data) {
          this.events.push(res.data);
          this.cdr.markForCheck();
        }
      },
      error: () => {
        // Optimistic local fallback
        const mock: EventItem = {
          id: Date.now(),
          title,
          description,
          startTime,
          endTime,
          eventDate: today,
          location: 'Workspace',
          createdAt: new Date().toISOString()
        };
        this.events.push(mock);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.formTitle = '';
    this.formEventDate = new Date().toISOString().split('T')[0];
    this.formStartTime = '';
    this.formEndTime = '';
    this.formLocation = '';
    this.formDescription = '';
    this.showModal = true;
  }

  openEditModal(e: EventItem): void {
    this.editingId = e.id;
    this.formTitle = e.title;
    this.formEventDate = e.eventDate;
    this.formStartTime = e.startTime || '';
    this.formEndTime = e.endTime || '';
    this.formLocation = e.location || '';
    this.formDescription = e.description || '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveEvent(): void {
    const payload: EventRequest = {
      title: this.formTitle.trim(),
      eventDate: this.formEventDate,
      startTime: this.formStartTime || undefined,
      endTime: this.formEndTime || undefined,
      location: this.formLocation.trim() || undefined,
      description: this.formDescription.trim() || undefined
    };

    if (this.editingId) {
      this.eventService.updateEvent(this.editingId, payload).subscribe({
        next: res => {
          const idx = this.events.findIndex(e => e.id === this.editingId);
          if (idx !== -1 && res?.data) this.events[idx] = res.data;
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    } else {
      this.eventService.createEvent(payload).subscribe({
        next: res => {
          if (res?.data) this.events.push(res.data);
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    }
  }

  deleteEvent(id: number): void {
    if (!confirm('Are you sure you want to delete this event?')) return;
    this.eventService.deleteEvent(id).subscribe({
      next: () => {
        this.events = this.events.filter(e => e.id !== id);
        this.cdr.markForCheck();
      },
      error: () => {
        this.events = this.events.filter(e => e.id !== id);
        this.cdr.markForCheck();
      }
    });
  }
}
