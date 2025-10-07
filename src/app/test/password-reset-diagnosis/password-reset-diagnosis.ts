// src/app/test/password-reset-diagnosis.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PasswordResetService } from '../../core/services/password-reset/password-reset';

@Component({
  selector: 'app-password-reset-diagnosis',
  standalone: true,
  template: `
    <div class="diagnosis-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>🔍 Diagnóstico Password Reset</mat-card-title>
          <mat-card-subtitle>Detecta problemas de conectividad y configuración</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <!-- Tests básicos -->
          <mat-expansion-panel class="test-panel">
            <mat-expansion-panel-header>
              <mat-panel-title>🌐 Tests de Conectividad</mat-panel-title>
            </mat-expansion-panel-header>
            
            <div class="test-group">
              <button mat-raised-button (click)="testBackendConnection()">
                1. Test Conexión Backend General
              </button>
              
              <button mat-raised-button (click)="testAuthEndpoints()">
                2. Test Endpoints Auth Existentes
              </button>
              
              <button mat-raised-button (click)="testPasswordResetEndpoint()">
                3. Test Endpoint Password Reset
              </button>
            </div>
          </mat-expansion-panel>

          <!-- Tests específicos -->
          <mat-expansion-panel class="test-panel">
            <mat-expansion-panel-header>
              <mat-panel-title>⚙️ Tests Funcionales</mat-panel-title>
            </mat-expansion-panel-header>
            
            <div class="test-group">
              <button mat-raised-button color="primary" (click)="testForgotPasswordFlow()">
                4. Test Forgot Password (email de prueba)
              </button>
              
              <button mat-raised-button color="accent" (click)="testTokenValidation()">
                5. Test Validación Token
              </button>
            </div>
          </mat-expansion-panel>

          <!-- Logs -->
          <mat-expansion-panel class="test-panel" [expanded]="true">
            <mat-expansion-panel-header>
              <mat-panel-title>📝 Logs de Diagnóstico</mat-panel-title>
            </mat-expansion-panel-header>
            
            <div class="logs-container">
              <div *ngFor="let log of logs" [ngClass]="'log-' + log.type">
                <mat-icon>{{ getLogIcon(log.type) }}</mat-icon>
                <span class="log-timestamp">{{ log.timestamp | date:'HH:mm:ss' }}</span>
                <span class="log-message">{{ log.message }}</span>
              </div>
            </div>
            
            <div class="logs-actions">
              <button mat-button (click)="clearLogs()">Limpiar Logs</button>
              <button mat-button (click)="exportLogs()">Exportar Logs</button>
            </div>
          </mat-expansion-panel>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .diagnosis-container {
      padding: 20px;
      max-width: 900px;
      margin: 0 auto;
    }
    
    .test-panel {
      margin-bottom: 16px;
    }
    
    .test-group {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      padding: 16px;
    }
    
    .logs-container {
      max-height: 400px;
      overflow-y: auto;
      background: #f5f5f5;
      padding: 16px;
      border-radius: 4px;
      margin-bottom: 16px;
    }
    
    .log-success { color: #4caf50; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .log-error { color: #f44336; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .log-warning { color: #ff9800; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .log-info { color: #2196f3; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    
    .log-timestamp {
      font-size: 0.8rem;
      opacity: 0.7;
      min-width: 60px;
    }
    
    .log-message {
      flex: 1;
    }
    
    .logs-actions {
      display: flex;
      gap: 12px;
    }
  `],
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule
  ]
})
export class PasswordResetDiagnosisComponent {
  private http = inject(HttpClient);
  private passwordService = inject(PasswordResetService);
  private snackBar = inject(MatSnackBar);
  
  logs: Array<{type: 'success' | 'error' | 'warning' | 'info', message: string, timestamp: Date}> = [];

  private addLog(type: 'success' | 'error' | 'warning' | 'info', message: string) {
    this.logs.unshift({ type, message, timestamp: new Date() });
    if (this.logs.length > 50) this.logs = this.logs.slice(0, 50);
  }

