import { Routes } from '@angular/router';
import { authGuard } from '../guard/auth.guard';
import { LeaveStatusPage } from './leave-status/leave-status.page';

export const routes: Routes = [
  {
    path: '',
    component: LeaveStatusPage,
    children: [
      {
        path: 'status',
        loadComponent: () => import('./leave-status/leave-status.page').then((m) => m.LeaveStatusPage),
        canActivate: [authGuard],
      },
    ],
  },
  {
    path: '',
    redirectTo: '/leave-status/status',
    pathMatch: 'full',
  },
];
