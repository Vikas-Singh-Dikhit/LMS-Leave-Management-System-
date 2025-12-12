import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Data } from '@angular/router';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

const BASE_URL = environment.baseUrl;

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  public dashBoardData = signal<any>(null); // Signal to hold dashboard data reactively.
  public teamLeadsData = signal<any>(null); // Signal to hold dashboard data reactively.
  public employeeData  = signal<any>(null); // Signal to hold dashboard data reactively.
  private http = inject(HttpClient); // Inject HttpClient for performing HTTP requests.

  constructor() {
    // this.fetchDashboardData();
  }

  /**
   * Fetches dashboard data from the server.
   * - Updates the `dashBoardData` signal with the response on success.
   * - Logs an error message to the console on failure.
   *
   * @returns void
   */
  fetchDashboardData(): void {
    this.http.post(`${BASE_URL}dashboard`, {}).subscribe(
      (res) => {
        this.dashBoardData.set(res); // Update the signal with the fetched dashboard data.
      },
      (err) => {
        console.error("Error fetching dashboard data:", err);
      }
    );
  }

  fetchEmpLeaveApproval() {
    return this.http.post(`${BASE_URL}getEmployeeLeavesByTeam`, {})
  }

  approveLeave(payLoad:any) {
    return this.http.post(`${BASE_URL}approvedLeaveByTeam`, payLoad)
  }

  rejectLeave(payload :any) {
    return this.http.post(`${BASE_URL}rejectLeaveByTeam`, payload)
  }

  approveLeaveByAdmin(payLoad:any) {
    return this.http.post(`${BASE_URL}approvedLeaveByAdmin`, payLoad)
  }

  rejectLeaveByAdmin(payload :any) {
    return this.http.post(`${BASE_URL}rejectLeaveByAdmin`, payload)
  }

  getUpcomingLeaves(payload: { team_lead_id: number }) {
    return this.http.post(`${BASE_URL}getUpcomingLeaves`, payload);
  }
  uploadProfileImage(payload: any) {
    return this.http.post(`${BASE_URL}profileImages`, payload);
  }
  
  approveLeaveByPM(payLoad:any) {
    return this.http.post(`${BASE_URL}approveLeaveByProjectManager`, payLoad)
  }

  rejectLeaveByPM(payload :any) {
    return this.http.post(`${BASE_URL}rejectLeaveByProjectManager`, payload)
  }
}
