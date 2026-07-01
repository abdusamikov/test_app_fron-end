import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Teacher } from '../../models';

@Component({
  selector: 'app-teachers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="header">
        <h2>👨‍🏫 Teachers</h2>
        <button *ngIf="isAdmin" class="btn-add" (click)="openAdd()">+ Add Teacher</button>
      </div>
      <div *ngIf="showForm" class="form-card">
        <h3>{{ editing ? 'Edit' : 'Add' }} Teacher</h3>
        <input [(ngModel)]="form.fullName" placeholder="Full Name" />
        <input [(ngModel)]="form.phone" placeholder="Phone" />
        <input [(ngModel)]="form.salary" type="number" placeholder="Salary" />
        <div class="form-actions">
          <button class="btn-save" (click)="save()">Save</button>
          <button class="btn-cancel" (click)="showForm=false">Cancel</button>
        </div>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Full Name</th><th>Phone</th><th>Salary</th><th *ngIf="isAdmin">Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let t of teachers">
            <td>{{ t.id }}</td><td>{{ t.fullName }}</td><td>{{ t.phone }}</td><td>{{ t.salary }}</td>
            <td *ngIf="isAdmin">
              <button class="btn-edit" (click)="openEdit(t)">Edit</button>
              <button class="btn-delete" (click)="delete(t.id!)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page{background:white;border-radius:8px;padding:1.5rem;box-shadow:0 1px 4px rgba(0,0,0,0.1)}
    .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem}h2{margin:0}
    .form-card{background:#f9f9f9;border:1px solid #ddd;border-radius:6px;padding:1rem;margin-bottom:1rem;display:flex;flex-direction:column;gap:0.5rem;max-width:400px}
    input{padding:0.5rem;border:1px solid #ddd;border-radius:4px;font-size:14px}.form-actions{display:flex;gap:0.5rem}
    table{width:100%;border-collapse:collapse}th{background:#1976d2;color:white;padding:0.6rem 1rem;text-align:left}
    td{padding:0.6rem 1rem;border-bottom:1px solid #eee}tr:hover td{background:#f5f5f5}
    .btn-add{background:#1976d2;color:white;border:none;padding:0.5rem 1rem;border-radius:4px;cursor:pointer}
    .btn-save{background:#4caf50;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-cancel{background:#9e9e9e;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-edit{background:#ff9800;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer;margin-right:4px}
    .btn-delete{background:#f44336;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer}
  `]
})
export class TeachersComponent implements OnInit {
  teachers: Teacher[] = [];
  form: Teacher = { fullName: '', phone: '', salary: 0 };
  showForm = false; editing = false; editId?: number; isAdmin = false;
  constructor(private api: ApiService, private auth: AuthService) { this.isAdmin = this.auth.isAdmin(); }
  ngOnInit() {
    this.load();
  }
  load() {
    this.api.getTeachers().subscribe(d => this.teachers = d);
  }
  openAdd() {
    this.form = { fullName: '', phone: '', salary: 0 };
    this.editing = false;
    this.showForm = true;
  }
  openEdit(t: Teacher) {
    this.form = { ...t };
    this.editId = t.id;
    this.editing = true;
    this.showForm = true;
  }
  save() {
    if (this.editing)
      this.api.updateTeacher(this.editId!, this.form).subscribe(() => {
        this.load(); this.showForm = false;
      });
    else
      this.api.addTeacher(this.form).subscribe(() => {
        this.load();
        this.showForm = false;
      });
  }
  delete(id: number) {
    if (confirm('Delete?'))
      this.api.deleteTeacher(id).subscribe(() => this.load());
  }
}
