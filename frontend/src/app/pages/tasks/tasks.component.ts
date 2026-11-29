import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { TimerService } from '../../core/services/timer.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { Task, TaskRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrap">
      <!-- Header -->
      <header class="page-top-bar">
        <div>
          <span class="eyebrow">Sprint Board</span>
          <h1 class="page-h1">
            My Tasks
            <span class="custom-svg-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                <rect x="4" y="4" width="20" height="20" rx="6" fill="#f6c026" stroke="#0e0e10" stroke-width="1.8"/>
                <path d="M9.5 14.5l3 3 6-6.5" stroke="#0e0e10" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          </h1>
        </div>

        <div class="top-controls">
          <div class="search-pill-inline">
            <span class="material-symbols-outlined">search</span>
            <input type="text" [(ngModel)]="searchQuery" placeholder="Filter tasks..." />
          </div>
          <button class="tino-black-btn" (click)="openCreateModal()">
            <span class="material-symbols-outlined">add</span>
            <span>Add Task</span>
          </button>
        </div>
      </header>

      <!-- Inline Quick-Capture Strip -->
      <div class="quick-capture-bar tino-card">
        <span class="material-symbols-outlined" style="color:#f6c026;">bolt</span>
        <input
          type="text"
          [(ngModel)]="quickTitle"
          (keyup.enter)="createInlineTask()"
          placeholder="Quick-add a task to your sprint and press Enter..."
          class="qc-input"
        />
        <select [(ngModel)]="quickPriority" class="qc-select">
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High Priority</option>
        </select>
        <button class="tino-gold-square-btn" (click)="createInlineTask()" [disabled]="!quickTitle.trim()" title="Add task">
          <span class="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>

      <!-- 3-COLUMN KANBAN BOARD -->
      <div class="kanban-3col">
        <!-- Column 1: Backlog / To Do -->
        <section class="kanban-col">
          <div class="col-head">
            <div class="col-title-wrap">
              <span class="col-dot"></span>
              <h3>To Do</h3>
            </div>
            <span class="col-count">{{ getTodoTasks().length }}</span>
          </div>

          <div class="col-stack">
            <div *ngIf="getTodoTasks().length === 0" class="starter-kanban-card" (click)="seedTask('Plan top 3 deliverables', 'MEDIUM', 'Sprint')">
              <span class="starter-tag">+ Starter</span>
              <h4>Plan top 3 deliverables</h4>
              <p>Tap to add to To Do</p>
            </div>

            <div *ngFor="let t of getTodoTasks()" class="tino-card kanban-card">
              <div class="k-card-top">
                <button class="k-check" (click)="toggleTask(t)" title="Mark complete"></button>
                <span class="k-cat">{{ t.category || 'Sprint' }}</span>
                <div class="k-actions">
                  <button class="mini-btn" (click)="timer.start(t.title)" title="Focus"><span class="material-symbols-outlined">timer</span></button>
                  <button class="mini-btn" (click)="openEditModal(t)" title="Edit"><span class="material-symbols-outlined">edit</span></button>
                  <button class="mini-btn" (click)="deleteTask(t.id)" title="Delete"><span class="material-symbols-outlined">delete_outline</span></button>
                </div>
              </div>
              <h4 class="k-title" (click)="toggleTask(t)">{{ t.title }}</h4>
              <div class="k-foot">
                <span class="k-date">{{ t.dueDate || 'Today' }}</span>
                <span class="k-prio">{{ t.priority }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Column 2: High Impact / Priority (Jet Black Accent) -->
        <section class="kanban-col">
          <div class="col-head">
            <div class="col-title-wrap">
              <span class="col-dot gold"></span>
              <h3>High Impact</h3>
            </div>
            <span class="col-count gold">{{ getHighPriorityTasks().length }}</span>
          </div>

          <div class="col-stack">
            <div *ngIf="getHighPriorityTasks().length === 0" class="starter-kanban-card dark" (click)="seedTask('Ship priority milestone', 'HIGH', 'Core')">
              <span class="starter-tag gold">+ High Priority</span>
              <h4>Ship priority milestone</h4>
              <p>Tap to add a high-impact task</p>
            </div>

            <div *ngFor="let t of getHighPriorityTasks()" class="tino-card dark-card kanban-card">
              <div class="k-card-top">
                <button class="k-check dark" (click)="toggleTask(t)" title="Mark complete"></button>
                <span class="k-cat dark">{{ t.category || 'Core' }}</span>
                <div class="k-actions">
                  <button class="mini-btn" (click)="timer.start(t.title)" title="Focus"><span class="material-symbols-outlined">timer</span></button>
                  <button class="mini-btn" (click)="openEditModal(t)" title="Edit"><span class="material-symbols-outlined">edit</span></button>
                  <button class="mini-btn" (click)="deleteTask(t.id)" title="Delete"><span class="material-symbols-outlined">delete_outline</span></button>
                </div>
              </div>
              <h4 class="k-title" (click)="toggleTask(t)">{{ t.title }}</h4>
              <div class="k-foot">
                <span class="k-date">{{ t.dueDate || 'Today' }}</span>
                <span class="k-prio gold">HIGH</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Column 3: Completed -->
        <section class="kanban-col">
          <div class="col-head">
            <div class="col-title-wrap">
              <span class="col-dot black"></span>
              <h3>Completed</h3>
            </div>
            <span class="col-count">{{ getCompletedTasksList().length }}</span>
          </div>

          <div class="col-stack">
            <div *ngIf="getCompletedTasksList().length === 0" class="empty-col-note">
              Completed tasks appear here. Click any circle to finish a task.
            </div>

            <div *ngFor="let t of getCompletedTasksList()" class="tino-card kanban-card done-card">
              <div class="k-card-top">
                <button class="k-check checked" (click)="toggleTask(t)" title="Reopen">
                  <span class="material-symbols-outlined">check</span>
                </button>
                <span class="k-cat">{{ t.category || 'Sprint' }}</span>
                <div class="k-actions">
                  <button class="mini-btn" (click)="deleteTask(t.id)" title="Delete"><span class="material-symbols-outlined">delete_outline</span></button>
                </div>
              </div>
              <h4 class="k-title strike" (click)="toggleTask(t)">{{ t.title }}</h4>
              <div class="k-foot">
                <span class="k-date">Done</span>
                <span class="k-prio">{{ t.priority }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-dialog tino-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Task' : 'Create Task' }}</h3>
          <button class="mini-btn" (click)="closeModal()"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form (ngSubmit)="saveTask()">
          <div class="form-group">
            <label class="form-label">Title *</label>
            <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="What needs to be done?" />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Priority</label>
              <select [(ngModel)]="formPriority" name="priority">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Due Date</label>
              <input type="date" [(ngModel)]="formDueDate" name="dueDate" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <input type="text" [(ngModel)]="formCategory" name="category" placeholder="Sprint, Work, Personal..." />
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea rows="3" [(ngModel)]="formDescription" name="description"></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            <button type="submit" class="tino-black-btn" [disabled]="!formTitle.trim()">{{ editingId ? 'Update' : 'Create' }}</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-wrap { max-width: 1220px; margin: 0 auto; padding: 2.25rem 2.5rem 4rem; background: #ffffff; }
    .page-top-bar { display: flex; justify-content: space-between; align-items: flex-end; gap: 1.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .eyebrow { display: block; font-size: 0.85rem; font-weight: 500; color: #9ca3af; margin-bottom: 0.25rem; }
    .page-h1 { font-size: 1.95rem; font-weight: 800; color: #0e0e10; margin: 0; display: flex; align-items: center; gap: 0.5rem; letter-spacing: -0.03em; }
    .custom-svg-badge { display: inline-flex; align-items: center; }
    .top-controls { display: flex; align-items: center; gap: 0.85rem; flex-wrap: wrap; }
    .search-pill-inline { display: flex; align-items: center; background: #f6f7f9; border-radius: 14px; padding: 0 0.9rem; height: 42px; width: 230px; }
    .search-pill-inline .material-symbols-outlined { font-size: 18px; color: #9ca3af; margin-right: 0.5rem; }
    .search-pill-inline input { border: none; background: transparent; outline: none; font-size: 0.84rem; width: 100%; height: auto; padding: 0; }

    .quick-capture-bar { display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem 0.85rem 0.65rem 1.25rem; margin-bottom: 2rem; }
    .qc-input { flex: 1; border: none !important; background: transparent !important; box-shadow: none !important; font-size: 0.9rem; height: auto !important; padding: 0 !important; }
    .qc-select { width: 140px !important; height: 38px !important; border-radius: 10px !important; background: #f6f7f9 !important; border: none !important; font-weight: 600; font-size: 0.82rem; }

    .kanban-3col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; align-items: start; }
    .kanban-col { background: #fafaf9; border: 1px solid #f0f0f3; border-radius: 22px; padding: 1.25rem; min-height: 420px; }
    .col-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.15rem; padding: 0 0.25rem; }
    .col-title-wrap { display: flex; align-items: center; gap: 0.5rem; }
    .col-title-wrap h3 { font-size: 0.95rem; font-weight: 800; color: #0e0e10; margin: 0; }
    .col-dot { width: 8px; height: 8px; border-radius: 50%; background: #d4d4d8; }
    .col-dot.gold { background: #f6c026; }
    .col-dot.black { background: #0e0e10; }
    .col-count { font-size: 0.76rem; font-weight: 700; padding: 0.18rem 0.6rem; border-radius: 9999px; background: #ffffff; border: 1px solid #ededf0; color: #0e0e10; }
    .col-count.gold { background: #f6c026; border-color: #f6c026; }

    .col-stack { display: flex; flex-direction: column; gap: 0.95rem; }
    .kanban-card { padding: 1.15rem 1.25rem; border-radius: 18px; }
    .k-card-top { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.7rem; }
    .k-check { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid #d4d4d8; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; flex-shrink: 0; }
    .k-check.dark { border-color: #52525b; }
    .k-check.checked { background: #f6c026; border-color: #f6c026; color: #0e0e10; }
    .k-check.checked .material-symbols-outlined { font-size: 13px; font-weight: 800; }
    .k-cat { font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.55rem; border-radius: 9999px; background: #f6f7f9; color: #52525b; }
    .k-cat.dark { background: #222226; color: #d4d4d8; }
    .k-actions { margin-left: auto; display: flex; gap: 0.15rem; }
    .mini-btn { background: transparent; border: none; color: #9ca3af; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
    .mini-btn:hover { color: #f6c026; }
    .mini-btn .material-symbols-outlined { font-size: 17px; }
    .k-title { font-size: 0.94rem; font-weight: 700; margin: 0 0 0.75rem; cursor: pointer; line-height: 1.35; }
    .k-title.strike { text-decoration: line-through; opacity: 0.55; }
    .k-foot { display: flex; justify-content: space-between; font-size: 0.74rem; color: #9ca3af; font-weight: 600; }
    .k-prio.gold { color: #f6c026; }
    .done-card { opacity: 0.8; }

    .starter-kanban-card { background: #ffffff; border: 1px dashed #d4d4d8; border-radius: 18px; padding: 1.15rem; cursor: pointer; transition: all 0.15s; }
    .starter-kanban-card:hover { border-color: #f6c026; transform: translateY(-1px); }
    .starter-kanban-card.dark { background: #0e0e10; border-color: #0e0e10; color: #ffffff; }
    .starter-tag { font-size: 0.68rem; font-weight: 700; color: #9ca3af; text-transform: uppercase; }
    .starter-tag.gold { color: #f6c026; }
    .starter-kanban-card h4 { font-size: 0.92rem; font-weight: 700; margin: 0.35rem 0 0.2rem; }
    .starter-kanban-card p { font-size: 0.76rem; color: #9ca3af; margin: 0; }
    .empty-col-note { font-size: 0.8rem; color: #9ca3af; text-align: center; padding: 2rem 1rem; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(14,14,16,0.45); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .modal-dialog { width: 100%; max-width: 480px; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .modal-header h3 { margin: 0; font-size: 1.15rem; font-weight: 800; }
    .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }

    @media (max-width: 960px) { .kanban-3col { grid-template-columns: 1fr; } }
  `]
})
export class TasksComponent implements OnInit {
  private taskService = inject(TaskService);
  private confirmService = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);
  timer = inject(TimerService);

  tasks: Task[] = [];
  searchQuery = '';
  quickTitle = '';
  quickPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' = 'MEDIUM';

  showModal = false;
  editingId: number | null = null;
  formTitle = '';
  formPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' = 'MEDIUM';
  formDueDate = '';
  formCategory = 'Sprint';
  formDescription = '';

  ngOnInit(): void { this.loadTasks(); }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: res => {
        this.tasks = res?.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  private filterBySearch(list: Task[]): Task[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(t => t.title.toLowerCase().includes(q) || (t.category || '').toLowerCase().includes(q));
  }

  getTodoTasks(): Task[] {
    return this.filterBySearch(this.tasks.filter(t => t.status !== 'COMPLETED' && t.priority !== 'HIGH' && t.priority !== 'URGENT'));
  }

  getHighPriorityTasks(): Task[] {
    return this.filterBySearch(this.tasks.filter(t => t.status !== 'COMPLETED' && (t.priority === 'HIGH' || t.priority === 'URGENT')));
  }

  getCompletedTasksList(): Task[] {
    return this.filterBySearch(this.tasks.filter(t => t.status === 'COMPLETED'));
  }

  createInlineTask(): void {
    const title = this.quickTitle.trim();
    if (!title) return;
    const today = new Date().toISOString().split('T')[0];
    this.taskService.createTask({ title, priority: this.quickPriority, dueDate: today, category: 'Sprint' }).subscribe({
      next: res => {
        if (res?.data) this.tasks.unshift(res.data);
        this.quickTitle = '';
        this.cdr.markForCheck();
      }
    });
  }

  seedTask(title: string, priority: 'HIGH' | 'MEDIUM' | 'LOW', category: string): void {
    const today = new Date().toISOString().split('T')[0];
    this.taskService.createTask({ title, priority, category, dueDate: today }).subscribe({
      next: res => {
        if (res?.data) this.tasks.unshift(res.data);
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.formTitle = '';
    this.formPriority = 'MEDIUM';
    this.formDueDate = new Date().toISOString().split('T')[0];
    this.formCategory = 'Sprint';
    this.formDescription = '';
    this.showModal = true;
  }

  openEditModal(t: Task): void {
    this.editingId = t.id;
    this.formTitle = t.title;
    this.formPriority = (t.priority as any) || 'MEDIUM';
    this.formDueDate = t.dueDate || '';
    this.formCategory = t.category || 'Sprint';
    this.formDescription = t.description || '';
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; }

  saveTask(): void {
    const payload: TaskRequest = {
      title: this.formTitle.trim(),
      priority: this.formPriority,
      dueDate: this.formDueDate || undefined,
      category: this.formCategory.trim() || undefined,
      description: this.formDescription.trim() || undefined
    };
    if (this.editingId) {
      this.taskService.updateTask(this.editingId, payload).subscribe({
        next: res => {
          const idx = this.tasks.findIndex(t => t.id === this.editingId);
          if (idx !== -1 && res?.data) this.tasks[idx] = res.data;
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    } else {
      this.taskService.createTask(payload).subscribe({
        next: res => {
          if (res?.data) this.tasks.unshift(res.data);
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    }
  }

  toggleTask(t: Task): void {
    const newStatus = t.status !== 'COMPLETED';
    t.status = newStatus ? 'COMPLETED' : 'PENDING';
    this.cdr.markForCheck();
    this.taskService.toggleComplete(t.id, newStatus).subscribe({
      next: res => {
        if (res?.data) t.status = res.data.status;
        this.cdr.markForCheck();
      }
    });
  }

  deleteTask(id: number): void {
    this.confirmService.ask({
      title: 'Delete Task?',
      message: 'This task will be permanently removed from your sprint board.',
      onConfirm: () => {
        this.taskService.deleteTask(id).subscribe({
          next: () => {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.cdr.markForCheck();
          }
        });
      }
    });
  }
}
