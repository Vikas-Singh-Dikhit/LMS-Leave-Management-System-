import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonMenuButton,IonBadge, IonHeader, IonTitle, IonToolbar, IonButtons, IonIcon, IonButton } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import * as ionIcon  from 'ionicons/icons'
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { AuthService } from 'src/app/services/auth.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NotificationService } from 'src/app/services/notification.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.page.html',
  styleUrls: ['./header.page.scss'],
  standalone: true,
  imports: [IonButton, IonIcon, IonButtons, IonMenuButton, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, ConfirmDialog, ButtonModule, ToastModule, IonBadge],
  providers: [ConfirmationService, MessageService]
})
export class HeaderPage implements OnInit {
  notificationCount: number = 0; 
 private authService = inject(AuthService);
 protected position: string = 'center';
 private router = inject(Router);
 currentRoute = signal<string>('');
  ngOnInit() {
    addIcons(ionIcon)
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    const userId = employeeData?.id;

    if (userId) {
      this.getNotifications(userId);
    } else {
      console.warn('User ID not found in localStorage!');
    }
  }

  constructor(private confirmationService: ConfirmationService, private notificationService: NotificationService) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.setRoute(event.url);
        console.warn('Navigated to:', event.url);
      }
    });
  }
  getNotifications(userId: number) {
    this.notificationService.getNotifications(userId).subscribe((res: any) => {
      if (res?.status && Array.isArray(res.response)) {
        this.notificationCount = res.unread_count || 0;
      } else {
        this.notificationCount = 0;
      }
    });
  }
  
  
  
  setRoute(url: string) {
    if (url.includes('apply-leave')) {
      this.currentRoute.set('Apply Leave');      
    } else if (url.includes('leave-status')) {
      this.currentRoute.set('Leave Status');
    } else if (url.includes('approve-rej')) {
     this.currentRoute.set('Approve/Reject');
    } else if (url.includes('notifications')) {
      this.currentRoute.set('Notifications');
     }else if (url.includes('upcomming-leaves')) {
      this.currentRoute.set('Upcomming Leaves');
     }
  }
    confirmPosition(position: string) {
      this.position = position;

      this.confirmationService.confirm({
          message: 'Are you sure you want to log out?',
          header: 'Log Out Confirmation',
          icon: 'pi pi-sign-out',
          rejectButtonStyleClass: 'p-button-text',
          rejectButtonProps: {
              label: 'Cancel',
              severity: 'secondary',
              text: true,
          },  
          acceptButtonProps: {
              label: 'Log Out',
              text: true,
              styleClass: 'p-button-danger log-out'
          },
          accept: () => {
            this.performLogout();
          },
          reject: () => {
          },
          key: 'positionDialog',
      });
    }
    logout() {
      this.confirmPosition('right')
    }
    performLogout() {
      this.authService.logout(); 
    }
    notifications() {
      this.router.navigate(['/notifications']);
    }
}
function toSignal() {
  throw new Error('Function not implemented.');
}

