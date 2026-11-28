import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card card">
        <div class="top-back">
          <a routerLink="/" class="back-link">
            <span class="material-symbols-outlined">arrow_back</span>
            <span>Home</span>
          </a>
        </div>

        <div class="auth-brand">
          <div class="chrono-logo-icon">
            <span class="logo-dot"></span>
            <span class="logo-dot"></span>
            <span class="logo-dot"></span>
            <span class="logo-dot"></span>
          </div>
          <h1>Create your account</h1>
          <p>Get started with RELife personal operating suite</p>
        </div>

        <div *ngIf="errorMessage" class="error-banner">
          <span class="material-symbols-outlined">error</span>
          <span>{{ errorMessage }}</span>
        </div>

        <form (ngSubmit)="onRegister()">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input 
              type="text" 
              class="form-control" 
              name="name" 
              [(ngModel)]="name" 
              placeholder="Amanda Morgan" 
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">Email address</label>
            <input 
              type="email" 
              class="form-control" 
              name="email" 
              [(ngModel)]="email" 
              placeholder="you@example.com" 
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">Password</label>
            <input 
              type="password" 
              class="form-control" 
              name="password" 
              [(ngModel)]="password" 
              placeholder="•••••••• (Min 8 characters)" 
              minlength="8"
              required
            />
          </div>

          <button type="submit" class="btn btn-primary auth-btn" [disabled]="loading">
            <span *ngIf="loading" class="material-symbols-outlined spin">progress_activity</span>
            <span>{{ loading ? 'Creating account...' : 'Create account' }}</span>
          </button>
        </form>

        <div class="auth-footer">
          <p>Already have an account? <a routerLink="/login">Sign in</a></p>
          <p class="quiz-hint"><a routerLink="/onboarding">Take the 1-min onboarding questionnaire &rarr;</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1.5rem;
      background-color: var(--bg-app);
    }

    .auth-card {
      width: 100%;
      max-width: 440px;
      padding: 2.5rem;
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 20px;
      box-shadow: 0 16px 40px -10px rgba(24, 25, 27, 0.08);
    }

    .top-back {
      margin-bottom: 1.5rem;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.8125rem;
      color: #78736a;
      font-weight: 600;
      transition: color 0.15s;
    }
    .back-link:hover {
      color: #18191b;
    }

    .auth-brand {
      text-align: center;
      margin-bottom: 2rem;
    }

    .chrono-logo-icon {
      display: inline-grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px;
      width: 28px;
      height: 28px;
      margin-bottom: 1rem;
    }
    .logo-dot {
      background-color: #18191b;
      border-radius: 50%;
      width: 100%;
      height: 100%;
    }
    .logo-dot:first-child {
      background-color: #ff5833;
    }

    .auth-brand h1 {
      font-size: 1.6rem;
      font-weight: 800;
      letter-spacing: -0.025em;
      color: #18191b;
      margin-bottom: 0.4rem;
    }

    .auth-brand p {
      font-size: 0.875rem;
      color: #5c5850;
    }

    .error-banner {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: #fdf2f2;
      border: 1px solid #facdcd;
      border-radius: 10px;
      color: #d63f3f;
      font-size: 0.8125rem;
      margin-bottom: 1.5rem;
    }

    .auth-btn {
      width: 100%;
      padding: 0.75rem;
      margin-top: 0.75rem;
      background: #ff5833;
      border-radius: 12px;
      font-weight: 700;
      box-shadow: 0 4px 14px rgba(255, 88, 51, 0.3);
    }
    .auth-btn:hover:not(:disabled) {
      background: #e04622;
      box-shadow: 0 8px 20px rgba(255, 88, 51, 0.4);
    }

    .auth-footer {
      margin-top: 2rem;
      text-align: center;
      font-size: 0.8125rem;
      color: #78736a;
      border-top: 1px solid #efeae2;
      padding-top: 1.5rem;
    }
    .auth-footer a {
      color: #ff5833;
      font-weight: 700;
    }
    .quiz-hint {
      margin-top: 0.75rem;
    }
  `]
})
export class RegisterComponent {
  auth = inject(AuthService);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);

  name = '';
  email = '';
  password = '';
  loading = false;
  errorMessage = '';

  onRegister() {
    if (!this.name || !this.email || !this.password) {
      this.errorMessage = 'Please complete all fields';
      this.cdr.markForCheck();
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.auth.register({ name: this.name, email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        this.cdr.markForCheck();
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Registration failed. Please try again.';
        this.cdr.markForCheck();
      }
    });
  }
}
