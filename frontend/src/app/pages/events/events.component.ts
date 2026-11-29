import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../core/services/event.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { EventItem, EventRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrap">
      <header class="page-top-bar">
        <div>
          <span class="eyebrow">Weekly Schedule</span>
          <h1 class="page-h1">
            Calendar
            <span class="custom-svg-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                <rect x="4" y="6" width="20" height="18" rx="4" fill="#f6f7f9" stroke="#0e0e10" stroke-width="1.8"/>
                <path d="M4 11h20" stroke="#0e0e10" stroke-width="1.8"/>
                <circle cx="14" cy="17" r="3" fill="#f6c026"/>
              </svg>
            </span>
          </h1>
        </div>

        <div class="top-controls">
          <div class="view-toggle-pills">
            <button class="vt-btn" [class.active]="activeView === 'week'" (click)="activeView = 'week'">Week Grid</button>
            <button class="vt-btn" [class.active]="activeView === 'agenda'" (click)="activeView = 'agenda'">Agenda ({{ events.length }})</button>
          </div>
          <button class="tino-black-btn" (click)="openCreateModal()">
            <span class="material-symbols-outlined">add</span>
            <span>Schedule Event</span>
          </button>
        </div>
      </header>

      <!-- 7-COLUMN WEEKLY CALENDAR GRID -->
      <div *ngIf="activeView === 'week'" class="week-grid-7col">
        <div *ngFor="let day of weekDays" class="day-column" [class.today-col]="day.isToday">
          <div class="day-col-head">
            <span class="dc-name">{{ day.name }}</span>
            <span class="dc-num" [class.today-badge]="day.isToday">{{ day.dateNumber }}</span>
          </div>

          <div class="day-events-stack">
            <div *ngFor="let ev of getEventsForDate(day.isoString); let idx = index"
                 class="cal-event-pill"
                 [class.gold-pill]="day.isToday && idx === 0"
                 [class.black-pill]="!day.isToday && idx % 2 === 1"
                 (click)="openEditModal(ev)">
              <span class="ev-time">{{ ev.startTime || 'All day' }}</span>
              <span class="ev-title">{{ ev.title }}</span>
              <span class="ev-loc" *ngIf="ev.location">{{ ev.location }}</span>
            </div>

            <button *ngIf="getEventsForDate(day.isoString).length === 0"
                    class="day-empty-add"
                    (click)="openCreateForDate(day.isoString)">
              + Add
            </button>
          </div>
        </div>
      </div>

      <!-- AGENDA LIST VIEW -->
      <div *ngIf="activeView === 'agenda'" class="agenda-list-wrap">
        <div *ngIf="events.length === 0" class="tino-card agenda-starter" (click)="seedEvent('Focus Sprint', 'Deep work block', '09:00', '10:30')">
          <div>
            <h3 style="margin:0 0 0.25rem;">Deep Focus Sprint</h3>
            <p style="margin:0; font-size:0.84rem; color:#9ca3af;">Tap to schedule your first 90-minute focus block today</p>
          </div>
          <button class="tino-gold-square-btn"><span class="material-symbols-outlined">add</span></button>
        </div>

        <div *ngFor="let e of events; let i = index" class="tino-card agenda-row" [class.dark-card]="i % 2 === 1">
          <div class="ag-left">
            <span class="ag-date">{{ e.eventDate }} {{ e.startTime ? '• ' + e.startTime : '' }}</span>
            <h3 class="tino-card-title">{{ e.title }}</h3>
            <p class="tino-card-sub" *ngIf="e.location">{{ e.location }}</p>
          </div>
          <div class="ag-actions">
            <button class="mini-btn" (click)="openEditModal(e)"><span class="material-symbols-outlined">edit</span></button>
            <button class="mini-btn" (click)="deleteEvent(e.id)"><span class="material-symbols-outlined">delete_outline</span></button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-dialog tino-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Event' : 'Schedule Event' }}</h3>
          <button class="mini-btn" (click)="closeModal()"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form (ngSubmit)="saveEvent()">
          <div class="form-group">
            <label class="form-label">Title *</label>
            <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="Meeting, Deep Focus..." />
          </div>
          <div class="form-group">
            <label class="form-label">Date *</label>
            <input type="date" [(ngModel)]="formEventDate" name="eventDate" required />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Start Time</label>
              <input type="time" [(ngModel)]="formStartTime" name="startTime" />
            </div>
            <div class="form-group">
              <label class="form-label">End Time</label>
              <input type="time" [(ngModel)]="formEndTime" name="endTime" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Location</label>
            <input type="text" [(ngModel)]="formLocation" name="location" placeholder="Workspace, Zoom..." />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            <button type="submit" class="tino-black-btn" [disabled]="!formTitle.trim() || !formEventDate">Save Event</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-wrap { max-width: 1220px; margin: 0 auto; padding: 2.25rem 2.5rem 4rem; background: #ffffff; }
    .page-top-bar { display: flex; justify-content: space-between; align-items: flex-end; gap: 1.5rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .eyebrow { display: block; font-size: 0.85rem; font-weight: 500; color: #9ca3af; margin-bottom: 0.25rem; }
    .page-h1 { font-size: 1.95rem; font-weight: 800; color: #0e0e10; margin: 0; display: flex; align-items: center; gap: 0.5rem; letter-spacing: -0.03em; }
    .custom-svg-badge { display: inline-flex; align-items: center; }
    .top-controls { display: flex; align-items: center; gap: 0.85rem; }
    .view-toggle-pills { display: flex; background: #f6f7f9; padding: 4px; border-radius: 14px; }
    .vt-btn { background: transparent; border: none; padding: 0.45rem 0.9rem; border-radius: 10px; font-size: 0.82rem; font-weight: 600; color: #6b7280; cursor: pointer; }
    .vt-btn.active { background: #0e0e10; color: #ffffff; }

    .week-grid-7col { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.85rem; }
    .day-column { background: #fafaf9; border: 1px solid #f0f0f3; border-radius: 20px; padding: 1rem 0.75rem; min-height: 440px; display: flex; flex-direction: column; gap: 0.85rem; }
    .day-column.today-col { background: #fef9e7; border-color: #f6c026; }
    .day-col-head { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding-bottom: 0.65rem; border-bottom: 1px solid rgba(0,0,0,0.05); }
    .dc-name { font-size: 0.74rem; font-weight: 600; color: #9ca3af; text-transform: uppercase; }
    .dc-num { font-size: 1.05rem; font-weight: 800; color: #0e0e10; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
    .dc-num.today-badge { background: #f6c026; color: #0e0e10; }

    .day-events-stack { display: flex; flex-direction: column; gap: 0.55rem; flex: 1; }
    .cal-event-pill { background: #ffffff; border: 1px solid #ededf0; border-radius: 14px; padding: 0.75rem; cursor: pointer; display: flex; flex-direction: column; gap: 0.2rem; box-shadow: 0 4px 12px rgba(15,23,42,0.04); }
    .cal-event-pill.gold-pill { background: #f6c026; border-color: #f6c026; color: #0e0e10; }
    .cal-event-pill.black-pill { background: #0e0e10; border-color: #0e0e10; color: #ffffff; }
    .ev-time { font-size: 0.68rem; font-weight: 700; opacity: 0.75; }
    .ev-title { font-size: 0.82rem; font-weight: 700; line-height: 1.3; }
    .ev-loc { font-size: 0.7rem; opacity: 0.7; }
    .day-empty-add { margin-top: auto; background: transparent; border: 1px dashed #d4d4d8; border-radius: 12px; padding: 0.5rem; font-size: 0.76rem; font-weight: 600; color: #9ca3af; cursor: pointer; }
    .day-empty-add:hover { border-color: #0e0e10; color: #0e0e10; }

    .agenda-list-wrap { display: flex; flex-direction: column; gap: 1rem; max-width: 820px; }
    .agenda-starter, .agenda-row { display: flex; justify-content: space-between; align-items: center; cursor: pointer; }
    .ag-date { font-size: 0.74rem; font-weight: 700; color: #f6c026; display: block; margin-bottom: 0.2rem; }
    .tino-card-title { font-size: 1rem; font-weight: 700; margin: 0 0 0.2rem; }
    .tino-card-sub { font-size: 0.78rem; color: #9ca3af; margin: 0; }
    .ag-actions { display: flex; gap: 0.25rem; }
    .mini-btn { background: transparent; border: none; color: #9ca3af; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
    .mini-btn:hover { color: #f6c026; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(14,14,16,0.45); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .modal-dialog { width: 100%; max-width: 460px; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .modal-header h3 { margin: 0; font-size: 1.15rem; font-weight: 800; }
    .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }

    @media (max-width: 1024px) { .week-grid-7col { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px) { .week-grid-7col { grid-template-columns: 1fr; } }
  `]
})
export class EventsComponent implements OnInit {
  private eventService = inject(EventService);
  private confirmService = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);

  events: EventItem[] = [];
  activeView: 'agenda' | 'week' = 'week';
  weekDays = this.getWeekDays();

  showModal = false;
  editingId: number | null = null;
  formTitle = '';
  formEventDate = '';
  formStartTime = '';
  formEndTime = '';
  formLocation = '';
  formDescription = '';

  ngOnInit(): void { this.loadEvents(); }

  getWeekDays() {
    const days: { name: string; dateNumber: string; isoString: string; isToday: boolean }[] = [];
    const today = new Date();
    const todayIso = today.toISOString().split('T')[0];
    const currentDay = today.getDay();
    const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
    const monday = new Date(new Date().setDate(diff));
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      days.push({ name: dayNames[i], dateNumber: d.getDate().toString(), isoString: iso, isToday: iso === todayIso });
    }
    return days;
  }

  getEventsForDate(isoString: string): EventItem[] {
    return this.events.filter(e => e.eventDate === isoString);
  }

  loadEvents(): void {
    this.eventService.getEvents().subscribe({
      next: res => {
        this.events = res?.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  seedEvent(title: string, description: string, startTime: string, endTime: string): void {
    const today = new Date().toISOString().split('T')[0];
    this.eventService.createEvent({ title, description, startTime, endTime, eventDate: today, location: 'Workspace' }).subscribe({
      next: res => {
        if (res?.data) this.events.push(res.data);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void { this.openCreateForDate(new Date().toISOString().split('T')[0]); }

  openCreateForDate(isoDate: string): void {
    this.editingId = null;
    this.formTitle = '';
    this.formEventDate = isoDate;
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

  closeModal(): void { this.showModal = false; }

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
        }
      });
    } else {
      this.eventService.createEvent(payload).subscribe({
        next: res => {
          if (res?.data) this.events.push(res.data);
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    }
  }

  deleteEvent(id: number): void {
    this.confirmService.ask({
      title: 'Delete Event?',
      message: 'This event will be removed from your calendar.',
      onConfirm: () => {
        this.eventService.deleteEvent(id).subscribe({
          next: () => {
            this.events = this.events.filter(e => e.id !== id);
            this.cdr.markForCheck();
          }
        });
      }
    });
  }
}
