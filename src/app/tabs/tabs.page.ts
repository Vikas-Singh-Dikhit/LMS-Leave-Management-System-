import { Component, EnvironmentInjector, inject, ViewEncapsulation } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import * as ionIcon from 'ionicons/icons';
import { MenuItem, MessageService } from 'primeng/api';
import { TabsModule } from 'primeng/tabs';
import { TabMenu } from 'primeng/tabmenu';
import { ToastModule } from 'primeng/toast';
import { Skeleton } from 'primeng/skeleton';
import { filter } from 'rxjs';
@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, TabMenu, ToastModule, TabsModule, Skeleton],
  encapsulation: ViewEncapsulation.None,
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);
  tabs: MenuItem[];
  activeTab!: MenuItem;
  private router = inject(Router);

  constructor() {
    addIcons(ionIcon);
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    const userType = employeeData?.user_type;
    if (userType === 4) {
      // Project Manager -> only Home tab
      this.tabs = [
        {
          label: 'Home',
          icon: 'pi pi-home',
          route: '/home/dashboard',
          command: () => this.redirectTo('/home/dashboard'),
        },
      ];
    } else {
    // Initialize tabs with route property
    this.tabs = [
      {
        label: 'Home',
        icon: 'pi pi-home',
        route: '/home/dashboard',
        command: (event) => this.redirectTo('/home/dashboard'),
      },
      {
        label: 'Apply Leave',
        icon: 'pi pi-plus-circle',
        route: '/apply-leave/request',
        command: (event) => this.redirectTo('/apply-leave/request'),
      },
      {
        label: 'Leave Status',
        icon: 'pi pi-check-circle',
        route: '/leave-status/status',
        command: (event) => this.redirectTo('/leave-status/status'),
      },
    ];
  }
    // Set default active tab based on the current route
    // this.updateActiveTab();
  }
  ionViewWillEnter(){
    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {
      this.updateActiveTab();
    });
    this.updateActiveTab();
  // Initial call to set the active tab on component load
  
   }
  // Check if the current route matches the tab's route
  isActiveRoute(route: string): boolean {
    return this.router.url.includes(route);
  }

  // Redirect to the given URL
  redirectTo(url: string) {
    this.router.navigateByUrl(url);
  }

  // Update the active tab based on the current route
  updateActiveTab() {
    const currentRoute = this.router.url;
    // Find the tab that matches the current route
    this.activeTab = this.tabs.find((tab :any) => this.isActiveRoute(tab.route)) || this.tabs[0];
  }
}