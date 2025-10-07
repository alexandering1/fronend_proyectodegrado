// src/app/shared/services/calendario.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  Calendario,
  CalendarioRequest,
  CalendarioResponse
} from '../models/calendario.model';

@Injectable({
  providedIn: 'root'
})
export class CalendarioService {
  private apiUrl = 'http://localhost:8080/api/calendarios';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Crear un nuevo calendario
   */
  crearCalendario(calendario: CalendarioRequest): Observable<CalendarioResponse> {
    return this.http.post<CalendarioResponse>(
      this.apiUrl,
      calendario,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener calendarios por período académico
   */
  obtenerCalendariosPorPeriodo(periodoId: number): Observable<CalendarioResponse[]> {
    return this.http.get<CalendarioResponse[]>(
      `${this.apiUrl}/periodo/${periodoId}`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener todos los calendarios
   */
  obtenerTodosCalendarios(): Observable<CalendarioResponse[]> {
    return this.http.get<CalendarioResponse[]>(
      this.apiUrl,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener calendario por ID
   */
  obtenerCalendarioPorId(id: number): Observable<CalendarioResponse> {
    return this.http.get<CalendarioResponse>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Actualizar calendario
   */
  actualizarCalendario(id: number, calendario: CalendarioRequest): Observable<CalendarioResponse> {
    return this.http.put<CalendarioResponse>(
      `${this.apiUrl}/${id}`,
      calendario,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Inactivar calendario
   */
  inactivarCalendario(id: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener calendarios por responsable
   */
  obtenerCalendariosPorResponsable(responsable: string): Observable<CalendarioResponse[]> {
    return this.http.get<CalendarioResponse[]>(
      `${this.apiUrl}/responsable/${responsable}`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Test endpoint
   */
  test(): Observable<string> {
    return this.http.get(
      `${this.apiUrl}/test`,
      { headers: this.getHeaders(), responseType: 'text' }
    ).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'Ha ocurrido un error';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      if (error.error && error.error.error) {
        errorMessage = error.error.error;
      } else if (error.status === 0) {
        errorMessage = 'No se puede conectar con el servidor';
      } else {
        errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }

    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
