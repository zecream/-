
import React from 'react';

export default function LeaveRules() {
  const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  
  const personalYear1 = ['7 วัน', '6 วัน', '5 วัน', '4.5 วัน', '4 วัน', '3.5 วัน', '3 วัน', '2.5 วัน', '2 วัน', '1.5 วัน', '1 วัน', '0.5 วัน'];
  const personalNextYear = ['7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน', '7 วัน'];

  const vacationYear1 = ['6 วัน', '5.5 วัน', '5 วัน', '4.5 วัน', '4 วัน', '3.5 วัน', '3 วัน', '2.5 วัน', '2 วัน', '1.5 วัน', '1 วัน', '0.5 วัน'];
  const vacationNextYear = ['6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน', '6 วัน'];

  return (
    <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden mb-10 border border-gray-100 animate-fadeIn">
      <div className="bg-[#f2bc18] p-8 text-white text-center">
        <h3 className="text-3xl font-bold tracking-tight text-yellow-900">หลักเกณฑ์การลา</h3>
        <p className="mt-2 text-yellow-800 font-medium">ระเบียบและข้อบังคับเกี่ยวกับการลาพนักงาน</p>
      </div>
      
      <div className="p-8 space-y-10">
        <section className="bg-rose-50 p-6 rounded-[2rem] border-2 border-rose-100 shadow-sm">
          <div className="flex items-center gap-4 mb-3">
            <div className="bg-rose-500 p-2 rounded-xl text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h4 className="text-2xl font-black text-rose-800">พนักงานที่อยู่ในช่วงทดลองงาน</h4>
          </div>
          <p className="text-rose-700 text-lg font-bold pl-12 italic">
            - ลาป่วย ลากิจ <span className="underline decoration-2">จะไม่ได้รับค่าจ้างในทุกกรณี</span>
          </p>
        </section>

        <section className="space-y-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-10 bg-[#f2bc18] rounded-full"></div>
            <h4 className="text-2xl font-black text-gray-800">พนักงานที่ผ่านการทดลองงานแล้ว</h4>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border-2 border-emerald-100 shadow-sm ml-4">
            <h5 className="text-xl font-bold text-emerald-800 mb-4 flex items-center gap-2">
              <span className="bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
              ลาป่วย
            </h5>
            <ul className="space-y-3 text-gray-700 font-medium ml-10 list-disc">
              <li>กรณีไม่มีใบรับรองแพทย์ <span className="text-rose-600 font-black italic">ไม่จ่ายค่าจ้างให้ทุกกรณี</span></li>
              <li>กรณีมีใบรับรองแพทย์ <span className="text-emerald-600 font-black underline">จ่ายค่าจ้างตามที่แพทย์ระบุในใบรับรองแพทย์</span> ทั้งโรงพยาบาลรัฐ เอกชน หรือคลินิก (ไม่เกิน 30 วันต่อปี)</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border-2 border-blue-100 shadow-sm ml-4">
            <h5 className="text-xl font-bold text-blue-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
              ลากิจได้รับค่าจ้าง
            </h5>
            <div className="ml-10 space-y-4">
              <p className="text-gray-700 font-medium leading-relaxed">
                สิทธิ์ลากิจได้รับค่าจ้าง จะนับจากวันที่ผ่านทดลองงานแล้ว <span className="text-blue-600 font-black">(ไม่เกิน 7 วันต่อปี)</span> โดยต้องยื่นใบลาล่วงหน้าอย่างน้อย 2 วัน
              </p>
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
                <p className="text-amber-800 font-black text-sm">
                  **กรณีฉุกเฉินให้มีเอกสารแนบ และหัวหน้าพิจารณาเป็นกรณีไป**
                </p>
              </div>

              <div className="mt-8 overflow-hidden rounded-[1.5rem] border border-gray-200 shadow-sm">
                <table className="w-full text-[13px] text-center border-collapse">
                  <thead>
                    <tr className="bg-[#f2bc18] text-yellow-900 font-bold">
                      <th rowSpan={2} className="p-2 border border-yellow-600/20 bg-yellow-400/30 text-[10px] leading-tight w-24">
                        เดือนที่ผ่าน<br/>ทดลองงาน
                      </th>
                      {months.map(m => (
                        <th key={m} className="p-2 border border-yellow-600/20 min-w-[45px]">{m}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-gray-700 font-bold">
                    <tr className="hover:bg-yellow-50 transition-colors">
                      <td className="p-3 bg-gray-50 border border-gray-100 text-left font-black text-gray-800">สิทธิ์ปีแรก</td>
                      {personalYear1.map((r, i) => (
                        <td key={i} className="p-3 border border-gray-100">{r}</td>
                      ))}
                    </tr>
                    <tr className="bg-gray-50/30 hover:bg-yellow-50 transition-colors">
                      <td className="p-3 bg-gray-50 border border-gray-100 text-left font-black text-gray-800 leading-tight">
                        สิทธิ์ปีต่อไปเริ่ม<br/>24 ธ.ค. ของทุกปี
                      </td>
                      {personalNextYear.map((r, i) => (
                        <td key={i} className="p-3 border border-gray-100">{r}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border-2 border-amber-100 shadow-sm ml-4">
            <h5 className="text-xl font-bold text-amber-800 mb-4 flex items-center gap-2">
              <span className="bg-amber-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
              ลาพักผ่อนประจำปี
            </h5>
            <div className="ml-10 space-y-4">
              <ul className="space-y-3 text-gray-700 font-medium list-disc">
                <li>จะเริ่มใช้สิทธิ์ได้ เมื่ออายุงานครบ 1 ปีนับจากวันที่ผ่านทดลองงาน</li>
                <li>ต้องแจ้งล่วงหน้าอย่างน้อย 2 วัน</li>
                <li>ได้รับค่าจ้างในวันที่ลาพักผ่อนประจำปี (เฉลี่ยตามสิทธิ์)</li>
              </ul>

              <div className="mt-8 overflow-hidden rounded-[1.5rem] border border-gray-200 shadow-sm">
                <table className="w-full text-[13px] text-center border-collapse">
                  <thead>
                    <tr className="bg-[#f2bc18] text-yellow-900 font-bold">
                      <th rowSpan={2} className="p-2 border border-yellow-600/20 bg-yellow-400/30 text-[10px] leading-tight w-24">
                        เริ่มใช้เมื่ออายุงาน<br/>ครบ 1 ปี
                      </th>
                      {months.map(m => (
                        <th key={m} className="p-2 border border-yellow-600/20 min-w-[45px]">{m}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-gray-700 font-bold">
                    <tr className="hover:bg-yellow-50 transition-colors">
                      <td className="p-3 bg-gray-50 border border-gray-100 text-left font-black text-gray-800">สิทธิ์ปีแรก</td>
                      {vacationYear1.map((r, i) => (
                        <td key={i} className="p-3 border border-gray-100">{r}</td>
                      ))}
                    </tr>
                    <tr className="bg-gray-50/30 hover:bg-yellow-50 transition-colors">
                      <td className="p-3 bg-gray-50 border border-gray-100 text-left font-black text-gray-800 leading-tight">
                        สิทธิ์ปีต่อไปเริ่ม<br/>24 ธ.ค. ของทุกปี
                      </td>
                      {vacationNextYear.map((r, i) => (
                        <td key={i} className="p-3 border border-gray-100">{r}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-8 rounded-[2rem] border border-blue-100 flex gap-6 items-center shadow-inner">
          <div className="bg-white p-4 rounded-2xl shadow-sm hidden sm:block">
            <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="font-black text-blue-900 text-lg mb-1">มาตรฐานการคำนวณ:</p>
            <p className="text-blue-800 font-medium leading-relaxed">
              บริษัทใช้เกณฑ์ <span className="bg-white px-2 py-0.5 rounded-lg shadow-sm font-black">8 ชั่วโมงการทำงาน = 1 วันลา</span>
              <br/><span className="text-sm opacity-80">(ไม่นับรวมวันอาทิตย์)</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
