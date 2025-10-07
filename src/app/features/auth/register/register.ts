// src/app/features/auth/register/register.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth';
import { RegisterRequest, TipoUsuarioEnum } from '../../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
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
export class RegisterComponent {
  // Servicios inyectados
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  // Propiedades del componente
  registerForm: FormGroup;
  isLoading = false;
  hidePassword = true;
  hideConfirmPassword = true;
  universityLogoError = false;

  // 📌 NUEVO: Dominio institucional permitido
  private readonly INSTITUTIONAL_DOMAIN = '@unipacifico.edu.co';

  constructor() {
    // Inicialización del formulario reactivo con validación de email institucional
    this.registerForm = this.fb.group({
      codigoInstitucional: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      nombres: ['', [Validators.required, Validators.minLength(2)]],
      apellidos: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [
        Validators.required,
        Validators.email,
        this.institutionalEmailValidator.bind(this) // 📌 NUEVO: Validador personalizado
      ]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      telefono: ['', [Validators.pattern(/^\d{10}$/)]] // Opcional, pero si se llena debe ser válido
    }, {
      validators: this.passwordMatchValidator
    });
  }

  /**
   * 📌 NUEVO: Validador personalizado para email institucional
   * @param control - Control del formulario
   * @returns Error si el email no es institucional, null si es válido
   */
  institutionalEmailValidator(control: AbstractControl): { [key: string]: any } | null {
    if (!control.value) {
      return null; // Si está vacío, lo maneja el validador 'required'
    }

    const email = control.value.toLowerCase();

    // Verifica que termine con el dominio institucional
    if (!email.endsWith(this.INSTITUTIONAL_DOMAIN.toLowerCase())) {
      return { institutional: true };
    }

    // Verifica que tenga un formato válido antes del dominio
    const beforeDomain = email.replace(this.INSTITUTIONAL_DOMAIN.toLowerCase(), '');
    if (beforeDomain.length < 1 || !beforeDomain.match(/^[a-zA-Z0-9._-]+$/)) {
      return { institutional: true };
    }

    return null; // Email válido
  }

