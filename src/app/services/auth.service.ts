import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { ToastService } from './toast.service';

const BASE_URL = environment.baseUrl;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient); // Injects Angular's HttpClient for API requests.
  private toasterService = inject(ToastService); // Injects custom ToastService for notifications.
  private router = inject(Router); // Injects Angular Router for navigation.
  public loginData = signal<any>(null); // Holds the response data for the current login session.
  public isLoading = signal<boolean>(false); // Tracks login request state
  constructor() {}

  /**
   * Logs in the user by sending their credentials to the API.
   * @param credential - User credentials, typically an object containing email and password.
   * @returns void
   * Handles the API response:
   * - On success: Stores login data and navigates the user.
   * - On failure: Displays an error toast message.
   */

  login(credential: any, onSuccess?: () => void) {
    this.isLoading.set(true); // Start loading
     this.http.post(`${BASE_URL}login`, credential).subscribe({
      next: (res: any) => {
        console.info(res)
        if (res?.status=== false) {
          this.toasterService.showWarn('Warning', res?.response);
        }
        if (res?.status===true) {
          this.loginData.set(res);
          this.setAuthCredential();
          this.toasterService.showSuccess('Login Successful', 'Welcome back!');
          onSuccess?.();          
        }
      },
      error: (err) => {
        console.info(err,"error")
        this.toasterService.showWarn('Warning','Login failed. Please try again.');
        // this.toasterService.showToast('Login failed. Please try again.', 2000, 'danger');
      },
      complete: () => {
        this.isLoading.set(false); // Stop loader after API response
      }
    });
  }




  

  /**
   * Logs out the user by clearing the local storage and redirecting to the login page.
   * Ensures session cleanup to prevent unauthorized access.
   */
  logout(): void {
    localStorage.clear();
    setTimeout(() => {
      this.router.navigate(['/login']);
    });
  }

  /**
   * Sets authentication credentials in local storage and redirects based on the response status.
   * Stores the token and user-related data securely for future requests.
   */
  private setAuthCredential(): void {
    const token = this.loginData().data?.tokenData ?? this.loginData().data?.token;
    const resStatus = this.loginData()?.status;
    const empName = this.loginData()?.data?.name;
    const id = this.loginData()?.data?.id;
    const employeeData = {
      employee_id: this.loginData().data?.employee_id ?? this.loginData().data?.user_type,
      team_lead_id: this.loginData().data?.team_lead?.id ?? this.loginData().data?.team_lead,
      empName,
      id,
      user_type:this.loginData().data?.user_type ?? this.loginData().data?.user_type,
      mode:this.loginData().data?.user_type === 3 ? "admin" : this.loginData().data?.user_type === 2 ? "team": this.loginData().data?.user_type === 4 ? "pm" : "employee",
      team_lead_auto_id:this.loginData().data?.team_lead_auto_id ?? null,
      profile_image:this.loginData().data?.profile_image ?? this.loginData().data?.profile_image,
    };

    try {
      localStorage.setItem('authToken', token);
      localStorage.setItem('employeeData', JSON.stringify(employeeData));
      if (resStatus) {
        this.router.navigateByUrl('/home/dashboard');
      } else {
        // this.toasterService.showToast(this.loginData()?.response, 3000, 'warning');
        this.toasterService.showWarn('Warning',this.loginData()?.response);
      }
    } catch (err) {
      console.error('Failed to set authentication credentials:', err);
      // this.toasterService.showToast('An error occurred while saving credentials.', 3000, 'warning');
      this.toasterService.showWarn('Warning','An error occurred while saving credentials.');
    }
  }
}
