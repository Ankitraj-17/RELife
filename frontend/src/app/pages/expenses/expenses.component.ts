import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../core/services/expense.service';
import { Expense, ExpenseRequest, ExpenseSummary } from '../../core/models/api.models';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relife-page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">Expenses</h1>
          <p class="page-desc">Track personal spending, subscriptions, and financial overview.</p>
        </div>
        <button class="btn btn-primary btn-add-pill" (click)="openCreateModal()">
          <span class="material-symbols-outlined">add</span>
          <span>Log Expense</span>
        </button>
      </header>

      <!-- 4-Stat Financial Summary Ribbon -->
      <section class="metrics-ribbon">
        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">payments</span>
          </div>
          <div class="metric-data">
            <span class="m-val">₹{{ (summary?.todayTotal || 0) | number:'1.0-0' }}</span>
            <span class="m-label">Today's Outlay</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">date_range</span>
          </div>
          <div class="metric-data">
            <span class="m-val">₹{{ (summary?.weekTotal || 0) | number:'1.0-0' }}</span>
            <span class="m-label">Rolling 7 Days</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">account_balance</span>
          </div>
          <div class="metric-data">
            <span class="m-val">₹{{ (summary?.monthTotal || 0) | number:'1.0-0' }}</span>
            <span class="m-label">Calendar Month</span>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon-box">
            <span class="material-symbols-outlined">receipt_long</span>
          </div>
          <div class="metric-data">
            <span class="m-val">{{ expenses.length }}</span>
            <span class="m-label">Transactions</span>
          </div>
        </div>
      </section>

      <!-- Capital Allocation Radar Bento -->
      <section class="capital-allocation-bento card" *ngIf="expenses.length">
        <div class="allocation-top">
          <div class="alloc-title-stack">
            <span class="alloc-eyebrow">PORTFOLIO OUTFLOWS</span>
            <h3 class="alloc-heading">Capital Allocation Distribution</h3>
          </div>
          <span class="alloc-total">₹{{ getTotalSpend() | number:'1.0-0' }} tracked</span>
        </div>

        <!-- Multi-Color Segmented Bar -->
        <div class="allocation-meter-track">
          <div 
            *ngFor="let seg of getCategoryAllocations()" 
            class="meter-segment" 
            [style.width.%]="seg.percentage"
            [style.background-color]="seg.color"
            [title]="seg.name + ': ' + seg.percentage + '%'"
          ></div>
        </div>

        <!-- Category Legends Strip -->
        <div class="allocation-legend-grid">
          <div *ngFor="let seg of getCategoryAllocations()" class="alloc-legend-item">
            <span class="legend-swatch" [style.background-color]="seg.color"></span>
            <span class="legend-name">{{ seg.name }}</span>
            <span class="legend-pct">{{ seg.percentage }}%</span>
            <span class="legend-val">₹{{ seg.total | number:'1.0-0' }}</span>
          </div>
        </div>
      </section>

      <!-- Category Filter Tabs -->
      <div class="category-tabs-bar" *ngIf="expenses.length">
        <button 
          class="cat-chip" 
          [class.active]="selectedCategory === 'ALL'" 
          (click)="filterByCategory('ALL')"
        >
          All ({{ expenses.length }})
        </button>
        <button 
          *ngFor="let cat of availableCategories" 
          class="cat-chip" 
          [class.active]="selectedCategory === cat" 
          (click)="filterByCategory(cat)"
        >
          {{ cat }}
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="fancy-loading-card card">
        <span class="material-symbols-outlined spin">progress_activity</span>
        <span>Loading expenses...</span>
      </div>

      <!-- Empty State with One-Click Starters -->
      <div *ngIf="!loading && !expenses.length" class="empty-starter-card card">
        <div class="starter-hero">
          <div class="spark-icon-circle">
            <span class="material-symbols-outlined">account_balance_wallet</span>
          </div>
          <h2>Zero Outlays Recorded</h2>
          <p>Awareness creates freedom. Keep track of everyday investments, coffee, and software subscriptions.</p>
        </div>

        <div class="templates-grid">
          <div class="template-item" (click)="seedExpense(250, 'Food & Dining', 'Lunch & Specialty Coffee')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">restaurant</span>
            </div>
            <div class="t-text">
              <span class="t-name">Lunch & Coffee</span>
              <span class="t-sub">₹250 &bull; Food & Dining</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedExpense(1499, 'Tech & Tools', 'Cloud & AI Subscriptions')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">laptop_mac</span>
            </div>
            <div class="t-text">
              <span class="t-name">Software SaaS</span>
              <span class="t-sub">₹1,499 &bull; Tech & Tools</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>

          <div class="template-item" (click)="seedExpense(850, 'Living & Home', 'Weekly Household Supplies')">
            <div class="t-icon-box">
              <span class="material-symbols-outlined">shopping_cart</span>
            </div>
            <div class="t-text">
              <span class="t-name">Groceries</span>
              <span class="t-sub">₹850 &bull; Living & Home</span>
            </div>
            <span class="material-symbols-outlined t-add">add_circle</span>
          </div>
        </div>
      </div>

      <!-- Expenses Ledger List -->
      <div *ngIf="!loading && filteredExpenses.length" class="ledger-cards-list">
        <div *ngFor="let exp of filteredExpenses" class="expense-card card">
          <div class="exp-icon-pill" [ngClass]="getCategoryClass(exp.category)">
            <span class="material-symbols-outlined">{{ getCategoryIcon(exp.category) }}</span>
          </div>

          <div class="exp-main-info">
            <div class="exp-title-row">
              <span class="exp-category-name">{{ exp.category }}</span>
              <span class="exp-date-chip">{{ exp.expenseDate | date:'mediumDate' }}</span>
            </div>
            <p class="exp-note" *ngIf="exp.note">{{ exp.note }}</p>
          </div>

          <div class="exp-amount-col">
            <span class="exp-price">₹{{ exp.amount | number:'1.2-2' }}</span>
            <button class="btn-delete-exp" (click)="deleteExpense(exp.id)" title="Delete record">
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Add Expense Modal -->
      <div *ngIf="showModal" class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-head">
            <h3>Log Financial Outlay</h3>
            <button class="modal-close-btn" (click)="closeModal()">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <form (ngSubmit)="saveExpense()" class="modal-form">
            <div class="form-field">
              <label>Amount (₹) *</label>
              <div class="amount-input-wrap">
                <span class="currency-prefix">₹</span>
                <input 
                  type="number" 
                  [(ngModel)]="formAmount" 
                  name="amount" 
                  required 
                  min="0.01" 
                  step="0.01" 
                  placeholder="0.00" 
                  class="input-ctrl amount-input"
                />
              </div>
            </div>

            <div class="form-field">
              <label>Category *</label>
              <select [(ngModel)]="formCategory" name="category" class="input-ctrl">
                <option value="Food & Dining">Food & Dining</option>
                <option value="Tech & Tools">Tech & Tools</option>
                <option value="Living & Home">Living & Home</option>
                <option value="Transportation">Transportation</option>
                <option value="Health & Wellness">Health & Wellness</option>
                <option value="Leisure & Travel">Leisure & Travel</option>
                <option value="General">General</option>
              </select>
            </div>

            <div class="form-field">
              <label>Date *</label>
              <input type="date" [(ngModel)]="formDate" name="expenseDate" required class="input-ctrl" />
            </div>

            <div class="form-field">
              <label>Description & Notes</label>
              <input type="text" [(ngModel)]="formNote" name="note" placeholder="What was this expense for?" class="input-ctrl" />
            </div>

            <div class="modal-foot">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="formAmount <= 0">
                Record Outlay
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
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #1d7c54;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      margin-bottom: 0.5rem;
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #1d7c54;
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
    .metric-icon-box.green { background: #ecf7f1; color: #1d7c54; }
    .metric-icon-box.amber { background: #fef6ec; color: #d9822b; }
    .metric-icon-box.terracotta { background: #fff1ed; color: #ff5833; }
    .metric-icon-box.slate { background: #f7f3ec; color: #18191b; }

    /* Capital Allocation Radar Bento */
    .capital-allocation-bento {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 20px;
      padding: 1.5rem 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
      box-shadow: 0 4px 16px rgba(24, 25, 27, 0.03);
    }

    .allocation-top {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .alloc-title-stack {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .alloc-eyebrow {
      font-size: 0.6875rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #948e83;
      text-transform: uppercase;
    }

    .alloc-heading {
      font-size: 1.15rem;
      font-weight: 800;
      color: #18191b;
      letter-spacing: -0.015em;
      margin: 0;
    }

    .alloc-total {
      font-size: 0.875rem;
      font-weight: 700;
      color: #78736a;
      background: #f7f3ec;
      padding: 0.25rem 0.65rem;
      border-radius: 8px;
    }

    .allocation-meter-track {
      width: 100%;
      height: 12px;
      background: #f7f3ec;
      border-radius: 9999px;
      display: flex;
      overflow: hidden;
      gap: 2px;
      border: 1px solid var(--border-medium);
    }

    .meter-segment {
      height: 100%;
      transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .meter-segment:first-child {
      border-top-left-radius: 9999px;
      border-bottom-left-radius: 9999px;
    }
    .meter-segment:last-child {
      border-top-right-radius: 9999px;
      border-bottom-right-radius: 9999px;
    }

    .allocation-legend-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
      gap: 0.75rem;
      padding-top: 0.35rem;
    }

    .alloc-legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
    }

    .legend-swatch {
      width: 10px;
      height: 10px;
      border-radius: 3px;
      flex-shrink: 0;
    }

    .legend-name {
      font-weight: 600;
      color: #18191b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
    }

    .legend-pct {
      font-weight: 700;
      color: #78736a;
    }

    .legend-val {
      font-weight: 700;
      color: #18191b;
    }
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

    /* Category Filter Tabs */
    .category-tabs-bar {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.25rem;
    }
    .cat-chip {
      padding: 0.45rem 1rem;
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 9999px;
      font-size: 0.8125rem;
      font-weight: 600;
      color: #4b5563;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s ease;
    }
    .cat-chip:hover {
      border-color: #d1d5db;
      color: #111827;
    }
    .cat-chip.active {
      background: #111827;
      color: #ffffff;
      border-color: #111827;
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
      color: #111111;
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
      border-radius: var(--radius-md);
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
      background: var(--bg-surface);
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
    .t-sub { font-size: 0.75rem; color: var(--text-secondary); }
    .t-add { color: var(--text-secondary); font-size: 20px; }

    /* Expenses List */
    .ledger-cards-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .expense-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: var(--radius-md);
      padding: 1.15rem 1.35rem;
      display: flex;
      align-items: center;
      gap: 1.25rem;
      box-shadow: none;
      transition: all 0.15s ease;
    }
    .expense-card:hover {
      border-color: var(--border-bright);
    }

    .exp-icon-pill {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: var(--bg-surface-hover);
      color: var(--text-secondary);
      border: 1px solid var(--border-medium);
    }
    .exp-icon-pill.food,
    .exp-icon-pill.tech,
    .exp-icon-pill.living,
    .exp-icon-pill.transport,
    .exp-icon-pill.health,
    .exp-icon-pill.leisure,
    .exp-icon-pill.general {
      background: var(--bg-surface-hover);
      color: var(--text-secondary);
      border: 1px solid var(--border-medium);
    }
    .exp-icon-pill .material-symbols-outlined { font-size: 20px; }

    .exp-main-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }
    .exp-title-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .exp-category-name {
      font-size: 0.95rem;
      font-weight: 700;
      color: #111827;
    }
    .exp-date-chip {
      font-size: 0.75rem;
      color: #9ca3af;
      font-weight: 500;
    }
    .exp-note {
      font-size: 0.8125rem;
      color: #6b7280;
    }

    .exp-amount-col {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .exp-price {
      font-size: 1.15rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.01em;
    }
    .btn-delete-exp {
      background: transparent;
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #9ca3af;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-delete-exp:hover {
      background: #fee2e2;
      color: #ef4444;
      border-color: #fca5a5;
    }
    .btn-delete-exp .material-symbols-outlined { font-size: 16px; }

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
      max-width: 480px;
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
    .amount-input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    .currency-prefix {
      position: absolute;
      left: 1rem;
      font-size: 1.1rem;
      font-weight: 800;
      color: #6b7280;
    }
    .amount-input {
      padding-left: 2.25rem !important;
      font-size: 1.15rem !important;
      font-weight: 700;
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
export class ExpensesComponent implements OnInit {
  private expenseService = inject(ExpenseService);
  private cdr = inject(ChangeDetectorRef);

  expenses: Expense[] = [];
  summary: ExpenseSummary | null = null;
  loading = false;

  selectedCategory = 'ALL';
  availableCategories: string[] = [];

  showModal = false;
  formAmount = 0;
  formCategory = 'Food & Dining';
  formDate = new Date().toISOString().split('T')[0];
  formNote = '';

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.expenseService.getExpenses().subscribe({
      next: res => {
        this.expenses = res?.data || [];
        this.updateCategories();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });

    this.expenseService.getSummary().subscribe({
      next: res => {
        if (res?.data) {
          this.summary = res.data;
          this.cdr.markForCheck();
        }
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

  getTotalSpend(): number {
    return this.expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  }

  getCategoryAllocations(): { name: string; total: number; percentage: number; color: string }[] {
    const total = this.getTotalSpend();
    if (!total) return [];
    
    const catMap = new Map<string, number>();
    for (const exp of this.expenses) {
      const cat = exp.category || 'Other';
      catMap.set(cat, (catMap.get(cat) || 0) + (exp.amount || 0));
    }

    const colorPalette: { [cat: string]: string } = {
      'Food & Dining': '#111111',
      'Tech & Tools': '#334155',
      'Living & Home': '#475569',
      'Transportation': '#64748b',
      'Health & Wellness': '#94a3b8',
      'Leisure & Travel': '#cbd5e1'
    };

    const result: { name: string; total: number; percentage: number; color: string }[] = [];
    catMap.forEach((amt, cat) => {
      const pct = Math.max(1, Math.round((amt / total) * 100));
      result.push({
        name: cat,
        total: amt,
        percentage: pct,
        color: colorPalette[cat] || '#78736a'
      });
    });

    return result.sort((a, b) => b.total - a.total);
  }

  get filteredExpenses(): Expense[] {
    if (this.selectedCategory === 'ALL') {
      return this.expenses;
    }
    return this.expenses.filter(e => e.category === this.selectedCategory);
  }

  filterByCategory(cat: string): void {
    this.selectedCategory = cat;
    this.cdr.markForCheck();
  }

  updateCategories(): void {
    const set = new Set(this.expenses.map(e => e.category));
    this.availableCategories = Array.from(set);
  }

  getCategoryIcon(cat: string): string {
    switch (cat) {
      case 'Food & Dining': return 'restaurant';
      case 'Tech & Tools': return 'laptop_mac';
      case 'Living & Home': return 'home';
      case 'Transportation': return 'commute';
      case 'Health & Wellness': return 'fitness_center';
      case 'Leisure & Travel': return 'flight';
      default: return 'receipt_long';
    }
  }

  getCategoryClass(cat: string): string {
    switch (cat) {
      case 'Food & Dining': return 'food';
      case 'Tech & Tools': return 'tech';
      case 'Living & Home': return 'living';
      case 'Transportation': return 'transport';
      case 'Health & Wellness': return 'health';
      case 'Leisure & Travel': return 'leisure';
      default: return 'general';
    }
  }

  seedExpense(amount: number, category: string, note: string): void {
    const today = new Date().toISOString().split('T')[0];
    const payload: ExpenseRequest = {
      amount,
      category,
      expenseDate: today,
      note
    };

    this.expenseService.createExpense(payload).subscribe({
      next: res => {
        if (res?.data) {
          this.expenses.unshift(res.data);
          this.updateCategories();
          this.recalculateSummaryLocal(amount);
          this.cdr.markForCheck();
        }
      },
      error: () => {
        // Optimistic local fallback
        const mock: Expense = {
          id: Date.now(),
          amount,
          category,
          expenseDate: today,
          note,
          createdAt: new Date().toISOString()
        };
        this.expenses.unshift(mock);
        this.updateCategories();
        this.recalculateSummaryLocal(amount);
        this.cdr.markForCheck();
      }
    });
  }

  recalculateSummaryLocal(addedAmount: number): void {
    if (!this.summary) {
      this.summary = {
        todayTotal: addedAmount,
        weekTotal: addedAmount,
        monthTotal: addedAmount,
        categoryBreakdown: []
      };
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

  closeModal(): void {
    this.showModal = false;
  }

  saveExpense(): void {
    const payload: ExpenseRequest = {
      amount: this.formAmount,
      category: this.formCategory,
      expenseDate: this.formDate,
      note: this.formNote.trim() || undefined
    };

    this.expenseService.createExpense(payload).subscribe({
      next: res => {
        if (res?.data) {
          this.expenses.unshift(res.data);
          this.updateCategories();
          this.recalculateSummaryLocal(this.formAmount);
        }
        this.closeModal();
        this.cdr.markForCheck();
      },
      error: () => {
        this.closeModal();
        this.cdr.markForCheck();
      }
    });
  }

  deleteExpense(id: number): void {
    if (!confirm('Are you sure you want to delete this expense record?')) return;
    this.expenseService.deleteExpense(id).subscribe({
      next: () => {
        this.expenses = this.expenses.filter(e => e.id !== id);
        this.updateCategories();
        this.cdr.markForCheck();
      },
      error: () => {
        this.expenses = this.expenses.filter(e => e.id !== id);
        this.updateCategories();
        this.cdr.markForCheck();
      }
    });
  }
}
