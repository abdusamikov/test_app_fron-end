import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="logo">📚 EduApp</div>
        <div class="user-info">
          <span class="username">👤 {{ username }}</span>
          <span class="role-badge">{{ isAdmin ? 'Admin' : 'Student' }}</span>
        </div>
        <nav>
          <!-- Admin-only -->
          <ng-container *ngIf="isAdmin">
            <a routerLink="students"   routerLinkActive="active">👥 Students</a>
            <a routerLink="teachers"   routerLinkActive="active">🧑‍🏫 Teachers</a>
            <a routerLink="courses"    routerLinkActive="active">📖 Courses</a>
            <a routerLink="groups"     routerLinkActive="active">🏫 Groups</a>
            <a routerLink="payments"   routerLinkActive="active">💳 All Payments</a>
          </ng-container>

          <!-- Shared -->
          <a routerLink="schedule" routerLinkActive="active">📅 {{ isAdmin ? 'Full Schedule' : 'My Schedule' }}</a>

          <!-- Student-only -->
          <ng-container *ngIf="!isAdmin">
            <a routerLink="payments"        routerLinkActive="active">💳 My Payments</a>
            <a routerLink="profile"         routerLinkActive="active">👤 My Profile</a>
            <a routerLink="change-password" routerLinkActive="active">🔒 Change Password</a>
          </ng-container>
        </nav>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </aside>
      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .layout{display:flex;height:100vh;font-family:sans-serif}
    .sidebar{width:220px;background:#1976d2;color:white;display:flex;flex-direction:column;padding:1rem;gap:0.5rem;flex-shrink:0;overflow-y:auto}
    .logo{font-size:1.3rem;font-weight:700;padding:0.5rem 0 1rem;border-bottom:1px solid rgba(255,255,255,0.2);text-align:center}
    .user-info{display:flex;flex-direction:column;padding:0.5rem 0;border-bottom:1px solid rgba(255,255,255,0.2);margin-bottom:0.25rem}
    .username{font-size:13px}.role-badge{font-size:11px;opacity:0.7;margin-top:2px}
    nav{display:flex;flex-direction:column;gap:0.2rem;flex:1}
    nav a{color:white;text-decoration:none;padding:0.5rem 0.75rem;border-radius:4px;font-size:14px}
    nav a:hover,nav a.active{background:rgba(255,255,255,0.2)}
    .logout-btn{background:rgba(255,255,255,0.15);color:white;border:none;padding:0.6rem;border-radius:4px;cursor:pointer;font-size:14px}
    .logout-btn:hover{background:rgba(255,255,255,0.25)}
    .content{flex:1;overflow:auto;background:#f5f5f5;padding:2rem}
  `]
})
export class DashboardComponent {
  username = '';
  isAdmin = false;
  constructor(private auth: AuthService) {
    this.username = this.auth.getUsername() || '';
    this.isAdmin = this.auth.isAdmin();
  }
  logout() { this.auth.logout(); }
}
