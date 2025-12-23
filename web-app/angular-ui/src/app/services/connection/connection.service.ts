import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConnectionService {

  private apiUrl = '/connection-settings';

  constructor(private http: HttpClient) { }

  getConnectionSettings(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
  postConnectionSettings(settings: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, settings);
  }
}
