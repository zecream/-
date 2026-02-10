
/**
 * ระบบจัดการใบลา (Leave Management System V4)
 * เชื่อมต่อกับ Spreadsheet ID: 1Evsdpb9CnKr9aRspe0Za3sOldK1N_zTMqMwavgJQjGk
 * พัฒนาโดย Senior Frontend Engineer & GAS Expert
 */

const SPREADSHEET_ID = '1Evsdpb9CnKr9aRspe0Za3sOldK1N_zTMqMwavgJQjGk';
const ATTACHMENT_FOLDER_ID = '1inYrAWyRRyFj3jxWgTE0zLC57AbUyXcw'; 
const ADMIN_PASSWORDS = {
  'manager': '1234',
  'hr': '5678'
};

function getSS() {
  try {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (e) {
    console.error("Error opening spreadsheet: " + e);
    return SpreadsheetApp.getActiveSpreadsheet();
  }
}

/**
 * ฟังก์ชันหลักสำหรับแสดงผลหน้าเว็บ
 */
function doGet(e) {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('ระบบจัดการใบลา - Leave System V4')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
}

/**
 * ตรวจสอบสถานะการเชื่อมต่อ
 */
function getAuthStatus() {
  return { success: true, isAuthorized: true };
}

/**
 * จัดเตรียมโครงสร้าง Sheet (เรียกใช้ครั้งแรกเท่านั้น)
 */
function setup() {
  const ss = getSS();
  if (!ss.getSheetByName('employees')) {
    ss.insertSheet('employees').appendRow(['รหัสพนักงาน', 'ชื่อ-นามสกุล', 'ชื่อเล่น', 'ตำแหน่ง', 'ฝ่าย', 'วันเริ่มงาน', 'วันผ่านทดลองงาน', 'รูปภาพ/ไฟล์', 'อีเมล']);
  }
  if (!ss.getSheetByName('leave_balance')) {
    ss.insertSheet('leave_balance').appendRow(['รหัสพนักงาน', 'ลากิจทั้งหมด', 'ลากิจคงเหลือ', 'ลาป่วยทั้งหมด', 'ลาป่วยคงเหลือ', 'ลาพักร้อนทั้งหมด', 'ลาพักร้อนคงเหลือ']);
  }
  if (!ss.getSheetByName('leave_requests')) {
    ss.insertSheet('leave_requests').appendRow(['วันที่ยื่น', 'ID', 'รหัสพนักงาน', 'ชื่อ-นามสกุล', 'ฝ่าย', 'ประเภทการลา', 'เริ่มวันที่', 'เวลา', 'ถึงวันที่', 'เวลา', 'จำนวนวัน', 'เหตุผล', 'ไฟล์แนบ', 'สถานะ', 'หมายเหตุหัวหน้า', 'หมายเหตุ HR', 'อีเมล']);
  }
}

/**
 * แปลงรูปแบบวันที่ให้เป็น dd/MM/yyyy
 */
function formatDate(date) {
  if (!date || date === "") return '';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return Utilities.formatDate(d, "GMT+7", "dd/MM/yyyy");
  } catch (e) { return date; }
}

/**
 * ดึงข้อมูลพนักงานและยอดคงเหลือ
 */
