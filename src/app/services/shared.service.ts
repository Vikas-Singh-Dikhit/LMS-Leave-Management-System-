import { inject, Injectable, Injector } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class SharedService {
  protected position: string = 'center';
  private authService!: AuthService; // Declare without injecting directly

  constructor(
    private confirmationService: ConfirmationService,
    private injector: Injector, // Inject Angular's Injector
    private ngxUiLoaderService: NgxUiLoaderService
  ) {}

  /**
   * Retrieves the AuthService instance only when needed.
   */
  private getAuthService(): AuthService {
    if (!this.authService) {
      this.authService = this.injector.get(AuthService); // Lazy injection
    }
    return this.authService;
  }

  confirmPosition(position: string): void {
    this.position = position;
    try {
      this.confirmationService.confirm({
        message: 'Are you sure you want to log out?',
        header: 'Log Out Confirmation',
        icon: 'pi pi-sign-out',
        rejectButtonStyleClass: 'p-button-text',
        rejectButtonProps: { label: 'Cancel', severity: 'secondary', text: true },
        acceptButtonProps: { label: 'Log Out', text: true, styleClass: 'p-button-danger log-out' },
        accept: () => this.performLogout(),
        reject: () => console.info('Logout operation canceled by the user.'),
        key: 'positionDialog',
      });
    } catch (error) {
      console.error('Error displaying confirmation dialog:', error);
    }
  }

  performLogout(): void {
    try {
      this.getAuthService().logout(); // Use lazy-injected AuthService
      console.info('User successfully logged out.');
    } catch (error) {
      console.error('Error during logout operation:', error);
    }
  }

  startLoader() {
    this.ngxUiLoaderService.start();
  }

  stopLoader() {
    this.ngxUiLoaderService.stop();
  }

  getUserType(): 'employee' | 'teamLead' {
    const employeeDetails = JSON.parse(localStorage.getItem('employeeData') || '{}');
    return employeeDetails?.user_type === 1 ? 'employee' : 'teamLead';
  }
}
