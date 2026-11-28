import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, DashboardSummary, SimpleSearch } from '../models/api.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/dashboard`;

  getSummary(): Observable<ApiResponse<DashboardSummary>> {
    return this.http.get<ApiResponse<DashboardSummary>>(this.apiUrl);
  }

  search(query: string): Observable<ApiResponse<SimpleSearch>> {
    return this.http.get<ApiResponse<SimpleSearch>>(`${this.apiUrl}/search?q=${encodeURIComponent(query)}`);
  }
}
