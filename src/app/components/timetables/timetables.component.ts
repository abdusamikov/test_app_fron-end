import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Day } from '../../models';

@Component({
  selector: 'app-timetables',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="header">
        <h2>🕐 Timetables</h2>
        <button *ngIf="isAdmin" class="btn-add" (click)="openAdd()">+ Add Timetable</button>
      </div>
      <div *ngIf="showForm" class="form-card">
        <h3>Add Timetable</h3>
        <select [(ngModel)]="form.day.id">
          <option value="">Select Day</option>
          <option *ngFor="let d of days" [value]="d.id">{{ d.name }}</option>
        </select>
        <input [(ngModel)]="form.startTime" type="time" placeholder="Start Time" />
        <input [(ngModel)]="form.endTime" type="time" placeholder="End Time" />
        <div class="form-actions">
          <button class="btn-save" (click)="save()">Save</button>
          <button class="btn-cancel" (click)="showForm=false">Cancel</button>
        </div>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Day</th><th>Start</th><th>End</th><th *ngIf="isAdmin">Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let t of timetables">
            <td>{{ t.id }}</td><td>{{ t.day?.name }}</td><td>{{ t.startTime }}</td><td>{{ t.endTime }}</td>
            <td *ngIf="isAdmin">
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
    input,select{padding:0.5rem;border:1px solid #ddd;border-radius:4px;font-size:14px}.form-actions{display:flex;gap:0.5rem}
    table{width:100%;border-collapse:collapse}th{background:#1976d2;color:white;padding:0.6rem 1rem;text-align:left}
    td{padding:0.6rem 1rem;border-bottom:1px solid #eee}tr:hover td{background:#f5f5f5}
    .btn-add{background:#1976d2;color:white;border:none;padding:0.5rem 1rem;border-radius:4px;cursor:pointer}
    .btn-save{background:#4caf50;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-cancel{background:#9e9e9e;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-delete{background:#f44336;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer}
  `]
})
export class TimetablesComponent implements OnInit {
  timetables: any[] = [];
  days: Day[] = [];
  form: any = { day: { id: null }, startTime: '', endTime: '' };
  showForm = false; isAdmin = false;
  constructor(private api: ApiService, private auth: AuthService) { this.isAdmin = this.auth.isAdmin(); }
  ngOnInit() {
    this.load(); this.api.getDays().subscribe(d => this.days = d);
  }
  load() {
    this.api.getTimeTables().subscribe(d => this.timetables = d);
  }
  openAdd() {
    this.form = { day: { id: null }, startTime: '', endTime: '' }; this.showForm = true;
  }
  save() {
    const payload = { day: { id: Number(this.form.day.id) }, startTime: this.form.startTime, endTime: this.form.endTime };
    this.api.addTimeTable(payload).subscribe(() => { this.load(); this.showForm = false; });
  }
  delete(id: number) {
    if (confirm('Delete?')) this.api.deleteTimeTable(id).subscribe(() => this.load());
  }
}
