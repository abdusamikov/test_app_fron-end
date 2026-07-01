import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="logo">📚 EduApp</div>
        <h2>Welcome Back</h2>
        <p class="subtitle">Sign in to your account</p>
        <div *ngIf="error" class="error">{{ error }}</div>
        <div class="field">
          <label>Username</label>
          <input [(ngModel)]="form.username" placeholder="Enter username" />
        </div>
        <div class="field">
          <label>Password</label>
          <input [(ngModel)]="form.password" type="password" placeholder="Enter password" />
        </div>
        <button (click)="login()" [disabled]="loading">{{ loading ? 'Signing in...' : 'Sign In' }}</button>
        <p class="link">Don't have an account? <a routerLink="/signup">Sign Up</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container{display:flex;justify-content:center;align-items:center;height:100vh;background:linear-gradient(135deg,#1976d2,#42a5f5)}
    .auth-card{background:white;padding:2.5rem;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.2);width:360px;display:flex;flex-direction:column;gap:1rem}
    .logo{font-size:1.5rem;font-weight:700;color:#1976d2;text-align:center}
    h2{text-align:center;margin:0;font-size:1.4rem}
    .subtitle{text-align:center;color:#888;font-size:13px;margin-top:-0.5rem}
    .field{display:flex;flex-direction:column;gap:4px}
    label{font-size:13px;font-weight:500;color:#555}
    input{padding:0.65rem;border:1px solid #ddd;border-radius:6px;font-size:14px;outline:none}
    input:focus{border-color:#1976d2}
    button{padding:0.75rem;background:#1976d2;color:white;border:none;border-radius:6px;cursor:pointer;font-size:15px;font-weight:500}
    button:hover{background:#1565c0}
    button:disabled{background:#90caf9;cursor:not-allowed}
    .error{background:#ffebee;color:#c62828;padding:0.5rem;border-radius:4px;font-size:13px}
    .link{text-align:center;font-size:13px;color:#888}
    a{color:#1976d2;text-decoration:none;font-weight:500}
  `]
})
export class LoginComponent {
  form = { username: '', password: '' };
  error = ''; loading = false;
  constructor(private auth: AuthService, private router: Router) {}
  login() {
    this.loading = true; this.error = '';
    this.auth.login(this.form).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => { this.error = 'Invalid username or password'; this.loading = false; }
    });
  }
}
