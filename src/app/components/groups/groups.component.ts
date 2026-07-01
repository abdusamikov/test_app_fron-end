import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Course, Teacher, Room, Status, Student, TimeTable } from '../../models';

@Component({
  selector: 'app-groups',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="header">
        <h2>👥 Groups</h2>
        <button *ngIf="isAdmin" class="btn-add" (click)="openAdd()">+ Add Group</button>
      </div>

      <div *ngIf="showForm" class="form-card">
        <h3>Add Group</h3>
        <input [(ngModel)]="form.name" placeholder="Group Name" />
        <select [(ngModel)]="form.course.id">
          <option value="">Select Course</option>
          <option *ngFor="let c of courses" [value]="c.id">{{ c.name }}</option>
        </select>
        <select [(ngModel)]="form.teacher.id">
          <option value="">Select Teacher</option>
          <option *ngFor="let t of teachers" [value]="t.id">{{ t.fullName }}</option>
        </select>
        <select [(ngModel)]="form.room.id">
          <option value="">Select Room</option>
          <option *ngFor="let r of rooms" [value]="r.id">{{ r.name }}</option>
        </select>
        <select [(ngModel)]="form.status.id">
          <option value="">Select Status</option>
          <option *ngFor="let s of statuses" [value]="s.id">{{ s.name }}</option>
        </select>
        <input [(ngModel)]="form.startDate" type="date" />
        <input [(ngModel)]="form.endDate" type="date" />
        <div class="form-actions">
          <button class="btn-save" (click)="save()">Save</button>
          <button class="btn-cancel" (click)="showForm=false">Cancel</button>
        </div>
      </div>


      <div *ngIf="showStudentForm" class="form-card">
        <h3>Assign Student to "{{ selectedGroup?.name }}"</h3>
        <select [(ngModel)]="selectedStudentId">
          <option value="">Select Student</option>
          <option *ngFor="let s of allStudents" [value]="s.id">{{ s.fullName }}</option>
        </select>
        <div class="form-actions">
          <button class="btn-save" (click)="assignStudent()">Assign</button>
          <button class="btn-cancel" (click)="showStudentForm=false">Cancel</button>
        </div>


        <div class="students-list" *ngIf="selectedGroup?.students?.length">
          <p><strong>Current Students:</strong></p>
          <div *ngFor="let s of selectedGroup?.students" class="student-tag">
            {{ s.fullName }}
            <span *ngIf="isAdmin" class="remove" (click)="removeStudent(selectedGroup!.id!, s.id!)">×</span>
          </div>
        </div>
      </div>

      <div *ngIf="showTimetableForm" class="form-card">
        <h3>Assign Timetable to "{{ selectedGroup?.name }}"</h3>

        <label style="font-size:13px;font-weight:500;color:#555">Step 1 - Select Day</label>
        <select [(ngModel)]="selectedDayId" (ngModelChange)="onDayChange($event)">
          <option value="">Select Day</option>
          <option *ngFor="let d of allDays" [value]="d.id">{{ d.name }}</option>
        </select>


        <ng-container *ngIf="selectedDayId">
          <label style="font-size:13px;font-weight:500;color:#555">Step 2 - Select Time</label>
          <select [(ngModel)]="selectedTimetableId">
            <option value="">Select Time</option>
            <option *ngFor="let t of filteredTimetables" [value]="t.id">
              {{ t.startTime }} - {{ t.endTime }}
            </option>
          </select>
        </ng-container>
        <div class="form-actions">
          <button class="btn-save" (click)="assignTimetable()">Assign</button>
          <button class="btn-cancel" (click)="showTimetableForm=false">Cancel</button>
        </div>
      </div>
      <table>
        <thead>
        <tr>
          <th>ID</th><th>Name</th><th>Course</th><th>Teacher</th>
          <th>Room</th><th>Status</th><th>Start</th><th>End</th>
          <th>Students</th><th *ngIf="isAdmin">Actions</th>
        </tr>
        </thead>
        <tbody>
        <tr *ngFor="let g of groups">
          <td>{{ g.id }}</td>
          <td>{{ g.name }}</td>
          <td>{{ g.course?.name }}</td>
          <td>{{ g.teacher?.fullName }}</td>
          <td>{{ g.room?.name }}</td>
          <td>{{ g.status?.name }}</td>
          <td>{{ g.startDate }}</td>
          <td>{{ g.endDate }}</td>
          <td>
            <span class="student-count">{{ g.students?.length || 0 }} students</span>
          </td>
          <td *ngIf="isAdmin" class="actions">
            <button class="btn-student" (click)="openStudentForm(g)">👤 Students</button>
            <button class="btn-timetable" (click)="openTimetableForm(g)">🕐 Schedule</button>
            <button class="btn-delete" (click)="delete(g.id!)">Delete</button>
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
    table{width:100%;border-collapse:collapse;font-size:13px}th{background:#1976d2;color:white;padding:0.6rem 0.8rem;text-align:left}
    td{padding:0.6rem 0.8rem;border-bottom:1px solid #eee}tr:hover td{background:#f5f5f5}
    .actions{display:flex;gap:4px;flex-wrap:wrap}
    .btn-add{background:#1976d2;color:white;border:none;padding:0.5rem 1rem;border-radius:4px;cursor:pointer}
    .btn-save{background:#4caf50;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-cancel{background:#9e9e9e;color:white;border:none;padding:0.4rem 0.8rem;border-radius:4px;cursor:pointer}
    .btn-delete{background:#f44336;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer}
    .btn-student{background:#9c27b0;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer}
    .btn-timetable{background:#ff9800;color:white;border:none;padding:0.3rem 0.6rem;border-radius:4px;cursor:pointer}
    .student-count{background:#e3f2fd;color:#1976d2;padding:2px 8px;border-radius:12px;font-size:12px}
    .students-list{margin-top:0.5rem}
    .student-tag{display:inline-flex;align-items:center;gap:4px;background:#e8f5e9;color:#2e7d32;padding:3px 8px;border-radius:12px;font-size:12px;margin:2px}
    .remove{cursor:pointer;color:#f44336;font-weight:bold}
  `]
})
export class GroupsComponent implements OnInit {
  groups: any[] = [];
  courses: Course[] = []; teachers: Teacher[] = []; rooms: Room[] = []; statuses: Status[] = [];
  allStudents: Student[] = []; allTimetables: any[] = []; allDays: any[] = []; filteredTimetables: any[] = [];
  form: any = { name: '', course: {id:null}, teacher: {id:null}, room: {id:null}, status: {id:null}, startDate: '', endDate: '' };
  showForm = false; showStudentForm = false; showTimetableForm = false;
  selectedGroup: any = null;
  selectedStudentId: any = null;
  selectedTimetableId: any = null;
  selectedDayId: any = null;
  isAdmin = false;

  constructor(private api: ApiService, private auth: AuthService) { this.isAdmin = this.auth.isAdmin(); }

  ngOnInit() {
    this.load();
    this.api.getCourses().subscribe(d => this.courses = d);
    this.api.getTeachers().subscribe(d => this.teachers = d);
    this.api.getRooms().subscribe(d => this.rooms = d);
    this.api.getStatuses().subscribe(d => this.statuses = d);
  }

  load() {
    this.api.getGroups().subscribe(d => this.groups = d);
  }

  openAdd() {
    this.form = { name: '', course: {id:null}, teacher: {id:null}, room: {id:null}, status: {id:null}, startDate: '', endDate: '' };
    this.showForm = true; this.showStudentForm = false; this.showTimetableForm = false;
  }

  save() {
    const payload = {
      name: this.form.name,
      course: { id: Number(this.form.course.id) },
      teacher: { id: Number(this.form.teacher.id) },
      room: { id: Number(this.form.room.id) },
      status: { id: Number(this.form.status.id) },
      startDate: this.form.startDate,
      endDate: this.form.endDate
    };
    this.api.addGroup(payload).subscribe(() => { this.load(); this.showForm = false; });
  }

  openStudentForm(group: any) {
    this.selectedGroup = group;
    this.selectedStudentId = null;
    this.showStudentForm = true; this.showForm = false; this.showTimetableForm = false;
    this.api.getStudents().subscribe(d => this.allStudents = d);
  }

  assignStudent() {
    if (!this.selectedStudentId) return;
    this.api.addStudentToGroup(this.selectedGroup.id, Number(this.selectedStudentId))
      .subscribe(() => { this.load(); this.selectedGroup = this.groups.find(g => g.id === this.selectedGroup.id); });
  }

  removeStudent(groupId: number, studentId: number) {
    this.api.removeStudentFromGroup(groupId, studentId)
      .subscribe(() => { this.load(); });
  }

  openTimetableForm(group: any) {
    this.selectedGroup = group;
    this.selectedTimetableId = null;
    this.selectedDayId = null;
    this.filteredTimetables = [];
    this.showTimetableForm = true; this.showForm = false; this.showStudentForm = false;
    this.api.getDays().subscribe(d => this.allDays = d);
    this.api.getTimeTables().subscribe(d => this.allTimetables = d);
  }

  onDayChange(dayId: any) {
    this.selectedTimetableId = null;
    this.filteredTimetables = this.allTimetables.filter(t => t.day?.id == dayId);
  }

  assignTimetable() {
    if (!this.selectedTimetableId) return;
    this.api.addTimetableToGroup(this.selectedGroup.id, Number(this.selectedTimetableId))
      .subscribe(() => { this.load(); this.showTimetableForm = false; });
  }

  delete(id: number) { if (confirm('Delete?')) this.api.deleteGroup(id).subscribe(() => this.load()); }
}
