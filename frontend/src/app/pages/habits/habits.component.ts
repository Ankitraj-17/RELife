import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HabitService } from '../../core/services/habit.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { Habit } from '../../core/models/api.models';

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrap">
      <!-- Header -->
      <header class="page-top-bar">
        <div>
          <span class="eyebrow">Daily Ritual Matrix</span>
          <h1 class="page-h1">
            Habits
            <span class="custom-svg-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                <circle cx="14" cy="14" r="10" fill="#f6c026" stroke="#0e0e10" stroke-width="1.8"/>
                <path d="M10 14.5l3 3 5.5-6" stroke="#0e0e10" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          </h1>
        </div>
        <div class="top-controls">
          <div class="search-pill-inline">
            <span class="material-symbols-outlined">search</span>
            <input type="text" [(ngModel)]="searchQuery" placeholder="Search habits..." />
          </div>
          <button class="tino-black-btn" (click)="openCreateModal()">
            <span class="material-symbols-outlined">add</span>
            <span>New Habit</span>
          </button>
        </div>
      </header>

      <!-- 3-Card Summary Strip (White + Jet Black + Warm Gold) -->
      <div class="habit-summary-3col">
        <!-- Card 1: Completion Ring (White) -->
        <div class="tino-card summary-card ring-summary">
          <div class="ring-mini-wrap">
            <svg viewBox="0 0 80 80" class="ring-svg">
              <circle class="r-track" cx="40" cy="40" r="32"></circle>
              <circle
                class="r-fill"
                cx="40"
                cy="40"
                r="32"
                [style.stroke-dasharray]="201"
                [style.stroke-dashoffset]="201 - (201 * getVelocityPercentage()) / 100"
              ></circle>
            </svg>
            <span class="ring-pct">{{ getVelocityPercentage() }}%</span>
          </div>
          <div>
            <span class="sum-eyebrow">TODAY'S PROGRESS</span>
            <h3 class="sum-val">{{ getCompletedTodayCount() }} / {{ habits.length }}</h3>
            <p class="sum-sub">Rituals checked today</p>
          </div>
        </div>

        <!-- Card 2: Top Streak (Jet Black) -->
        <div class="tino-card dark-card summary-card">
          <div class="sum-head-row">
            <span class="sum-eyebrow dark">MOMENTUM & STREAK</span>
            <span class="custom-flame-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                <path d="M12 2c1.5 3.5 5 5.5 5 10a5 5 0 11-10 0c0-2.2 1-4.2 2.4-5.7.2 1.7 1.3 2.7 2.6 2.7-0.5-2.3-0.3-4.6 0-7z" fill="#f6c026"/>
              </svg>
            </span>
          </div>
          <h3 class="sum-val dark">{{ getMaxStreak() }} days</h3>
          <p class="sum-sub dark">{{ habits.length }} active routines tracked</p>
        </div>

        <!-- Card 3: Next Unchecked / Spotlight (Warm Gold) -->
        <div class="tino-gold-card summary-card">
          <div class="sum-head-row">
            <span class="sum-eyebrow gold">NEXT RITUAL</span>
            <button
              class="dark-sq-btn"
              (click)="getNextUnchecked() ? toggleLog(getNextUnchecked()!) : openCreateModal()"
              [title]="getNextUnchecked() ? 'Complete now' : 'Add habit'"
            >
              <span class="material-symbols-outlined">{{ getNextUnchecked() ? 'check' : 'add' }}</span>
            </button>
          </div>
          <h3 class="sum-val gold">{{ getNextUnchecked()?.name || (habits.length ? 'All done today!' : 'Start a ritual') }}</h3>
          <p class="sum-sub gold">
            {{ getNextUnchecked() ? (getNextUnchecked()!.frequency + ' • Tap check to log') : (habits.length ? '100% consistency achieved' : 'Pick a template below or add custom') }}
          </p>
        </div>
      </div>

      <!-- 7-Day Habit Matrix Card -->
      <div class="tino-card matrix-card">
        <div class="matrix-toolbar">
          <div class="tino-tabs" style="margin:0;">
            <button class="tino-tab-btn" [class.active]="filterFreq === 'ALL'" (click)="filterFreq = 'ALL'">All ({{ habits.length }})</button>
            <button class="tino-tab-btn" [class.active]="filterFreq === 'DAILY'" (click)="filterFreq = 'DAILY'">Daily</button>
            <button class="tino-tab-btn" [class.active]="filterFreq === 'WEEKLY'" (click)="filterFreq = 'WEEKLY'">Weekly</button>
          </div>
          <span class="matrix-legend">
            <span class="legend-sq done"></span> Completed
            <span class="legend-sq"></span> Pending
          </span>
        </div>

        <div class="matrix-header-row">
          <div class="mh-habit">Habit & Streak</div>
          <div class="mh-days">
            <span *ngFor="let d of weekLabels" [class.today]="d.isToday">{{ d.label }}</span>
          </div>
          <div class="mh-action">Today</div>
        </div>

        <!-- Rich Starter Rows when empty -->
        <ng-container *ngIf="filteredHabits.length === 0">
          <div *ngFor="let tpl of starterTemplates; let i = index" class="matrix-row starter-row-preview" (click)="seedTemplate(tpl.name, tpl.desc, tpl.freq)">
            <div class="mr-info">
              <span class="mr-name">{{ tpl.name }}</span>
              <span class="mr-meta">{{ tpl.desc }} • {{ tpl.freq }}</span>
            </div>
            <div class="mr-days">
              <span *ngFor="let d of weekLabels; let di = index" class="day-dot" [class.done]="di < (3 - i)" [class.today]="d.isToday"></span>
            </div>
            <div class="mr-actions">
              <span class="starter-add-pill">+ Add Routine</span>
            </div>
          </div>
        </ng-container>

        <!-- Real Habit Rows -->
        <div *ngFor="let h of filteredHabits" class="matrix-row">
          <div class="mr-info">
            <span class="mr-name">{{ h.name }}</span>
            <span class="mr-meta">{{ h.frequency }} • {{ h.currentStreak }}d streak (Best: {{ h.bestStreak || h.currentStreak }}d)</span>
          </div>

          <div class="mr-days">
            <span *ngFor="let slot of get7DaySlots(h)" class="day-dot" [class.done]="slot.done" [class.today]="slot.isToday"></span>
          </div>

          <div class="mr-actions">
            <button class="checkin-pill" [class.checked]="h.completedToday" (click)="toggleLog(h)">
              <span class="material-symbols-outlined">{{ h.completedToday ? 'check' : 'radio_button_unchecked' }}</span>
              <span>{{ h.completedToday ? 'Done' : 'Check' }}</span>
            </button>
            <button class="mini-btn" (click)="openEditModal(h)" title="Edit"><span class="material-symbols-outlined">edit</span></button>
            <button class="mini-btn" (click)="deleteHabit(h.id)" title="Delete"><span class="material-symbols-outlined">delete_outline</span></button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-dialog tino-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Habit' : 'New Habit' }}</h3>
          <button class="mini-btn" (click)="closeModal()"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form (ngSubmit)="saveHabit()">
          <div class="form-group">
            <label class="form-label">Habit Name *</label>
            <input type="text" [(ngModel)]="formName" name="name" required placeholder="e.g. Morning Meditation" />
          </div>
          <div class="form-group">
            <label class="form-label">Frequency</label>
            <select [(ngModel)]="formFrequency" name="frequency">
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <input type="text" [(ngModel)]="formDescription" name="description" placeholder="15 mins daily..." />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            <button type="submit" class="tino-black-btn" [disabled]="!formName.trim()">Save Habit</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-wrap { max-width: 1220px; margin: 0 auto; padding: 2.25rem 2.5rem 4rem; background: #ffffff; }
    .page-top-bar { display: flex; justify-content: space-between; align-items: flex-end; gap: 1.5rem; margin-bottom: 1.75rem; flex-wrap: wrap; }
    .eyebrow { display: block; font-size: 0.85rem; font-weight: 500; color: #9ca3af; margin-bottom: 0.25rem; }
    .page-h1 { font-size: 1.95rem; font-weight: 800; color: #0e0e10; margin: 0; display: flex; align-items: center; gap: 0.5rem; letter-spacing: -0.03em; }
    .custom-svg-badge { display: inline-flex; align-items: center; }
    .top-controls { display: flex; align-items: center; gap: 0.85rem; flex-wrap: wrap; }
    .search-pill-inline { display: flex; align-items: center; background: #f6f7f9; border-radius: 14px; padding: 0 0.9rem; height: 42px; width: 220px; }
    .search-pill-inline .material-symbols-outlined { font-size: 18px; color: #9ca3af; margin-right: 0.5rem; }
    .search-pill-inline input { border: none; background: transparent; outline: none; font-size: 0.84rem; width: 100%; height: auto; padding: 0; }

    /* 3-Card Summary Strip */
    .habit-summary-3col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.35rem; margin-bottom: 1.75rem; }
    .summary-card { display: flex; flex-direction: column; justify-content: space-between; min-height: 132px; }
    .ring-summary { flex-direction: row; align-items: center; gap: 1.25rem; }
    .ring-mini-wrap { position: relative; width: 74px; height: 74px; flex-shrink: 0; }
    .ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
    .r-track { fill: none; stroke: #f1f1f4; stroke-width: 7; }
    .r-fill { fill: none; stroke: #f6c026; stroke-width: 7; stroke-linecap: round; transition: stroke-dashoffset 0.35s ease; }
    .ring-pct { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; font-weight: 800; color: #0e0e10; }

    .sum-head-row { display: flex; justify-content: space-between; align-items: center; }
    .sum-eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.08em; color: #9ca3af; display: block; margin-bottom: 0.25rem; }
    .sum-eyebrow.dark { color: #a1a1aa; }
    .sum-eyebrow.gold { color: #0e0e10; opacity: 0.7; }
    .sum-val { font-size: 1.45rem; font-weight: 800; color: #0e0e10; margin: 0 0 0.15rem; }
    .sum-val.dark { color: #ffffff; }
    .sum-val.gold { font-size: 1.2rem; color: #0e0e10; }
    .sum-sub { font-size: 0.78rem; color: #9ca3af; margin: 0; }
    .sum-sub.dark { color: #a1a1aa; }
    .sum-sub.gold { color: #0e0e10; opacity: 0.8; }
    .dark-sq-btn { width: 34px; height: 34px; border-radius: 10px; background: #0e0e10; color: #ffffff; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; }

    /* Matrix */
    .matrix-card { padding: 1.5rem 1.75rem; }
    .matrix-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem; }
    .matrix-legend { display: flex; align-items: center; gap: 0.5rem; font-size: 0.76rem; color: #9ca3af; font-weight: 600; }
    .legend-sq { width: 12px; height: 12px; border-radius: 4px; background: #f1f1f4; display: inline-block; margin-left: 0.5rem; }
    .legend-sq.done { background: #f6c026; }

    .matrix-header-row { display: grid; grid-template-columns: 1.8fr 2fr 1.2fr; gap: 1rem; padding-bottom: 0.85rem; border-bottom: 1px solid #f1f1f4; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #9ca3af; }
    .mh-days { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; }
    .mh-days .today { color: #f6c026; font-weight: 800; }
    .mh-action { text-align: right; }

    .matrix-row { display: grid; grid-template-columns: 1.8fr 2fr 1.2fr; gap: 1rem; align-items: center; padding: 1rem 0; border-bottom: 1px solid #f6f7f9; }
    .matrix-row:last-child { border-bottom: none; }
    .starter-row-preview { cursor: pointer; transition: background 0.15s; border-radius: 12px; padding: 1rem 0.65rem; }
    .starter-row-preview:hover { background: #fafaf9; }
    .starter-add-pill { font-size: 0.78rem; font-weight: 700; padding: 0.42rem 0.9rem; border-radius: 12px; background: #f6f7f9; color: #0e0e10; }
    .starter-row-preview:hover .starter-add-pill { background: #f6c026; }

    .mr-info { display: flex; flex-direction: column; gap: 0.15rem; }
    .mr-name { font-size: 0.95rem; font-weight: 700; color: #0e0e10; }
    .mr-meta { font-size: 0.76rem; color: #9ca3af; }
    .mr-days { display: grid; grid-template-columns: repeat(7, 1fr); justify-items: center; align-items: center; }
    .day-dot { width: 20px; height: 20px; border-radius: 7px; background: #f1f1f4; transition: all 0.15s; }
    .day-dot.today { border: 1.5px solid #f6c026; }
    .day-dot.done { background: #f6c026; border-color: #f6c026; }

    .mr-actions { display: flex; justify-content: flex-end; align-items: center; gap: 0.35rem; }
    .checkin-pill { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.42rem 0.85rem; border-radius: 12px; border: 1px solid #ededf0; background: #ffffff; color: #0e0e10; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
    .checkin-pill.checked { background: #0e0e10; color: #f6c026; border-color: #0e0e10; }
    .checkin-pill .material-symbols-outlined { font-size: 16px; }
    .mini-btn { background: transparent; border: none; color: #9ca3af; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
    .mini-btn:hover { color: #f6c026; }

    @media (max-width: 960px) {
      .habit-summary-3col { grid-template-columns: 1fr; }
      .matrix-header-row { display: none; }
      .matrix-row { grid-template-columns: 1fr; gap: 0.75rem; }
      .mr-actions { justify-content: flex-start; }
    }
  `]
})
export class HabitsComponent implements OnInit {
  private habitService = inject(HabitService);
  private confirmService = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);

  habits: Habit[] = [];
  searchQuery = '';
  filterFreq: 'ALL' | 'DAILY' | 'WEEKLY' = 'ALL';

  showModal = false;
  editingId: number | null = null;
  formName = '';
  formDescription = '';
  formFrequency: 'DAILY' | 'WEEKLY' = 'DAILY';

  weekLabels = this.buildWeekLabels();

  starterTemplates: Array<{ name: string; desc: string; freq: 'DAILY' | 'WEEKLY' }> = [
    { name: 'Mindfulness & Reset', desc: '15 mins daily mental clarity', freq: 'DAILY' },
    { name: 'Deep Work Block', desc: '90 mins focused output', freq: 'DAILY' },
    { name: 'Physical Training', desc: '45 mins strength or cardio', freq: 'DAILY' }
  ];

  ngOnInit(): void { this.loadHabits(); }

  buildWeekLabels() {
    const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const day = new Date().getDay();
    const todayIdx = day === 0 ? 6 : day - 1;
    return labels.map((label, i) => ({ label, isToday: i === todayIdx }));
  }

  get7DaySlots(h: Habit) {
    const day = new Date().getDay();
    const todayIdx = day === 0 ? 6 : day - 1;
    const streak = h.currentStreak || 0;
    return this.weekLabels.map((_, i) => ({
      isToday: i === todayIdx,
      done: i === todayIdx ? !!h.completedToday : (i < todayIdx && (todayIdx - i) < streak)
    }));
  }

  get filteredHabits(): Habit[] {
    let list = this.habits;
    if (this.filterFreq !== 'ALL') list = list.filter(h => h.frequency === this.filterFreq);
    const q = this.searchQuery.trim().toLowerCase();
    if (q) list = list.filter(h => h.name.toLowerCase().includes(q));
    return list;
  }

  getNextUnchecked(): Habit | undefined {
    return this.habits.find(h => !h.completedToday);
  }

  loadHabits(): void {
    this.habitService.getHabits().subscribe({
      next: res => {
        this.habits = res?.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  getCompletedTodayCount(): number { return this.habits.filter(h => h.completedToday).length; }
  getVelocityPercentage(): number { return this.habits.length ? Math.round((this.getCompletedTodayCount() / this.habits.length) * 100) : 0; }
  getMaxStreak(): number { return this.habits.length ? Math.max(0, ...this.habits.map(h => h.currentStreak || 0)) : 0; }

  seedTemplate(name: string, description: string, frequency: 'DAILY' | 'WEEKLY'): void {
    this.habitService.createHabit({ name, description, frequency }).subscribe({
      next: res => {
        if (res?.data) this.habits.unshift(res.data);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.formName = '';
    this.formDescription = '';
    this.formFrequency = 'DAILY';
    this.showModal = true;
  }

  openEditModal(h: Habit): void {
    this.editingId = h.id;
    this.formName = h.name;
    this.formDescription = h.description || '';
    this.formFrequency = h.frequency;
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; }

  saveHabit(): void {
    const payload = { name: this.formName.trim(), description: this.formDescription.trim() || undefined, frequency: this.formFrequency };
    if (this.editingId) {
      this.habitService.updateHabit(this.editingId, payload).subscribe({
        next: res => {
          const idx = this.habits.findIndex(h => h.id === this.editingId);
          if (idx !== -1 && res?.data) this.habits[idx] = res.data;
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    } else {
      this.habitService.createHabit(payload).subscribe({
        next: res => {
          if (res?.data) this.habits.unshift(res.data);
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    }
  }

  toggleLog(habit: Habit): void {
    const today = new Date().toISOString().split('T')[0];
    const newStatus = !habit.completedToday;
    this.habitService.logHabit(habit.id, { logDate: today, completed: newStatus }).subscribe({
      next: () => {
        habit.completedToday = newStatus;
        habit.currentStreak = newStatus ? (habit.currentStreak || 0) + 1 : Math.max(0, (habit.currentStreak || 1) - 1);
        this.cdr.markForCheck();
      }
    });
  }

  deleteHabit(id: number): void {
    this.confirmService.ask({
      title: 'Delete Habit?',
      message: 'This habit and its streak history will be permanently removed.',
      onConfirm: () => {
        this.habitService.deleteHabit(id).subscribe({
          next: () => {
            this.habits = this.habits.filter(h => h.id !== id);
            this.cdr.markForCheck();
          }
        });
      }
    });
  }
}