  /**
   * Validador personalizado para verificar que las contraseñas coincidan
   */
  passwordMatchValidator(form: AbstractControl): { [key: string]: any } | null {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  /**
   * Maneja el envío del formulario de registro
   */
  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;

      const registerData: RegisterRequest = {
        codigoInstitucional: this.registerForm.value.codigoInstitucional,
        nombres: this.registerForm.value.nombres,
        apellidos: this.registerForm.value.apellidos,
        email: this.registerForm.value.email.toLowerCase(), // 📌 NUEVO: Normalizar email
        password: this.registerForm.value.password,
        tipoUsuario: TipoUsuarioEnum.ESTUDIANTE,
        telefono: this.registerForm.value.telefono || undefined
      };

      this.authService.register(registerData).subscribe({
        next: (response) => {
          this.snackBar.open('¡Registro exitoso! Revisa tu email institucional', 'Cerrar', {
            duration: 4000, // 📌 NUEVO: Más tiempo para leer el mensaje
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/auth/login']); // 📌 NUEVO: Redirigir al login en lugar del dashboard
        },
        error: (error) => {
          let errorMessage = 'Error en el registro';

          // 📌 NUEVO: Manejo de errores específicos
          if (error.includes('email')) {
            errorMessage = 'Este email institucional ya está registrado';
          } else if (error.includes('codigo')) {
            errorMessage = 'Este código institucional ya está en uso';
          }

          this.snackBar.open(errorMessage, 'Cerrar', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      this.markFormGroupTouched();

      // 📌 NUEVO: Mensaje específico si hay error de email institucional
      if (this.hasFieldError('email', 'institutional')) {
        this.snackBar.open('Por favor usa tu email institucional (@unipacifico.edu.co)', 'Cerrar', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    }
  }

  /**
   * Marca todos los campos del formulario como tocados para mostrar errores
   */
  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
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
   * Alterna la visibilidad de la contraseña
   */
  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  /**
   * Alterna la visibilidad de la confirmación de contraseña
   */
  toggleConfirmPasswordVisibility(): void {
    this.hideConfirmPassword = !this.hideConfirmPassword;
  }

  /**
   * Resetea el formulario a su estado inicial
   */
  resetForm(): void {
    this.registerForm.reset();
    this.isLoading = false;
    this.hidePassword = true;
    this.hideConfirmPassword = true;
  }

  /**
   * Verifica si un campo específico tiene errores
   */
  hasFieldError(fieldName: string, errorType?: string): boolean {
    const field = this.registerForm.get(fieldName);
    if (!field) return false;

    if (errorType) {
      return field.hasError(errorType) && (field.dirty || field.touched);
    }
    return field.invalid && (field.dirty || field.touched);
  }

  /**
   * 📌 ACTUALIZADO: Obtiene el mensaje de error para un campo específico
   */
  getFieldErrorMessage(fieldName: string): string {
    const field = this.registerForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;

    switch (fieldName) {
      case 'codigoInstitucional':
        if (errors['required']) return 'Código institucional es requerido';
        if (errors['pattern']) return 'Solo se permiten números';
        break;
      case 'nombres':
        if (errors['required']) return 'Nombres son requeridos';
        if (errors['minlength']) return 'Mínimo 2 caracteres';
        break;
      case 'apellidos':
        if (errors['required']) return 'Apellidos son requeridos';
        if (errors['minlength']) return 'Mínimo 2 caracteres';
        break;
      case 'email':
        if (errors['required']) return 'Email institucional es requerido';
        if (errors['email']) return 'Formato de email inválido';
        if (errors['institutional']) return 'Debe usar su email institucional @unipacifico.edu.co'; // 📌 NUEVO
        break;
      case 'password':
        if (errors['required']) return 'Contraseña es requerida';
        if (errors['minlength']) return 'Mínimo 6 caracteres';
        break;
      case 'confirmPassword':
        if (errors['required']) return 'Confirmación de contraseña es requerida';
        // 📌 NUEVO: Error de confirmación de contraseña
        if (this.registerForm.errors?.['passwordMismatch']) return 'Las contraseñas no coinciden';
        break;
      case 'telefono':
        if (errors['pattern']) return 'Ingrese un teléfono válido (10 dígitos)';
        break;
    }

    return 'Campo inválido';
  }

  /**
   * Verifica si el formulario es válido para envío
   */
  canSubmit(): boolean {
    return this.registerForm.valid && !this.isLoading;
  }

  /**
   * Maneja el evento de presionar Enter en el formulario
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
    Object.keys(this.registerForm.controls).forEach(key => {
      this.registerForm.get(key)?.setErrors(null);
    });
  }

  /**
   * 📌 ACTUALIZADO: Valida el email institucional y muestra sugerencia
   */
  onEmailInput(event: any): void {
    const email = event.target.value;

    // Si el usuario escribe algo pero no incluye el dominio, mostrar sugerencia visual
    if (email && !email.includes('@') && email.length > 2) {
      // Aquí podrías agregar lógica para mostrar una sugerencia visual
      console.log(`Sugerencia: ${email}${this.INSTITUTIONAL_DOMAIN}`);
    }
  }

  /**
   * 📌 NUEVO: Obtener placeholder dinámico para el email
   */
  getEmailPlaceholder(): string {
    return `ejemplo${this.INSTITUTIONAL_DOMAIN}`;
  }

  /**
   * 📌 NUEVO: Verifica si hay error de contraseñas no coincidentes
   */
  hasPasswordMismatch(): boolean {
    return this.registerForm.hasError('passwordMismatch') &&
           this.registerForm.get('confirmPassword')?.touched === true;
  }

  /**
   * 📌 NUEVO: Obtiene el dominio institucional (para usar en el template)
   */
  getInstitutionalDomain(): string {
    return this.INSTITUTIONAL_DOMAIN;
  }
}
