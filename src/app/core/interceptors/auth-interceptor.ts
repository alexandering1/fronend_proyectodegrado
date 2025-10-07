// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler } from '@angular/common/http';

// Versión Functional (recomendada para Angular 15+)
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token) {
    // IMPORTANTE: Solo agregar el header, mantener todas las demás configuraciones
    const authReq = req.clone({
      setHeaders: {
        'Authorization': `Bearer ${token}`
      }
      // NO usar 'headers: req.headers.set()' porque puede causar problemas
      // NO sobreescribir responseType, observe, etc.
    });
    return next(authReq);
  }

  return next(req);
};

// Versión Class-based (para Angular < 15 o si prefieres el estilo anterior)
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler) {
    const token = this.authService.getToken();

    if (token) {
      // IMPORTANTE: Preservar todas las configuraciones originales
      request = request.clone({
        setHeaders: {
          'Authorization': `Bearer ${token}`
        }
        // NO sobreescribir responseType, observe, reportProgress, etc.
      });
    }

    return next.handle(request);
  }
}
