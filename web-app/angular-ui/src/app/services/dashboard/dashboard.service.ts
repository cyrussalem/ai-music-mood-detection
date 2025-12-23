import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private apiUrl = '/dashboard-settings';

  constructor(private http: HttpClient) { }

  getDashboardSettings(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
  postDashboardSettings(settings: any): Observable<any> {
    console.log('posting....')
    return this.http.post<any>(this.apiUrl, settings);
  }
}
