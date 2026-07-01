import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="logo">📚 EduApp</div>
        <h2>Create Account</h2>
        <p class="subtitle">Register a new account</p>
        <div *ngIf="error" class="error">{{ error }}</div>
        <div *ngIf="success" class="success">{{ success }}</div>
        <div class="field">
          <label>Username</label>
          <input [(ngModel)]="form.username" placeholder="Enter username" />
        </div>
        <div class="field">
          <label>Password</label>
          <input [(ngModel)]="form.password" type="password" placeholder="Enter password" />
        </div>
        <div class="field">
          <label>Role</label>
          <select [(ngModel)]="role">
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button (click)="signup()">Register</button>
        <p class="link">Already have an account? <a routerLink="/login">Sign In</a></p>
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
    input,select{padding:0.65rem;border:1px solid #ddd;border-radius:6px;font-size:14px;outline:none}
    input:focus,select:focus{border-color:#1976d2}
    button{padding:0.75rem;background:#1976d2;color:white;border:none;border-radius:6px;cursor:pointer;font-size:15px;font-weight:500}
    button:hover{background:#1565c0}
    .error{background:#ffebee;color:#c62828;padding:0.5rem;border-radius:4px;font-size:13px}
    .success{background:#e8f5e9;color:#2e7d32;padding:0.5rem;border-radius:4px;font-size:13px}
    .link{text-align:center;font-size:13px;color:#888}
    a{color:#1976d2;text-decoration:none;font-weight:500}
  `]
})
export class SignupComponent {
  form = { username: '', password: '' };
  role = 'user'; error = ''; success = '';
  constructor(private auth: AuthService, private router: Router) {}
  signup() {
    this.auth.signup({ ...this.form, role: [this.role] }).subscribe({
      next: () => { this.success = 'Registered! Redirecting...'; setTimeout(() => this.router.navigate(['/login']), 1500); },
      error: (e: any) => this.error = e.error?.message || 'Registration failed'
    });
  }
}
