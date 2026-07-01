import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Course } from '../../models';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="header">
        <h2>📖 Courses</h2>
        <button *ngIf="isAdmin" class="btn-add" (click)="openAdd()">+ Add Course</button>
      </div>
      <div *ngIf="showForm" class="form-card">
        <h3>{{ editing ? 'Edit' : 'Add' }} Course</h3>
        <input [(ngModel)]="form.name" placeholder="Name" />
        <input [(ngModel)]="form.price" type="number" placeholder="Price" />
        <input [(ngModel)]="form.duration" type="number" placeholder="Duration (months)" />
        <div class="form-actions">
          <button class="btn-save" (click)="save()">Save</button>
          <button class="btn-cancel" (click)="showForm=false">Cancel</button>
        </div>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Price</th><th>Duration</th><th *ngIf="isAdmin">Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let c of courses">
            <td>{{ c.id }}</td><td>{{ c.name }}</td><td>{{ c.price }}</td><td>{{ c.duration }} months</td>
            <td *ngIf="isAdmin">
              <button class="btn-edit" (click)="openEdit(c)">Edit</button>
              <button class="btn-delete" (click)="delete(c.id!)">Delete</button>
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
export class CoursesComponent implements OnInit {
  courses: Course[] = [];
  form: Course = { name: '', price: 0, duration: 0 };
  showForm = false; editing = false; editId?: number; isAdmin = false;
  constructor(private api: ApiService, private auth: AuthService) {
    this.isAdmin = this.auth.isAdmin();
  }
  ngOnInit() {
    this.load();
  }
  load() {
    this.api.getCourses().subscribe(d => this.courses = d);
  }
  openAdd() {
    this.form = { name: '', price: 0, duration: 0 };
    this.editing = false; this.showForm = true;
  }
  openEdit(c: Course) {
    this.form = { ...c }; this.editId = c.id;
    this.editing = true; this.showForm = true;
  }
  save() {
    if (this.editing) this.api.updateCourse(this.editId!, this.form).subscribe(() => { this.load(); this.showForm = false; });
    else this.api.addCourse(this.form).subscribe(() => { this.load(); this.showForm = false; });
  }
  delete(id: number) {
    if (confirm('Delete?'))
      this.api.deleteCourse(id).subscribe(() => this.load());
  }
}
