import { Injectable, signal } from '@angular/core';

export interface UserReview {
  id: string;
  userId?: number;
  userName: string;
  userEmail?: string;
  role: string;
  comment: string;
  rating: number;
  date: string;
  isUserSubmitted: boolean;
}

const STORAGE_KEY = 'relife_community_reviews';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  reviews = signal<UserReview[]>([]);

  constructor() {
    this.loadReviews();
  }

  loadReviews(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Strictly keep only authentic user-submitted reviews
          const validReviews = parsed.filter((r: any) => r && r.isUserSubmitted === true && r.userName && r.comment);
          this.reviews.set(validReviews);
          return;
        }
      }
    } catch (e) {
      console.warn('Failed to parse community reviews', e);
    }
    this.reviews.set([]);
  }

  private persist(reviewsList: UserReview[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewsList));
      this.reviews.set([...reviewsList]);
    } catch (e) {
      console.warn('Failed to persist community reviews', e);
    }
  }

  addReview(data: { userName: string; userEmail?: string; userId?: number; role: string; comment: string; rating: number }): UserReview {
    const newEntry: UserReview = {
      id: 'rev_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      userId: data.userId,
      userName: data.userName.trim(),
      userEmail: data.userEmail?.toLowerCase().trim(),
      role: data.role.trim() || 'Verified Member',
      comment: data.comment.trim(),
      rating: Math.min(5, Math.max(1, data.rating || 5)),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      isUserSubmitted: true
    };

    const updated = [newEntry, ...this.reviews().filter(r => r.userEmail !== newEntry.userEmail)];
    this.persist(updated);
    return newEntry;
  }

  updateReview(id: string, updates: Partial<UserReview>): void {
    const list = this.reviews().map(r => {
      if (r.id === id) {
        return {
          ...r,
          ...updates,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };
      }
      return r;
    });
    this.persist(list);
  }

  deleteReview(id: string): void {
    const filtered = this.reviews().filter(r => r.id !== id);
    this.persist(filtered);
  }

  getUserReview(userEmail?: string): UserReview | undefined {
    if (!userEmail) return undefined;
    const cleanEmail = userEmail.toLowerCase().trim();
    return this.reviews().find(r => r.userEmail === cleanEmail);
  }
}
