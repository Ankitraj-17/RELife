import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NoteService } from '../../core/services/note.service';
import { Note, NoteRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relife-page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">Notes</h1>
          <p class="page-desc">Capture ideas, meeting notes, and documentation.</p>
        </div>
        <button class="btn btn-primary btn-add-pill" (click)="openCreateModal()">
          <span class="material-symbols-outlined">add</span>
          <span>New Note</span>
        </button>
      </header>

      <!-- 4-Stat Metric Ribbon -->
      <section class="metrics-ribbon">
        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">edit_note</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ notes.length }}</span>
            <span class="m-label">Captured Notes</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">keep</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getPinnedCount() }}</span>
            <span class="m-label">Pinned Memos</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">label</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getAllTags().length }}</span>
            <span class="m-label">Active Topics</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">history_edu</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ getUpdatedRecentlyCount() }}</span>
            <span class="m-label">Recent Edits</span>
          </div>
        </div>
      </section>

      <!-- Search & Filter Bar -->
      <div class="notes-search-bar" *ngIf="notes.length || searchQuery || tagFilter">
        <div class="search-box">
          <span class="material-symbols-outlined">search</span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            (input)="onSearchInput()"
            placeholder="Search notes by title or keywords..."
            class="search-input"
          />
          <button *ngIf="searchQuery" (click)="clearSearch()" class="clear-btn">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="tag-chips-wrap" *ngIf="getAllTags().length">
          <button 
            class="tag-pill" 
            [class.active]="tagFilter === ''" 
            (click)="selectTag('')"
          >
            All
          </button>
          <button 
            *ngFor="let t of getAllTags()" 
            class="tag-pill" 
            [class.active]="tagFilter === t" 
            (click)="selectTag(t)"
          >
            #{{ t }}
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="fancy-loading-card card">
        <span class="material-symbols-outlined spin">progress_activity</span>
        <span>Loading notes...</span>
      </div>

      <!-- Empty State with One-Click Starters -->
      <div *ngIf="!loading && !notes.length" class="empty-starter-card card">
        <div class="starter-hero">
          <div class="spark-icon-circle">
            <span class="material-symbols-outlined">edit_note</span>
          </div>
          <h2>No Notes Captured Yet</h2>
          <p>Capture quick thoughts, meeting notes, project plans, and personal checklists.</p>
        </div>

        <div class="templates-grid">
          <div class="template-item" (click)="seedNote('Weekly Review Memo', 'Reflect on what moved the needle, what distracted me, and next actions.', 'review,focus')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">description</span>
            </div>
            <div class="t-text">
              <span class="t-name">Weekly Review Memo</span>
              <span class="t-sub">#review #focus</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedNote('System Architecture Principles', '1. Favor simplicity over cleverness.\n2. Keep interfaces small.\n3. Make state explicit.', 'architecture,engineering')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">architecture</span>
            </div>
            <div class="t-text">
              <span class="t-name">Architecture Principles</span>
              <span class="t-sub">#architecture</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedNote('Quarterly Objectives & Key Results', 'O1: Deliver high impact product velocity\nKR1: Zero crash rate\nKR2: 99.9% uptime', 'strategy,goals')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">flag</span>
            </div>
            <div class="t-text">
              <span class="t-name">Quarterly OKRs</span>
              <span class="t-sub">#strategy #goals</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>
        </div>
      </div>

      <!-- Notes Grid -->
      <div *ngIf="!loading && filteredNotes.length" class="notes-bento-grid">
        <div 
          *ngFor="let n of filteredNotes" 
          class="note-fancy-card card" 
          [class.is-pinned]="n.pinned"
        >
          <div class="note-card-top">
            <div class="note-title-wrap">
              <span class="material-symbols-outlined pin-icon" *ngIf="n.pinned">keep</span>
              <h3 class="note-title">{{ n.title }}</h3>
            </div>
            <div class="note-actions">
              <button class="icon-action-btn" (click)="togglePin(n)" [title]="n.pinned ? 'Unpin Note' : 'Pin Note'">
                <span class="material-symbols-outlined">{{ n.pinned ? 'keep_off' : 'keep' }}</span>
              </button>
              <button class="icon-action-btn" (click)="openEditModal(n)" title="Edit Note">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button class="icon-action-btn danger" (click)="deleteNote(n.id)" title="Delete Note">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </div>
          </div>

          <p class="note-body-text" *ngIf="n.body">{{ n.body }}</p>

          <div class="note-card-foot">
            <div class="note-tags-list" *ngIf="n.tags">
              <span *ngFor="let tag of splitTags(n.tags)" class="note-tag-chip">#{{ tag }}</span>
            </div>
            <span class="note-timestamp">{{ n.updatedAt || n.createdAt | date:'mediumDate' }}</span>
          </div>
        </div>
      </div>

      <!-- Add / Edit Modal -->
      <div *ngIf="showModal" class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-head">
            <h3>{{ editingId ? 'Edit Note' : 'Capture New Note' }}</h3>
            <button class="modal-close-btn" (click)="closeModal()">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form (ngSubmit)="saveNote()" class="modal-form">
            <div class="form-field">
              <label>Note Title *</label>
              <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="Concept, title, or main idea" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Tags (comma separated)</label>
              <input type="text" [(ngModel)]="formTags" name="tags" placeholder="e.g. ideas, work, sprint, read" class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Content & Body</label>
              <textarea [(ngModel)]="formBody" name="body" rows="6" placeholder="Write markdown, ideas, meeting takeaways..." class="input-ctrl"></textarea>
            </div>

            <div class="form-checkbox-row">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="formPinned" name="pinned" />
                <span>Pin to top of knowledge vault</span>
              </label>
            </div>

            <div class="modal-foot">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="!formTitle.trim()">
                Save Note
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
      background: #eef2ff;
      border: 1px solid #c7d2fe;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #6366f1;
      background: #eef2ff;
      border: 1px solid #c7d2fe;
      margin-bottom: 0.5rem;
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #6366f1;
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
    .metric-icon-box.iris { background: #f0f1ff; color: #6366f1; }
    .metric-icon-box.green { background: #ecf7f1; color: #1d7c54; }
    .metric-icon-box.amber { background: #fef6ec; color: #d9822b; }
    .metric-icon-box.terracotta { background: #fff1ed; color: #ff5833; }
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

    /* Notes Search Bar */
    .notes-search-bar {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .search-box {
      position: relative;
      display: flex;
      align-items: center;
      max-width: 480px;
    }
    .search-box .material-symbols-outlined {
      position: absolute;
      left: 1rem;
      color: #9ca3af;
      font-size: 20px;
    }
    .search-input {
      width: 100%;
      padding: 0.75rem 2.5rem 0.75rem 2.75rem;
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 14px;
      font-size: 0.875rem;
      color: #111827;
      box-shadow: 0 1px 4px rgba(0,0,0,0.02);
      transition: all 0.15s ease;
    }
    .search-input:focus {
      outline: none;
      border-color: #111111;
      box-shadow: 0 0 0 2px rgba(17, 17, 17, 0.08);
    }
    .clear-btn {
      position: absolute;
      right: 0.75rem;
      background: transparent;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .tag-chips-wrap {
      display: flex;
      gap: 0.45rem;
      overflow-x: auto;
      padding-bottom: 0.2rem;
    }
    .tag-pill {
      padding: 0.35rem 0.85rem;
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #4b5563;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .tag-pill:hover { border-color: #d1d5db; color: #111827; }
    .tag-pill.active { background: #111827; color: #ffffff; border-color: #111827; }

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
      color: #6366f1;
      animation: spinAnim 1s linear infinite;
    }
    @keyframes spinAnim { to { transform: rotate(360deg); } }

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

    /* Bento Grid */
    .notes-bento-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.25rem;
    }
    .note-fancy-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 18px;
      padding: 1.35rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      box-shadow: 0 2px 10px rgba(0,0,0,0.02);
      transition: all 0.2s ease;
    }
    .note-fancy-card:hover {
      border-color: #e5e7eb;
      box-shadow: 0 8px 24px -4px rgba(0,0,0,0.05);
      transform: translateY(-2px);
    }
    .note-fancy-card.is-pinned {
      border-color: #fde68a;
      background: linear-gradient(180deg, #fffbeb 0%, #ffffff 40%);
    }

    .note-card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.5rem;
    }
    .note-title-wrap {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      flex: 1;
      min-width: 0;
    }
    .pin-icon { font-size: 18px; color: #d97706; }
    .note-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: #111827;
      line-height: 1.25;
    }

    .note-actions {
      display: flex;
      gap: 0.25rem;
      flex-shrink: 0;
    }
    .icon-action-btn {
      background: transparent;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #9ca3af;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .icon-action-btn:hover { background: #f9fafb; color: #111827; border-color: #d1d5db; }
    .icon-action-btn.danger:hover { background: #fee2e2; color: #ef4444; border-color: #fca5a5; }
    .icon-action-btn .material-symbols-outlined { font-size: 16px; }

    .note-body-text {
      font-size: 0.875rem;
      color: #4b5563;
      line-height: 1.5;
      white-space: pre-line;
      display: -webkit-box;
      -webkit-line-clamp: 5;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .note-card-foot {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 0.65rem;
      border-top: 1px solid #f9fafb;
    }
    .note-tags-list {
      display: flex;
      gap: 0.35rem;
      flex-wrap: wrap;
    }
    .note-tag-chip {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--text-secondary);
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      padding: 0.15rem 0.5rem;
      border-radius: var(--radius-xs);
    }
    .note-timestamp {
      font-size: 0.75rem;
      color: #9ca3af;
    }

    /* Modal */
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
      max-width: 540px;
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
    .modal-head h3 { font-size: 1.15rem; font-weight: 800; color: #111827; }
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
      width: 100%;
    }
    .input-ctrl:focus {
      outline: none;
      background: #ffffff;
      border-color: #111111;
      box-shadow: 0 0 0 2px rgba(17, 17, 17, 0.08);
    }
    .form-checkbox-row {
      display: flex;
      align-items: center;
    }
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: #374151;
      font-weight: 600;
      cursor: pointer;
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
    .btn-secondary { background: #f3f4f6; color: #4b5563; }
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
export class NotesComponent implements OnInit {
  private noteService = inject(NoteService);
  private cdr = inject(ChangeDetectorRef);

  notes: Note[] = [];
  loading = false;

  searchQuery = '';
  tagFilter = '';

  showModal = false;
  editingId: number | null = null;
  formTitle = '';
  formBody = '';
  formTags = '';
  formPinned = false;

  ngOnInit(): void {
    this.loadNotes();
  }

  loadNotes(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.noteService.getNotes().subscribe({
      next: res => {
        this.notes = res?.data || [];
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

  get filteredNotes(): Note[] {
    let result = [...this.notes];

    // Filter by search query
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(n => 
        n.title.toLowerCase().includes(q) || 
        (n.body && n.body.toLowerCase().includes(q))
      );
    }

    // Filter by tag
    if (this.tagFilter.trim()) {
      const tag = this.tagFilter.toLowerCase().trim();
      result = result.filter(n => 
        n.tags && n.tags.toLowerCase().includes(tag)
      );
    }

    // Sort: pinned first, then newest
    return result.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
    });
  }

  onSearchInput(): void {
    this.cdr.markForCheck();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.cdr.markForCheck();
  }

  selectTag(tag: string): void {
    this.tagFilter = tag;
    this.cdr.markForCheck();
  }

  getAllTags(): string[] {
    const set = new Set<string>();
    for (const n of this.notes) {
      if (n.tags) {
        n.tags.split(',').forEach(t => {
          const trimmed = t.trim();
          if (trimmed) set.add(trimmed);
        });
      }
    }
    return Array.from(set);
  }

  splitTags(tagsStr: string): string[] {
    return tagsStr.split(',').map(t => t.trim()).filter(Boolean);
  }

  getPinnedCount(): number {
    return this.notes.filter(n => n.pinned).length;
  }

  getUpdatedRecentlyCount(): number {
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return this.notes.filter(n => new Date(n.updatedAt || n.createdAt).getTime() > dayAgo).length;
  }

  seedNote(title: string, body: string, tags: string): void {
    const payload: NoteRequest = {
      title,
      body,
      tags,
      pinned: false
    };

    this.noteService.createNote(payload).subscribe({
      next: res => {
        if (res?.data) {
          this.notes.unshift(res.data);
          this.cdr.markForCheck();
        }
      },
      error: () => {
        // Optimistic local fallback
        const mock: Note = {
          id: Date.now(),
          title,
          body,
          tags,
          pinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        this.notes.unshift(mock);
        this.cdr.markForCheck();
      }
    });
  }

  togglePin(n: Note): void {
    this.noteService.togglePin(n.id).subscribe({
      next: res => {
        if (res?.data) {
          n.pinned = res.data.pinned;
        } else {
          n.pinned = !n.pinned;
        }
        this.cdr.markForCheck();
      },
      error: () => {
        n.pinned = !n.pinned;
        this.cdr.markForCheck();
      }
    });
  }

  openCreateModal(): void {
    this.editingId = null;
    this.formTitle = '';
    this.formBody = '';
    this.formTags = '';
    this.formPinned = false;
    this.showModal = true;
  }

  openEditModal(n: Note): void {
    this.editingId = n.id;
    this.formTitle = n.title;
    this.formBody = n.body || '';
    this.formTags = n.tags || '';
    this.formPinned = n.pinned;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveNote(): void {
    const payload: NoteRequest = {
      title: this.formTitle.trim(),
      body: this.formBody.trim() || undefined,
      tags: this.formTags.trim() || undefined,
      pinned: this.formPinned
    };

    if (this.editingId) {
      this.noteService.updateNote(this.editingId, payload).subscribe({
        next: res => {
          const idx = this.notes.findIndex(n => n.id === this.editingId);
          if (idx !== -1 && res?.data) this.notes[idx] = res.data;
          this.closeModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    } else {
      this.noteService.createNote(payload).subscribe({
        next: res => {
          if (res?.data) this.notes.unshift(res.data);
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

  deleteNote(id: number): void {
    if (!confirm('Are you sure you want to delete this note?')) return;
    this.noteService.deleteNote(id).subscribe({
      next: () => {
        this.notes = this.notes.filter(n => n.id !== id);
        this.cdr.markForCheck();
      },
      error: () => {
        this.notes = this.notes.filter(n => n.id !== id);
        this.cdr.markForCheck();
      }
    });
  }
}
