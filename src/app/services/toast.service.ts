import { inject, Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { MessageService } from 'primeng/api';
@Injectable({
  providedIn: 'root'
})
/**
 * ToastService provides a reusable and customizable service for displaying toast notifications in an Ionic application.
 */
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private toastController = inject(ToastController);
  constructor(private messageService : MessageService) {}

  showSuccess(summary: string, detail: string) {
    console.log('showSuccess');
    this.messageService.add({ severity: 'success', summary, detail });
    console.log('showSuccess');

  }

  showInfo(summary: string, detail: string) {
    this.messageService.add({ severity: 'info', summary, detail });
  }

  showWarn(summary: string, detail: string) {
    this.messageService.add({ severity: 'warn', summary, detail });
  }

  showError(summary: string, detail: string) {
    this.messageService.add({ severity: 'error', summary, detail });
  }

  clear() {
    this.messageService.clear();
  }

  // async showToast(
  //   message: string,
  //   duration: number = 3000,
  //   color: 'primary' | 'success' | 'warning' | 'danger' = 'primary'
  // ): Promise<void> {
  //   try {
  //     const toast = await this.toastController.create({
  //       message,
  //       duration,
  //       position: 'top', // Options: 'top', 'middle', or 'bottom'
  //       color,
  //     });
  //     await toast.present();
  //     console.info('Toast presented:', { message, duration, color });
  //   } catch (error) {
  //     console.error('Error while presenting toast:', error);
  //   }
  // }
}
