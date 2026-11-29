import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Habit, HabitLog } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HabitService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/habits`;

  getHabits(): Observable<ApiResponse<Habit[]>> {
    return this.http.get<ApiResponse<Habit[]>>(this.apiUrl);
  }

  getHabit(id: number): Observable<ApiResponse<Habit>> {
    return this.http.get<ApiResponse<Habit>>(`${this.apiUrl}/${id}`);
  }

  createHabit(habit: { name: string; description?: string; frequency: 'DAILY' | 'WEEKLY' }): Observable<ApiResponse<Habit>> {
    return this.http.post<ApiResponse<Habit>>(this.apiUrl, habit);
  }

  updateHabit(id: number, habit: { name: string; description?: string; frequency: 'DAILY' | 'WEEKLY' }): Observable<ApiResponse<Habit>> {
    return this.http.put<ApiResponse<Habit>>(`${this.apiUrl}/${id}`, habit);
  }

  logHabit(id: number, data: { logDate: string; completed: boolean }): Observable<ApiResponse<HabitLog>> {
    return this.http.post<ApiResponse<HabitLog>>(`${this.apiUrl}/${id}/log`, {
      date: data.logDate,
      done: data.completed
    });
  }

  deleteHabit(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
