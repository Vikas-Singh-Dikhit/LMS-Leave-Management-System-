import { Routes } from '@angular/router';
import { authGuard } from '../guard/auth.guard';
import { ApplyLeavePage } from './apply-leave/apply-leave.page';


export const routes: Routes = [
  {
    path: '',
    component: ApplyLeavePage,
    children: [
      {
        path: 'request',
        loadComponent: () => import('./apply-leave/apply-leave.page').then((m) => m.ApplyLeavePage),
        canActivate: [authGuard],
      },
    ],
  },
  {
    path: '',
    redirectTo: '/apply-leave/request',
    pathMatch: 'full',
  },
];
