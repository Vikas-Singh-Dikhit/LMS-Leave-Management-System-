import { Routes } from '@angular/router';
import { authGuard } from '../guard/auth.guard';
import { DashboardPage } from './dashboard/dashboard.page';
import { ApproveLeaveComponent } from './approve-leave/approve-leave.component';
import { UpcommingLeavesComponent } from './upcomming-leaves/upcomming-leaves.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardPage,
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard.page').then((m) => m.DashboardPage),
        canActivate: [authGuard],
      },
    ],
  },
  {
    path: '',
    redirectTo: '/home/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'approve-rej',
    component: ApproveLeaveComponent,
    pathMatch: 'full',
  },
  {
    path: 'upcomming-leaves',
    component: UpcommingLeavesComponent,
    pathMatch: 'full',
  },
];
