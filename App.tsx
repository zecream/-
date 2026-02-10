
import React, { useState } from 'react';
import { Page } from './types.ts';
import { gasService } from './services/gasService.ts';
import Navbar from './components/Navbar.tsx';
import LeaveRequestForm from './components/LeaveRequestForm.tsx';
import LeaveStatus from './components/LeaveStatus.tsx';
import LeaveRules from './components/LeaveRules.tsx';
import ApprovalSystem from './components/ApprovalSystem.tsx';
import Swal from 'sweetalert2';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LeavePage);
  const [isLoading, setIsLoading] = useState(false);
  const [adminRole, setAdminRole] = useState<'manager' | 'hr' | ''>('');

  const handlePageChange = (page: Page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleAdminCheck = async () => {
    const { value: role } = await Swal.fire({
      title: 'เลือกสิทธิ์เข้าใช้งาน',
      input: 'select',
      inputOptions: {
        'manager': 'หัวหน้างาน (Manager)',
        'hr': 'ฝ่ายบุคคล (HR)'
      },
      inputPlaceholder: 'เลือกบทบาท',
      showCancelButton: true,
      confirmButtonColor: '#fbbf24',
      cancelButtonText: 'ยกเลิก',
      confirmButtonText: 'ถัดไป'
    });

    if (role) {
      const { value: password } = await Swal.fire({
        title: 'ยืนยันตัวตน',
        text: `กรุณากรอกรหัสผ่านสำหรับ ${role === 'manager' ? 'หัวหน้างาน' : 'ฝ่ายบุคคล'}`,
        input: 'password',
        inputPlaceholder: 'กรอกรหัสผ่าน',
        showCancelButton: true,
        confirmButtonColor: '#fbbf24',
        confirmButtonText: 'ตกลง',
        cancelButtonText: 'ยกเลิก'
      });

      if (password) {
        setIsLoading(true);
        try {
          const res = await gasService.verifyAdmin(role, password);
          if (res.success) {
            setAdminRole(role as 'manager' | 'hr');
            setCurrentPage(Page.ApprovalPage);
          } else {
            Swal.fire('ผิดพลาด', res.message || 'รหัสผ่านไม่ถูกต้อง', 'error');
          }
        } catch (err: any) {
          Swal.fire('Error', 'การเชื่อมต่อขัดข้อง', 'error');
        } finally {
          setIsLoading(false);
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex flex-col justify-center items-center z-[9999]">
          <div className="w-12 h-12 border-4 border-[#f2bc18] border-t-transparent rounded-full animate-spin"></div>
          <div className="mt-4 font-bold text-gray-700">กำลังประมวลผล...</div>
        </div>
      )}

      <Navbar 
        activePage={currentPage} 
        onNavigate={handlePageChange} 
        onAdminCheck={handleAdminCheck} 
      />

      <main className="flex-1 container mx-auto px-4 max-w-4xl py-8">
        {currentPage === Page.LeavePage && (
          <div className="animate-fadeIn">
            <LeaveRequestForm 
              onProcessing={setIsLoading} 
              onSubmitted={() => setCurrentPage(Page.StatusPage)} 
            />
          </div>
        )}

        {currentPage === Page.StatusPage && (
          <div className="animate-fadeIn">
            <LeaveStatus onProcessing={setIsLoading} />
          </div>
        )}

        {currentPage === Page.RulesPage && (
          <div className="animate-fadeIn">
            <LeaveRules />
          </div>
        )}

        {currentPage === Page.ApprovalPage && (
          <div className="animate-fadeIn">
            <ApprovalSystem role={adminRole} onProcessing={setIsLoading} />
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-gray-400 text-xs">
        &copy; {new Date().getFullYear()} Leave Management System V4
      </footer>
    </div>
  );
}
