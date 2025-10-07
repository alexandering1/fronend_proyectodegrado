// src/app/features/auth/reset-password/reset-password.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PasswordResetService } from '../../../core/services/password-reset/password-reset';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,

    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
})
export class ResetPasswordComponent implements OnInit {
  // Servicios inyectados
  private passwordResetService = inject(PasswordResetService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  // Propiedades del componente
  resetPasswordForm: FormGroup;
  isLoading = false;
  hideNewPassword = true;
  hideConfirmPassword = true;
  resetToken: string = '';
  isTokenValid = false;
  isCheckingToken = true;
  universityLogoError = false;

  constructor() {
    // Inicialización del formulario reactivo
    this.resetPasswordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordsMatchValidator });
  }

  ngOnInit(): void {
    // Obtener token de la URL
    this.route.queryParams.subscribe(params => {
      this.resetToken = params['token'];
      if (this.resetToken) {
        this.validateToken();
      } else {
        this.handleInvalidToken();
      }
    });
  }

  /**
   * Validador personalizado para confirmar que las contraseñas coinciden
   */
  passwordsMatchValidator(control: AbstractControl): {[key: string]: boolean} | null {
    const newPassword = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');

    if (!newPassword || !confirmPassword) {
      return null;
    }

    if (newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
      return { passwordsMismatch: true };
    } else {
      const errors = confirmPassword.errors;
      if (errors && errors['mismatch']) {
        delete errors['mismatch'];
        confirmPassword.setErrors(Object.keys(errors).length > 0 ? errors : null);
      }
    }

    return null;
  }

  /**
   * Valida el token de recuperación
   */
  validateToken(): void {
    this.isCheckingToken = true;

    this.passwordResetService.validateToken(this.resetToken).subscribe({
      next: (isValid) => {
        this.isTokenValid = isValid;
        if (!isValid) {
          this.handleInvalidToken();
        }
        this.isCheckingToken = false;
      },
      error: (error) => {
        this.handleInvalidToken();
        this.isCheckingToken = false;
      }
    });
  }

  /**
   * Maneja el caso de token inválido
   */
  handleInvalidToken(): void {
    this.isTokenValid = false;
    this.snackBar.open(
      'El enlace de recuperación es inválido o ha expirado',
      'Cerrar',
      {
        duration: 5000,
        panelClass: ['error-snackbar']
      }
    );
  }

  /**
   * Maneja el envío del formulario de reset
   */
  onSubmit(): void {
    if (this.resetPasswordForm.valid && this.isTokenValid) {
      this.isLoading = true;

      const formValues = this.resetPasswordForm.value;
      const resetData = {
        token: this.resetToken,
        newPassword: formValues.newPassword,
        confirmPassword: formValues.confirmPassword
      };

      this.passwordResetService.resetPassword(resetData).subscribe({
        next: (response) => {
          this.snackBar.open(
            '¡Contraseña restablecida exitosamente! Redirigiendo al login...',
            'Cerrar',
            {
              duration: 3000,
              panelClass: ['success-snackbar']
            }
          );

          // Redirigir al login después de 2 segundos
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 2000);
        },
        error: (error) => {
          this.snackBar.open(
            error || 'Error al restablecer la contraseña',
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
   * Alternar visibilidad de la nueva contraseña
   */
  toggleNewPasswordVisibility(): void {
    this.hideNewPassword = !this.hideNewPassword;
  }

  /**
   * Alternar visibilidad de confirmación de contraseña
   */
  toggleConfirmPasswordVisibility(): void {
    this.hideConfirmPassword = !this.hideConfirmPassword;
  }

  /**
   * Volver al login
   */
  backToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  /**
   * Ir a solicitar nuevo enlace de recuperación
   */
  requestNewLink(): void {
    this.router.navigate(['/auth/forgot-password']);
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
    const field = this.resetPasswordForm.get(fieldName);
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
    const field = this.resetPasswordForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;

    switch (fieldName) {
      case 'newPassword':
        if (errors['required']) return 'Nueva contraseña es requerida';
        if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
        break;
      case 'confirmPassword':
        if (errors['required']) return 'Confirmación de contraseña es requerida';
        if (errors['mismatch']) return 'Las contraseñas no coinciden';
        break;
    }

    return 'Campo inválido';
  }

  /**
   * Verifica si el formulario es válido para envío
   */
  canSubmit(): boolean {
    return this.resetPasswordForm.valid && !this.isLoading && this.isTokenValid;
  }

  /**
   * Verifica la fortaleza de la contraseña
   */
  getPasswordStrength(): { level: string, text: string, color: string } {
    const password = this.resetPasswordForm.get('newPassword')?.value || '';

    if (password.length < 6) {
      return { level: 'weak', text: 'Muy débil', color: '#f44336' };
    }

    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score < 2) {
      return { level: 'weak', text: 'Débil', color: '#ff9800' };
    } else if (score < 4) {
      return { level: 'medium', text: 'Buena', color: '#2196f3' };
    } else {
      return { level: 'strong', text: 'Excelente', color: '#4caf50' };
    }
  }
}
