import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonRouterLink, IonRouterOutlet } from '@ionic/angular/standalone';
import { ApplyLeavePage } from "./apply-leave/apply-leave.page";
import { HeaderPage } from '../shared/header/header.page';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [IonRouterOutlet, IonRouterLink, IonHeader, IonToolbar, IonTitle, IonContent, ApplyLeavePage, HeaderPage],
})
export class Tab2Page {

  constructor() {}

}
