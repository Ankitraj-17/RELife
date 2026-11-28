import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Note, NoteRequest } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NoteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/notes`;

  getNotes(filters?: { query?: string; tag?: string }): Observable<ApiResponse<Note[]>> {
    let params = new HttpParams();
    if (filters?.query) params = params.set('query', filters.query);
    if (filters?.tag) params = params.set('tag', filters.tag);

    return this.http.get<ApiResponse<Note[]>>(this.apiUrl, { params });
  }

  getNote(id: number): Observable<ApiResponse<Note>> {
    return this.http.get<ApiResponse<Note>>(`${this.apiUrl}/${id}`);
  }

  createNote(note: NoteRequest): Observable<ApiResponse<Note>> {
    return this.http.post<ApiResponse<Note>>(this.apiUrl, note);
  }

  updateNote(id: number, note: NoteRequest): Observable<ApiResponse<Note>> {
    return this.http.put<ApiResponse<Note>>(`${this.apiUrl}/${id}`, note);
  }

  togglePin(id: number): Observable<ApiResponse<Note>> {
    return this.http.patch<ApiResponse<Note>>(`${this.apiUrl}/${id}/pin`, {});
  }

  deleteNote(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
