import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { LoginComponent } from './components/login/login.component';
import { SignupComponent } from './components/signup/signup.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { StudentsComponent } from './components/students/students.component';
import { TeachersComponent } from './components/teachers/teachers.component';
import { CoursesComponent } from './components/courses/courses.component';
import { GroupsComponent } from './components/groups/groups.component';
import { PaymentsComponent } from './components/payments/payments.component';
import { RoomsComponent } from './components/rooms/rooms.component';
import { DaysComponent } from './components/days/days.component';
import { StatusesComponent } from './components/statuses/statuses.component';
import { PayTypesComponent } from './components/pay-types/pay-types.component';
import { TimetablesComponent } from './components/timetables/timetables.component';
import { ScheduleComponent } from './components/schedule/schedule.component';
import { ProfileComponent } from './components/profile/profile.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'schedule', pathMatch: 'full' },
      // Student-accessible routes
      { path: 'schedule',         component: ScheduleComponent },
      { path: 'payments',         component: PaymentsComponent },
      { path: 'profile',          component: ProfileComponent },
      { path: 'change-password',  component: ChangePasswordComponent },
      // Admin-only routes
      { path: 'students',   component: StudentsComponent,  canActivate: [AdminGuard] },
      { path: 'teachers',   component: TeachersComponent,  canActivate: [AdminGuard] },
      { path: 'courses',    component: CoursesComponent,   canActivate: [AdminGuard] },
      { path: 'groups',     component: GroupsComponent,    canActivate: [AdminGuard] },
      { path: 'rooms',      component: RoomsComponent,     canActivate: [AdminGuard] },
      { path: 'days',       component: DaysComponent,      canActivate: [AdminGuard] },
      { path: 'statuses',   component: StatusesComponent,  canActivate: [AdminGuard] },
      { path: 'pay-types',  component: PayTypesComponent,  canActivate: [AdminGuard] },
      { path: 'timetables', component: TimetablesComponent,canActivate: [AdminGuard] },
    ]
  },
  { path: '**', redirectTo: 'login' }
];
