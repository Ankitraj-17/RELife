import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Goal, GoalRequest, Milestone } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GoalService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/goals`;

  getGoals(): Observable<ApiResponse<Goal[]>> {
    return this.http.get<ApiResponse<Goal[]>>(this.apiUrl);
  }

  getGoal(id: number): Observable<ApiResponse<Goal>> {
    return this.http.get<ApiResponse<Goal>>(`${this.apiUrl}/${id}`);
  }

  createGoal(goal: GoalRequest): Observable<ApiResponse<Goal>> {
    return this.http.post<ApiResponse<Goal>>(this.apiUrl, goal);
  }

  updateGoal(id: number, goal: GoalRequest): Observable<ApiResponse<Goal>> {
    return this.http.put<ApiResponse<Goal>>(`${this.apiUrl}/${id}`, goal);
  }

  deleteGoal(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  addMilestone(goalId: number, title: string): Observable<ApiResponse<Milestone>> {
    return this.http.post<ApiResponse<Milestone>>(`${this.apiUrl}/${goalId}/milestones`, { title, completed: false });
  }

  toggleMilestone(goalId: number, milestoneId: number): Observable<ApiResponse<Milestone>> {
    return this.http.patch<ApiResponse<Milestone>>(`${this.apiUrl}/${goalId}/milestones/${milestoneId}/toggle`, {});
  }

  deleteMilestone(goalId: number, milestoneId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${goalId}/milestones/${milestoneId}`);
  }
}
