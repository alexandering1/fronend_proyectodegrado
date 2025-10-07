// src/app/core/services/password-reset.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, map, catchError, throwError, of } from 'rxjs';

// Interfaces para los DTOs
export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface MessageResponse {
  message: string;
  success: boolean;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class PasswordResetService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/password'; // Usar misma URL base que tu UserService

  /**
   * Solicitar recuperación de contraseña
   */
  forgotPassword(request: ForgotPasswordRequest): Observable<MessageResponse> {
    console.log('Enviando solicitud de recuperación:', request);

    return this.http.post<MessageResponse>(`${this.apiUrl}/forgot`, request)
      .pipe(
        map(response => {
          console.log('Respuesta exitosa de forgot-password:', response);
          return response;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Restablecer contraseña con token
   */
  resetPassword(request: ResetPasswordRequest): Observable<MessageResponse> {
    console.log('Enviando solicitud de reset password con token');

    return this.http.post<MessageResponse>(`${this.apiUrl}/reset`, request)
      .pipe(
        map(response => {
          console.log('Respuesta exitosa de reset-password:', response);
          return response;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Validar token de recuperación
   */
  validateToken(token: string): Observable<boolean> {
    console.log('Validando token:', token.substring(0, 10) + '...');

    const params = new HttpParams().set('token', token);

    return this.http.get<MessageResponse>(`${this.apiUrl}/validate-token`, { params })
      .pipe(
        map(response => {
          console.log('Respuesta de validación:', response);
          return response.success;
        }),
        catchError(error => {
          console.error('Error validando token:', error);
          // En lugar de lanzar error, devolver Observable que emite false
          return of(false);
        })
      );
  }

  /**
   * Cambiar contraseña (usuario autenticado)
   */
  changePassword(request: ChangePasswordRequest): Observable<MessageResponse> {
    console.log('Enviando solicitud de cambio de contraseña');

    return this.http.post<MessageResponse>(`${this.apiUrl}/change`, request)
      .pipe(
        map(response => {
          console.log('Respuesta exitosa de change-password:', response);
          return response;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Probar conectividad con el endpoint
   */
  testEndpoint(): Observable<MessageResponse> {
    console.log('Probando conectividad con:', `${this.apiUrl}/test`);

    return this.http.get<MessageResponse>(`${this.apiUrl}/test`)
      .pipe(
        map(response => {
          console.log('Test endpoint exitoso:', response);
          return response;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Manejo de errores mejorado basado en tu UserService
   */
  private handleError = (error: HttpErrorResponse): Observable<never> => {
    console.error('=== ERROR COMPLETO EN PASSWORD RESET SERVICE ===');
    console.error('Status:', error.status);
    console.error('Status Text:', error.statusText);
    console.error('URL:', error.url);
    console.error('Error object:', error.error);
    console.error('Full error:', error);

    let errorMessage = 'Error desconocido en el servidor';

    if (error.status === 0) {
      errorMessage = 'No se puede conectar al servidor. Verifica que el backend esté ejecutándose en http://localhost:8080';
    } else if (error.status === 404) {
      errorMessage = 'Endpoint no encontrado. Verifica que el controlador de recuperación de contraseña esté implementado.';
    } else if (error.status === 401) {
      errorMessage = 'No tienes permisos para realizar esta acción';
    } else if (error.status === 403) {
      errorMessage = 'Acceso prohibido';
    } else if (error.status === 400) {
      // Manejo específico para errores de validación
      if (error.error) {
        if (typeof error.error === 'string') {
          try {
            const parsed = JSON.parse(error.error);
            errorMessage = parsed.message || parsed.error || error.error;
          } catch {
            errorMessage = error.error;
          }
        } else if (error.error.message) {
          errorMessage = error.error.message;
        } else if (error.error.error) {
          errorMessage = error.error.error;
        } else {
          errorMessage = 'Solicitud inválida';
        }
      } else {
        errorMessage = 'Datos enviados son inválidos';
      }
    } else if (error.status === 500) {
      errorMessage = 'Error interno del servidor. Revisa los logs del backend.';
    } else if (error.error) {
      // Manejo general de errores
      if (typeof error.error === 'string') {
        try {
          const parsed = JSON.parse(error.error);
          errorMessage = parsed.message || parsed.error || error.error;
        } catch {
          errorMessage = error.error;
        }
      } else if (error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error.error) {
        errorMessage = error.error.error;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }

    console.error('Mensaje de error procesado:', errorMessage);
    return throwError(() => errorMessage);
  }
}