  getLogIcon(type: string): string {
    switch(type) {
      case 'success': return 'check_circle';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'info';
    }
  }

  clearLogs() {
    this.logs = [];
  }

  exportLogs() {
    const logsText = this.logs.map(log => 
      `[${log.timestamp.toLocaleTimeString()}] ${log.type.toUpperCase()}: ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logsText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `password-reset-diagnosis-${new Date().toISOString()}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  // 1. Test conexión general al backend
  testBackendConnection() {
    this.addLog('info', 'Probando conexión general al backend...');
    
    // Usar el endpoint que sabemos funciona de tu UserService
    this.http.get('http://localhost:8080/api/usuarios').subscribe({
      next: (response) => {
        this.addLog('success', '✅ Backend conectado correctamente - Endpoint usuarios funciona');
        console.log('Usuarios response:', response);
      },
      error: (error) => {
        this.addLog('error', `❌ Error conectando al backend: ${error}`);
        this.addLog('warning', '🔧 Verifica que Spring Boot esté ejecutándose en puerto 8080');
        console.error('Backend connection error:', error);
      }
    });
  }

  // 2. Test endpoints auth existentes
  testAuthEndpoints() {
    this.addLog('info', 'Probando endpoints de autenticación existentes...');
    
    this.http.get('http://localhost:8080/api/auth/test').subscribe({
      next: (response) => {
        this.addLog('success', '✅ AuthController funcionando correctamente');
        console.log('Auth test response:', response);
      },
      error: (error) => {
        this.addLog('error', `❌ Error en AuthController: ${error}`);
        console.error('Auth test error:', error);
      }
    });
  }

  // 3. Test específico endpoint password reset
  testPasswordResetEndpoint() {
    this.addLog('info', 'Probando endpoint específico de password reset...');
    
    this.http.get('http://localhost:8080/api/password/test').subscribe({
      next: (response) => {
        this.addLog('success', '✅ PasswordResetController implementado y funcionando');
        console.log('Password reset test response:', response);
      },
      error: (error) => {
        if (error.includes('404') || error.includes('not found')) {
          this.addLog('error', '❌ PasswordResetController NO implementado');
          this.addLog('warning', '🔧 Necesitas crear el PasswordResetController en el backend');
        } else {
          this.addLog('error', `❌ Error en PasswordResetController: ${error}`);
        }
        console.error('Password reset endpoint error:', error);
      }
    });
  }

  // 4. Test flujo forgot password
  testForgotPasswordFlow() {
    this.addLog('info', 'Probando flujo completo de forgot password...');
    
    const testEmail = 'test@example.com';
    this.passwordService.forgotPassword({ email: testEmail }).subscribe({
      next: (response) => {
        this.addLog('success', `✅ Forgot password exitoso: ${response.message}`);
        this.snackBar.open('Test forgot password exitoso', 'Cerrar', { duration: 3000 });
      },
      error: (error) => {
        if (error.includes('404')) {
          this.addLog('error', '❌ Endpoint /api/password/forgot no existe');
          this.addLog('warning', '🔧 Verifica que el PasswordResetController esté implementado');
        } else if (error.includes('conectar')) {
          this.addLog('error', '❌ No se puede conectar al backend');
          this.addLog('warning', '🔧 Verifica que Spring Boot esté ejecutándose');
        } else {
          this.addLog('warning', `⚠️ Respuesta del servidor: ${error}`);
        }
        console.error('Forgot password error:', error);
      }
    });
  }

  // 5. Test validación token
  testTokenValidation() {
    this.addLog('info', 'Probando validación de token...');
    
    const fakeToken = 'test-invalid-token-12345';
    this.passwordService.validateToken(fakeToken).subscribe({
      next: (isValid) => {
        this.addLog('success', `✅ Validación de token funcionando - Token válido: ${isValid}`);
      },
      error: (error) => {
        this.addLog('error', `❌ Error validando token: ${error}`);
        console.error('Token validation error:', error);
      }
    });
  }
}
