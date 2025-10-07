// src/app/test/password-reset-test.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PasswordResetService } from '../core/services/password-reset/password-reset';

@Component({
  selector: 'app-password-reset-test',
  standalone: true,
  template: `
    <div class="test-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Test Password Reset API</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="test-buttons">
            <button mat-raised-button color="primary" (click)="testEndpoint()">
              Test Endpoint Connectivity
            </button>
            
            <button mat-raised-button color="accent" (click)="testForgotPassword()">
              Test Forgot Password
            </button>
            
            <button mat-raised-button (click)="testValidateToken()">
              Test Validate Token
            </button>
          </div>
          
          <div class="test-results" *ngIf="testResults">
            <pre>{{ testResults }}</pre>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .test-container {
      padding: 20px;
      max-width: 600px;
      margin: 0 auto;
    }
    
    .test-buttons {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 20px;
    }
    
    .test-results {
      background: #f5f5f5;
      padding: 16px;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    
    pre {
      white-space: pre-wrap;
      margin: 0;
    }
  `],
  imports: [CommonModule, MatButtonModule, MatCardModule]
})
export class PasswordResetTestComponent {
  private passwordService = inject(PasswordResetService);
  private snackBar = inject(MatSnackBar);
  
  testResults = '';

  testEndpoint() {
    this.passwordService.testEndpoint().subscribe({
      next: (response) => {
        this.testResults = `✅ Endpoint Test Success:\n${JSON.stringify(response, null, 2)}`;
        this.snackBar.open('Endpoint test successful!', 'Close', { duration: 3000 });
      },
      error: (error) => {
        this.testResults = `❌ Endpoint Test Failed:\n${error}`;
        this.snackBar.open('Endpoint test failed!', 'Close', { duration: 3000 });
      }
    });
  }

  testForgotPassword() {
    const testEmail = 'test@example.com'; // Cambia por un email válido para probar
    
    this.passwordService.forgotPassword({ email: testEmail }).subscribe({
      next: (response) => {
        this.testResults = `✅ Forgot Password Success:\n${JSON.stringify(response, null, 2)}`;
        this.snackBar.open('Forgot password test successful!', 'Close', { duration: 3000 });
      },
      error: (error) => {
        this.testResults = `❌ Forgot Password Failed:\n${error}`;
        this.snackBar.open('Forgot password test completed (check logs)', 'Close', { duration: 3000 });
      }
    });
  }

  testValidateToken() {
    const testToken = 'invalid-token-for-testing';
    
    this.passwordService.validateToken(testToken).subscribe({
      next: (isValid) => {
        this.testResults = `✅ Validate Token Success:\nToken is valid: ${isValid}`;
        this.snackBar.open('Token validation test successful!', 'Close', { duration: 3000 });
      },
      error: (error) => {
        this.testResults = `❌ Validate Token Failed:\n${error}`;
        this.snackBar.open('Token validation test failed!', 'Close', { duration: 3000 });
      }
    });
  }
}
