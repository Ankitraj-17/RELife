import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../core/services/expense.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { Expense, ExpenseRequest, ExpenseSummary } from '../../core/models/api.models';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-wrap">
      <header class="page-top-bar">
        <div>
          <span class="eyebrow">Financial Ledger</span>
          <h1 class="page-h1">
            Expenses
            <span class="custom-svg-badge" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none">
                <rect x="3" y="6" width="22" height="16" rx="4" fill="#f6f7f9" stroke="#0e0e10" stroke-width="1.8"/>
                <circle cx="19" cy="14" r="2.5" fill="#f6c026" stroke="#0e0e10" stroke-width="1.4"/>
              </svg>
            </span>
          </h1>
        </div>

        <div class="top-controls">
          <div class="summary-chips">
            <span class="sum-chip">Today: <strong>₹{{ (summary?.todayTotal || 0) | number:'1.0-0' }}</strong></span>
            <span class="sum-chip gold">Week: <strong>₹{{ (summary?.weekTotal || 0) | number:'1.0-0' }}</strong></span>
            <span class="sum-chip dark">Month: <strong>₹{{ (summary?.monthTotal || 0) | number:'1.0-0' }}</strong></span>
          </div>
          <button class="tino-black-btn" (click)="openCreateModal()">
            <span class="material-symbols-outlined">add</span>
            <span>Log Expense</span>
          </button>
        </div>
      </header>

      <!-- Ledger Table + Allocation Breakdown -->
      <div class="ledger-layout">
        <!-- Left: Itemized Ledger Table -->
        <div class="tino-card ledger-table-card">
          <div class="ledger-head-row">
            <h2 class="tino-section-h2" style="margin:0;">Transaction Ledger</h2>
            <div class="tino-tabs" style="margin:0;">
              <button class="tino-tab-btn" [class.active]="selectedCategory === 'ALL'" (click)="filterByCategory('ALL')">All</button>
              <button *ngFor="let cat of availableCategories" class="tino-tab-btn" [class.active]="selectedCategory === cat" (click)="filterByCategory(cat)">{{ cat }}</button>
            </div>
          </div>

          <div *ngIf="filteredExpenses.length === 0" class="ledger-empty">
            <p>No transactions recorded yet. Quick-seed a starter entry:</p>
            <div class="starter-row">
              <button class="starter-btn" (click)="seedExpense(250, 'Food & Dining', 'Lunch & Coffee')">+ ₹250 Lunch & Coffee</button>
              <button class="starter-btn dark" (click)="seedExpense(1499, 'Tech & Tools', 'Software SaaS')">+ ₹1,499 Software SaaS</button>
              <button class="starter-btn gold" (click)="seedExpense(850, 'Living & Home', 'Groceries')">+ ₹850 Groceries</button>
            </div>
          </div>

          <table *ngIf="filteredExpenses.length > 0" class="ledger-table">
            <thead>
              <tr>
                <th>Item / Note</th>
                <th>Category</th>
                <th>Date</th>
                <th style="text-align:right;">Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let e of filteredExpenses">
                <td class="td-title">{{ e.note || e.category }}</td>
                <td><span class="cat-badge">{{ e.category }}</span></td>
                <td class="td-date">{{ e.expenseDate }}</td>
                <td class="td-amt">₹{{ e.amount | number:'1.0-0' }}</td>
                <td style="text-align:right;">
                  <button class="mini-btn" (click)="deleteExpense(e.id)"><span class="material-symbols-outlined">delete_outline</span></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Right: Category Breakdown -->
        <div class="tino-card alloc-card">
          <h3 class="tino-card-title" style="margin-bottom: 1rem;">Allocation Breakdown</h3>
          <div *ngIf="getCategoryAllocations().length === 0" class="alloc-empty">
            Add an expense to see category percentages.
          </div>
          <div *ngIf="getCategoryAllocations().length > 0" class="alloc-stack">
            <div *ngFor="let a of getCategoryAllocations()" class="alloc-row">
              <div class="alloc-top"><span>{{ a.name }}</span><span>₹{{ a.total | number:'1.0-0' }} ({{ a.percentage }}%)</span></div>
              <div class="tino-rail"><div class="tino-bar-gold" [style.width.%]="a.percentage"></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-dialog tino-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Log Expense</h3>
          <button class="mini-btn" (click)="closeModal()"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form (ngSubmit)="saveExpense()">
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Amount (₹) *</label>
              <input type="number" [(ngModel)]="formAmount" name="amount" required min="1" />
            </div>
            <div class="form-group">
              <label class="form-label">Date *</label>
              <input type="date" [(ngModel)]="formDate" name="date" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select [(ngModel)]="formCategory" name="category">
              <option value="Food & Dining">Food & Dining</option>
              <option value="Tech & Tools">Tech & Tools</option>
              <option value="Living & Home">Living & Home</option>
              <option value="Transportation">Transportation</option>
              <option value="Health & Wellness">Health & Wellness</option>
              <option value="Leisure & Travel">Leisure & Travel</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Note</label>
            <input type="text" [(ngModel)]="formNote" name="note" placeholder="Coffee, SaaS subscription..." />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            <button type="submit" class="tino-black-btn" [disabled]="!formAmount || formAmount <= 0">Save Expense</button>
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
    .top-controls { display: flex; align-items: center; gap: 0.85rem; flex-wrap: wrap; }
    .summary-chips { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .sum-chip { background: #f6f7f9; color: #0e0e10; padding: 0.5rem 0.9rem; border-radius: 12px; font-size: 0.82rem; }
    .sum-chip.gold { background: #f6c026; }
    .sum-chip.dark { background: #0e0e10; color: #ffffff; }

    .ledger-layout { display: grid; grid-template-columns: 1.65fr 1fr; gap: 1.5rem; align-items: start; }
    .ledger-head-row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
    .ledger-table { width: 100%; border-collapse: collapse; }
    .ledger-table th { text-align: left; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: #9ca3af; padding: 0.65rem 0.5rem; border-bottom: 1px solid #f1f1f4; }
    .ledger-table td { padding: 0.9rem 0.5rem; border-bottom: 1px solid #f6f7f9; font-size: 0.88rem; }
    .td-title { font-weight: 700; color: #0e0e10; }
    .cat-badge { background: #f6f7f9; color: #52525b; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.74rem; font-weight: 600; }
    .td-date { color: #9ca3af; font-size: 0.8rem; }
    .td-amt { text-align: right; font-weight: 800; color: #0e0e10; }
    .mini-btn { background: transparent; border: none; color: #9ca3af; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; }
    .mini-btn:hover { color: #f6c026; }

    .ledger-empty { padding: 2rem 0; text-align: center; color: #6b7280; font-size: 0.88rem; }
    .starter-row { display: flex; justify-content: center; gap: 0.65rem; flex-wrap: wrap; margin-top: 1rem; }
    .starter-btn { padding: 0.55rem 1rem; border-radius: 12px; border: 1px solid #ededf0; background: #ffffff; color: #0e0e10; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .starter-btn.dark { background: #0e0e10; color: #ffffff; border-color: #0e0e10; }
    .starter-btn.gold { background: #f6c026; color: #0e0e10; border-color: #f6c026; }

    .tino-card-title { font-size: 1rem; font-weight: 700; color: #0e0e10; margin: 0; }
    .alloc-empty { font-size: 0.84rem; color: #9ca3af; }
    .alloc-stack { display: flex; flex-direction: column; gap: 0.9rem; }
    .alloc-top { display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; color: #0e0e10; margin-bottom: 0.35rem; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(14,14,16,0.45); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .modal-dialog { width: 100%; max-width: 440px; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .modal-header h3 { margin: 0; font-size: 1.15rem; font-weight: 800; }
    .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }

    @media (max-width: 960px) { .ledger-layout { grid-template-columns: 1fr; } }
  `]
})
export class ExpensesComponent implements OnInit {
  private expenseService = inject(ExpenseService);
  private confirmService = inject(ConfirmService);
  private cdr = inject(ChangeDetectorRef);

  expenses: Expense[] = [];
  summary: ExpenseSummary | null = null;
  selectedCategory = 'ALL';
  availableCategories: string[] = [];

  showModal = false;
  formAmount = 0;
  formCategory = 'Food & Dining';
  formDate = new Date().toISOString().split('T')[0];
  formNote = '';

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.expenseService.getExpenses().subscribe({
      next: res => {
        this.expenses = res?.data || [];
        this.updateCategories();
        this.cdr.markForCheck();
      }
    });
    this.expenseService.getSummary().subscribe({
      next: res => {
        if (res?.data) { this.summary = res.data; this.cdr.markForCheck(); }
      }
    });
  }

  getTotalSpend(): number { return this.expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0); }

  getCategoryAllocations(): { name: string; total: number; percentage: number }[] {
    const total = this.getTotalSpend();
    if (!total) return [];
    const catMap = new Map<string, number>();
    for (const exp of this.expenses) {
      const cat = exp.category || 'Other';
      catMap.set(cat, (catMap.get(cat) || 0) + (exp.amount || 0));
    }
    const result: { name: string; total: number; percentage: number }[] = [];
    catMap.forEach((amt, cat) => result.push({ name: cat, total: amt, percentage: Math.max(1, Math.round((amt / total) * 100)) }));
    return result.sort((a, b) => b.total - a.total);
  }

  get filteredExpenses(): Expense[] {
    return this.selectedCategory === 'ALL' ? this.expenses : this.expenses.filter(e => e.category === this.selectedCategory);
  }

  filterByCategory(cat: string): void { this.selectedCategory = cat; }
  updateCategories(): void { this.availableCategories = Array.from(new Set(this.expenses.map(e => e.category))); }

  seedExpense(amount: number, category: string, note: string): void {
    const today = new Date().toISOString().split('T')[0];
    this.expenseService.createExpense({ amount, category, expenseDate: today, note }).subscribe({
      next: res => {
        if (res?.data) {
          this.expenses.unshift(res.data);
          this.updateCategories();
          this.recalculateSummaryLocal(amount);
          this.cdr.markForCheck();
        }
      }
    });
  }

  recalculateSummaryLocal(addedAmount: number): void {
    if (!this.summary) {
      this.summary = { todayTotal: addedAmount, weekTotal: addedAmount, monthTotal: addedAmount, categoryBreakdown: [] };
    } else {
      this.summary.todayTotal = (this.summary.todayTotal || 0) + addedAmount;
      this.summary.weekTotal = (this.summary.weekTotal || 0) + addedAmount;
      this.summary.monthTotal = (this.summary.monthTotal || 0) + addedAmount;
    }
  }

  openCreateModal(): void {
    this.formAmount = 0;
    this.formCategory = 'Food & Dining';
    this.formDate = new Date().toISOString().split('T')[0];
    this.formNote = '';
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; }

  saveExpense(): void {
    this.expenseService.createExpense({ amount: this.formAmount, category: this.formCategory, expenseDate: this.formDate, note: this.formNote.trim() || undefined }).subscribe({
      next: res => {
        if (res?.data) {
          this.expenses.unshift(res.data);
          this.updateCategories();
          this.recalculateSummaryLocal(this.formAmount);
        }
        this.closeModal();
        this.cdr.markForCheck();
      }
    });
  }

  deleteExpense(id: number): void {
    this.confirmService.ask({
      title: 'Delete Expense?',
      message: 'This transaction will be permanently removed from your ledger.',
      onConfirm: () => {
        this.expenseService.deleteExpense(id).subscribe({
          next: () => {
            this.expenses = this.expenses.filter(e => e.id !== id);
            this.updateCategories();
            this.cdr.markForCheck();
          }
        });
      }
    });
  }
}
