import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';

const BASE_URL = environment.baseUrl;

@Injectable({
  providedIn: 'root'
})
export class CommonService {
  private employee_data = JSON.parse(localStorage.getItem('employeeData') || '{}'); // Retrieve employee data from local storage.
  private http = inject(HttpClient); // Inject Angular's HttpClient for making HTTP requests.
  public loginData = signal(null); // Signal to hold login data, if needed for additional use cases.

  constructor() {}

  /**
   * Sends a request to apply for leave.
   * @param payload - The leave application data, typically including leave type, start date, and end date.
   * @returns Observable<any> - Emits the response from the API.
   */
  applyLeave(payload: any) {
    return this.http.post(`${BASE_URL}applyLeave`, payload);
  }

  applyLeaveForMember(payload: any) {
    return this.http.post(`${BASE_URL}applyLeaderEmpLeave`, payload);
  }

  /**
   * Retrieves the leave application status for the current employee with pagination.
   * @param offset - The starting point for pagination.
   * @param limit - The maximum number of results to retrieve.
   * @returns Observable<any> - Emits the response containing leave status details.
   */
  getLeaveStatus(offset: number, limit: number) {
    const payload = {
      employee_id: this.employee_data?.id,
      offset: offset,
      limit: limit,
    };
    return this.http.post(`${BASE_URL}getEmployeeApplyLeave`, payload);
  }

  
  getEmpUnderTL() {
    return this.http.post(`${BASE_URL}fetchTeamEmployees`, {});
  }



  submitLeaveWithNotification(payload: any): Observable<any> { 
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    const fromId = employeeData?.id || null; // Sender ID
    const userType = employeeData?.user_type || null; // Logged-in User Type
    const teamLeadAutoId = employeeData?.team_lead_auto_id || null; // Team Lead ID

    if (!fromId) {
        console.error("No valid sender ID found.");
        return of({ status: false, error: "No valid sender ID" });
    }

    const description = payload.description || `Leave request submitted by Employee ID: ${fromId}`;

    let leaveRequest$: Observable<any>;

    // Employee (user_type = 1) submits leave
    if (userType === 1) {
        leaveRequest$ = this.applyLeave(payload);
    } else {
        leaveRequest$ = this.applyLeaveForMember(payload);
    }

    return new Observable(observer => {
        leaveRequest$.subscribe({
            next: (leaveRes: any) => {
                if (!leaveRes?.status) {
                    observer.next({ status: false, error: "Leave API failed" });
                    observer.complete();
                    return;
                }
                this.http.post(`${BASE_URL}storeNotification`, {
                    from: fromId,
                    to: teamLeadAutoId, 
                    description
                }).subscribe({
                    next: (notifRes: any) => {
                        if (notifRes?.status) {
                            observer.next({ status: true });
                        } else {
                            observer.next({ status: false, error: "Notification failed" });
                        }
                        observer.complete();
                    },
                    error: (notifErr) => {
                        console.error("Notification error:", notifErr);
                        observer.next({ status: false, error: "Notification error" });
                        observer.complete();
                    }
                });
            },
            error: (leaveErr) => {
                console.error("Leave application error:", leaveErr);
                observer.error(leaveErr);
            }
        });
    });
}

  
}