function getEmployeeInfo(empId) {
  if (!empId) return { success: false, message: 'กรุณาระบุรหัสพนักงาน' };
  const ss = getSS();
  const empSheet = ss.getSheetByName('employees');
  const balSheet = ss.getSheetByName('leave_balance');
  
  if (!empSheet || !balSheet) return { success: false, message: 'ไม่พบ Sheet ข้อมูลในระบบ' };

  const empData = empSheet.getDataRange().getValues();
  const balData = balSheet.getDataRange().getValues();
  const searchId = empId.toString().trim().toLowerCase();

  let employee = null;
  // ค้นหาข้อมูลพื้นฐาน
  for (let i = 1; i < empData.length; i++) {
    const currentId = empData[i][0] ? empData[i][0].toString().trim().toLowerCase() : "";
    if (currentId === searchId) {
      employee = {
        fullName: empData[i][1] || '',
        nickname: empData[i][2] || '',
        position: empData[i][3] || '',
        department: empData[i][4] || '',
        startDate: formatDate(empData[i][5]),
        probationDate: formatDate(empData[i][6]),
        email: empData[i][8] || ''
      };
      break;
    }
  }

  if (!employee) return { success: false, message: 'ไม่พบข้อมูลพนักงานรหัส: ' + empId };

  // ค้นหายอดคงเหลือ
  let balance = { personal: 0, personal_rem: 0, sick: 0, sick_rem: 0, vacation: 0, vacation_rem: 0 };
  for (let j = 1; j < balData.length; j++) {
    const currentId = balData[j][0] ? balData[j][0].toString().trim().toLowerCase() : "";
    if (currentId === searchId) {
      balance = {
        personal: Number(balData[j][1]) || 0, 
        personal_rem: Number(balData[j][2]) || 0,
        sick: Number(balData[j][3]) || 0, 
        sick_rem: Number(balData[j][4]) || 0,
        vacation: Number(balData[j][5]) || 0, 
        vacation_rem: Number(balData[j][6]) || 0
      };
      break;
    }
  }
  return { success: true, employee, balance };
}

/**
 * บันทึกใบลาและอัปโหลดไฟล์
 */
