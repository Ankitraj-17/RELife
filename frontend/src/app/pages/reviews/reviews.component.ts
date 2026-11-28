import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ReviewService, UserReview } from '../../core/services/review.service';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relife-page-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-left">
          <div class="header-pill">
            <span class="material-symbols-outlined">verified</span>
            <span>VERIFIED MEMBER FEEDBACK</span>
          </div>
          <h1 class="page-title">Community Reviews</h1>
          <p class="page-desc">Share your personal operating system review and read verified feedback from fellow members.</p>
        </div>
      </header>

      <!-- Stat Badges Row -->
      <div class="stats-overview-row">
        <div class="stat-card">
          <span class="stat-label">TOTAL REVIEWS</span>
          <span class="stat-value">{{ reviewService.reviews().length }}</span>
          <span class="stat-sub">Authentic user submissions</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">AVERAGE RATING</span>
          <div class="stat-rating-val">
            <span class="stat-value">{{ getAverageRating() }}</span>
            <span class="stat-stars" *ngIf="reviewService.reviews().length > 0">★</span>
          </div>
          <span class="stat-sub">{{ reviewService.reviews().length > 0 ? 'Out of 5.0 stars' : 'No ratings yet' }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">YOUR STATUS</span>
          <span class="stat-badge" [class.badge-active]="currentUserReview">
            {{ currentUserReview ? 'Review Published' : 'Pending Your Review' }}
          </span>
          <span class="stat-sub">{{ currentUserReview ? 'Visible on landing page' : 'Share your experience below' }}</span>
        </div>
      </div>

      <!-- Main Layout -->
      <div class="reviews-page-grid">
        <!-- Review Composer or User Review Card -->
        <section class="user-composer-section">
          <!-- Form to submit/edit -->
          <div class="composer-card card" *ngIf="!currentUserReview || isEditing">
            <div class="card-head">
              <div class="head-icon-title">
                <span class="material-symbols-outlined icon-neutral">rate_review</span>
                <h3>{{ isEditing ? 'Edit Your Review' : 'Write a Review' }}</h3>
              </div>
              <span class="verified-user-pill">
                <span class="user-dot"></span>
                {{ auth.currentUser()?.name || 'Verified Member' }}
              </span>
            </div>

            <form (ngSubmit)="saveReview()" class="composer-form">
              <div class="form-group">
                <label class="form-label">Your Rating</label>
                <div class="star-rating-picker" (mouseleave)="hoverRating = 0">
                  <button type="button" 
                          *ngFor="let s of [1, 2, 3, 4, 5]" 
                          class="star-pick-btn" 
                          [class.star-active]="s <= (hoverRating || reviewForm.rating)"
                          (mouseenter)="hoverRating = s"
                          (click)="setRating(s)"
                          [attr.aria-label]="s + ' stars'">
                    <svg viewBox="0 0 24 24" class="star-svg">
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                    </svg>
                  </button>
                  <span class="star-rating-hint">{{ getRatingLabel(hoverRating || reviewForm.rating) }}</span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Role or Occupation</label>
                <input type="text" 
                       class="form-control" 
                       [(ngModel)]="reviewForm.role" 
                       name="role" 
                       placeholder="e.g. Software Engineer, Founder, Product Lead" />
              </div>

              <div class="form-group">
                <label class="form-label">Your Review <span class="required">*</span></label>
                <textarea rows="4" 
                          class="form-control form-textarea" 
                          [(ngModel)]="reviewForm.comment" 
                          name="comment" 
                          placeholder="How has RELife impacted your productivity, focus sessions, or habits?" 
                          required></textarea>
              </div>

              <div class="composer-actions">
                <button type="button" class="btn btn-ghost" *ngIf="isEditing" (click)="cancelEdit()">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="!reviewForm.comment.trim()">
                  {{ isEditing ? 'Update Review' : 'Publish Review' }}
                </button>
              </div>
            </form>
          </div>

          <!-- Already Published User Review Display -->
          <div class="my-review-card card" *ngIf="currentUserReview && !isEditing">
            <div class="card-head">
              <div class="head-icon-title">
                <span class="material-symbols-outlined icon-neutral">check_circle</span>
                <h3>Your Published Review</h3>
              </div>
              <div class="card-actions-duo">
                <button class="btn btn-outline-sm" (click)="startEdit()">
                  <span class="material-symbols-outlined">edit</span>
                  Edit
                </button>
                <button class="btn btn-outline-sm btn-danger-sm" (click)="deleteMyReview()">
                  <span class="material-symbols-outlined">delete</span>
                  Delete
                </button>
              </div>
            </div>

            <div class="my-review-body">
              <div class="my-review-stars">
                <svg *ngFor="let s of [1,2,3,4,5]" 
                     viewBox="0 0 24 24" 
                     class="card-star-svg" 
                     [class.filled]="s <= currentUserReview.rating">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                </svg>
                <span class="my-review-date">{{ currentUserReview.date }}</span>
              </div>

              <p class="my-review-quote">"{{ currentUserReview.comment }}"</p>

              <div class="my-review-footer">
                <div class="avatar-sm">{{ getUserInitial(currentUserReview.userName) }}</div>
                <div class="my-review-meta">
                  <span class="author-name">{{ currentUserReview.userName }}</span>
                  <span class="author-role">{{ currentUserReview.role }} • {{ currentUserReview.userEmail }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- All Reviews Feed Section -->
        <section class="community-feed-section">
          <div class="feed-header">
            <h3>Community Feed ({{ reviewService.reviews().length }})</h3>
            <span class="feed-sub">All live reviews featured on the platform</span>
          </div>

          <!-- Empty State -->
          <div class="reviews-empty-state" *ngIf="reviewService.reviews().length === 0">
            <div class="empty-icon-circle">
              <span class="material-symbols-outlined">rate_review</span>
            </div>
            <h4>No reviews yet</h4>
            <p>Be the first member to share your thoughts using the form above.</p>
          </div>

          <!-- Reviews Grid -->
          <div class="reviews-grid" *ngIf="reviewService.reviews().length > 0">
            <div class="review-card card" *ngFor="let r of reviewService.reviews()">
              <div class="review-card-top">
                <div class="review-stars-row">
                  <svg *ngFor="let s of [1,2,3,4,5]" 
                       viewBox="0 0 24 24" 
                       class="card-star-svg" 
                       [class.filled]="s <= r.rating">
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                  </svg>
                </div>
                <span class="review-date">{{ r.date }}</span>
              </div>

              <p class="review-quote">"{{ r.comment }}"</p>

              <div class="review-author-row">
                <div class="review-avatar">
                  {{ getUserInitial(r.userName) }}
                </div>
                <div class="author-details">
                  <span class="author-name">{{ r.userName }}</span>
                  <span class="author-role">{{ r.role }}</span>
                </div>
                <span *ngIf="isMyReview(r)" class="my-review-pill">You</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .relife-page-container {
      max-width: 1180px;
      margin: 0 auto;
      padding: 2rem 1.5rem 4rem;
    }

    .page-header {
      margin-bottom: 2rem;
    }
    .header-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      background: #f4f4f2;
      border: 1px solid #e5e7eb;
      color: #374151;
      padding: 0.25rem 0.65rem;
      border-radius: 9999px;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      margin-bottom: 0.75rem;
    }
    .header-pill .material-symbols-outlined {
      font-size: 0.95rem;
      color: #111111;
    }
    .page-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.02em;
      margin: 0 0 0.4rem;
    }
    .page-desc {
      font-size: 0.92rem;
      color: #6b7280;
      margin: 0;
    }

    /* Stats Overview Row */
    .stats-overview-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      background: #ffffff;
      border: 1px solid #eaeaea;
      border-radius: 14px;
      padding: 1.25rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .stat-label {
      font-size: 0.7rem;
      font-weight: 700;
      color: #9ca3af;
      letter-spacing: 0.06em;
    }
    .stat-value {
      font-size: 1.75rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.02em;
    }
    .stat-rating-val {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .stat-stars {
      color: #111111;
      font-size: 1.4rem;
    }
    .stat-sub {
      font-size: 0.78rem;
      color: #6b7280;
    }
    .stat-badge {
      display: inline-block;
      width: fit-content;
      padding: 0.2rem 0.6rem;
      border-radius: 6px;
      background: #f3f4f6;
      color: #6b7280;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .stat-badge.badge-active {
      background: #111111;
      color: #ffffff;
    }

    /* Grid layout */
    .reviews-page-grid {
      display: flex;
      flex-direction: column;
      gap: 2.5rem;
    }

    .card {
      background: #ffffff;
      border: 1px solid #eaeaea;
      border-radius: 16px;
      padding: 1.75rem;
    }

    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #f3f4f6;
    }
    .head-icon-title {
      display: flex;
      align-items: center;
      gap: 0.65rem;
    }
    .head-icon-title h3 {
      font-size: 1.15rem;
      font-weight: 700;
      color: #111827;
      margin: 0;
    }
    .icon-neutral {
      font-size: 1.35rem;
      color: #111111;
    }

    .verified-user-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.78rem;
      font-weight: 600;
      color: #374151;
      background: #f9fafb;
      padding: 0.3rem 0.75rem;
      border-radius: 9999px;
      border: 1px solid #e5e7eb;
    }
    .user-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #111111;
    }

    /* Form */
    .composer-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .form-label {
      font-size: 0.82rem;
      font-weight: 600;
      color: #374151;
    }
    .form-label .required {
      color: #ef4444;
    }
    .form-control {
      background: #ffffff;
      border: 1px solid #d1d5db;
      border-radius: 10px;
      padding: 0.7rem 0.9rem;
      font-size: 0.88rem;
      color: #111827;
      font-family: inherit;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .form-control:focus {
      border-color: #111111;
      box-shadow: 0 0 0 3px rgba(17, 17, 17, 0.08);
    }
    .form-textarea {
      resize: vertical;
      min-height: 100px;
    }

    /* Star Picker */
    .star-rating-picker {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .star-pick-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 3px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.1s ease;
      border-radius: 4px;
    }
    .star-pick-btn:hover {
      transform: scale(1.2);
    }
    .star-svg {
      width: 28px;
      height: 28px;
      fill: #e5e7eb;
      transition: fill 0.15s ease;
    }
    .star-pick-btn.star-active .star-svg {
      fill: #111111;
    }
    .star-rating-hint {
      margin-left: 0.75rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: #111827;
    }

    .composer-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 0.5rem;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.7rem 1.4rem;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-primary {
      background: #111111;
      color: #ffffff;
      border: 1px solid #111111;
    }
    .btn-primary:hover:not(:disabled) {
      background: #262626;
    }
    .btn-primary:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .btn-ghost {
      background: transparent;
      border: 1px solid #e5e7eb;
      color: #4b5563;
    }
    .btn-ghost:hover {
      background: #f9fafb;
      color: #111827;
    }

    /* My Published Review */
    .card-actions-duo {
      display: flex;
      gap: 0.5rem;
    }
    .btn-outline-sm {
      background: transparent;
      border: 1px solid #e5e7eb;
      color: #374151;
      padding: 0.4rem 0.8rem;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      transition: all 0.15s ease;
    }
    .btn-outline-sm:hover {
      background: #f9fafb;
      color: #111827;
      border-color: #d1d5db;
    }
    .btn-outline-sm .material-symbols-outlined {
      font-size: 1rem;
    }
    .btn-danger-sm:hover {
      color: #dc2626;
      border-color: #fca5a5;
      background: #fef2f2;
    }

    .my-review-body {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .my-review-stars {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .my-review-date {
      font-size: 0.78rem;
      color: #9ca3af;
      margin-left: 0.35rem;
    }
    .my-review-quote {
      font-size: 0.98rem;
      line-height: 1.6;
      color: #1f2937;
      margin: 0;
    }
    .my-review-footer {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-top: 1rem;
      border-top: 1px solid #f3f4f6;
    }
    .avatar-sm {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #111111;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.82rem;
    }
    .my-review-meta {
      display: flex;
      flex-direction: column;
    }
    .author-name {
      font-size: 0.86rem;
      font-weight: 700;
      color: #111827;
    }
    .author-role {
      font-size: 0.76rem;
      color: #6b7280;
    }

    /* Community Feed Section */
    .community-feed-section {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .feed-header h3 {
      font-size: 1.15rem;
      font-weight: 700;
      color: #111827;
      margin: 0 0 0.25rem;
    }
    .feed-sub {
      font-size: 0.82rem;
      color: #6b7280;
    }

    .reviews-empty-state {
      padding: 3.5rem 2rem;
      background: #ffffff;
      border: 1px solid #eaeaea;
      border-radius: 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .empty-icon-circle {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 0.85rem;
      color: #111111;
    }
    .empty-icon-circle .material-symbols-outlined {
      font-size: 1.5rem;
    }
    .reviews-empty-state h4 {
      font-size: 1.05rem;
      font-weight: 700;
      color: #111827;
      margin: 0 0 0.35rem;
    }
    .reviews-empty-state p {
      font-size: 0.85rem;
      color: #6b7280;
      margin: 0;
    }

    .reviews-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
    }
    .review-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: transform 0.15s ease, border-color 0.15s ease;
    }
    .review-card:hover {
      transform: translateY(-2px);
      border-color: #d1d5db;
    }
    .review-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.85rem;
    }
    .review-stars-row {
      display: flex;
      gap: 2px;
      align-items: center;
    }
    .card-star-svg {
      width: 15px;
      height: 15px;
      fill: #e5e7eb;
      transition: fill 0.15s ease;
    }
    .card-star-svg.filled {
      fill: #111111;
    }
    .review-date {
      font-size: 0.74rem;
      color: #9ca3af;
    }
    .review-quote {
      font-size: 0.9rem;
      line-height: 1.55;
      color: #374151;
      margin-bottom: 1.25rem;
      flex: 1;
    }
    .review-author-row {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding-top: 0.85rem;
      border-top: 1px solid #f3f4f6;
    }
    .review-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #f3f4f6;
      color: #111111;
      border: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.75rem;
    }
    .author-details {
      flex: 1;
      min-width: 0;
    }
    .my-review-pill {
      font-size: 0.68rem;
      font-weight: 700;
      color: #111111;
      background: #f4f4f2;
      border: 1px solid #e5e7eb;
      padding: 0.15rem 0.5rem;
      border-radius: 6px;
    }

    @media (max-width: 900px) {
      .stats-overview-row, .reviews-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ReviewsComponent implements OnInit {
  auth = inject(AuthService);
  reviewService = inject(ReviewService);

  hoverRating = 0;
  isEditing = false;

  reviewForm = {
    role: '',
    comment: '',
    rating: 5
  };

  ngOnInit() {
    this.reviewService.loadReviews();
    this.initForm();
  }

  get currentUserReview(): UserReview | undefined {
    const email = this.auth.currentUser()?.email;
    return this.reviewService.getUserReview(email);
  }

  private initForm() {
    const existing = this.currentUserReview;
    if (existing) {
      this.reviewForm = {
        role: existing.role,
        comment: existing.comment,
        rating: existing.rating
      };
    } else {
      this.reviewForm = {
        role: '',
        comment: '',
        rating: 5
      };
    }
  }

  setRating(val: number) {
    this.reviewForm.rating = val;
    this.hoverRating = 0;
  }

  getRatingLabel(val: number): string {
    switch (val) {
      case 5: return '5/5 - Exceptional';
      case 4: return '4/5 - Very Good';
      case 3: return '3/5 - Good';
      case 2: return '2/5 - Fair';
      case 1: return '1/5 - Poor';
      default: return `${val}/5`;
    }
  }

  getUserInitial(name?: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  getAverageRating(): string {
    const list = this.reviewService.reviews();
    if (list.length === 0) return '—';
    const sum = list.reduce((acc, r) => acc + (r.rating || 5), 0);
    return (sum / list.length).toFixed(1);
  }

  isMyReview(r: UserReview): boolean {
    const email = this.auth.currentUser()?.email?.toLowerCase().trim();
    return !!email && r.userEmail === email;
  }

  startEdit() {
    this.isEditing = true;
    this.initForm();
  }

  cancelEdit() {
    this.isEditing = false;
    this.initForm();
  }

  saveReview() {
    if (!this.reviewForm.comment.trim()) return;

    const user = this.auth.currentUser();
    const userName = user?.name || 'Verified Member';
    const userEmail = user?.email || undefined;
    const userId = user?.id;

    if (this.currentUserReview && this.isEditing) {
      this.reviewService.updateReview(this.currentUserReview.id, {
        role: this.reviewForm.role.trim() || 'Verified Member',
        comment: this.reviewForm.comment.trim(),
        rating: this.reviewForm.rating
      });
      this.isEditing = false;
    } else {
      this.reviewService.addReview({
        userName,
        userEmail,
        userId,
        role: this.reviewForm.role.trim() || 'Verified Member',
        comment: this.reviewForm.comment.trim(),
        rating: this.reviewForm.rating
      });
    }
  }

  deleteMyReview() {
    if (this.currentUserReview) {
      this.reviewService.deleteReview(this.currentUserReview.id);
      this.isEditing = false;
      this.initForm();
    }
  }
}
