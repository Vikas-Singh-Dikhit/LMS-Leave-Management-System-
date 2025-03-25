import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonIcon, IonItem, IonInput, IonThumbnail, IonContent, IonCol, IonSkeletonText, IonListHeader, IonList, IonLabel, IonSpinner } from '@ionic/angular/standalone';
import { ToastService } from 'src/app/services/toast.service';
import { AuthService } from 'src/app/services/auth.service';
import { addIcons } from 'ionicons';
import * as ionIcons from 'ionicons/icons';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { SkeletonLoaderComponent } from 'src/app/shared/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonSpinner, IonLabel, IonList, IonListHeader, IonSkeletonText, IonContent, 
    IonButton,
    IonIcon,
    IonItem,
    ReactiveFormsModule,
    CommonModule,
    IonThumbnail,
    SkeletonLoaderComponent
  ],
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  isPasswordVisible: WritableSignal<boolean> = signal(false);
  protected authService = inject(AuthService);
  private toasterService = inject(ToastService);
  private router = inject(Router);
  loading = false;
  constructor(private fb: FormBuilder) {
    addIcons(ionIcons);
  }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      const payload = this.loginForm.value;
      this.authService.login(payload,() => {
        this.loginForm.reset(); // Reset form on success
    });
    } else {
      console.log('Form is not valid');
    }
  }

  togglePasswordVisibility(): void {
    this.isPasswordVisible.set(!this.isPasswordVisible());
  }
  async onSignIn() {
    this.loading = true; 
  }
}
