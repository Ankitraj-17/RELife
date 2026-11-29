import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GoalService } from '../../core/services/goal.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { Goal, GoalRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrap">
      <header class="page-top-bar">
        <div>
          <span class="eyebrow">Ambitions & Milestones</span>
          <h1 class="page-h1">
            Goals
            <span class="custom-svg-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                <path d="M7 4v20" stroke="#0e0e10" stroke-width="2" stroke-linecap="round"/>
                <path d="M7 6h13l-2.5 4.5L20 15H7" fill="#f6c026" stroke="#0e0e10" stroke-width="1.8" stroke-linejoin="round"/>
              </svg>
            </span>
          </h1>
        </div>

        <div class="top-controls">
          <div class="avg-pill">Avg Velocity: <strong>{{ getAverageProgress() }}%</strong></div>
          <button class="tino-black-btn" (click)="openCreateGoalModal()">
            <span class="material-symbols-outlined">add</span>
            <span>New Goal</span>
          </button>
        </div>
      </header>

      <!-- 2-COLUMN MILESTONE ROADMAP GRID -->
      <div class="goals-2col">
        <ng-container *ngIf="goals.length === 0">
          <div class="tino-card goal-roadmap-card" (click)="seedGoal('Ship MVP', 'Launch v1 of personal workspace', 'Design core UI, Build API, Deploy')" style="cursor:pointer;">
            <span class="starter-tag">+ Starter Goal</span>
            <h3 class="tino-card-title">Ship MVP</h3>
            <p class="tino-card-sub">3 milestones • Tap to create this goal</p>
            <div class="tino-rail" style="margin-top:1rem;"><div class="tino-bar-gold" style="width:33%"></div></div>
          </div>

          <div class="tino-card dark-card goal-roadmap-card" (click)="seedGoal('10K Runner', 'Complete 10km endurance run', 'Run 3K, Run 6K, Run 10K')" style="cursor:pointer;">
            <span class="starter-tag gold">+ Starter Goal</span>
            <h3 class="tino-card-title">10K Runner</h3>
            <p class="tino-card-sub">3 milestones • Tap to add to roadmap</p>
            <div class="tino-rail" style="margin-top:1rem;"><div class="tino-bar-gold" style="width:50%"></div></div>
          </div>
        </ng-container>

        <div *ngFor="let g of goals; let i = index" class="tino-card goal-roadmap-card" [class.dark-card]="i % 2 === 1">
          <div class="g-head">
            <div>
              <h3 class="tino-card-title">{{ g.title }}</h3>
              <p class="tino-card-sub">{{ g.description || 'Target: ' + (g.targetDate || 'Ongoing') }}</p>
            </div>
            <div class="g-head-right">
              <span class="g-pct" [class.gold]="i % 2 === 0">{{ g.progressPercentage || 0 }}%</span>
              <button class="mini-btn" (click)="deleteGoal(g.id)"><span class="material-symbols-outlined">delete_outline</span></button>
            </div>
          </div>

          <div class="tino-rail" style="margin-bottom: 1.1rem;">
            <div class="tino-bar-gold" [style.width.%]="g.progressPercentage || 0"></div>
          </div>

          <!-- Inline Milestones Checklist -->
          <div class="ms-list">
            <div *ngFor="let m of g.milestones || []" class="ms-row">
              <button class="ms-check" [class.done]="m.completed" (click)="toggleMilestone(g, m)">
                <span *ngIf="m.completed" class="material-symbols-outlined">check</span>
              </button>
              <span class="ms-title" [class.strike]="m.completed" (click)="toggleMilestone(g, m)">{{ m.title }}</span>
              <button class="mini-btn" (click)="deleteMilestone(g, m.id)"><span class="material-symbols-outlined">close</span></button>
            </div>
          </div>

          <!-- Add Milestone Input -->
          <div class="ms-add-row">
            <input
              type="text"
              [(ngModel)]="newMilestoneTitles[g.id]"
              (keyup.enter)="addMilestone(g)"
              placeholder="+ Add milestone (Enter)..."
              class="ms-input"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-dialog tino-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Create Goal</h3>
          <button class="mini-btn" (click)="closeModal()"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form (ngSubmit)="saveGoal()">
          <div class="form-group">
            <label class="form-label">Goal Title *</label>
            <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="e.g. Launch SaaS Product" />
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <input type="text" [(ngModel)]="formDescription" name="description" placeholder="Why this matters..." />
          </div>
          <div class="form-group">
            <label class="form-label">Target Date</label>
            <input type="date" [(ngModel)]="formTargetDate" name="targetDate" />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            <button type="submit" class="tino-black-btn" [disabled]="!formTitle.trim()">Create Goal</button>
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
    .avg-pill { background: #f6f7f9; padding: 0.55rem 1rem; border-radius: 12px; font-size: 0.82rem; color: #0e0e10; }

    .goals-2col { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; align-items: start; }
    .goal-roadmap-card { display: flex; flex-direction: column; }
    .starter-tag { font-size: 0.68rem; font-weight: 700; color: #9ca3af; text-transform: uppercase; margin-bottom: 0.35rem; }
    .starter-tag.gold { color: #f6c026; }
    .g-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 0.9rem; }
    .tino-card-title { font-size: 1.05rem; font-weight: 700; margin: 0 0 0.2rem; }
    .tino-card-sub { font-size: 0.78rem; color: #9ca3af; margin: 0; }
    .g-head-right { display: flex; align-items: center; gap: 0.35rem; }
    .g-pct { font-size: 0.92rem; font-weight: 800; }
    .g-pct.gold { color: #f6c026; }
    .mini-btn { background: transparent; border: none; color: #9ca3af; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; }
    .mini-btn:hover { color: #f6c026; }

    .ms-list { display: flex; flex-direction: column; gap: 0.55rem; margin-bottom: 0.9rem; }
    .ms-row { display: flex; align-items: center; gap: 0.65rem; }
    .ms-check { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid #d4d4d8; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; flex-shrink: 0; }
    .ms-check.done { background: #f6c026; border-color: #f6c026; color: #0e0e10; }
    .ms-check .material-symbols-outlined { font-size: 12px; font-weight: 800; }
    .ms-title { flex: 1; font-size: 0.85rem; cursor: pointer; }
    .ms-title.strike { text-decoration: line-through; opacity: 0.55; }

    .ms-add-row { border-top: 1px solid rgba(156,163,175,0.15); padding-top: 0.65rem; }
    .ms-input { border: none !important; background: transparent !important; box-shadow: none !important; padding: 0 !important; height: auto !important; font-size: 0.82rem; color: inherit; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(14,14,16,0.45); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .modal-dialog { width: 100%; max-width: 440px; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .modal-header h3 { margin: 0; font-size: 1.15rem; font-weight: 800; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }

    @media (max-width: 900px) { .goals-2col { grid-template-columns: 1fr; } }
  `]
})
export class GoalsComponent implements OnInit {
  private goalService = inject(GoalService);
  private confirmService = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);

  goals: Goal[] = [];
  newMilestoneTitles: { [goalId: number]: string } = {};

  showModal = false;
  formTitle = '';
  formDescription = '';
  formTargetDate = '';

  ngOnInit(): void { this.loadGoals(); }

  loadGoals(): void {
    this.goalService.getGoals().subscribe({
      next: res => {
        this.goals = res?.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  getAverageProgress(): number {
    if (!this.goals.length) return 0;
    return Math.round(this.goals.reduce((acc, g) => acc + (g.progressPercentage || 0), 0) / this.goals.length);
  }

  seedGoal(title: string, description: string, milestonesStr: string): void {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    const targetDate = d.toISOString().split('T')[0];
    this.goalService.createGoal({ title, description, targetDate }).subscribe({
      next: res => {
        if (res?.data) {
          const newGoal = res.data;
          this.goals.unshift(newGoal);
          for (const p of milestonesStr.split(',')) {
            this.goalService.addMilestone(newGoal.id, p.trim()).subscribe({
              next: msRes => {
                if (msRes?.data) {
                  if (!newGoal.milestones) newGoal.milestones = [];
                  newGoal.milestones.push(msRes.data);
                  this.recalculateGoalProgress(newGoal);
                  this.cdr.markForCheck();
                }
              }
            });
          }
          this.cdr.markForCheck();
        }
      }
    });
  }

  openCreateGoalModal(): void {
    this.formTitle = '';
    this.formDescription = '';
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    this.formTargetDate = d.toISOString().split('T')[0];
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; }

  saveGoal(): void {
    this.goalService.createGoal({ title: this.formTitle.trim(), description: this.formDescription.trim() || undefined, targetDate: this.formTargetDate || undefined }).subscribe({
      next: res => {
        if (res?.data) {
          res.data.milestones = [];
          res.data.progressPercentage = 0;
          this.goals.unshift(res.data);
        }
        this.closeModal();
        this.cdr.markForCheck();
      }
    });
  }

  deleteGoal(id: number): void {
    this.confirmService.ask({
      title: 'Delete Goal?',
      message: 'This goal and all of its milestones will be permanently removed.',
      onConfirm: () => {
        this.goalService.deleteGoal(id).subscribe({
          next: () => {
            this.goals = this.goals.filter(g => g.id !== id);
            this.cdr.markForCheck();
          }
        });
      }
    });
  }

  addMilestone(goal: Goal): void {
    const title = this.newMilestoneTitles[goal.id]?.trim();
    if (!title) return;
    this.goalService.addMilestone(goal.id, title).subscribe({
      next: res => {
        if (res?.data) {
          if (!goal.milestones) goal.milestones = [];
          goal.milestones.push(res.data);
          this.recalculateGoalProgress(goal);
        }
        this.newMilestoneTitles[goal.id] = '';
        this.cdr.markForCheck();
      }
    });
  }

  toggleMilestone(goal: Goal, milestone: any): void {
    milestone.completed = !milestone.completed;
    this.recalculateGoalProgress(goal);
    this.goalService.toggleMilestone(goal.id, milestone.id).subscribe({
      next: res => {
        if (res?.data) {
          milestone.completed = res.data.completed;
          this.recalculateGoalProgress(goal);
        }
        this.cdr.markForCheck();
      }
    });
  }

  deleteMilestone(goal: Goal, milestoneId: number): void {
    this.goalService.deleteMilestone(goal.id, milestoneId).subscribe({
      next: () => {
        goal.milestones = (goal.milestones || []).filter(m => m.id !== milestoneId);
        this.recalculateGoalProgress(goal);
        this.cdr.markForCheck();
      }
    });
  }

  recalculateGoalProgress(goal: Goal): void {
    if (!goal.milestones || !goal.milestones.length) {
      goal.totalMilestones = 0;
      goal.completedMilestones = 0;
      goal.progressPercentage = 0;
      return;
    }
    goal.totalMilestones = goal.milestones.length;
    goal.completedMilestones = goal.milestones.filter(m => m.completed).length;
    goal.progressPercentage = Math.round((goal.completedMilestones / goal.totalMilestones) * 100);
  }
}
