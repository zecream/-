
export enum Page {
  LeavePage = 'leavePage',
  StatusPage = 'statusPage',
  RulesPage = 'rulesPage',
  ApprovalPage = 'approvalPage'
}

export interface EmployeeInfo {
  fullName: string;
  nickname: string;
  position: string;
  department: string;
  email: string;
  startDate: string;
  probationDate: string;
}

export interface LeaveBalance {
  personal: number;
  personal_rem: number;
  vacation: number;
  vacation_rem: number;
  sick: number;
  sick_rem: number;
}

export interface LeaveHistoryItem {
  date: string;
  type: string;
  start: string;
  end: string;
  days: string;
  status: string;
}

export interface LeaveRequest {
  empId: string;
  fullName: string;
  department: string;
  leaveType: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  totalDays: string;
  reason: string;
  email: string;
}

export interface FileData {
  name: string;
  type: string;
  data: string;
}
