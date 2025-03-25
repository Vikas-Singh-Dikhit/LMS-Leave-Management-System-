import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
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
}
