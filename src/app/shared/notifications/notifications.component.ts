import { Component, OnInit } from '@angular/core';
import { NotificationService } from 'src/app/services/notification.service';
import { IonContent } from '@ionic/angular/standalone';
import { HeaderPage } from 'src/app/shared/header/header.page';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common'; 

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
  standalone: true,
  imports: [HeaderPage, NgIf, NgFor, NgClass, DatePipe, IonContent] 
})
export class NotificationsComponent implements OnInit {
  notifications: any[] = [];

  constructor(private notificationService: NotificationService) {}
  ngOnInit() {
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    const userId = employeeData?.id;
  
    if (userId) {
      this.getNotifications(userId);
    } else {
      console.warn('User ID not found in localStorage!');
    }
  }
  

  // Fetch notifications
  getNotifications(userId: number) {
    this.notificationService.getNotifications(userId).subscribe(
      (response: any) => {
        if (response.status) {
          this.notifications = response.response;
        } else {
          console.log(response.message);
        }
      },
      (error: any) => {
        console.error('Error fetching notifications:', error);
      }
    );
  }

  // Update notification status on click
  updateNotificationStatus(notification: any) {
    if (notification.status === 0) {
      return;
    }
    const updatedStatus = 0;
    this.notificationService.updateNotificationStatus(notification.id, updatedStatus).subscribe(
      (res: any) => {
        if (res.status) {
          this.notifications = this.notifications.map(n =>
            n.id === notification.id ? { ...n, status: updatedStatus } : n
          );
        }
      },
      (error: any) => {
        console.error('Error updating notification status:', error);
      }
    );
  }
}
