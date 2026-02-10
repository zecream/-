
import { EmployeeInfo, LeaveBalance, LeaveHistoryItem, LeaveRequest, FileData } from '../types';

declare global {
  interface Window {
    google: any;
  }
}

const isGAS = typeof window.google !== 'undefined' && window.google.script;

export const gasService = {
  getAuthStatus: async (): Promise<{ success: boolean; isAuthorized: boolean; message?: string }> => {
    if (!isGAS) return { success: true, isAuthorized: true };
    return new Promise((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .getAuthStatus();
    });
  },

  getEmployeeInfo: async (empId: string): Promise<{ success: boolean; employee?: EmployeeInfo; balance?: LeaveBalance; message?: string }> => {
    if (!isGAS) {
      if (empId === '123') {
        return {
          success: true,
          employee: {
            fullName: 'สมชาย ใจดี',
            nickname: 'ชาย',
            position: 'Software Engineer',
            department: 'IT',
            email: 'somchai@example.com',
            startDate: '01/01/2023',
            probationDate: '01/04/2023'
          },
          balance: {
            personal: 7, personal_rem: 5,
            vacation: 6, vacation_rem: 4,
            sick: 30, sick_rem: 28
          }
        };
      }
      return { success: false, message: 'ไม่พบข้อมูลพนักงานรหัส ' + empId };
    }
    return new Promise((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler((res: any) => resolve(res))
        .withFailureHandler((err: any) => {
          console.error("GAS Error:", err);
          reject(err);
        })
        .getEmployeeInfo(empId);
    });
  },

  getLeaveHistory: async (empId: string): Promise<{ success: boolean; data?: LeaveHistoryItem[]; message?: string }> => {
    if (!isGAS) {
      return {
        success: true,
        data: [
          { date: '22/05/2024', type: 'ลากิจได้รับค่าจ้าง', start: '22/05/2024 08:00', end: '22/05/2024 17:30', days: '1.00', status: 'อนุมัติเรียบร้อย' },
          { date: '10/05/2024', type: 'ลาป่วย', start: '11/05/2024 08:00', end: '11/05/2024 17:30', days: '1.00', status: 'รออนุมัติ (หัวหน้า)' }
        ]
      };
    }
    return new Promise((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler((res: any) => resolve(res))
        .withFailureHandler(reject)
        .getLeaveHistory(empId);
    });
  },

  submitLeaveRequest: async (formData: LeaveRequest, files: FileData[]): Promise<{ success: boolean; requestId?: string; message?: string }> => {
    if (!isGAS) {
      return new Promise((resolve) => setTimeout(() => resolve({ success: true, requestId: 'REQ-' + Date.now() }), 1000));
    }
    return new Promise((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .submitLeaveRequest(formData, files);
    });
  },

  verifyAdmin: async (role: string, password: string): Promise<{ success: boolean; message?: string }> => {
    if (!isGAS) {
      if ((role === 'manager' && password === '1234') || (role === 'hr' && password === '5678')) return { success: true };
      return { success: false, message: 'รหัสผ่านไม่ถูกต้อง' };
    }
    return new Promise((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .verifyAdmin(role, password);
    });
  },

  getPendingApprovals: async (role: string): Promise<{ success: boolean; data?: any[]; message?: string }> => {
    if (!isGAS) {
       return { 
         success: true, 
         data: [
           ['25/05/2024', 'LV-TEST', '123', 'สมชาย ใจดี', 'IT', 'ลากิจได้รับค่าจ้าง', '26/05/2024', '08:00', '26/05/2024', '17:30', '1.00', 'ธุระสำคัญ', '', 'รออนุมัติ (หัวหน้า)', '', '', 'somchai@example.com']
         ] 
       };
    }
    return new Promise((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .getPendingApprovals(role);
    });
  },

  processApproval: async (requestId: string, action: string, note: string, role: string): Promise<{ success: boolean; message?: string }> => {
    if (!isGAS) return { success: true };
    return new Promise((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .processApproval(requestId, action, note, role);
    });
  }
};
