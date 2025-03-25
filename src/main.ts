import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { httpInterceptor } from './app/interceptors/http.interceptor';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { register as registerSwiperElements } from 'swiper/element/bundle';
import { provideAnimations } from '@angular/platform-browser/animations'; // Fixed
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { NgxUiLoaderModule, NgxUiLoaderConfig, NgxUiLoaderHttpModule } from 'ngx-ui-loader';
import { importProvidersFrom } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ConfirmationService } from 'primeng/api';
registerSwiperElements();

// Default loader configuration
const ngxUiLoaderConfig: NgxUiLoaderConfig = {
  // fgsType: 'three-bounce', // Loader type
  fgsSize:50,             // Loader size
  fgsColor: '#d32f2f',     // Loader color
  hasProgressBar: false,    // Progress bar
};

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({
      useSetInputAPI: true,
    }),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(withInterceptors([httpInterceptor])), // Combined HttpClient and Interceptors
    provideAnimations(), // Updated to use provideAnimations only
    providePrimeNG({
      theme: {
        preset: Aura,
      },  
    }),
    importProvidersFrom(
      NgxUiLoaderModule.forRoot(ngxUiLoaderConfig),
      NgxUiLoaderHttpModule.forRoot({
        showForeground: true, // Show loader during HTTP requests
      })
    ),
    MessageService,
    ConfirmationService
  ],
});
