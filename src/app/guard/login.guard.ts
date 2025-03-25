import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const loginGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  const isLoggedIn = !!localStorage.getItem('authToken');
  if (isLoggedIn) {
    // Redirect logged-in users to a different page (e.g., home or dashboard)
    router.navigate(['/home']);
    return false;
  }
  return true; // Allow navigation for non-logged-in users
};
