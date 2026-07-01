export interface Day { id?: number; name?: string; }
export interface Course { id?: number; name: string; price: number; duration: number; }
export interface Teacher { id?: number; fullName: string; phone: string; salary: number; }
export interface Status { id?: number; name: string; description: string; }
export interface Room { id?: number; name: string; capacity: number; }
export interface Student { id?: number; fullName: string; phone: string; user?: { id?: number; username?: string }; }
export interface PayType { id?: number; name: string; }
export interface TimeTable { id?: number; day: Day; startTime: string; endTime: string; }
export interface Group {
  id?: number; name: string;
  course: Course; teacher: Teacher; room: Room; status: Status;
  startDate: string; endDate: string;
  students: Student[]; timeTables: TimeTable[];
}
export interface Payment {
  id?: number; sum: number; description: string;
  createdDate: string; payType: PayType; student: Student;
}
export interface LoginForm { username: string; password: string; }
export interface SignUpForm { username: string; password: string; role: string[]; }
export interface JwtResponse {
  accessToken: string;
  tokenType: string;
  username: string;
  authorities: any[];
}
