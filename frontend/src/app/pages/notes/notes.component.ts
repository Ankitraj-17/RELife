import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NoteService } from '../../core/services/note.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { Note, NoteRequest } from '../../core/models/api.models';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrap">
      <header class="page-top-bar">
        <div>
          <span class="eyebrow">Knowledge Base</span>
          <h1 class="page-h1">
            Notes
            <span class="custom-svg-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                <rect x="5" y="4" width="18" height="20" rx="4" fill="#f6f7f9" stroke="#0e0e10" stroke-width="1.8"/>
                <path d="M9 10h10M9 14h10M9 18h6" stroke="#0e0e10" stroke-width="1.8" stroke-linecap="round"/>
                <circle cx="20" cy="7" r="3" fill="#f6c026"/>
              </svg>
            </span>
          </h1>
        </div>

        <div class="top-controls">
          <div class="search-pill-inline">
            <span class="material-symbols-outlined">search</span>
            <input type="text" [(ngModel)]="searchQuery" placeholder="Search notes..." />
          </div>
          <button class="tino-black-btn" (click)="openCreateModal()">
            <span class="material-symbols-outlined">add</span>
            <span>New Note</span>
          </button>
        </div>
      </header>

      <!-- Tag Filter Strip -->
      <div class="tino-tabs" *ngIf="getAllTags().length > 0">
        <button class="tino-tab-btn" [class.active]="tagFilter === ''" (click)="selectTag('')">All Notes ({{ notes.length }})</button>
        <button *ngFor="let tag of getAllTags()" class="tino-tab-btn" [class.active]="tagFilter === tag" (click)="selectTag(tag)">#{{ tag }}</button>
      </div>

      <!-- 3-COLUMN MASONRY NOTE GRID -->
      <div class="notes-3col">
        <ng-container *ngIf="filteredNotes.length === 0">
          <div class="tino-card note-card dark-card" (click)="seedNote('Weekly Review Memo', 'Key wins, lessons learned, and next week priorities.', 'review,focus')" style="cursor:pointer;">
            <span class="note-tag-chip dark">+ Starter Note</span>
            <h3 class="tino-card-title">Weekly Review Memo</h3>
            <p class="tino-card-sub">Tap to create this starter memo in your workspace.</p>
          </div>
          <div class="tino-card note-card" (click)="seedNote('Architecture Principles', 'Keep modules small, predictable, and well-tested.', 'architecture')" style="cursor:pointer;">
            <span class="note-tag-chip">+ Starter Note</span>
            <h3 class="tino-card-title">Architecture Principles</h3>
            <p class="tino-card-sub">Tap to capture this engineering note.</p>
          </div>
          <div class="tino-gold-card note-card" (click)="seedNote('Quarterly OKRs', 'Top 3 measurable outcomes for this quarter.', 'strategy,goals')" style="cursor:pointer;">
            <span class="note-tag-chip gold">+ Starter Note</span>
            <h3 class="tino-card-title" style="color:#0e0e10;">Quarterly OKRs</h3>
            <p class="tino-card-sub" style="color:#0e0e10; opacity:0.8;">Tap to create your quarterly strategy note.</p>
          </div>
        </ng-container>

        <div *ngFor="let n of filteredNotes" class="tino-card note-card" [class.dark-card]="n.pinned">
          <div class="note-head">
            <h3 class="tino-card-title" (click)="openEditModal(n)" style="cursor:pointer;">{{ n.title }}</h3>
            <div class="note-actions">
              <button class="mini-btn" [class.pinned]="n.pinned" (click)="togglePin(n)" title="Pin note">
                <span class="material-symbols-outlined">push_pin</span>
              </button>
              <button class="mini-btn" (click)="openEditModal(n)" title="Edit"><span class="material-symbols-outlined">edit</span></button>
              <button class="mini-btn" (click)="deleteNote(n.id)" title="Delete"><span class="material-symbols-outlined">delete_outline</span></button>
            </div>
          </div>

          <p class="note-body" (click)="openEditModal(n)">{{ n.body || 'No content' }}</p>

          <div class="note-tags-row" *ngIf="n.tags">
            <span *ngFor="let t of splitTags(n.tags)" class="note-tag-chip" [class.dark]="n.pinned">#{{ t }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-dialog tino-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Note' : 'New Note' }}</h3>
          <button class="mini-btn" (click)="closeModal()"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form (ngSubmit)="saveNote()">
          <div class="form-group">
            <label class="form-label">Title *</label>
            <input type="text" [(ngModel)]="formTitle" name="title" required placeholder="Note title..." />
          </div>
          <div class="form-group">
            <label class="form-label">Content</label>
            <textarea rows="5" [(ngModel)]="formBody" name="body" placeholder="Write your thoughts..."></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Tags (comma separated)</label>
            <input type="text" [(ngModel)]="formTags" name="tags" placeholder="review, ideas, strategy" />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            <button type="submit" class="tino-black-btn" [disabled]="!formTitle.trim()">Save Note</button>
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
    .search-pill-inline { display: flex; align-items: center; background: #f6f7f9; border-radius: 14px; padding: 0 0.9rem; height: 42px; width: 230px; }
    .search-pill-inline .material-symbols-outlined { font-size: 18px; color: #9ca3af; margin-right: 0.5rem; }
    .search-pill-inline input { border: none; background: transparent; outline: none; font-size: 0.84rem; width: 100%; height: auto; padding: 0; }

    .notes-3col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.35rem; align-items: start; }
    .note-card { display: flex; flex-direction: column; gap: 0.85rem; min-height: 190px; }
    .note-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; }
    .tino-card-title { font-size: 1.02rem; font-weight: 700; margin: 0; }
    .tino-card-sub { font-size: 0.82rem; color: #9ca3af; margin: 0; }
    .note-actions { display: flex; gap: 0.15rem; }
    .mini-btn { background: transparent; border: none; color: #9ca3af; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
    .mini-btn:hover, .mini-btn.pinned { color: #f6c026; }
    .note-body { font-size: 0.86rem; line-height: 1.55; color: #52525b; margin: 0; flex: 1; white-space: pre-line; cursor: pointer; }
    .dark-card .note-body { color: #d4d4d8; }
    .note-tags-row { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .note-tag-chip { font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 9999px; background: #f6f7f9; color: #52525b; width: fit-content; }
    .note-tag-chip.dark { background: #222226; color: #f6c026; }
    .note-tag-chip.gold { background: #0e0e10; color: #ffffff; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(14,14,16,0.45); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .modal-dialog { width: 100%; max-width: 500px; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .modal-header h3 { margin: 0; font-size: 1.15rem; font-weight: 800; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }

    @media (max-width: 960px) { .notes-3col { grid-template-columns: 1fr; } }
  `]
})
export class NotesComponent implements OnInit {
  private noteService = inject(NoteService);
  private confirmService = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);

  notes: Note[] = [];
  searchQuery = '';
  tagFilter = '';

  showModal = false;
  editingId: number | null = null;
  formTitle = '';
  formBody = '';
  formTags = '';
  formPinned = false;

  ngOnInit(): void { this.loadNotes(); }

  loadNotes(): void {
    this.noteService.getNotes().subscribe({
      next: res => {
        this.notes = res?.data || [];
        this.cdr.markForCheck();
      }
    });
  }

  get filteredNotes(): Note[] {
    let result = [...this.notes];
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(n => n.title.toLowerCase().includes(q) || (n.body && n.body.toLowerCase().includes(q)));
    }
    if (this.tagFilter.trim()) {
      const tag = this.tagFilter.toLowerCase().trim();
      result = result.filter(n => n.tags && n.tags.toLowerCase().includes(tag));
    }
    return result.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
    });
  }

  selectTag(tag: string): void { this.tagFilter = tag; }

  getAllTags(): string[] {
    const set = new Set<string>();
    for (const n of this.notes) {
      if (n.tags) n.tags.split(',').forEach(t => { if (t.trim()) set.add(t.trim()); });
    }
    return Array.from(set);
  }

  splitTags(tagsStr: string): string[] { return tagsStr.split(',').map(t => t.trim()).filter(Boolean); }

  seedNote(title: string, body: string, tags: string): void {
    this.noteService.createNote({ title, body, tags, pinned: false }).subscribe({
      next: res => {
        if (res?.data) this.notes.unshift(res.data);
        this.cdr.markForCheck();
      }
    });
  }

  togglePin(n: Note): void {
    this.noteService.togglePin(n.id).subscribe({
      next: res => {
        n.pinned = res?.data ? res.data.pinned : !n.pinned;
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

  closeModal(): void { this.showModal = false; }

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
        }
      });
    } else {
      this.noteService.createNote(payload).subscribe({
        next: res => {
          if (res?.data) this.notes.unshift(res.data);
          this.closeModal();
          this.cdr.markForCheck();
        }
      });
    }
  }

  deleteNote(id: number): void {
    this.confirmService.ask({
      title: 'Delete Note?',
      message: 'This note will be permanently deleted from your workspace.',
      onConfirm: () => {
        this.noteService.deleteNote(id).subscribe({
          next: () => {
            this.notes = this.notes.filter(n => n.id !== id);
            this.cdr.markForCheck();
          }
        });
      }
    });
  }
}
