import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="toolbar">
        <h2>Weekly Schedule<span *ngIf="!isAdmin" class="my-label"> — My Schedule</span></h2>
      </div>

      <div *ngIf="loading" class="empty">Loading schedule...</div>

      <div *ngIf="!isAdmin && noStudentProfile" class="notice">
        ⚠️ Your account is not linked to a student profile. Contact an administrator.
      </div>

      <div class="grid-wrapper" *ngIf="!loading && !noStudentProfile">
        <div class="time-col">
          <div class="header-cell"></div>
          <div class="time-slot" *ngFor="let h of hours">{{ h }}:00</div>
        </div>
        <div class="day-col" *ngFor="let day of days">
          <div class="header-cell">{{ day }}</div>
          <div class="cell" *ngFor="let h of hours">
            <ng-container *ngFor="let slot of getSlots(day, h)">
              <div class="card" [ngClass]="getColor(slot.groupName)"
                   [style.height.px]="(slot.duration * 60) - 4">
                <div class="card-time">{{ slot.startTime }} - {{ slot.endTime }}</div>
                <div class="card-group">{{ slot.groupName }}</div>
                <div class="card-detail">{{ slot.teacherName }}</div>
                <div class="card-detail">{{ slot.roomName }}</div>
                <div class="card-course">{{ slot.courseName }}</div>
              </div>
            </ng-container>
          </div>
        </div>
      </div>

      <div *ngIf="!loading && isEmpty && !noStudentProfile" class="empty">
        No schedule found. {{ isAdmin ? 'Add timetables to groups first.' : 'You are not assigned to any group yet.' }}
      </div>
    </div>
  `,
  styles: [`
    .page { background:white; border-radius:8px; padding:1.5rem; box-shadow:0 1px 4px rgba(0,0,0,0.1); }
    h2 { margin:0 0 1rem; font-size:1.2rem; }
    .my-label { font-size:0.85rem; color:#1976d2; font-weight:normal; }
    .grid-wrapper { display:flex; border:1px solid #e0e0e0; border-radius:8px; overflow:auto; }
    .time-col { width:52px; flex-shrink:0; border-right:1px solid #e0e0e0; }
    .day-col { flex:1; min-width:120px; border-right:1px solid #e0e0e0; }
    .day-col:last-child { border-right:none; }
    .header-cell { height:40px; background:#f5f5f5; border-bottom:1px solid #e0e0e0;
      display:flex; align-items:center; justify-content:center;
      font-size:12px; font-weight:600; color:#555; text-transform:capitalize; }
    .time-slot { height:60px; border-bottom:1px solid #f0f0f0;
      display:flex; align-items:flex-start; justify-content:center;
      padding-top:4px; font-size:11px; color:#aaa; }
    .cell { height:60px; border-bottom:1px solid #f0f0f0; position:relative; }
    .cell:last-child { border-bottom:none; }
    .card { position:absolute; left:2px; right:2px; top:2px;
      border-radius:4px; padding:3px 5px; font-size:11px;
      overflow:hidden; border-left:3px solid transparent; z-index:1; }
    .card.blue   { background:#e3f2fd; border-left-color:#1976d2; color:#0d47a1; }
    .card.green  { background:#e8f5e9; border-left-color:#388e3c; color:#1b5e20; }
    .card.purple { background:#f3e5f5; border-left-color:#7b1fa2; color:#4a148c; }
    .card.amber  { background:#fff8e1; border-left-color:#f57f17; color:#e65100; }
    .card.teal   { background:#e0f2f1; border-left-color:#00796b; color:#004d40; }
    .card-time   { font-size:10px; opacity:0.75; }
    .card-group  { font-weight:600; font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .card-detail { font-size:10px; opacity:0.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .card-course { font-size:10px; opacity:0.65; font-style:italic; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .notice { background:#fff3e0; border:1px solid #ff9800; border-radius:6px; padding:1rem; margin-bottom:1rem; color:#e65100; }
    .empty { text-align:center; color:#aaa; padding:2rem; font-size:14px; }
  `]
})
export class ScheduleComponent implements OnInit {
  days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  scheduleMap: { [key: string]: any[] } = {};
  loading = true;
  isEmpty = false;
  isAdmin = false;
  noStudentProfile = false;

  private colorMap: { [key: string]: string } = {};
  private colorList = ['blue', 'green', 'purple', 'amber', 'teal'];
  private colorIndex = 0;

  constructor(private api: ApiService, private auth: AuthService) {
    this.isAdmin = this.auth.isAdmin();
  }

  ngOnInit() {
    this.days.forEach(d => this.scheduleMap[d] = []);

    const groups$ = this.isAdmin ? this.api.getGroups() : this.api.getMyGroups();

    groups$.subscribe({
      next: groups => {
        let hasAny = false;

        groups.forEach((group: any) => {
          if (!group.timeTables || group.timeTables.length === 0) return;

          group.timeTables.forEach((tt: any) => {
            const dayName = tt.day?.name?.toLowerCase();
            if (!dayName || !this.scheduleMap[dayName]) return;

            // Spring LocalTime serializes as [H, M] array OR "HH:MM:SS" string — handle both
            const startHour = this.extractHour(tt.startTime);
            const endHour   = this.extractHour(tt.endTime);
            if (startHour === null || endHour === null) return;

            hasAny = true;
            this.scheduleMap[dayName].push({
              startHour,
              endHour,
              duration: endHour - startHour || 1,
              startTime: this.formatTime(tt.startTime),
              endTime:   this.formatTime(tt.endTime),
              groupName:   group.name,
              teacherName: group.teacher?.fullName || '—',
              roomName:    group.room?.name || '—',
              courseName:  group.course?.name || '—'
            });
          });
        });

        this.isEmpty = !hasAny;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.noStudentProfile = true;
      }
    });
  }

  /** Extracts hour from either [H, M] array or "HH:MM:SS" string */
  private extractHour(time: any): number | null {
    if (time == null) return null;
    if (Array.isArray(time)) return time[0];
    if (typeof time === 'string') return parseInt(time.split(':')[0]);
    return null;
  }

  /** Formats time to "HH:MM" from either array or string */
  private formatTime(time: any): string {
    if (time == null) return '';
    if (Array.isArray(time)) {
      const h = String(time[0]).padStart(2, '0');
      const m = String(time[1] ?? 0).padStart(2, '0');
      return `${h}:${m}`;
    }
    return String(time).substring(0, 5);
  }

  getSlots(day: string, hour: number): any[] {
    return (this.scheduleMap[day] || []).filter(s => s.startHour === hour);
  }

  getColor(groupName: string): string {
    if (!this.colorMap[groupName]) {
      this.colorMap[groupName] = this.colorList[this.colorIndex % this.colorList.length];
      this.colorIndex++;
    }
    return this.colorMap[groupName];
  }
}
