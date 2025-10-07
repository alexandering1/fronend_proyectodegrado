// src/app/features/auth/forgot-password/forgot-password.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PasswordResetService } from '../../../core/services/password-reset/password-reset';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
})
export class ForgotPasswordComponent {
  // Servicios inyectados
  private passwordResetService = inject(PasswordResetService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  // Propiedades del componente
  forgotPasswordForm: FormGroup;
  isLoading = false;
  isEmailSent = false;
  universityLogoError = false;

  constructor() {
    // Inicialización del formulario reactivo
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  /**
   * Maneja el envío del formulario de recuperación
   */
  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      this.isLoading = true;
      const email = this.forgotPasswordForm.get('email')?.value;

      this.passwordResetService.forgotPassword({ email }).subscribe({
        next: (response) => {
          this.isEmailSent = true;
          this.snackBar.open(
            'Si el email está registrado, recibirás un enlace de recuperación en breve.',
            'Cerrar',
            {
              duration: 5000,
              panelClass: ['success-snackbar']
            }
          );
        },
        error: (error) => {
          this.snackBar.open(
            error || 'Error al procesar la solicitud',
            'Cerrar',
            {
              duration: 5000,
              panelClass: ['error-snackbar']
            }
          );
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }

  /**
   * Enviar otro email de recuperación
   */
  resendEmail(): void {
    this.isEmailSent = false;
    this.onSubmit();
  }

  /**
   * Volver al login
   */
  backToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  /**
   * Maneja errores de carga del logo de la universidad
   */
  onUniversityLogoError(event: any): void {
    console.error('Error cargando logo de universidad desde:', event.target.src);
    this.universityLogoError = true;
    event.target.style.display = 'none';
  }

  /**
   * Confirma la carga exitosa del logo de la universidad
   */
  onUniversityLogoLoad(): void {
    console.log('✅ Logo de universidad cargado correctamente');
    this.universityLogoError = false;
  }

  /**
   * Verifica si un campo específico tiene errores
   */
  hasFieldError(fieldName: string, errorType?: string): boolean {
    const field = this.forgotPasswordForm.get(fieldName);
    if (!field) return false;

    if (errorType) {
      return field.hasError(errorType) && (field.dirty || field.touched);
    }
    return field.invalid && (field.dirty || field.touched);
  }

  /**
   * Obtiene el mensaje de error para un campo específico
   */
  getFieldErrorMessage(fieldName: string): string {
    const field = this.forgotPasswordForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;

    if (fieldName === 'email') {
      if (errors['required']) return 'Email es requerido';
      if (errors['email']) return 'Email inválido';
    }

    return 'Campo inválido';
  }

  /**
   * Verifica si el formulario es válido para envío
   */
  canSubmit(): boolean {
    return this.forgotPasswordForm.valid && !this.isLoading;
  }
}
