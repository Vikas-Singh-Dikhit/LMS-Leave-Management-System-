import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonRouterOutlet } from '@ionic/angular/standalone';
import { DashboardPage } from './dashboard/dashboard.page';
import { HeaderPage } from '../shared/header/header.page';
import { RouterOutlet } from '@angular/router';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [IonRouterOutlet, IonHeader, IonToolbar, IonTitle, IonContent, DashboardPage, HeaderPage, RouterOutlet],
})
export class Tab1Page {
  constructor() {}
}
