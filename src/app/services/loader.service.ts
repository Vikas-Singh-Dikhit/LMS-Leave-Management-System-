import { inject, Injectable, signal } from '@angular/core';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoaderService {
  private isLoadingSignal = signal(false);

  // Expose the signal as a readonly property
  isLoading = this.isLoadingSignal.asReadonly();

  showLoading() {
    this.isLoadingSignal.set(true);
  }

  hideLoading() {
    this.isLoadingSignal.set(false);
  }
  // ngxUiLoaderService = inject(NgxUiLoaderService);
  // private loaderVisibleSubject = new BehaviorSubject<boolean>(false); // Initial state is false (loader hidden)
  // private loaderVisible = true;

  // // Set whether the loader should be shown
  // setLoaderVisible(value: boolean) {
  //   this.loaderVisible = value;
  // }

  // getLoaderVisible() {
  //   return this.loaderVisible;
  // }
}
