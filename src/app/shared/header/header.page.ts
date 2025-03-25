import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonMenuButton, IonHeader, IonTitle, IonToolbar, IonButtons, IonIcon, IonButton } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import * as ionIcon  from 'ionicons/icons'
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { AuthService } from 'src/app/services/auth.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
@Component({
  selector: 'app-header',
  templateUrl: './header.page.html',
  styleUrls: ['./header.page.scss'],
  standalone: true,
  imports: [IonButton, IonIcon, IonButtons, IonMenuButton, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, ConfirmDialog, ButtonModule, ToastModule],
  providers: [ConfirmationService, MessageService]
})
export class HeaderPage implements OnInit {
 private authService = inject(AuthService);
 protected position: string = 'center';
 private router = inject(Router);
 currentRoute = signal<string>('');
  ngOnInit() {
    addIcons(ionIcon)
  }

  constructor(private confirmationService: ConfirmationService) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.setRoute(event.url);
        console.warn('Navigated to:', event.url);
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
}
function toSignal() {
  throw new Error('Function not implemented.');
}

