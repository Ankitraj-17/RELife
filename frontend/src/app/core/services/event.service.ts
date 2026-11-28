import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, EventItem, EventRequest } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/events`;

  getEvents(startDate?: string, endDate?: string): Observable<ApiResponse<EventItem[]>> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return this.http.get<ApiResponse<EventItem[]>>(this.apiUrl, { params });
  }

  getEvent(id: number): Observable<ApiResponse<EventItem>> {
    return this.http.get<ApiResponse<EventItem>>(`${this.apiUrl}/${id}`);
  }

  createEvent(event: EventRequest): Observable<ApiResponse<EventItem>> {
    return this.http.post<ApiResponse<EventItem>>(this.apiUrl, event);
  }

  updateEvent(id: number, event: EventRequest): Observable<ApiResponse<EventItem>> {
    return this.http.put<ApiResponse<EventItem>>(`${this.apiUrl}/${id}`, event);
  }

  deleteEvent(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
