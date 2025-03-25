import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';
import { authGuard } from '../guard/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'home',
        loadChildren: () => import('../tab1/tab1.routing').then((m) => m.routes),
        canActivate: [authGuard],
      },
      {
        path: 'apply-leave',
        loadChildren: () =>
        import('../tab2/tab2.routing').then((m) => m.routes),
        canActivate: [authGuard],
        
      },
      {
        path: 'leave-status',
        loadChildren: () =>
          import('../tab3/tab3.routing').then((m) => m.routes),
        canActivate: [authGuard],

      },
      {
        path: '',
        redirectTo: '/home',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },
];
