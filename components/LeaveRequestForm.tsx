
import React, { useState, useEffect } from 'react';
import { EmployeeInfo, LeaveBalance, FileData } from '../types.ts';
import { gasService } from '../services/gasService.ts';
import Swal from 'sweetalert2';

interface LeaveRequestFormProps {
  onProcessing: (val: boolean) => void;
  onSubmitted: () => void;
}

export default function LeaveRequestForm({ onProcessing, onSubmitted }: LeaveRequestFormProps) {
  const [empId, setEmpId] = useState('');
  const [employee, setEmployee] = useState<EmployeeInfo | null>(null);
  const [balance, setBalance] = useState<LeaveBalance | null>(null);
  const [isAutoFetching, setIsAutoFetching] = useState(false);
  
  const [leaveType, setLeaveType] = useState('');
  const [reason, setReason] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('17:00'); 
  const [totalDays, setTotalDays] = useState('0.00');
  const [files, setFiles] = useState<FileList | null>(null);

  const handleFetchEmployee = async (id: string) => {
    const trimmedId = id.trim();
    if (!trimmedId) {
      setEmployee(null);
      setBalance(null);
      return;
    }
    
    setIsAutoFetching(true);
    try {
      const res = await gasService.getEmployeeInfo(trimmedId);
      if (res.success && res.employee) {
        setEmployee(res.employee);
        setBalance(res.balance || null);
      } else {
        setEmployee(null);
        setBalance(null);
        if (id.length >= 3) {
           Swal.fire({ icon: 'info', title: 'ไม่พบข้อมูล', text: res.message, confirmButtonColor: '#facc15' });
        }
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setEmployee(null);
      setBalance(null);
    } finally {
      setIsAutoFetching(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (empId) handleFetchEmployee(empId);
      else {
        setEmployee(null);
        setBalance(null);
      }
    }, 1500); 
    return () => clearTimeout(timer);
  }, [empId]);

  useEffect(() => {
    calculateDays();
  }, [startDate, startTime, endDate, endTime]);

  const calculateDays = () => {
    if (!startDate || !endDate) {
      setTotalDays('0.00');
      return;
    }
    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) {
      setTotalDays('0.00');
      return;
    }

    let totalHours = 0;
    let current = new Date(start);
    
    while (current < end) {
      if (current.getDay() !== 0) { 
        const dayStart = new Date(current); dayStart.setHours(8, 0, 0, 0);
        const dayEnd = new Date(current); dayEnd.setHours(17, 0, 0, 0);
        
        const workStart = current > dayStart ? current : dayStart;
        const workEnd = end < dayEnd ? end : dayEnd;
        
        if (workEnd > workStart) {
          let diff = (workEnd.getTime() - workStart.getTime()) / (1000 * 60 * 60);
          const lunchStart = new Date(current); lunchStart.setHours(12, 0, 0, 0);
          const lunchEnd = new Date(current); lunchEnd.setHours(13, 0, 0, 0);
          
          if (workStart < lunchEnd && workEnd > lunchStart) {
            const overlapStart = workStart > lunchStart ? workStart : lunchStart;
            const overlapEnd = workEnd < lunchEnd ? workEnd : lunchEnd;
            const overlapDuration = (overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60);
            diff -= overlapDuration;
          }
          totalHours += Math.max(0, diff);
        }
      }
      current.setDate(current.getDate() + 1);
      current.setHours(8, 0, 0, 0);
    }
    setTotalDays((totalHours / 8.0).toFixed(2));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee) {
      return Swal.fire({ 
        icon: 'error', 
        title: 'ไม่พบข้อมูลพนักงาน', 
        text: 'กรุณากรอกรหัสพนักงานและตรวจสอบความถูกต้องก่อนส่งใบลา', 
        confirmButtonColor: '#facc15' 
      });
    }
    if (!leaveType) return Swal.fire({ icon: 'warning', title: 'แจ้งเตือน', text: 'กรุณาเลือกประเภทการลา', confirmButtonColor: '#facc15' });
    if (parseFloat(totalDays) <= 0) return Swal.fire({ icon: 'warning', title: 'แจ้งเตือน', text: 'จำนวนวันลาต้องมากกว่า 0', confirmButtonColor: '#facc15' });

    onProcessing(true);
    try {
      const filesData: FileData[] = [];
      if (files) {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const base64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve((ev.target?.result as string).split(',')[1]);
            reader.readAsDataURL(file);
          });
          filesData.push({ name: file.name, type: file.type, data: base64 });
        }
      }

      const formData = {
        empId,
        fullName: employee.fullName,
        department: employee.department,
        leaveType,
        startDate,
        startTime,
        endDate,
        endTime,
        totalDays,
        reason,
        email: employee.email
      };

      const res = await gasService.submitLeaveRequest(formData, filesData);
      if (res.success) {
        Swal.fire({
          icon: 'success',
          title: 'ยื่นใบลาสำเร็จ!',
          text: `เลขอ้างอิง: ${res.requestId}`,
          confirmButtonColor: '#facc15'
        }).then(() => onSubmitted());
      } else {
        Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: res.message || 'เกิดข้อผิดพลาดในการบันทึก', confirmButtonColor: '#facc15' });
      }
    } catch (err: any) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'ระบบขัดข้อง กรุณาลองใหม่ภายหลัง', confirmButtonColor: '#facc15' });
    } finally {
      onProcessing(false);
    }
  };

  const InfoField = ({ label, value, loading }: { label: string, value: string, loading?: boolean }) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-bold text-gray-500">{label}</label>
      <div className={`px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold transition-all ${value ? 'text-gray-800' : 'text-gray-400 italic'}`}>
        {loading ? '...' : (value || '-')}
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100 animate-fadeIn max-w-4xl mx-auto mb-10">
      <div className="bg-[#f2bc18] p-8 text-white text-center">
        <h3 className="text-3xl font-bold tracking-tight">ยื่นใบลาออนไลน์</h3>
        <p className="text-white/90 mt-1 font-medium">กรอกรายละเอียดเพื่อขออนุมัติการลา</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        <div className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded-2xl animate-fadeIn">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-amber-100 p-1.5 rounded-lg">
              <svg className="w-5 h-5 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="text-lg font-black text-amber-900">คำชี้แจงการลา !</h4>
          </div>
          <ul className="space-y-2 text-amber-800 text-sm font-semibold list-disc ml-5 leading-relaxed">
            <li>พักร้อน/ลากิจได้รับค่าจ้าง ต้องแจ้งล่วงหน้าอย่างน้อย 2 วัน และได้รับการอนุมัติจากหัวหน้างานก่อน</li>
            <li>ลาป่วย ต้องมีใบรับรองแพทย์หรือซองยา (ชื่อแบบสติ๊กเกอร์) จากสถานพยาบาลทุกครั้ง <span className="text-rose-600 font-bold">*กรณีไม่มีคิดเป็นลาป่วยหักไม่ได้รับค่าจ้าง*</span></li>
            <li className="font-bold underline">**กรณีฉุกเฉินให้มีเอกสารแนบและหัวหน้างานพิจารณาเป็นกรณีไป**</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">รหัสพนักงาน <span className="text-red-500">*</span></label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input 
                  type="text" 
                  className="w-full border-gray-300 border-2 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-yellow-100 focus:border-[#f2bc18] outline-none transition-all duration-300 bg-gray-50/30" 
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  placeholder="กรอกรหัสพนักงาน"
                  required
                />
                {isAutoFetching && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <div className="w-5 h-5 border-2 border-[#f2bc18] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <button 
                type="button"
                onClick={() => handleFetchEmployee(empId)}
                className="bg-[#f2bc18] hover:bg-[#e0ab14] text-white font-bold px-6 rounded-2xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span className="hidden sm:inline">ค้นหา</span>
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">ชื่อ-นามสกุล</label>
            <div className={`w-full bg-gray-100/50 border-2 border-dashed border-gray-200 rounded-2xl px-5 py-4 min-h-[60px] flex items-center transition-all ${employee ? 'text-gray-900 font-bold border-emerald-200 bg-emerald-50/30 shadow-inner' : 'text-gray-400 italic'}`}>
              {employee ? employee.fullName : (empId ? (isAutoFetching ? 'กำลังดึงข้อมูล...' : 'ไม่พบข้อมูลพนักงาน') : 'รอระบุรหัสพนักงาน...')}
            </div>
          </div>
        </div>

        {employee && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-gray-50 p-6 rounded-[2rem] border border-gray-200/50 animate-fadeIn">
            <InfoField label="ชื่อเล่น" value={employee.nickname} />
            <InfoField label="ตำแหน่ง" value={employee.position} />
            <InfoField label="ฝ่าย" value={employee.department} />
            <InfoField label="วันเริ่มงาน" value={employee.startDate} />
            <InfoField label="วันผ่านทดลองงาน" value={employee.probationDate} />
          </div>
        )}

        {employee && balance && (
          <div className="grid grid-cols-3 gap-4 animate-fadeIn">
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl text-center shadow-sm">
              <div className="text-[10px] text-blue-500 font-black uppercase mb-1">ลากิจคงเหลือ</div>
              <div className="text-2xl font-black text-blue-700">{balance.personal_rem}</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl text-center shadow-sm">
              <div className="text-[10px] text-emerald-500 font-black uppercase mb-1">พักร้อนคงเหลือ</div>
              <div className="text-2xl font-black text-emerald-700">{balance.vacation_rem}</div>
            </div>
            <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl text-center shadow-sm">
              <div className="text-[10px] text-rose-500 font-black uppercase mb-1">ลาป่วยคงเหลือ</div>
              <div className="text-2xl font-black text-rose-700">{balance.sick_rem}</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">ประเภทการลา <span className="text-red-500">*</span></label>
            <select 
              className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-yellow-100 focus:border-[#f2bc18] outline-none bg-white transition-all appearance-none cursor-pointer" 
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              required
            >
              <option value="">-- เลือกประเภทการลา --</option>
              <option value="ลากิจได้รับค่าจ้าง">1. ลากิจได้รับค่าจ้าง</option>
              <option value="ลากิจหัก">2. ลากิจหัก (ไม่ได้รับค่าจ้าง)</option>
              <option value="ลาป่วยได้รับค่าจ้าง">3. ลาป่วยได้รับค่าจ้าง</option>
              <option value="ลาป่วยหัก">4. ลาป่วยหัก (ไม่ได้รับค่าจ้าง)</option>
              <option value="ลาพักร้อน">5. ลาพักร้อน</option>
              <option value="ลาฉุกเฉิน">6. ลาฉุกเฉิน</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">เหตุผลการลา <span className="text-red-500">*</span></label>
            <input 
              type="text"
              className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-yellow-100 focus:border-[#f2bc18] outline-none transition-all" 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required 
              placeholder="ระบุสาเหตุการขอลา"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-6 rounded-[2rem] border border-gray-200/50">
          <div className="col-span-1">
            <label className="block text-xs font-bold text-gray-500 mb-2">ตั้งแต่วันที่</label>
            <input type="date" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#f2bc18] outline-none" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </div>
          <div className="col-span-1">
            <label className="block text-xs font-bold text-gray-500 mb-2">เวลาเริ่ม</label>
            <input type="time" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#f2bc18] outline-none" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
          </div>
          <div className="col-span-1">
            <label className="block text-xs font-bold text-gray-500 mb-2">ถึงวันที่</label>
            <input type="date" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#f2bc18] outline-none" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          <div className="col-span-1">
            <label className="block text-xs font-bold text-gray-500 mb-2">เวลาสิ้นสุด</label>
            <input type="time" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#f2bc18] outline-none" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8 items-center bg-yellow-50/30 p-8 rounded-[2rem] border-2 border-yellow-100/50">
          <div className="flex-1 text-center md:text-left">
            <span className="text-xs font-black text-yellow-600 uppercase tracking-widest block mb-2">จำนวนวันที่ลาทั้งหมด</span>
            <div className="text-5xl font-black text-[#f2bc18] flex items-baseline gap-2 justify-center md:justify-start">
              {totalDays} <span className="text-2xl font-bold">วัน</span>
            </div>
            <p className="text-[10px] text-gray-400 mt-1 italic">*คำนวณจาก 8 ชม./วัน (ยกเว้นวันอาทิตย์)</p>
          </div>
          <div className="w-full md:w-1/2">
             <label className="block text-xs font-bold text-gray-500 mb-3 text-center md:text-left">แนบหลักฐาน (ถ้ามี)</label>
             <div className="flex items-center justify-center md:justify-start gap-3">
                <input 
                  type="file" 
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-2xl file:border-0 file:text-sm file:font-bold file:bg-[#f2bc18]/20 file:text-[#f2bc18] hover:file:bg-[#f2bc18]/30 transition-all cursor-pointer" 
                  onChange={(e) => setFiles(e.target.files)}
                  multiple 
                />
             </div>
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full bg-[#f2bc18] hover:bg-[#e0ab14] text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-yellow-200/50 transition-all active:scale-95 text-xl flex items-center justify-center gap-4 group"
        >
          ส่งใบลา
          <svg className="w-7 h-7 transform group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </form>
    </div>
  );
}
