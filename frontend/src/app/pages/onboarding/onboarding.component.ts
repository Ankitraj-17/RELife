import { Component, inject, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface OnboardingOption {
  key: string;
  badgeNumber: string;
  icon: string;
  title: string;
  description: string;
  category: string;
  accent: 'terracotta' | 'sage' | 'amber' | 'iris';
}

interface OnboardingStep {
  stepNumber: string;
  stepName: string;
  question: string;
  context: string;
  options: OnboardingOption[];
}

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="onboarding-canvas">
      <!-- Minimalist Architectural Topbar -->
      <header class="onboarding-topbar">
        <a routerLink="/" class="brand-anchor">
          <div class="brand-mark">
            <span class="mark-dot dot-1"></span>
            <span class="mark-dot dot-2"></span>
            <span class="mark-dot dot-3"></span>
            <span class="mark-dot dot-4"></span>
          </div>
          <span class="brand-title">RELife</span>
          <span class="brand-badge">Setup</span>
        </a>

        <!-- Stepper Progress Navigator -->
        <nav class="stepper-nav" aria-label="Onboarding Progress">
          <div 
            *ngFor="let s of stepPills; let i = index" 
            class="step-pill"
            [class.active]="currentStepIndex === i"
            [class.completed]="currentStepIndex > i"
            (click)="jumpToStep(i)"
          >
            <span class="step-num">{{ i + 1 }}</span>
            <span class="step-label">{{ s }}</span>
            <span class="step-divider" *ngIf="i < stepPills.length - 1"></span>
          </div>
        </nav>

        <div class="topbar-right">
          <a routerLink="/login" class="link-subtle">
            <span>Sign in</span>
            <span class="material-symbols-outlined nav-arrow">arrow_forward</span>
          </a>
        </div>
      </header>

      <!-- Main Stage -->
      <main class="onboarding-stage">
        <!-- STEPS 0 to 3: INTERACTIVE QUESTION FLOW -->
        <div *ngIf="currentStepIndex < 4" class="question-stage">
          <div class="step-masthead">
            <div class="step-meta-strip">
              <span class="step-index-tag">{{ steps[currentStepIndex].stepNumber }} / 04</span>
              <span class="step-category-tag">{{ steps[currentStepIndex].stepName }}</span>
            </div>
            <h1 class="question-title">{{ steps[currentStepIndex].question }}</h1>
            <p class="question-sub">{{ steps[currentStepIndex].context }}</p>
          </div>

          <!-- Options Grid -->
          <div class="options-grid">
            <div 
              *ngFor="let opt of steps[currentStepIndex].options; let i = index"
              class="option-card"
              [class.active]="selectedAnswers[currentStepIndex] === opt.key"
              [class.accent-terracotta]="opt.accent === 'terracotta'"
              [class.accent-sage]="opt.accent === 'sage'"
              [class.accent-amber]="opt.accent === 'amber'"
              [class.accent-iris]="opt.accent === 'iris'"
              (click)="selectOption(opt.key)"
            >
              <div class="option-header">
                <div class="option-icon-box">
                  <span class="material-symbols-outlined">{{ opt.icon }}</span>
                </div>
                <div class="option-shortcut-chip">
                  <span class="shortcut-key">Press {{ i + 1 }}</span>
                </div>
              </div>

              <div class="option-content">
                <div class="option-title-row">
                  <h3 class="option-title">{{ opt.title }}</h3>
                  <span class="option-pill">{{ opt.category }}</span>
                </div>
                <p class="option-desc">{{ opt.description }}</p>
              </div>

              <div class="option-selection-indicator">
                <div class="select-ring">
                  <span class="material-symbols-outlined check-glyph" *ngIf="selectedAnswers[currentStepIndex] === opt.key">check</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Footer -->
          <footer class="stage-footer">
            <button 
              *ngIf="currentStepIndex > 0" 
              type="button" 
              class="btn-nav back-action" 
              (click)="previousStep()"
            >
              <span class="material-symbols-outlined">arrow_back</span>
              <span>Back</span>
            </button>
            <div class="footer-spacer"></div>
            
            <div class="keyboard-tip">
              <span>Press <kbd>1</kbd>-<kbd>{{ steps[currentStepIndex].options.length }}</kbd> to select, <kbd>Enter ↵</kbd> to continue</span>
            </div>

            <button 
              type="button" 
              class="btn-nav continue-action" 
              [disabled]="!selectedAnswers[currentStepIndex]"
              (click)="nextStep()"
            >
              <span>{{ currentStepIndex === 3 ? 'Review Architecture' : 'Continue' }}</span>
              <span class="material-symbols-outlined">arrow_forward</span>
            </button>
          </footer>
        </div>

        <!-- STEP 4: BLUEPRINT REVEAL & ACCOUNT PROVISIONING -->
        <div *ngIf="currentStepIndex === 4" class="blueprint-stage">
          <div class="blueprint-card">
            <!-- Header Section -->
            <div class="blueprint-header">
              <div class="status-indicator-pill">
                <span class="pulse-dot"></span>
                <span>SYSTEM BLUEPRINT TAILORED</span>
              </div>
              <h1 class="blueprint-title">Your personal life system is structured.</h1>
              <p class="blueprint-subtitle">
                We configured your primary modules according to your operational style and focus priorities.
              </p>
            </div>

            <!-- Architectural Blueprint Grid (2x2) -->
            <div class="blueprint-matrix">
              <div class="bp-module-card terracotta-tint">
                <div class="bp-icon-row">
                  <span class="material-symbols-outlined bp-icon">target</span>
                  <span class="bp-kicker">Core Objective</span>
                </div>
                <h4 class="bp-val">{{ getAnswerTitle(0) }}</h4>
                <p class="bp-sub">{{ getAnswerCategory(0) }} priority enabled</p>
              </div>

              <div class="bp-module-card amber-tint">
                <div class="bp-icon-row">
                  <span class="material-symbols-outlined bp-icon">view_timeline</span>
                  <span class="bp-kicker">Daily Cadence</span>
                </div>
                <h4 class="bp-val">{{ getAnswerTitle(1) }}</h4>
                <p class="bp-sub">Dynamic workflow rhythm</p>
              </div>

              <div class="bp-module-card sage-tint">
                <div class="bp-icon-row">
                  <span class="material-symbols-outlined bp-icon">shield</span>
                  <span class="bp-kicker">Friction Shield</span>
                </div>
                <h4 class="bp-val">{{ getAnswerTitle(2) }}</h4>
                <p class="bp-sub">Smart distraction damping</p>
              </div>

              <div class="bp-module-card iris-tint">
                <div class="bp-icon-row">
                  <span class="material-symbols-outlined bp-icon">hourglass_top</span>
                  <span class="bp-kicker">Time Commitment</span>
                </div>
                <h4 class="bp-val">{{ getAnswerTitle(3) }}</h4>
                <p class="bp-sub">Optimized density & actions</p>
              </div>
            </div>

            <!-- Account Provisioning Segment -->
            <div class="account-provisioning-box">
              <div class="segmented-auth-toggle">
                <button 
                  type="button" 
                  class="auth-tab" 
                  [class.active]="authMode === 'register'" 
                  (click)="authMode = 'register'"
                >
                  <span class="material-symbols-outlined tab-icon">person_add</span>
                  <span>Create Account</span>
                </button>
                <button 
                  type="button" 
                  class="auth-tab" 
                  [class.active]="authMode === 'login'" 
                  (click)="authMode = 'login'"
                >
                  <span class="material-symbols-outlined tab-icon">login</span>
                  <span>Existing Member Sign In</span>
                </button>
              </div>

              <!-- Error Banner -->
              <div *ngIf="errorMessage" class="error-banner">
                <span class="material-symbols-outlined">error</span>
                <span>{{ errorMessage }}</span>
              </div>

              <!-- Registration Form -->
              <form *ngIf="authMode === 'register'" (ngSubmit)="submitRegister()" class="auth-input-stack">
                <div class="input-field-group">
                  <label class="field-label" for="regName">Full Name</label>
                  <div class="field-input-wrapper">
                    <span class="material-symbols-outlined input-icon">badge</span>
                    <input 
                      id="regName"
                      type="text" 
                      class="custom-input" 
                      name="name" 
                      [(ngModel)]="name" 
                      placeholder="Amanda Morgan" 
                      required 
                      autocomplete="name"
                    />
                  </div>
                </div>

                <div class="input-field-group">
                  <label class="field-label" for="regEmail">Email Address</label>
                  <div class="field-input-wrapper">
                    <span class="material-symbols-outlined input-icon">mail</span>
                    <input 
                      id="regEmail"
                      type="email" 
                      class="custom-input" 
                      name="email" 
                      [(ngModel)]="email" 
                      placeholder="amanda@example.com" 
                      required 
                      autocomplete="email"
                    />
                  </div>
                </div>

                <div class="input-field-group">
                  <label class="field-label" for="regPassword">Password</label>
                  <div class="field-input-wrapper">
                    <span class="material-symbols-outlined input-icon">lock</span>
                    <input 
                      id="regPassword"
                      type="password" 
                      class="custom-input" 
                      name="password" 
                      [(ngModel)]="password" 
                      placeholder="Minimum 8 characters" 
                      minlength="8" 
                      required 
                      autocomplete="new-password"
                    />
                  </div>
                </div>

                <button type="submit" class="submit-launch-btn" [disabled]="loading">
                  <span *ngIf="loading" class="material-symbols-outlined spin-glyph">progress_activity</span>
                  <span class="btn-text">{{ loading ? 'Provisioning Workspace...' : 'Launch Your RELife Workspace' }}</span>
                  <span *ngIf="!loading" class="material-symbols-outlined launch-icon">rocket_launch</span>
                </button>
              </form>

              <!-- Login Form -->
              <form *ngIf="authMode === 'login'" (ngSubmit)="submitLogin()" class="auth-input-stack">
                <div class="input-field-group">
                  <label class="field-label" for="loginEmail">Email Address</label>
                  <div class="field-input-wrapper">
                    <span class="material-symbols-outlined input-icon">mail</span>
                    <input 
                      id="loginEmail"
                      type="email" 
                      class="custom-input" 
                      name="loginEmail" 
                      [(ngModel)]="email" 
                      placeholder="amanda@example.com" 
                      required 
                      autocomplete="email"
                    />
                  </div>
                </div>

                <div class="input-field-group">
                  <label class="field-label" for="loginPassword">Password</label>
                  <div class="field-input-wrapper">
                    <span class="material-symbols-outlined input-icon">lock</span>
                    <input 
                      id="loginPassword"
                      type="password" 
                      class="custom-input" 
                      name="loginPassword" 
                      [(ngModel)]="password" 
                      placeholder="••••••••" 
                      required 
                      autocomplete="current-password"
                    />
                  </div>
                </div>

                <button type="submit" class="submit-launch-btn" [disabled]="loading">
                  <span *ngIf="loading" class="material-symbols-outlined spin-glyph">progress_activity</span>
                  <span class="btn-text">{{ loading ? 'Signing in...' : 'Sign in & Load Architecture' }}</span>
                  <span *ngIf="!loading" class="material-symbols-outlined launch-icon">login</span>
                </button>
              </form>

              <div class="provisioning-terms">
                <span>By continuing, you agree to RELife's local data security architecture and terms of service.</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .onboarding-canvas {
      min-height: 100vh;
      background-color: var(--bg-app);
      display: flex;
      flex-direction: column;
      color: #18191b;
      font-family: var(--font-body, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
      -webkit-font-smoothing: antialiased;
    }

    /* Architectural Header */
    .onboarding-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.15rem 2.5rem;
      background: #ffffff;
      border-bottom: 1px solid var(--border-medium);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .brand-anchor {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      text-decoration: none;
      color: inherit;
    }

    .brand-mark {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px;
      width: 22px;
      height: 22px;
    }

    .mark-dot {
      border-radius: 50%;
      background: #111111;
      width: 100%;
      height: 100%;
    }
    .dot-1 { background: #111111; }
    .dot-2 { background: #555555; }
    .dot-3 { background: #888888; }
    .dot-4 { background: #cccccc; }

    .brand-title {
      font-family: var(--font-heading, inherit);
      font-size: 1.25rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #18191b;
    }

    .brand-badge {
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      padding: 0.15rem 0.5rem;
      border-radius: 9999px;
      color: #78736a;
    }

    /* Stepper Navigation */
    .stepper-nav {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .step-pill {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      cursor: pointer;
      padding: 0.35rem 0.65rem;
      border-radius: 8px;
      transition: all 0.2s ease;
      font-size: 0.8125rem;
      color: #948e83;
    }

    .step-num {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.6875rem;
      font-weight: 700;
      color: #78736a;
    }

    .step-label {
      font-weight: 600;
    }

    .step-pill.active {
      background: #111111;
      color: #ffffff;
    }
    .step-pill.active .step-num {
      background: #ffffff;
      border-color: #ffffff;
      color: #111111;
    }

    .step-pill.completed {
      color: #18191b;
    }
    .step-pill.completed .step-num {
      background: #18191b;
      border-color: #18191b;
      color: #ffffff;
    }

    .step-divider {
      width: 16px;
      height: 1px;
      background: var(--border-medium);
      margin-left: 0.25rem;
    }

    .link-subtle {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: #78736a;
      text-decoration: none;
      padding: 0.4rem 0.85rem;
      border-radius: 8px;
      transition: all 0.15s ease;
    }
    .link-subtle:hover {
      color: #18191b;
      background: #f7f3ec;
    }
    .nav-arrow {
      font-size: 1rem;
    }

    /* Stage Area */
    .onboarding-stage {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 1.5rem;
    }

    .question-stage {
      width: 100%;
      max-width: 680px;
      animation: stageFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .step-masthead {
      margin-bottom: 2rem;
      text-align: left;
    }

    .step-meta-strip {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .step-index-tag {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: #111111;
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      text-transform: uppercase;
    }

    .step-category-tag {
      font-size: 0.75rem;
      font-weight: 700;
      color: #78736a;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .question-title {
      font-family: var(--font-heading, inherit);
      font-size: 2.1rem;
      font-weight: 800;
      letter-spacing: -0.035em;
      line-height: 1.22;
      color: #18191b;
      margin-bottom: 0.65rem;
    }

    .question-sub {
      font-size: 1.05rem;
      color: #5c5850;
      line-height: 1.5;
    }

    /* Options Grid */
    .options-grid {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      margin-bottom: 2.25rem;
    }

    .option-card {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 1.25rem 1.4rem;
      background: #ffffff;
      border: 1.5px solid var(--border-medium);
      border-radius: 16px;
      cursor: pointer;
      user-select: none;
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 2px 6px rgba(24, 25, 27, 0.02);
      text-align: left;
    }

    .option-card:hover {
      border-color: #c4bbb0;
      background: #fbf9f6;
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(24, 25, 27, 0.06);
    }

    .option-card.active {
      border-color: #18191b;
      background: #ffffff;
      box-shadow: 0 0 0 1px #18191b, 0 10px 24px rgba(24, 25, 27, 0.08);
      transform: translateY(-1px);
    }

    .option-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
      flex-shrink: 0;
    }

    .option-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: #f7f3ec;
      border: 1px solid var(--border-medium);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #18191b;
      transition: all 0.2s ease;
    }

    .option-card.active .option-icon-box {
      background: #111111;
      border-color: #111111;
      color: #ffffff;
    }

    .option-shortcut-chip {
      font-size: 0.6875rem;
      font-weight: 700;
      color: #948e83;
      letter-spacing: 0.02em;
    }

    .option-content {
      flex: 1;
    }

    .option-title-row {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      margin-bottom: 0.3rem;
    }

    .option-title {
      font-size: 1.05rem;
      font-weight: 750;
      letter-spacing: -0.015em;
      color: #18191b;
    }

    .option-pill {
      font-size: 0.6875rem;
      font-weight: 700;
      color: #78736a;
      background: #f7f3ec;
      padding: 0.15rem 0.5rem;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .option-desc {
      font-size: 0.875rem;
      color: #6a655c;
      line-height: 1.45;
    }

    .option-selection-indicator {
      flex-shrink: 0;
      padding-left: 0.5rem;
    }

    .select-ring {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1.5px solid #d4cbc0;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .option-card.active .select-ring {
      border-color: #18191b;
      background: #18191b;
      color: #ffffff;
      animation: checkSpring 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .check-glyph {
      font-size: 1rem;
      font-weight: bold;
    }

    /* Stage Footer */
    .stage-footer {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid #efeae2;
    }

    .footer-spacer {
      flex: 1;
    }

    .keyboard-tip {
      font-size: 0.8125rem;
      color: #948e83;
    }
    .keyboard-tip kbd {
      background: #ffffff;
      border: 1px solid #d4cbc0;
      border-radius: 4px;
      padding: 0.15rem 0.4rem;
      font-size: 0.75rem;
      font-family: inherit;
      color: #18191b;
      box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    }

    .btn-nav {
      height: 48px;
      padding: 0 1.5rem;
      border-radius: 12px;
      font-size: 0.9375rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      border: none;
    }

    .back-action {
      background: transparent;
      border: 1.5px solid var(--border-medium);
      color: #5c5850;
    }
    .back-action:hover {
      background: #f7f3ec;
      color: #18191b;
      border-color: #c4bbb0;
    }

    .continue-action {
      background: #18191b;
      color: #ffffff;
      box-shadow: 0 4px 14px rgba(24, 25, 27, 0.18);
    }
    .continue-action:hover:not(:disabled) {
      background: #282828;
      transform: scale(0.99);
    }
    .continue-action:disabled {
      opacity: 0.4;
      cursor: not-allowed;
      box-shadow: none;
    }

    /* STEP 4: BLUEPRINT & PROVISIONING */
    .blueprint-stage {
      width: 100%;
      max-width: 640px;
      animation: stageFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .blueprint-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 16px;
      padding: 2.5rem 2.25rem;
      box-shadow: none;
    }

    .blueprint-header {
      margin-bottom: 2rem;
      text-align: left;
    }

    .status-indicator-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: var(--text-primary);
      background: var(--bg-surface-hover);
      border: 1px solid var(--border-medium);
      padding: 0.25rem 0.65rem;
      border-radius: 6px;
      margin-bottom: 0.85rem;
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--text-primary);
    }

    .blueprint-title {
      font-family: var(--font-heading, inherit);
      font-size: 2rem;
      font-weight: 850;
      letter-spacing: -0.035em;
      line-height: 1.2;
      color: #18191b;
      margin-bottom: 0.5rem;
    }

    .blueprint-subtitle {
      font-size: 0.95rem;
      color: #6a655c;
      line-height: 1.5;
    }

    /* Architectural Matrix */
    .blueprint-matrix {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.85rem;
      margin-bottom: 2.25rem;
      text-align: left;
    }

    .bp-module-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 10px;
      padding: 1rem 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      transition: all 0.2s ease;
    }
    .bp-module-card:hover {
      background: var(--bg-surface-hover);
      border-color: var(--border-bright);
    }

    .bp-icon-row {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .bp-icon {
      font-size: 1.1rem;
      color: var(--text-secondary);
    }
    .terracotta-tint .bp-icon,
    .amber-tint .bp-icon,
    .sage-tint .bp-icon,
    .iris-tint .bp-icon { color: var(--text-secondary); }

    .bp-kicker {
      font-size: 0.6875rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #948e83;
    }

    .bp-val {
      font-size: 0.9375rem;
      font-weight: 750;
      letter-spacing: -0.01em;
      color: #18191b;
      line-height: 1.3;
      margin: 0;
    }

    .bp-sub {
      font-size: 0.75rem;
      color: #78736a;
      margin: 0;
    }

    /* Account Provisioning Box */
    .account-provisioning-box {
      border-top: 1px solid #efeae2;
      padding-top: 2rem;
      text-align: left;
    }

    .segmented-auth-toggle {
      display: flex;
      background: #f7f3ec;
      padding: 0.3rem;
      border-radius: 14px;
      border: 1px solid var(--border-medium);
      margin-bottom: 1.75rem;
    }

    .auth-tab {
      flex: 1;
      padding: 0.65rem;
      border: none;
      background: transparent;
      border-radius: 10px;
      font-size: 0.875rem;
      font-weight: 700;
      color: #78736a;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      transition: all 0.18s ease;
    }

    .auth-tab.active {
      background: #ffffff;
      color: #18191b;
      box-shadow: 0 2px 8px rgba(24, 25, 27, 0.08);
    }

    .tab-icon {
      font-size: 1.05rem;
    }

    /* Error Banner */
    .error-banner {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #fdf2f2;
      color: #d63f3f;
      border: 1px solid #facdcd;
      padding: 0.75rem 1rem;
      border-radius: 10px;
      font-size: 0.8125rem;
      font-weight: 600;
      margin-bottom: 1.25rem;
    }

    /* Custom Input Stack */
    .auth-input-stack {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
      width: 100%;
    }

    .input-field-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      width: 100%;
    }

    .field-label {
      font-size: 0.8125rem;
      font-weight: 700;
      color: #4a463e;
      letter-spacing: -0.01em;
    }

    .field-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }

    .input-icon {
      position: absolute;
      left: 1rem;
      font-size: 1.2rem;
      color: #948e83;
      pointer-events: none;
      transition: color 0.18s ease;
    }

    .custom-input {
      width: 100%;
      height: 48px;
      padding: 0 1rem 0 2.85rem;
      font-size: 0.9375rem;
      font-family: inherit;
      color: #18191b;
      background: var(--bg-app);
      border: 1.5px solid var(--border-medium);
      border-radius: 12px;
      box-sizing: border-box;
      outline: none;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .custom-input:focus {
      background: #ffffff;
      border-color: #18191b;
      box-shadow: 0 0 0 3px rgba(24, 25, 27, 0.08);
    }

    .field-input-wrapper:focus-within .input-icon {
      color: #18191b;
    }

    .submit-launch-btn {
      width: 100%;
      height: 48px;
      margin-top: 0.65rem;
      font-size: 0.9375rem;
      font-weight: 700;
      letter-spacing: -0.01em;
      border-radius: var(--radius-sm);
      background: #111111;
      color: #ffffff;
      border: 1px solid #111111;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.65rem;
      box-shadow: none;
      transition: all 0.15s ease;
    }

    .submit-launch-btn:hover:not(:disabled) {
      background: #282828;
      border-color: #282828;
      transform: scale(0.99);
    }

    .submit-launch-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      box-shadow: none;
    }

    .launch-icon {
      font-size: 1.2rem;
      transition: transform 0.2s ease;
    }
    .submit-launch-btn:hover .launch-icon {
      transform: translateX(2px) scale(1.08);
    }

    .spin-glyph {
      animation: spinRound 0.8s linear infinite;
    }

    .provisioning-terms {
      margin-top: 1.25rem;
      text-align: center;
      font-size: 0.75rem;
      color: #948e83;
      line-height: 1.4;
    }

    @keyframes stageFadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes checkSpring {
      0% { transform: scale(0.6); }
      70% { transform: scale(1.15); }
      100% { transform: scale(1); }
    }

    @keyframes spinRound {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @media (max-width: 640px) {
      .onboarding-topbar {
        padding: 1rem 1.25rem;
      }
      .stepper-nav {
        display: none;
      }
      .blueprint-card {
        padding: 1.75rem 1.25rem;
      }
      .blueprint-matrix {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class OnboardingComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  currentStepIndex = 0;
  authMode: 'register' | 'login' = 'register';

  name = '';
  email = '';
  password = '';
  loading = false;
  errorMessage = '';

  stepPills = ['Intent', 'Cadence', 'Shield', 'Horizon', 'Launch'];

  selectedAnswers: { [step: number]: string } = {};

  steps: OnboardingStep[] = [
    {
      stepNumber: 'Step 01',
      stepName: 'Core Intent',
      question: 'What area of your life needs the most focus right now?',
      context: 'We customize your primary horizon to eliminate mental friction where it counts most.',
      options: [
        {
          key: 'tasks',
          badgeNumber: '1',
          icon: 'task_alt',
          title: 'Daily Tasks & Execution',
          description: 'Prioritize your to-dos, cut out background noise, and complete your critical daily sprints.',
          category: 'Focus',
          accent: 'terracotta'
        },
        {
          key: 'habits',
          badgeNumber: '2',
          icon: 'cached',
          title: 'Habit Consistency & Discipline',
          description: 'Build non-negotiable daily routines, track streak momentum, and protect your identity habits.',
          category: 'Habits',
          accent: 'sage'
        },
        {
          key: 'finance',
          badgeNumber: '3',
          icon: 'account_balance_wallet',
          title: 'Personal Expenses & Capital Outflows',
          description: 'Attain crystal-clear visibility over daily spending leaks and maintain monthly cash velocity.',
          category: 'Capital',
          accent: 'amber'
        },
        {
          key: 'balance',
          badgeNumber: '4',
          icon: 'dashboard_customize',
          title: 'Holistic Life Operating Suite',
          description: 'Unify tasks, routines, schedule blocks, deep notes, and milestones in one serene control room.',
          category: 'System',
          accent: 'iris'
        }
      ]
    },
    {
      stepNumber: 'Step 02',
      stepName: 'Operating Cadence',
      question: 'How do you prefer to run your working days?',
      context: 'Select the cognitive cadence that aligns with your mental state.',
      options: [
        {
          key: 'structured',
          badgeNumber: '1',
          icon: 'format_list_bulleted',
          title: 'Structured Checklists & Deadlines',
          description: 'Deterministic queues with explicit priority ratings and systematic completion ordering.',
          category: 'Workflow',
          accent: 'terracotta'
        },
        {
          key: 'fluid',
          badgeNumber: '2',
          icon: 'self_improvement',
          title: 'Flexible & Mindful Focus',
          description: 'Low-friction check-ins, fluid capture, and uninterrupted deep focus sprint blocks.',
          category: 'Workflow',
          accent: 'sage'
        },
        {
          key: 'metrics',
          badgeNumber: '3',
          icon: 'donut_large',
          title: 'Milestone & Metric Driven',
          description: 'Concentric activity progress rings, percentage targets, and quantitative streak momentum.',
          category: 'Workflow',
          accent: 'amber'
        }
      ]
    },
    {
      stepNumber: 'Step 03',
      stepName: 'Friction Shield',
      question: 'What is your primary productivity leak?',
      context: 'RELife deploys defensive workspace defaults to counter this friction point.',
      options: [
        {
          key: 'scattered',
          badgeNumber: '1',
          icon: 'hub',
          title: 'Too many fragmented apps',
          description: 'Jumping across 5 disconnected apps for calendars, quick notes, to-dos, and finances.',
          category: 'Challenge',
          accent: 'iris'
        },
        {
          key: 'dropoff',
          badgeNumber: '2',
          icon: 'trending_down',
          title: 'Midweek momentum drop-off',
          description: 'Strong Monday ambition that gradually dissipates under clutter and cognitive overload.',
          category: 'Challenge',
          accent: 'terracotta'
        },
        {
          key: 'unmonitored',
          badgeNumber: '3',
          icon: 'receipt_long',
          title: 'Passive & untracked outflows',
          description: 'Micro-expenses and unplanned calendar commitments eroding free time and money.',
          category: 'Challenge',
          accent: 'amber'
        }
      ]
    },
    {
      stepNumber: 'Step 04',
      stepName: 'Time Horizon',
      question: 'How much daily time will you invest in RELife?',
      context: 'We adapt dashboard information density and quick-capture shortcuts to your availability.',
      options: [
        {
          key: 'minimal',
          badgeNumber: '1',
          icon: 'timer_3',
          title: '5 Minutes — Morning Intent & Night Check',
          description: 'A 2-minute morning priority scan, followed by a 3-minute evening habit and expense check.',
          category: 'Cadence',
          accent: 'sage'
        },
        {
          key: 'moderate',
          badgeNumber: '2',
          icon: 'schedule',
          title: '15 Minutes — Active Flow State Companion',
          description: 'Checking off sprint tasks during work blocks, writing quick thoughts, and tracking goals.',
          category: 'Cadence',
          accent: 'amber'
        },
        {
          key: 'thorough',
          badgeNumber: '3',
          icon: 'all_inclusive',
          title: 'Dedicated Life Architecture Hub',
          description: 'Deep time-blocking, goal milestones breakdown, expense auditing, and daily journaling.',
          category: 'Cadence',
          accent: 'terracotta'
        }
      ]
    }
  ];

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (this.currentStepIndex >= 4) return;
    
    // Check for 1, 2, 3, 4 number keys
    const currentOptions = this.steps[this.currentStepIndex]?.options;
    if (currentOptions) {
      const num = parseInt(event.key, 10);
      if (!isNaN(num) && num >= 1 && num <= currentOptions.length) {
        this.selectOption(currentOptions[num - 1].key);
        return;
      }
    }

    // Check for Enter key
    if (event.key === 'Enter') {
      if (this.selectedAnswers[this.currentStepIndex]) {
        event.preventDefault();
        this.nextStep();
      }
    }
  }

  jumpToStep(index: number): void {
    if (index <= this.currentStepIndex || this.selectedAnswers[index - 1]) {
      this.currentStepIndex = index;
      this.cdr.markForCheck();
    }
  }

  selectOption(key: string): void {
    this.selectedAnswers[this.currentStepIndex] = key;
    this.cdr.markForCheck();
  }

  nextStep(): void {
    if (this.currentStepIndex < 4) {
      this.currentStepIndex++;
      this.cdr.markForCheck();
    }
  }

  previousStep(): void {
    if (this.currentStepIndex > 0) {
      this.currentStepIndex--;
      this.cdr.markForCheck();
    }
  }

  getAnswerTitle(stepIndex: number): string {
    const selectedKey = this.selectedAnswers[stepIndex];
    if (!selectedKey || !this.steps[stepIndex]) {
      // Fallback defaults
      const defaults = [
        'Habit Consistency & Discipline',
        'Milestone & Metric Driven',
        'Passive & Untracked Outflows',
        'Dedicated Life Architecture'
      ];
      return defaults[stepIndex] || 'Configured';
    }
    const opt = this.steps[stepIndex].options.find(o => o.key === selectedKey);
    return opt ? opt.title : 'Configured';
  }

  getAnswerCategory(stepIndex: number): string {
    const selectedKey = this.selectedAnswers[stepIndex];
    if (!selectedKey || !this.steps[stepIndex]) return 'System';
    const opt = this.steps[stepIndex].options.find(o => o.key === selectedKey);
    return opt ? opt.category : 'System';
  }

  submitRegister(): void {
    if (!this.name.trim() || !this.email.trim() || !this.password) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }
    if (this.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters long.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.authService.register({
      name: this.name.trim(),
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.loading = false;
        this.cdr.markForCheck();
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        this.loading = false;
        if (err.error?.errors) {
          const firstErr = Object.values(err.error.errors)[0] as string;
          this.errorMessage = firstErr || err.error.message;
        } else if (err.error?.message) {
          this.errorMessage = err.error.message;
        } else if (err.status === 0) {
          this.errorMessage = 'Cannot reach backend server. Make sure Spring Boot is running on port 8080.';
        } else {
          this.errorMessage = 'Registration failed. Email may already be in use.';
        }
        this.cdr.markForCheck();
      }
    });
  }

  submitLogin(): void {
    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please enter both your email and password.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.loading = false;
        this.cdr.markForCheck();
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        this.loading = false;
        if (err.error?.message) {
          this.errorMessage = err.error.message;
        } else if (err.status === 0) {
          this.errorMessage = 'Cannot reach backend server. Make sure Spring Boot is running on port 8080.';
        } else {
          this.errorMessage = 'Invalid credentials or account locked.';
        }
        this.cdr.markForCheck();
      }
    });
  }
}
