import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h2>👤 My Profile</h2>

      <div *ngIf="loading" class="empty">Loading profile...</div>
      <div *ngIf="error" class="error-msg">{{ error }}</div>

      <div *ngIf="profile" class="profile-card">
        <div class="avatar">{{ initials }}</div>

        <div class="info-grid">
          <div class="info-item">
            <span class="label">Full Name</span>
            <span class="value">{{ profile.fullName }}</span>
          </div>
          <div class="info-item">
            <span class="label">Phone</span>
            <span class="value">{{ profile.phone || '—' }}</span>
          </div>
          <div class="info-item">
            <span class="label">Username</span>
            <span class="value">{{ profile.user?.username }}</span>
          </div>
        </div>
      </div>

      <ng-container *ngIf="groups.length > 0">
        <h3 class="section-title">📚 My Groups</h3>
        <div class="group-cards">
          <div class="group-card" *ngFor="let g of groups">
            <div class="group-name">{{ g.name }}</div>
            <div class="group-detail"><span class="label">Course</span> {{ g.course?.name || '—' }}</div>
            <div class="group-detail"><span class="label">Teacher</span> {{ g.teacher?.fullName || '—' }}</div>
            <div class="group-detail"><span class="label">Room</span> {{ g.room?.name || '—' }}</div>
            <div class="group-detail"><span class="label">Start</span> {{ g.startDate || '—' }}</div>
            <div class="group-detail"><span class="label">End</span> {{ g.endDate || '—' }}</div>
            <div class="group-detail"><span class="label">Status</span>
              <span class="status-badge">{{ g.status?.name || '—' }}</span>
            </div>
          </div>
        </div>
      </ng-container>

      <div *ngIf="!loading && groups.length === 0 && profile" class="empty">
        You are not assigned to any group yet.
      </div>
    </div>
  `,
  styles: [`
    .page { background:white; border-radius:8px; padding:1.5rem; box-shadow:0 1px 4px rgba(0,0,0,0.1); }
    h2 { margin:0 0 1.5rem; }
    h3.section-title { margin:2rem 0 1rem; font-size:1rem; color:#555; }

    .profile-card { display:flex; align-items:flex-start; gap:1.5rem; background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px; padding:1.5rem; max-width:500px; }
    .avatar { width:64px; height:64px; border-radius:50%; background:#1976d2; color:white; display:flex; align-items:center; justify-content:center; font-size:1.4rem; font-weight:700; flex-shrink:0; }
    .info-grid { display:flex; flex-direction:column; gap:0.75rem; flex:1; }
    .info-item { display:flex; flex-direction:column; gap:2px; }
    .label { font-size:11px; color:#999; text-transform:uppercase; letter-spacing:0.5px; }
    .value { font-size:15px; color:#222; font-weight:500; }

    .group-cards { display:flex; flex-wrap:wrap; gap:1rem; }
    .group-card { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px; padding:1rem; min-width:220px; max-width:280px; display:flex; flex-direction:column; gap:0.5rem; }
    .group-name { font-size:1rem; font-weight:700; color:#1976d2; margin-bottom:0.25rem; }
    .group-detail { font-size:13px; color:#444; display:flex; gap:6px; align-items:center; }
    .group-detail .label { font-size:11px; color:#999; text-transform:uppercase; min-width:50px; }
    .status-badge { background:#e8f5e9; color:#388e3c; border-radius:4px; padding:1px 8px; font-size:12px; }

    .empty { text-align:center; color:#aaa; padding:2rem; font-size:14px; }
    .error-msg { background:#fdecea; border:1px solid #f44336; color:#c62828; border-radius:4px; padding:0.6rem 1rem; margin-bottom:1rem; }
  `]
})
export class ProfileComponent implements OnInit {
  profile: any = null;
  groups: any[] = [];
  loading = true;
  error = '';

  get initials(): string {
    if (!this.profile?.fullName) return '?';
    return this.profile.fullName.split(' ')
      .map((w: string) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getMyStudentProfile().subscribe({
      next: p => {
        this.profile = p;
        this.loading = false;
        this.api.getMyGroups().subscribe({
          next: g => this.groups = g,
          error: () => this.groups = []
        });
      },
      error: () => {
        this.error = 'No student profile is linked to your account. Contact an administrator.';
        this.loading = false;
      }
    });
  }
}
