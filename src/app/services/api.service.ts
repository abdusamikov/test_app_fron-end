import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Day, Course, Teacher, Status, Room, Student, PayType, TimeTable, Group, Payment } from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:8085';
  constructor(private http: HttpClient) {}

  getDays(): Observable<Day[]> { return this.http.get<Day[]>(`${this.base}/api/days`); }
  addDay(d: Day): Observable<Day> { return this.http.post<Day>(`${this.base}/api/days`, d); }
  updateDay(id: number, d: Day): Observable<Day> { return this.http.put<Day>(`${this.base}/api/days/${id}`, d); }
  deleteDay(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/days/${id}`); }

  getCourses(): Observable<Course[]> { return this.http.get<Course[]>(`${this.base}/api/courses`); }
  addCourse(c: Course): Observable<Course> { return this.http.post<Course>(`${this.base}/api/courses`, c); }
  updateCourse(id: number, c: Course): Observable<Course> { return this.http.put<Course>(`${this.base}/api/courses/${id}`, c); }
  deleteCourse(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/courses/${id}`); }

  getTeachers(): Observable<Teacher[]> { return this.http.get<Teacher[]>(`${this.base}/api/teachers`); }
  addTeacher(t: Teacher): Observable<Teacher> { return this.http.post<Teacher>(`${this.base}/api/teachers`, t); }
  updateTeacher(id: number, t: Teacher): Observable<Teacher> { return this.http.put<Teacher>(`${this.base}/api/teachers/${id}`, t); }
  deleteTeacher(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/teachers/${id}`); }

  getStatuses(): Observable<Status[]> { return this.http.get<Status[]>(`${this.base}/api/statuses`); }
  addStatus(s: Status): Observable<Status> { return this.http.post<Status>(`${this.base}/api/statuses`, s); }
  updateStatus(id: number, s: Status): Observable<Status> { return this.http.put<Status>(`${this.base}/api/statuses/${id}`, s); }
  deleteStatus(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/statuses/${id}`); }

  getRooms(): Observable<Room[]> { return this.http.get<Room[]>(`${this.base}/api/rooms`); }
  addRoom(r: Room): Observable<Room> { return this.http.post<Room>(`${this.base}/api/rooms`, r); }
  updateRoom(id: number, r: Room): Observable<Room> { return this.http.put<Room>(`${this.base}/api/rooms/${id}`, r); }
  deleteRoom(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/rooms/${id}`); }

  getStudents(): Observable<Student[]> { return this.http.get<Student[]>(`${this.base}/api/student`); }
  getMyStudentProfile(): Observable<Student> { return this.http.get<Student>(`${this.base}/api/student/me`); }
  addStudent(s: Student): Observable<Student> { return this.http.post<Student>(`${this.base}/api/student`, s); }
  updateStudent(id: number, s: Student): Observable<Student> { return this.http.put<Student>(`${this.base}/api/student/${id}`, s); }
  patchStudent(id: number, body: any): Observable<Student> { return this.http.patch<Student>(`${this.base}/api/student/${id}`, body); }
  deleteStudent(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/student/${id}`); }

  getPayTypes(): Observable<PayType[]> { return this.http.get<PayType[]>(`${this.base}/api/pay-types`); }
  addPayType(p: PayType): Observable<PayType> { return this.http.post<PayType>(`${this.base}/api/pay-types`, p); }
  updatePayType(id: number, p: PayType): Observable<PayType> { return this.http.put<PayType>(`${this.base}/api/pay-types/${id}`, p); }
  deletePayType(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/pay-types/${id}`); }

  getTimeTables(): Observable<TimeTable[]> { return this.http.get<TimeTable[]>(`${this.base}/api/timetables`); }
  addTimeTable(t: any): Observable<TimeTable> { return this.http.post<TimeTable>(`${this.base}/api/timetables`, t); }
  deleteTimeTable(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/timetables/${id}`); }

  getGroups(): Observable<Group[]> { return this.http.get<Group[]>(`${this.base}/api/group`); }
  getMyGroups(): Observable<Group[]> { return this.http.get<Group[]>(`${this.base}/api/group/my`); }
  addGroup(g: any): Observable<Group> { return this.http.post<Group>(`${this.base}/api/group`, g); }
  updateGroup(id: number, g: any): Observable<Group> { return this.http.patch<Group>(`${this.base}/api/group/${id}`, g); }
  deleteGroup(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/group/${id}`); }
  addStudentToGroup(groupId: number, studentId: number): Observable<any> {
    return this.http.post(`${this.base}/api/group/${groupId}/students/${studentId}`, {});
  }
  removeStudentFromGroup(groupId: number, studentId: number): Observable<any> {
    return this.http.delete(`${this.base}/api/group/${groupId}/students/${studentId}`);
  }
  addTimetableToGroup(groupId: number, timetableId: number): Observable<any> {
    return this.http.post(`${this.base}/api/group/${groupId}/timetables/${timetableId}`, {});
  }

  getPayments(): Observable<Payment[]> { return this.http.get<Payment[]>(`${this.base}/api/payment`); }
  getMyPayments(): Observable<Payment[]> { return this.http.get<Payment[]>(`${this.base}/api/payment/my`); }
  addPayment(p: any): Observable<Payment> { return this.http.post<Payment>(`${this.base}/api/payment`, p); }
  updatePayment(id: number, p: Payment): Observable<Payment> { return this.http.put<Payment>(`${this.base}/api/payment/${id}`, p); }
  deletePayment(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/api/payment/${id}`); }


changePassword(currentPassword: string, newPassword: string): Observable<any> {
  return this.http.post(`${this.base}/api/user/change-password`, { currentPassword, newPassword });
}

updatePaymentStatus(id: number, status: string): Observable<any> {
  return this.http.patch(`${this.base}/api/payment/${id}/status`, { status });
}

getMyTotal(): Observable<any> {
  return this.http.get(`${this.base}/api/payment/my/total`);
}
}
