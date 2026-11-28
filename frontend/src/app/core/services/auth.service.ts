import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiResponse, AuthResponse, User } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl;

  currentUser = signal<User | null>(this.getStoredUser());
  token = signal<string | null>(localStorage.getItem('relife_token'));

  register(data: { name: string; email: string; password: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/register`, data).pipe(
      tap(res => this.handleAuthSuccess(res.data))
    );
  }

  login(data: { email: string; password: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/login`, data).pipe(
      tap(res => this.handleAuthSuccess(res.data))
    );
  }

  logout(): void {
    localStorage.removeItem('relife_token');
    localStorage.removeItem('relife_user');
    this.currentUser.set(null);
    this.token.set(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!this.token();
  }

  getProfile(): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/users/me`).pipe(
      tap(res => {
        this.currentUser.set(res.data);
        localStorage.setItem('relife_user', JSON.stringify(res.data));
      })
    );
  }

  updateProfile(data: { name: string; currency: string }): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/users/me`, data).pipe(
      tap(res => {
        this.currentUser.set(res.data);
        localStorage.setItem('relife_user', JSON.stringify(res.data));
      })
    );
  }

  changePassword(data: { currentPassword: string; newPassword: string }): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.apiUrl}/users/me/password`, data);
  }

  private handleAuthSuccess(auth: any): void {
    localStorage.setItem('relife_token', auth.token);
    const user: User = {
      id: auth.id || auth.userId || 1,
      name: auth.name || 'User',
      email: auth.email || '',
      role: (auth.role as 'USER' | 'ADMIN') || 'USER',
      currency: auth.currency || 'INR',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('relife_user', JSON.stringify(user));
    this.currentUser.set(user);
    this.token.set(auth.token);
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem('relife_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
