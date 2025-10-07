// src/app/features/profile/change-password/change-password.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PasswordResetService } from '../../../core/services/password-reset/password-reset';

@Component({
  selector: 'app-change-password',
  standalone: true,
  templateUrl: './change-password.html',
  styleUrls: ['./change-password.scss'],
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
export class ChangePasswordComponent {
  // Servicios inyectados
  private passwordResetService = inject(PasswordResetService);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  // Propiedades del componente
  changePasswordForm: FormGroup;
  isLoading = false;
  hideCurrentPassword = true;
  hideNewPassword = true;
  hideConfirmPassword = true;

  constructor() {
    // Inicialización del formulario reactivo
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordsMatchValidator });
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
   * Maneja el envío del formulario de cambio de contraseña
   */
  onSubmit(): void {
    if (this.changePasswordForm.valid) {
      this.isLoading = true;
      
      const formValues = this.changePasswordForm.value;
      
      this.passwordResetService.changePassword(formValues).subscribe({
        next: (response) => {
          this.snackBar.open(
            '¡Contraseña cambiada exitosamente!',
            'Cerrar',
            {
              duration: 5000,
              panelClass: ['success-snackbar']
            }
          );
          
          // Limpiar formulario después del éxito
          this.changePasswordForm.reset();
          this.hideCurrentPassword = true;
          this.hideNewPassword = true;
          this.hideConfirmPassword = true;
        },
        error: (error) => {
          this.snackBar.open(
            error || 'Error al cambiar la contraseña',
            'Cerrar',
            {
              duration: 5000,
              panelClass: ['error-snackbar']
            }
          );
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }

  /**
   * Alternar visibilidad de la contraseña actual
   */
  toggleCurrentPasswordVisibility(): void {
    this.hideCurrentPassword = !this.hideCurrentPassword;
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
   * Cancelar y limpiar formulario
   */
  onCancel(): void {
    this.changePasswordForm.reset();
    this.hideCurrentPassword = true;
    this.hideNewPassword = true;
    this.hideConfirmPassword = true;
  }

  /**
   * Verifica si un campo específico tiene errores
   */
  hasFieldError(fieldName: string, errorType?: string): boolean {
    const field = this.changePasswordForm.get(fieldName);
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
    const field = this.changePasswordForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;

    switch (fieldName) {
      case 'currentPassword':
        if (errors['required']) return 'Contraseña actual es requerida';
        break;
      case 'newPassword':
        if (errors['required']) return 'Nueva contraseña es requerida';
        if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
        break;
      case 'confirmPassword':
        if (errors['required']) return 'Confirmación es requerida';
        if (errors['mismatch']) return 'Las contraseñas no coinciden';
        break;
    }

    return 'Campo inválido';
  }

  /**
   * Verifica si el formulario es válido para envío
   */
  canSubmit(): boolean {
    return this.changePasswordForm.valid && !this.isLoading;
  }

  /**
   * Verifica la fortaleza de la contraseña
   */
  getPasswordStrength(): { level: string, text: string, color: string } {
    const password = this.changePasswordForm.get('newPassword')?.value || '';
    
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