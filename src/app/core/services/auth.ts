// src/app/core/services/auth.service.ts - VERSIÓN CORREGIDA
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';
import { LoginRequest, RegisterRequest, AuthResponse, User, ChangeRoleRequest, TipoUsuarioEnum } from '../../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/auth';

  // Hacer público el currentUserSubject para acceso desde otros componentes
  public currentUserSubject = new BehaviorSubject<User | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);

  currentUser$ = this.currentUserSubject.asObservable();
  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor() {
    this.checkAuthState();
  }

  // Registro público (solo estudiantes)
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/register`, request)
      .pipe(
        tap(response => this.setAuthData(response)),
        catchError(this.handleError)
      );
  }

  // Login
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, request)
      .pipe(
        tap(response => this.setAuthData(response)),
        catchError(this.handleError)
      );
  }

  // Registro administrativo
  adminRegister(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/admin/register`, request)
      .pipe(catchError(this.handleError));
  }

  // Cambiar rol
  changeUserRole(request: ChangeRoleRequest): Observable<any> {
    return this.http.put(`${this.API_URL}/admin/change-role`, request)
      .pipe(catchError(this.handleError));
  }

  // Obtener usuario actual
  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/me`)
      .pipe(
        tap(user => this.currentUserSubject.next(user)),
        catchError(this.handleError)
      );
  }

  // Obtener usuario actual sincrónicamente
  getCurrentUserSync(): User | null {
    return this.currentUserSubject.value;
  }

  // Logout
  logout(): void {
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  // Obtener token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Verificar si es admin
  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user?.tipoUsuario === TipoUsuarioEnum.ADMINISTRADOR;
  }

  // Verificar si es coordinador o superior
  isCoordinatorOrAbove(): boolean {
    const user = this.currentUserSubject.value;
    return user?.tipoUsuario === TipoUsuarioEnum.COORDINADOR ||
           user?.tipoUsuario === TipoUsuarioEnum.ADMINISTRADOR;
  }

  // Verificar si es docente o superior
  isTeacherOrAbove(): boolean {
    const user = this.currentUserSubject.value;
    return user?.tipoUsuario === TipoUsuarioEnum.DOCENTE ||
           user?.tipoUsuario === TipoUsuarioEnum.COORDINADOR ||
           user?.tipoUsuario === TipoUsuarioEnum.ADMINISTRADOR;
  }

  private setAuthData(response: AuthResponse): void {
    if (response.token) {
      localStorage.setItem('token', response.token);
      this.isAuthenticatedSubject.next(true);

      // Si la respuesta incluye el usuario, establecerlo directamente
      if (response.user) {
        this.currentUserSubject.next(response.user);
      } else {
        // Si no, obtener información del usuario
        this.getCurrentUser().subscribe();
      }
    }
  }

  private checkAuthState(): void {
    const token = this.getToken();
    if (token) {
      this.isAuthenticatedSubject.next(true);
      this.getCurrentUser().subscribe({
        error: () => this.logout()
      });
    }
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('Error en AuthService:', error);

    let errorMessage = 'Error desconocido';

    if (error.error?.error) {
      errorMessage = error.error.error;
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return throwError(() => errorMessage);
  }
}
