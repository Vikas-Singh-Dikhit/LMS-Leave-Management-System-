import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap, finalize } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { LoaderService } from '../services/loader.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const toasterService = inject(ToastService);
  const ngxUiLoaderService = inject(NgxUiLoaderService);
  const loaderService = inject(LoaderService);
  // Start showing the loader
  // if (loaderService.getLoaderVisible()) {
  //   ngxUiLoaderService.start();
  // }

  // Add token to the headers if available
  const token = localStorage.getItem('authToken');
  const clonedRequest = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(clonedRequest).pipe(
    tap({
      next: () => {
        // You can log or handle successful responses here
        // console.log('Request successful');
      },
      error: (err) => {
        // Handle errors globally
        toasterService.showError('API Error', err.message);
        // toaster.showToast('API Error: ' + err.message, 3000, 'danger');
      }
    }),

    finalize(() => {
      // Stop the loader once the request completes (successful or failed)
      // if (loaderService.getLoaderVisible()) {
      //   ngxUiLoaderService.stop();
      // }
    })

  );
};
