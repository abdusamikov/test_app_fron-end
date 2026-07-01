import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h2>🔒 Change Password</h2>

      <div class="form-card">
        <div *ngIf="successMsg" class="success-msg">{{ successMsg }}</div>
        <div *ngIf="errorMsg" class="error-msg">{{ errorMsg }}</div>

        <div class="field">
          <label>Current Password</label>
          <input [(ngModel)]="form.currentPassword" type="password" placeholder="Enter current password" />
        </div>

        <div class="field">
          <label>New Password</label>
          <input [(ngModel)]="form.newPassword" type="password" placeholder="At least 6 characters"
                 (input)="checkStrength()" />
          <div class="strength-bar" *ngIf="form.newPassword">
            <div class="strength-fill" [style.width]="strengthPct + '%'" [ngClass]="strengthClass"></div>
          </div>
          <span class="strength-label" *ngIf="form.newPassword" [ngClass]="strengthClass">{{ strengthLabel }}</span>
        </div>

        <div class="field">
          <label>Confirm New Password</label>
          <input [(ngModel)]="form.confirmPassword" type="password" placeholder="Repeat new password" />
          <span class="mismatch" *ngIf="form.confirmPassword && form.newPassword !== form.confirmPassword">
            Passwords do not match
          </span>
        </div>

        <button class="btn-save"
                [disabled]="!canSubmit()"
                (click)="submit()">
          Update Password
        </button>
      </div>
    </div>
  `,
  styles: [`
    .page { background:white; border-radius:8px; padding:1.5rem; box-shadow:0 1px 4px rgba(0,0,0,0.1); }
    h2 { margin:0 0 1.5rem; }
    .form-card { display:flex; flex-direction:column; gap:1rem; max-width:400px; }
    .field { display:flex; flex-direction:column; gap:4px; }
    label { font-size:13px; color:#555; font-weight:500; }
    input { padding:0.5rem; border:1px solid #ddd; border-radius:4px; font-size:14px; }
    input:focus { outline:none; border-color:#1976d2; }

    .strength-bar { height:4px; background:#e0e0e0; border-radius:2px; margin-top:4px; }
    .strength-fill { height:100%; border-radius:2px; transition:width 0.3s, background 0.3s; }
    .strength-fill.weak   { background:#f44336; }
    .strength-fill.fair   { background:#ff9800; }
    .strength-fill.good   { background:#2196f3; }
    .strength-fill.strong { background:#4caf50; }
    .strength-label { font-size:11px; }
    .strength-label.weak   { color:#f44336; }
    .strength-label.fair   { color:#ff9800; }
    .strength-label.good   { color:#2196f3; }
    .strength-label.strong { color:#4caf50; }

    .mismatch { font-size:11px; color:#f44336; }
    .btn-save { background:#1976d2; color:white; border:none; padding:0.6rem 1.5rem; border-radius:4px; cursor:pointer; font-size:14px; margin-top:0.25rem; }
    .btn-save:disabled { background:#b0bec5; cursor:not-allowed; }
    .success-msg { background:#e8f5e9; border:1px solid #4caf50; color:#2e7d32; border-radius:4px; padding:0.6rem 1rem; }
    .error-msg { background:#fdecea; border:1px solid #f44336; color:#c62828; border-radius:4px; padding:0.6rem 1rem; }
  `]
})
export class ChangePasswordComponent {
  form = { currentPassword: '', newPassword: '', confirmPassword: '' };
  successMsg = '';
  errorMsg = '';
  strengthPct = 0;
  strengthClass = '';
  strengthLabel = '';

  constructor(private api: ApiService) {}

  checkStrength() {
    const p = this.form.newPassword;
    let score = 0;
    if (p.length >= 6)  score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;

    if (score <= 1) { this.strengthPct = 25;  this.strengthClass = 'weak';   this.strengthLabel = 'Weak'; }
    else if (score === 2) { this.strengthPct = 50;  this.strengthClass = 'fair';   this.strengthLabel = 'Fair'; }
    else if (score === 3) { this.strengthPct = 75;  this.strengthClass = 'good';   this.strengthLabel = 'Good'; }
    else                  { this.strengthPct = 100; this.strengthClass = 'strong'; this.strengthLabel = 'Strong'; }
  }

  canSubmit(): boolean {
    return this.form.currentPassword.length >= 1 &&
      this.form.newPassword.length >= 6 &&
      this.form.newPassword === this.form.confirmPassword;
  }

  submit() {
    this.successMsg = '';
    this.errorMsg = '';
    this.api.changePassword(this.form.currentPassword, this.form.newPassword).subscribe({
      next: () => {
        this.successMsg = 'Password updated successfully!';
        this.form = { currentPassword: '', newPassword: '', confirmPassword: '' };
        this.strengthPct = 0;
        this.strengthClass = '';
        this.strengthLabel = '';
      },
      error: err => this.errorMsg = err.error || 'Failed to change password. Check your current password.'
    });
  }
}
