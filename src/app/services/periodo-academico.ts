// src/app/shared/services/periodo-academico.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  PeriodoAcademico,
  PeriodoAcademicoRequest,
  PeriodoAcademicoResponse
} from '../models/periodo-academico.model';

@Injectable({
  providedIn: 'root'
})
export class PeriodoAcademicoService {
  private apiUrl = 'http://localhost:8080/api/periodos';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Crear un nuevo período académico
   */
  crearPeriodo(periodo: PeriodoAcademicoRequest): Observable<PeriodoAcademicoResponse> {
    return this.http.post<PeriodoAcademicoResponse>(
      this.apiUrl,
      periodo,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener todos los períodos académicos
   */
  obtenerTodosPeriodos(): Observable<PeriodoAcademicoResponse[]> {
    return this.http.get<PeriodoAcademicoResponse[]>(
      this.apiUrl,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener períodos activos
   */
  obtenerPeriodosActivos(): Observable<PeriodoAcademicoResponse[]> {
    return this.http.get<PeriodoAcademicoResponse[]>(
      `${this.apiUrl}/activos`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Obtener período por ID
   */
  obtenerPeriodoPorId(id: number): Observable<PeriodoAcademicoResponse> {
    return this.http.get<PeriodoAcademicoResponse>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Actualizar período académico
   */
  actualizarPeriodo(id: number, periodo: PeriodoAcademicoRequest): Observable<PeriodoAcademicoResponse> {
    return this.http.put<PeriodoAcademicoResponse>(
      `${this.apiUrl}/${id}`,
      periodo,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Inactivar período académico
   */
  inactivarPeriodo(id: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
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
