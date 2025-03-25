import { Component, OnInit } from '@angular/core';
import { IonThumbnail, IonContent, IonCol, IonSkeletonText, IonListHeader, IonList, IonLabel, IonItem } from '@ionic/angular/standalone';

@Component({
  selector: 'app-skeleton-loader',
  templateUrl: './skeleton-loader.component.html',
  styleUrls: ['./skeleton-loader.component.scss'],
  standalone: true,
  imports: [IonItem, IonLabel, IonList, IonListHeader, IonSkeletonText, IonContent, IonThumbnail]
})
export class SkeletonLoaderComponent  implements OnInit {

  constructor() { }

  ngOnInit() {
    console.info("Loader")
  }

}
