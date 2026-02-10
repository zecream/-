
import React, { useState, useEffect } from 'react';
import { gasService } from '../services/gasService.ts';
import Swal from 'sweetalert2';

interface ApprovalSystemProps {
  role: 'manager' | 'hr' | '';
  onProcessing: (val: boolean) => void;
}

export default function ApprovalSystem({ role, onProcessing }: ApprovalSystemProps) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (role) {
      loadApprovals();
    }
  }, [role]);

  const loadApprovals = async () => {
    onProcessing(true);
    try {
      const res = await gasService.getPendingApprovals(role);
      if (res.success && res.data) {
        setItems(res.data);
      } else {
        setItems([]);
      }
    } catch (err: any) {
      console.error(err);
      Swal.fire('Error', 'ไม่สามารถโหลดรายการรออนุมัติได้', 'error');
    } finally {
      onProcessing(false);
    }
  };

  const handleAction = async (requestId: string, action: 'approve' | 'reject') => {
    const { value: note } = await Swal.fire({
      title: action === 'approve' ? 'อนุมัติคำขอ' : 'ปฏิเสธคำขอ',
      text: 'คุณสามารถระบุหมายเหตุเพิ่มเติมได้',
      input: 'text',
      inputPlaceholder: 'หมายเหตุ...',
      showCancelButton: true,
      confirmButtonText: 'ตกลง',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: action === 'approve' ? '#10b981' : '#ef4444'
    });

    if (note !== undefined) {
      onProcessing(true);
      try {
        const res = await gasService.processApproval(requestId, action, note, role);
        if (res.success) {
          Swal.fire({
            icon: 'success',
            title: 'ดำเนินการเรียบร้อย',
            timer: 1500,
            showConfirmButton: false
          }).then(loadApprovals);
        } else {
          Swal.fire('ผิดพลาด', res.message || 'เกิดข้อผิดพลาดในการประมวลผล', 'error');
        }
      } catch (err: any) {
        Swal.fire('Error', err.message, 'error');
      } finally {
        onProcessing(false);
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="bg-gray-800 p-6 text-white text-center">
        <h3 className="text-2xl font-bold">
          รายการรออนุมัติ ({role === 'manager' ? 'หัวหน้างาน' : 'ฝ่ายบุคคล'})
        </h3>
      </div>
      
      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 font-bold">
              <tr>
                <th className="px-4 py-3 border-b whitespace-nowrap">วันที่ยื่น</th>
                <th className="px-4 py-3 border-b whitespace-nowrap">พนักงาน</th>
                <th className="px-4 py-3 border-b whitespace-nowrap">ประเภท</th>
                <th className="px-4 py-3 border-b whitespace-nowrap">วันที่ลา</th>
                <th className="px-4 py-3 border-b text-center whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.length > 0 ? (
                items.map((item, idx) => {
                  const submitDate = item[0];
                  const requestId = item[1]; 
                  const employeeName = item[3]; 
                  const leaveType = item[5]; 
                  const startDate = item[6]; 
                  const endDate = item[8]; 
                  const totalDays = item[10]; 

                  return (
                    <tr key={requestId || idx} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-4 whitespace-nowrap">{submitDate}</td>
                      <td className="px-4 py-4">
                        <div className="font-semibold text-gray-800">{employeeName}</div>
                        <div className="text-xs text-gray-500">ID: {item[2]}</div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                          {leaveType}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-xs font-semibold text-gray-700">{startDate} - {endDate}</div>
                        <div className="text-xs text-blue-600">จำนวน {totalDays} วัน</div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => handleAction(requestId, 'approve')}
                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"
                          >
                            อนุมัติ
                          </button>
                          <button 
                            onClick={() => handleAction(requestId, 'reject')}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"
                          >
                            ปฏิเสธ
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center text-gray-400 italic">
                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    ไม่มีรายการรออนุมัติในขณะนี้
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
