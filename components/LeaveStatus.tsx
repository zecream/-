
import React, { useState } from 'react';
import { LeaveHistoryItem } from '../types.ts';
import { gasService } from '../services/gasService.ts';
import Swal from 'sweetalert2';

interface LeaveStatusProps {
  onProcessing: (val: boolean) => void;
}

export default function LeaveStatus({ onProcessing }: LeaveStatusProps) {
  const [empId, setEmpId] = useState('');
  const [history, setHistory] = useState<LeaveHistoryItem[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const fetchHistory = async () => {
    if (!empId.trim()) return Swal.fire('แจ้งเตือน', 'กรุณากรอกรหัสพนักงาน', 'warning');
    
    setIsFetching(true);
    onProcessing(true);
    try {
      const res = await gasService.getLeaveHistory(empId);
      if (res.success && res.data) {
        setHistory(res.data);
      } else {
        setHistory([]);
      }
      setHasSearched(true);
    } catch (err: any) {
      Swal.fire('Error', `ไม่สามารถค้นหาประวัติได้: ${err.message}`, 'error');
    } finally {
      setIsFetching(false);
      onProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    let base = "px-3 py-1.5 rounded-full text-xs font-bold inline-block shadow-sm ";
    if (status === 'อนุมัติเรียบร้อย') return base + "bg-emerald-100 text-emerald-700 border border-emerald-200";
    if (status.includes('ไม่อนุมัติ')) return base + "bg-rose-100 text-rose-700 border border-rose-200";
    if (status.includes('รออนุมัติ')) return base + "bg-amber-50 text-amber-700 border border-amber-200";
    return base + "bg-gray-100 text-gray-700 border border-gray-200";
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      <div className="bg-[#f2bc18] p-6 text-white text-center">
        <h3 className="text-2xl font-bold tracking-tight">ประวัติและสถานะการลา</h3>
        <p className="text-yellow-50 text-sm mt-1">ตรวจสอบความคืบหน้าของใบลาที่ยื่นไว้</p>
      </div>
      
      <div className="p-6">
        <div className="max-w-md mx-auto mb-10">
          <div className="relative group">
            <input 
              type="text" 
              className="w-full border-gray-300 border rounded-2xl px-5 py-4 focus:ring-2 focus:ring-yellow-400 outline-none transition shadow-sm text-lg" 
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              placeholder="กรอกรหัสพนักงานเพื่อค้นหา..."
              onKeyDown={(e) => e.key === 'Enter' && fetchHistory()}
            />
            <button 
              onClick={fetchHistory}
              disabled={isFetching}
              className="absolute right-2 top-2 bottom-2 bg-[#f2bc18] hover:bg-[#e0ab14] text-white font-bold px-6 rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50"
            >
              {isFetching ? 'กำลังค้นหา...' : 'ค้นหา'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-4 border-b">วันที่ยื่น</th>
                <th className="px-5 py-4 border-b">ประเภทการลา</th>
                <th className="px-5 py-4 border-b">ระยะเวลาที่ลา</th>
                <th className="px-5 py-4 border-b text-center">จำนวนวัน</th>
                <th className="px-5 py-4 border-b text-center">สถานะปัจจุบัน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.length > 0 ? (
                history.map((item, idx) => (
                  <tr key={idx} className="hover:bg-yellow-50 transition-colors group">
                    <td className="px-5 py-5 text-gray-600 font-medium">{item.date}</td>
                    <td className="px-5 py-5">
                      <div className="font-bold text-gray-800">{item.type}</div>
                    </td>
                    <td className="px-5 py-5">
                      <div className="text-xs font-semibold text-gray-700 bg-white px-2 py-1 rounded border inline-block mb-1">{item.start}</div>
                      <div className="text-[10px] text-gray-400 ml-1">ถึง {item.end}</div>
                    </td>
                    <td className="px-5 py-5 text-center font-bold text-blue-600">{item.days}</td>
                    <td className="px-5 py-5 text-center">
                      <span className={getStatusBadge(item.status)}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-20 text-center">
                    {!hasSearched ? (
                      <div className="text-gray-400 italic">
                        <svg className="w-12 h-12 mx-auto mb-3 text-gray-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        โปรดระบุรหัสพนักงานด้านบนเพื่อดึงประวัติ
                      </div>
                    ) : (
                      <div className="text-gray-400">
                        <svg className="w-12 h-12 mx-auto mb-3 text-gray-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 17.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        ไม่พบข้อมูลประวัติการลาของท่านในระบบ
                      </div>
                    )}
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
