// src/app/core/interceptors/activity-logger.interceptor.ts - SIMPLIFICADO
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const activityLoggerInterceptor: HttpInterceptorFn = (req, next) => {
  // Por ahora solo loguear en consola
  // Implementar completamente cuando el backend esté listo

  console.log(`${req.method} ${req.url}`);

  return next(req).pipe(
    tap(response => {
      // Registrar operaciones exitosas
      if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
        console.log(`Operación exitosa: ${req.method} ${req.url}`);
      }
    }),
    catchError((error: HttpErrorResponse) => {
      // Registrar errores
      console.error(`Error en operación: ${req.method} ${req.url}`, error);
      return throwError(() => error);
    })
  );
};
