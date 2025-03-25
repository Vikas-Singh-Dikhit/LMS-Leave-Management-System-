import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonRouterOutlet } from '@ionic/angular/standalone';
import { LeaveStatusPage } from "./leave-status/leave-status.page";
import { HeaderPage } from '../shared/header/header.page';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [RouterOutlet, IonHeader, IonToolbar, IonTitle, IonContent, LeaveStatusPage, HeaderPage],
})
export class Tab3Page {
  constructor() {}
}
