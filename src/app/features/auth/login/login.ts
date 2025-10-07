// src/app/features/auth/login/login.component.ts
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
import { AuthService } from '../../../core/services/auth';
import { LoginRequest } from '../../../models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.scss' ],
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
export class Login {
  // Servicios inyectados
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  // Propiedades del componente
  loginForm: FormGroup;
  isLoading = false;
  hidePassword = true;
  imageError = false; // Error del logo principal
  universityLogoError = false; // Error del logo de la universidad

  constructor() {
    // Inicialización del formulario reactivo
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  /**
   * Maneja el envío del formulario de login
   */
  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const loginData: LoginRequest = this.loginForm.value;

      this.authService.login(loginData).subscribe({
        next: (response) => {
          this.snackBar.open('¡Login exitoso!', 'Cerrar', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.snackBar.open(error || 'Error en el login', 'Cerrar', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }

  /**
   * Maneja errores de carga del logo principal (logoescudo.png)
   * @param event - Evento de error de la imagen
   */
  onImageError(event: any): void {
    console.error('Error cargando imagen principal desde:', event.target.src);
    this.imageError = true;
    event.target.style.display = 'none';
  }

  /**
   * Confirma la carga exitosa del logo principal
   */
  onImageLoad(): void {
    console.log('✅ Imagen principal cargada correctamente');
    this.imageError = false;
  }

  /**
   * Maneja errores de carga del logo de la universidad
   * @param event - Evento de error de la imagen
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
   * Alterna la visibilidad de la contraseña
   */
  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  /**
   * Resetea el formulario a su estado inicial
   */
  resetForm(): void {
    this.loginForm.reset();
    this.isLoading = false;
    this.hidePassword = true;
  }

  /**
   * Verifica si un campo específico tiene errores
   * @param fieldName - Nombre del campo a verificar
   * @param errorType - Tipo de error específico (opcional)
   * @returns boolean - true si el campo tiene el error especificado
   */
  hasFieldError(fieldName: string, errorType?: string): boolean {
    const field = this.loginForm.get(fieldName);
    if (!field) return false;

    if (errorType) {
      return field.hasError(errorType) && (field.dirty || field.touched);
    }
    return field.invalid && (field.dirty || field.touched);
  }

  /**
   * Obtiene el mensaje de error para un campo específico
   * @param fieldName - Nombre del campo
   * @returns string - Mensaje de error correspondiente
   */
  getFieldErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;

    switch (fieldName) {
      case 'email':
        if (errors['required']) return 'Email es requerido';
        if (errors['email']) return 'Email inválido';
        break;
      case 'password':
        if (errors['required']) return 'Contraseña es requerida';
        if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
        break;
    }

    return 'Campo inválido';
  }

  /**
   * Verifica si el formulario es válido para envío
   * @returns boolean
   */
  canSubmit(): boolean {
    return this.loginForm.valid && !this.isLoading;
  }

  /**
   * Maneja el evento de presionar Enter en el formulario
   * @param event - Evento del teclado
   */
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && this.canSubmit()) {
      this.onSubmit();
    }
  }

  /**
   * Limpia los mensajes de error del formulario
   */
  clearErrors(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.setErrors(null);
    });
  }
}
