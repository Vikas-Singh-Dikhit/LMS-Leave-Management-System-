import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastService } from '../services/toast.service';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const toastService = inject(ToastService);

  const isLoggedIn = !!localStorage.getItem('authToken');
  if (!isLoggedIn) {
    toastService.showWarn('Warning','You are not authorized to access this page.');
    // toaster.showToast('You are not authorized to access this page.', 3000, 'danger');
    router.navigate(['/login']);
    return false;
  }
  return true;
};
