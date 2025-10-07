// src/app/core/services/user.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';
import { User, TipoUsuarioEnum } from '../../models/user.model';
import { map } from 'rxjs/operators';

export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}

export interface UserFilter {
  tipoUsuario?: TipoUsuarioEnum;
  activo?: boolean;
  search?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface UserStats {
  estudiantes: number;
  docentes: number;
  coordinadores: number;
  administradores: number;
  total: number;
  activos: number;
  inactivos: number;
}

export interface DeleteResponse {
  message: string;
  success: boolean;
  id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/usuarios';

  // Obtener todos los usuarios
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}`)
      .pipe(catchError(this.handleError));
  }

  // Obtener usuario por ID
  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Buscar usuario por email
  getUserByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/email/${email}`)
      .pipe(catchError(this.handleError));
  }

  // Buscar usuario por código institucional
  getUserByCodigo(codigo: string): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/codigo/${codigo}`)
      .pipe(catchError(this.handleError));
  }

  // Crear usuario
  createUser(userData: any): Observable<User> {
    return this.http.post<User>(`${this.API_URL}`, userData)
      .pipe(catchError(this.handleError));
  }

  // Actualizar usuario
  updateUser(userId: number, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/${userId}`, userData)
      .pipe(catchError(this.handleError));
  }

  // Cambiar estado del usuario (activar/desactivar)
  toggleUserStatus(userId: number, activo: boolean): Observable<User> {
    return this.http.patch<User>(`${this.API_URL}/${userId}/status`, { activo })
      .pipe(catchError(this.handleError));
  }

  // Eliminar usuario - MEJORADO
 // Versión de emergencia - ignora todo el parsing
deleteUser(userId: number): Observable<any> {
  return this.http.delete(`${this.API_URL}/${userId}`).pipe(
    map(() => ({ message: 'Usuario eliminado exitosamente', success: true })),
    catchError((error: HttpErrorResponse) => {
      if (error.status === 200) {
        return of({ message: 'Usuario eliminado exitosamente', success: true });
      }
      return this.handleError(error);
    })
  );
}

  // Obtener estadísticas
  getUserStats(): Observable<UserStats> {
    // Si tienes el endpoint /stats en tu backend, úsalo:
    // return this.http.get<UserStats>(`${this.API_URL}/stats`)
    //   .pipe(catchError(this.handleError));

    // Mientras tanto, usar los datos calculados:
    return this.getUsers().pipe(
      catchError(this.handleError),
      map(users => {
        const stats: UserStats = {
          estudiantes: users.filter(u => u.tipoUsuario === TipoUsuarioEnum.ESTUDIANTE).length,
          docentes: users.filter(u => u.tipoUsuario === TipoUsuarioEnum.DOCENTE).length,
          coordinadores: users.filter(u => u.tipoUsuario === TipoUsuarioEnum.COORDINADOR).length,
          administradores: users.filter(u => u.tipoUsuario === TipoUsuarioEnum.ADMINISTRADOR).length,
          total: users.length,
          activos: users.filter(u => u.activo).length,
          inactivos: users.filter(u => !u.activo).length
        };
        return stats;
      })
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('Error completo en UserService:', error);
    console.error('Status:', error.status);
    console.error('Status Text:', error.statusText);
    console.error('Error object:', error.error);

    let errorMessage = 'Error desconocido';

    if (error.status === 0) {
      errorMessage = 'No se puede conectar al servidor. Verifica tu conexión.';
    } else if (error.status === 404) {
      errorMessage = 'Usuario no encontrado';
    } else if (error.status === 401) {
      errorMessage = 'No tienes permisos para realizar esta acción';
    } else if (error.status === 500) {
      errorMessage = 'Error interno del servidor';
    } else if (error.error) {
      if (typeof error.error === 'string') {
        try {
          const parsed = JSON.parse(error.error);
          errorMessage = parsed.message || error.error;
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

    return throwError(() => errorMessage);
  }


  
}
