import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Student } from '../../models';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="header">
        <h2>🎓 Students</h2>
        <button *ngIf="isAdmin" class="btn-add" (click)="openAdd()">+ Add Student</button>
      </div>

      <div *ngIf="errorMsg" class="error-msg">{{ errorMsg }}</div>

      <div *ngIf="showForm" class="form-card">
        <h3>{{ editing ? 'Edit Student' : 'Add Student' }}</h3>

        <input [(ngModel)]="form.fullName" placeholder="Full Name" />
        <input [(ngModel)]="form.phone" placeholder="Phone" />

        <ng-container *ngIf="!editing">
          <hr />
          <label class="field-label">Login credentials (student will use these to log in)</label>
          <input [(ngModel)]="form.username" placeholder="Username" autocomplete="off" />
          <input [(ngModel)]="form.password" type="password" placeholder="Password (min. 6 chars)" autocomplete="new-password" />
        </ng-container>

        <div class="form-actions">
          <button class="btn-save" (click)="save()">Save</button>
          <button class="btn-cancel" (click)="showForm=false; errorMsg=''">Cancel</button>
        </div>
      </div>

      <table>
        <thead>
        <tr>
          <th>ID</th>
          <th>Full Name</th>
          <th>Phone</th>
          <th>Username</th>
          <th *ngIf="isAdmin">Actions</th>
        </tr>
        </thead>
        <tbody>
        <tr *ngFor="let s of students">
          <td>{{ s.id }}</td>
          <td>{{ s.fullName }}</td>
          <td>{{ s.phone }}</td>
          <td>{{ s.user?.username || '—' }}</td>
          <td *ngIf="isAdmin">
            <button class="btn-edit" (click)="openEdit(s)">Edit</button>
            <button class="btn-delete" (click)="delete(s.id!)">Delete</button>
          </td>
        </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page{background:white;border-radius:8px;padding:1.5rem;box-shadow:0 1px 4px rgba(0,0,0,0.1)}
    .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem}
    h2{margin:0}
    .form-card{background:#f9f9f9;border:1px solid #ddd;border-radius:6px;padding:1rem;margin-bottom:1rem;display:flex;flex-direction:column;gap:0.5rem;max-width:420px}
    hr{border:none;border-top:1px solid #ddd;margin:0.25rem 0}
    .field-label{font-size:12px;color:#666;margin-bottom:2px}
    input{padding:0.5rem;border:1px solid #ddd;border-radius:4px;font-size:14px}
    .form-actions{display:flex;gap:0.5rem;margin-top:0.25rem}
    table{width:100%;border-collapse:collapse}
    th{background:#1976d2;color:white;padding:0.6rem 1rem;text-align:left}
    td{padding:0.6rem 1rem;border-bottom:1px solid #eee}
    tr:hover td{background:#f5f5f5}
    .btn-add{background:#1976d2;color:white;border:none;padding:0.5rem 1rem;border-radius:4px;cursor:pointer}
    .btn-save{background:#4caf50;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-cancel{background:#9e9e9e;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-edit{background:#ff9800;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer;margin-right:4px}
    .btn-delete{background:#f44336;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer}
    .error-msg{background:#fdecea;border:1px solid #f44336;color:#c62828;border-radius:4px;padding:0.6rem 1rem;margin-bottom:1rem;font-size:14px}
  `]
})
export class StudentsComponent implements OnInit {
  students: any[] = [];
  form: any = { fullName: '', phone: '', username: '', password: '' };
  showForm = false;
  editing = false;
  editId?: number;
  isAdmin = false;
  errorMsg = '';

  constructor(private api: ApiService, private auth: AuthService) {
    this.isAdmin = this.auth.isAdmin();
  }

  ngOnInit() { this.load(); }

  load() {
    this.api.getStudents().subscribe({
      next: d => this.students = d,
      error: err => console.error(err)
    });
  }

  openAdd() {
    this.form = { fullName: '', phone: '', username: '', password: '' };
    this.editing = false;
    this.errorMsg = '';
    this.showForm = true;
  }

  openEdit(s: any) {
    this.form = { fullName: s.fullName, phone: s.phone };
    this.editId = s.id;
    this.editing = true;
    this.errorMsg = '';
    this.showForm = true;
  }

  save() {
    this.errorMsg = '';
    if (this.editing) {
      this.api.patchStudent(this.editId!, { fullName: this.form.fullName, phone: this.form.phone })
        .subscribe({
          next: () => { this.load(); this.showForm = false; },
          error: err => this.errorMsg = err.error || 'Update failed'
        });
    } else {
      this.api.addStudent(this.form).subscribe({
        next: () => { this.load(); this.showForm = false; },
        error: err => this.errorMsg = err.error || 'Could not create student'
      });
    }
  }

  delete(id: number) {
    if (confirm('Delete this student and their login account?'))
      this.api.deleteStudent(id).subscribe(() => this.load());
  }
}
