import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  
  private apiUrl = environment.baseUrl + 'getNotifications';
  private updateUrl = environment.baseUrl + 'updateNotificationStatus';
  private storeUrl = environment.baseUrl + 'storeNotification'; 

  constructor(private http: HttpClient) {}

  getNotifications(userId: number): Observable<any> {
    return this.http.post<any>(this.apiUrl, { user_id: userId });
  }

  updateNotificationStatus(notificationId: number, status: number): Observable<any> {
    return this.http.post<any>(this.updateUrl, { id: notificationId, status: status });
  }

  createNotification(from: number, to: number, description: string): Observable<any> {
    return this.http.post<any>(this.storeUrl, { from, to, description });
  }
  
}
