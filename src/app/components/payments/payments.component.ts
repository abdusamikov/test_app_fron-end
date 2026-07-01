import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Student, PayType } from '../../models';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="header">
        <h2>💳 Payments</h2>
        <button *ngIf="isAdmin" class="btn-add" (click)="openAdd()">+ Add Payment</button>
      </div>

      <!-- Total balance card (student only) -->
      <div *ngIf="!isAdmin && totalInfo" class="total-card">
        <div class="total-label">Total Paid</div>
        <div class="total-amount">{{ totalInfo.totalPaid | number:'1.2-2' }}</div>
      </div>

      <div *ngIf="!isAdmin && noStudentProfile" class="notice">
        ⚠️ Your account is not linked to a student profile. Contact an administrator.
      </div>

      <div *ngIf="isAdmin && showForm" class="form-card">
        <h3>Add Payment</h3>
        <select [(ngModel)]="form.student.id">
          <option value="">Select Student</option>
          <option *ngFor="let s of students" [value]="s.id">{{ s.fullName }}</option>
        </select>
        <select [(ngModel)]="form.payType.id">
          <option value="">Select Pay Type</option>
          <option *ngFor="let p of payTypes" [value]="p.id">{{ p.name }}</option>
        </select>
        <select [(ngModel)]="form.status">
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="OVERDUE">Overdue</option>
        </select>
        <input [(ngModel)]="form.sum" type="number" placeholder="Amount" />
        <input [(ngModel)]="form.description" placeholder="Description" />
        <input [(ngModel)]="form.createdDate" type="date" />
        <div class="form-actions">
          <button class="btn-save" (click)="save()">Save</button>
          <button class="btn-cancel" (click)="showForm=false">Cancel</button>
        </div>
      </div>

      <table *ngIf="payments.length > 0">
        <thead>
        <tr>
          <th>ID</th>
          <th *ngIf="isAdmin">Student</th>
          <th>Pay Type</th>
          <th>Amount</th>
          <th>Description</th>
          <th>Date</th>
          <th>Status</th>
          <th *ngIf="isAdmin">Actions</th>
        </tr>
        </thead>
        <tbody>
        <tr *ngFor="let p of payments">
          <td>{{ p.id }}</td>
          <td *ngIf="isAdmin">{{ p.student?.fullName }}</td>
          <td>{{ p.payType?.name }}</td>
          <td>{{ p.sum }}</td>
          <td>{{ p.description }}</td>
          <td>{{ p.createdDate }}</td>
          <td>
              <span class="status-badge" [ngClass]="p.status?.toLowerCase()">
                {{ p.status || 'PENDING' }}
              </span>
          </td>
          <td *ngIf="isAdmin" class="actions">
            <select class="status-select" [value]="p.status || 'PENDING'"
                    (change)="changeStatus(p.id, $event)">
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="OVERDUE">Overdue</option>
            </select>
            <button class="btn-delete" (click)="delete(p.id)">Delete</button>
          </td>
        </tr>
        </tbody>
      </table>

      <!-- Admin total summary per student -->
      <div *ngIf="isAdmin && payments.length > 0" class="summary">
        <h3>Summary by Student</h3>
        <table class="summary-table">
          <thead>
          <tr><th>Student</th><th>Total Paid</th><th>Pending</th><th>Overdue</th></tr>
          </thead>
          <tbody>
          <tr *ngFor="let s of studentSummary">
            <td>{{ s.name }}</td>
            <td class="paid">{{ s.paid }}</td>
            <td class="pending">{{ s.pending }}</td>
            <td class="overdue">{{ s.overdue }}</td>
          </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="payments.length === 0 && !noStudentProfile" class="empty">No payment records found.</div>
    </div>
  `,
  styles: [`
    .page{background:white;border-radius:8px;padding:1.5rem;box-shadow:0 1px 4px rgba(0,0,0,0.1)}
    .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem}h2{margin:0}
    .total-card{background:linear-gradient(135deg,#1976d2,#42a5f5);color:white;border-radius:8px;padding:1.25rem 1.5rem;margin-bottom:1rem;display:inline-flex;flex-direction:column;gap:4px;min-width:160px}
    .total-label{font-size:12px;opacity:0.85;text-transform:uppercase;letter-spacing:0.5px}
    .total-amount{font-size:2rem;font-weight:700}
    .form-card{background:#f9f9f9;border:1px solid #ddd;border-radius:6px;padding:1rem;margin-bottom:1rem;display:flex;flex-direction:column;gap:0.5rem;max-width:400px}
    input,select{padding:0.5rem;border:1px solid #ddd;border-radius:4px;font-size:14px}.form-actions{display:flex;gap:0.5rem}
    table{width:100%;border-collapse:collapse}th{background:#1976d2;color:white;padding:0.6rem 1rem;text-align:left}
    td{padding:0.6rem 1rem;border-bottom:1px solid #eee}tr:hover td{background:#f5f5f5}
    .actions{display:flex;gap:6px;align-items:center}
    .status-badge{padding:2px 10px;border-radius:12px;font-size:12px;font-weight:600;text-transform:capitalize}
    .status-badge.paid{background:#e8f5e9;color:#2e7d32}
    .status-badge.pending{background:#fff8e1;color:#f57f17}
    .status-badge.overdue{background:#fdecea;color:#c62828}
    .status-select{padding:3px 6px;border:1px solid #ddd;border-radius:4px;font-size:12px;cursor:pointer}
    .summary{margin-top:2rem}
    .summary h3{font-size:1rem;color:#555;margin-bottom:0.75rem}
    .summary-table{width:100%;border-collapse:collapse;max-width:500px}
    .summary-table th{background:#f5f5f5;color:#555;padding:0.5rem 1rem;text-align:left;font-size:13px}
    .summary-table td{padding:0.5rem 1rem;border-bottom:1px solid #eee;font-size:13px}
    .paid{color:#2e7d32;font-weight:600}.pending{color:#f57f17;font-weight:600}.overdue{color:#c62828;font-weight:600}
    .btn-add{background:#1976d2;color:white;border:none;padding:0.5rem 1rem;border-radius:4px;cursor:pointer}
    .btn-save{background:#4caf50;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-cancel{background:#9e9e9e;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-delete{background:#f44336;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer}
    .notice{background:#fff3e0;border:1px solid #ff9800;border-radius:6px;padding:1rem;margin-bottom:1rem;color:#e65100}
    .empty{text-align:center;color:#aaa;padding:2rem;font-size:14px}
  `]
})
export class PaymentsComponent implements OnInit {
  payments: any[] = [];
  students: Student[] = [];
  payTypes: PayType[] = [];
  form: any = { student: {id:''}, payType: {id:''}, status: 'PENDING', sum: 0, description: '', createdDate: '' };
  showForm = false;
  isAdmin = false;
  noStudentProfile = false;
  totalInfo: any = null;
  studentSummary: any[] = [];

  constructor(private api: ApiService, private auth: AuthService) {
    this.isAdmin = this.auth.isAdmin();
  }

  ngOnInit() {
    if (this.isAdmin) {
      this.loadAll();
      this.api.getStudents().subscribe(d => this.students = d);
      this.api.getPayTypes().subscribe(d => this.payTypes = d);
    } else {
      this.api.getMyPayments().subscribe({
        next: d => { this.payments = d; },
        error: () => this.noStudentProfile = true
      });
      this.api.getMyTotal().subscribe({
        next: t => this.totalInfo = t,
        error: () => {}
      });
    }
  }

  loadAll() {
    this.api.getPayments().subscribe(d => {
      this.payments = d;
      this.buildSummary(d);
    });
  }

  buildSummary(payments: any[]) {
    const map: { [name: string]: any } = {};
    payments.forEach(p => {
      const name = p.student?.fullName || 'Unknown';
      if (!map[name]) map[name] = { name, paid: 0, pending: 0, overdue: 0 };
      const status = (p.status || 'PENDING').toLowerCase();
      if (status === 'paid') map[name].paid += Number(p.sum);
      else if (status === 'pending') map[name].pending += Number(p.sum);
      else if (status === 'overdue') map[name].overdue += Number(p.sum);
    });
    this.studentSummary = Object.values(map);
  }

  openAdd() {
    this.form = { student: {id:''}, payType: {id:''}, status: 'PENDING', sum: 0, description: '', createdDate: '' };
    this.showForm = true;
  }

  save() {
    this.api.addPayment(this.form).subscribe(() => { this.loadAll(); this.showForm = false; });
  }

  changeStatus(id: number, event: Event) {
    const status = (event.target as HTMLSelectElement).value;
    this.api.updatePaymentStatus(id, status).subscribe(() => this.loadAll());
  }

  delete(id: number) {
    if (confirm('Delete?')) this.api.deletePayment(id).subscribe(() => this.loadAll());
  }
}