function submitLeaveRequest(formData, filesData) {
  try {
    const ss = getSS();
    const sheet = ss.getSheetByName('leave_requests');
    let fileUrls = [];
    
    // จัดการอัปโหลดไฟล์ไปยัง Google Drive
    if (filesData && filesData.length > 0) {
      try {
        const folder = DriveApp.getFolderById(ATTACHMENT_FOLDER_ID);
        filesData.forEach(f => {
          const blob = Utilities.newBlob(Utilities.base64Decode(f.data), f.type, f.name);
          const file = folder.createFile(blob);
          file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          fileUrls.push(file.getUrl());
        });
      } catch(e) { 
        console.error('Upload failed: ' + e); 
      }
    }

    const requestId = 'LV-' + new Date().getTime();
    sheet.appendRow([
      new Date(), 
      requestId, 
      formData.empId, 
      formData.fullName, 
      formData.department,
      formData.leaveType, 
      formData.startDate, 
      formData.startTime, 
      formData.endDate,
      formData.endTime, 
      formData.totalDays, 
      formData.reason, 
      fileUrls.join(', '),
      'รออนุมัติ (หัวหน้า)', 
      '', 
      '', 
      formData.email
    ]);
    
    return { success: true, requestId };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

/**
 * ดึงประวัติการลาของพนักงาน
 */
function getLeaveHistory(empId) {
  try {
    const ss = getSS();
    const sheet = ss.getSheetByName('leave_requests');
    if (!sheet) return { success: true, data: [] };
    
    const data = sheet.getDataRange().getValues();
    const searchId = empId.toString().trim().toLowerCase();
    let history = [];
    
    for (let i = data.length - 1; i >= 1; i--) {
      if (data[i][2].toString().trim().toLowerCase() === searchId) {
        history.push({
          date: formatDate(data[i][0]),
          type: data[i][5],
          start: formatDate(data[i][6]) + ' ' + data[i][7],
          end: formatDate(data[i][8]) + ' ' + data[i][9],
          days: data[i][10],
          status: data[i][13]
        });
      }
    }
    return { success: true, data: history };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

/**
 * ตรวจสอบรหัสผ่านแอดมิน
 */
function verifyAdmin(role, password) {
  if (ADMIN_PASSWORDS[role] === password) {
    return { success: true };
  }
  return { success: false, message: 'รหัสผ่านไม่ถูกต้อง' };
}

/**
 * ดึงรายการใบลาที่รออนุมัติแยกตามบทบาท
 */
function getPendingApprovals(role) {
  try {
    const ss = getSS();
    const sheet = ss.getSheetByName('leave_requests');
    const data = sheet.getDataRange().getValues();
    const targetStatus = role === 'manager' ? 'รออนุมัติ (หัวหน้า)' : 'รออนุมัติ (HR)';
    
    let pending = [];
    for (let i = 1; i < data.length; i++) {
      if (data[i][13] === targetStatus) {
        // ส่งข้อมูลทั้งแถวไปให้ Frontend ประมวลผล (Col 0-16)
        let rowData = data[i].map((val, idx) => {
          if (idx === 0 || idx === 6 || idx === 8) return formatDate(val);
          return val;
        });
        pending.push(rowData);
      }
    }
    return { success: true, data: pending };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

/**
 * อนุมัติหรือปฏิเสธคำขอลา
 */
function processApproval(requestId, action, note, role) {
  try {
    const ss = getSS();
    const sheet = ss.getSheetByName('leave_requests');
    const data = sheet.getDataRange().getValues();
    
    let rowIndex = -1;
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === requestId) {
        rowIndex = i + 1;
        break;
      }
    }
    
    if (rowIndex === -1) return { success: false, message: 'ไม่พบรายการคำขอ' };
    
    const rowData = data[rowIndex - 1];
    const empId = rowData[2];
    const leaveType = rowData[5];
    const totalDays = rowData[10];

    if (action === 'approve') {
      if (role === 'manager') {
        sheet.getRange(rowIndex, 14).setValue('รออนุมัติ (HR)');
        sheet.getRange(rowIndex, 15).setValue(note);
      } else {
        sheet.getRange(rowIndex, 14).setValue('อนุมัติเรียบร้อย');
        sheet.getRange(rowIndex, 16).setValue(note);
        // หักยอดคงเหลือเมื่อ HR อนุมัติขั้นตอนสุดท้าย
        updateLeaveBalance(empId, leaveType, totalDays);
      }
    } else {
      sheet.getRange(rowIndex, 14).setValue('ไม่อนุมัติ (' + (role === 'manager' ? 'หัวหน้า' : 'HR') + ')');
      if (role === 'manager') sheet.getRange(rowIndex, 15).setValue(note);
      else sheet.getRange(rowIndex, 16).setValue(note);
    }
    
    return { success: true };
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

/**
 * ตัดยอดคงเหลือใน Sheet leave_balance
 */
function updateLeaveBalance(empId, leaveType, days) {
  const ss = getSS();
  const sheet = ss.getSheetByName('leave_balance');
  if (!sheet) return;
  
  const data = sheet.getDataRange().getValues();
  const searchId = empId.toString().trim().toLowerCase();
  
  for (let i = 1; i < data.length; i++) {
    const currentId = data[i][0] ? data[i][0].toString().trim().toLowerCase() : "";
    if (currentId === searchId) {
      let colIndex = 0; 
      // Mapping Col ตามโครงสร้าง setup()
      // Col 2: ลากิจคงเหลือ, Col 4: ลาป่วยคงเหลือ, Col 6: ลาพักร้อนคงเหลือ
      if (leaveType.includes('ลากิจได้รับค่าจ้าง') || leaveType.includes('ลาฉุกเฉิน')) colIndex = 3; // Index 2 (Column C)
      else if (leaveType.includes('ลาป่วยได้รับค่าจ้าง')) colIndex = 5; // Index 4 (Column E)
      else if (leaveType.includes('ลาพักร้อน')) colIndex = 7; // Index 6 (Column G)
      
      if (colIndex > 0) {
        let currentRem = sheet.getRange(i+1, colIndex).getValue();
        sheet.getRange(i+1, colIndex).setValue(currentRem - parseFloat(days));
      }
      break;
    }
  }
}
