import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginForm, SignUpForm, JwtResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = 'http://localhost:8085/auth';

  constructor(private http: HttpClient, private router: Router) {}

  login(form: LoginForm): Observable<JwtResponse> {
    return this.http.post<JwtResponse>(`${this.base}/signin`, form).pipe(
      tap(res => {
        localStorage.setItem('token', res.accessToken);
        localStorage.setItem('username', res.username);
        const roles = res.authorities.map((a: any) => a.authority);
        localStorage.setItem('roles', JSON.stringify(roles));
      })
    );
  }
  signup(form: SignUpForm): Observable<any> {
    return this.http.post(`${this.base}/signup`, form);
  }
  logout() { localStorage.clear(); this.router.navigate(['/login']); }
  getToken(): string | null { return localStorage.getItem('token'); }
  getUsername(): string | null { return localStorage.getItem('username'); }
  getRoles(): string[] { return JSON.parse(localStorage.getItem('roles') || '[]'); }
  isLoggedIn(): boolean { return !!this.getToken(); }
  isAdmin(): boolean { return this.getRoles().includes('ROLE_ADMIN'); }
}
