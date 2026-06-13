'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, updateDoc, addDoc, getDocs, query, where } from 'firebase/firestore';
import { Upload, Users, CheckCircle, XCircle, Clock, Calendar, Search } from 'lucide-react';

export default function AdminDashboard() {
const [appointments, setAppointments] = useState<any[]>([]);
const [stats, setStats] = useState({ total: 0, attended: 0, absent: 0, changed: 0 });
const [filterClass, setFilterClass] = useState('All');
const [filterDate, setFilterDate] = useState('All');
const [isUploading, setIsUploading] = useState(false);

// Lấy dữ liệu Real-time
useEffect(() => {
const unsub = onSnapshot(collection(db, 'appointments'), (snapshot) => {
const data: any[] = [];
let total = 0, attended = 0, absent = 0, changed = 0;

  snapshot.forEach((doc) => {
    const item = { id: doc.id, ...doc.data() };
    data.push(item);
    
    // Tính toán thống kê cho những người ĐÃ ĐẶT LỊCH
    if (item.trang_thai === 'đã đặt') {
      total++;
      if (item.trang_thai_tham_gia === 'Đã tham gia') attended++;
      else if (item.trang_thai_tham_gia === 'Không đến') absent++;
      else if (item.trang_thai_tham_gia === 'Đổi lịch') changed++;
    }
  });
  
  setAppointments(data);
  setStats({ total, attended, absent, changed });
});
return () => unsub();


}, []);

// Hàm cập nhật điểm danh
const handleStatusChange = async (id: string, newStatus: string) => {
try {
const docRef = doc(db, 'appointments', id);
await updateDoc(docRef, { trang_thai_tham_gia: newStatus });
} catch (error) {
console.error("Lỗi cập nhật: ", error);
alert("Có lỗi xảy ra khi cập nhật trạng thái!");
}
};

// HÀM XỬ LÝ UPLOAD FILE CSV
const handleFileUpload = async (event: React.ChangeEvent) => {
const file = event.target.files?.[0];
if (!file) return;

setIsUploading(true);
const reader = new FileReader();

reader.onload = async (e) => {
  try {
    const text = e.target?.result as string;
    const rows = text.split('\n');
    const uniqueClasses = new Set<string>();

    // Bỏ qua dòng tiêu đề (i=1)
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i].trim();
      if (!row) continue;

      // Giả sử CSV có định dạng: ten_hoc_sinh,lop
      const [ten_hoc_sinh, lop] = row.split(',');
      if (ten_hoc_sinh && lop) {
        const cleanLop = lop.trim();
        uniqueClasses.add(cleanLop);
        
        // 1. Thêm học sinh vào collection 'students'
        await addDoc(collection(db, 'students'), {
          ten_hoc_sinh: ten_hoc_sinh.trim(),
          lop: cleanLop
        });
      }
    }

    // 2. Tự động tạo khung giờ trống cho các lớp mới
    const timeslots = ['9h-10h', '10h-11h', '14h-15h', '15h-16h'];
    const dates = ['22/6', '23/6'];

    for (const lop of uniqueClasses) {
      // Kiểm tra xem lớp này đã có lịch chưa
      const q = query(collection(db, 'appointments'), where("lop", "==", lop));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        // Nếu chưa có, tạo mới 8 slot
        for (const date of dates) {
          for (const time of timeslots) {
            await addDoc(collection(db, 'appointments'), {
              lop: lop,
              ngay_hop: date,
              gio_hop: time,
              trang_thai: 'trống',
              ten_hoc_sinh: '',
              nguoi_tham_du: '',
              ghi_chu: '',
              trang_thai_tham_gia: 'Chưa rõ'
            });
          }
        }
      }
    }

    alert("Tải dữ liệu học sinh và khởi tạo lịch thành công!");
  } catch (error) {
    console.error("Lỗi đọc file: ", error);
    alert("Lỗi khi đọc file CSV. Vui lòng kiểm tra lại định dạng.");
  } finally {
    setIsUploading(false);
  }
};

reader.readAsText(file);


};

// Lọc dữ liệu hiển thị
const filteredAppointments = appointments.filter(app => {
if (app.trang_thai !== 'đã đặt') return false; // Chỉ hiện người đã đặt
if (filterClass !== 'All' && app.lop !== filterClass) return false;
if (filterDate !== 'All' && app.ngay_hop !== filterDate) return false;
return true;
});

// Lấy danh sách lớp duy nhất cho bộ lọc
const classOptions = Array.from(new Set(appointments.map(a => a.lop))).filter(Boolean);

return (

{/* Header */}

Hệ thống Quản trị - Hi Preschool
Đăng xuất


  <main className="max-w-7xl mx-auto p-6 space-y-8">
    
    {/* KHU VỰC UPLOAD DỮ LIỆU */}
    <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <Upload className="text-[#FF7B00]" />
        <h2 className="text-lg font-bold text-[#0A3D91]">Nạp Dữ Liệu Học Sinh (File CSV)</h2>
      </div>
      <div className="flex items-center gap-4">
        <label className="flex-1 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition">
          <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
          <div className="text-gray-600 font-medium">
            {isUploading ? "Đang xử lý dữ liệu..." : "Click để chọn file CSV danh sách học sinh"}
          </div>
          <div className="text-sm text-gray-400 mt-1">Định dạng 2 cột: ten_hoc_sinh, lop</div>
        </label>
      </div>
    </section>

    {/* THỐNG KÊ ĐIỂM DANH */}
    <section>
      <h2 className="text-lg font-bold text-[#0A3D91] mb-4">Báo Cáo Điểm Danh Thực Tế</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-[#0A3D91]">
          <p className="text-sm text-gray-500 font-semibold mb-1">TỔNG SỐ LỊCH HẸN</p>
          <div className="text-3xl font-bold text-[#0A3D91]">{stats.total}</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-emerald-500">
          <p className="text-sm text-gray-500 font-semibold mb-1">ĐÃ THAM GIA</p>
          <div className="text-3xl font-bold text-emerald-600">{stats.attended}</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
          <p className="text-sm text-gray-500 font-semibold mb-1">KHÔNG ĐẾN</p>
          <div className="text-3xl font-bold text-red-600">{stats.absent}</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-orange-500">
          <p className="text-sm text-gray-500 font-semibold mb-1">XIN ĐỔI LỊCH</p>
          <div className="text-3xl font-bold text-orange-600">{stats.changed}</div>
        </div>
      </div>
    </section>

    {/* BẢNG QUẢN LÝ */}
    <section className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Thanh công cụ lọc */}
      <div className="bg-gray-50 p-4 border-b border-gray-100 flex flex-wrap gap-4 items-center justify-between">
        <h3 className="font-bold text-gray-700">Danh sách Phụ huynh đã đặt lịch</h3>
        <div className="flex gap-4">
          <select className="border border-gray-300 rounded-md px-3 py-1.5 outline-none" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
            <option value="All">Tất cả các lớp</option>
            {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="border border-gray-300 rounded-md px-3 py-1.5 outline-none" value={filterDate} onChange={e => setFilterDate(e.target.value)}>
            <option value="All">Tất cả các ngày</option>
            <option value="22/6">Ngày 22/6</option>
            <option value="23/6">Ngày 23/6</option>
          </select>
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
              <th className="p-4 border-b">Học sinh</th>
              <th className="p-4 border-b">Lớp</th>
              <th className="p-4 border-b">Lịch họp</th>
              <th className="p-4 border-b">Người tham dự</th>
              <th className="p-4 border-b">Ghi chú</th>
              <th className="p-4 border-b">Điểm danh (Trạng thái)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredAppointments.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-gray-500">Chưa có dữ liệu phù hợp</td></tr>
            ) : (
              filteredAppointments.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50/50 transition">
                  <td className="p-4 font-medium text-gray-800">{app.ten_hoc_sinh}</td>
                  <td className="p-4"><span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">{app.lop}</span></td>
                  <td className="p-4 text-sm">
                    <div className="font-bold text-gray-700">{app.gio_hop}</div>
                    <div className="text-gray-500 text-xs">Ngày {app.ngay_hop}</div>
                  </td>
                  <td className="p-4 text-sm text-gray-600">{app.nguoi_tham_du || '---'}</td>
                  <td className="p-4 text-sm text-gray-500 italic max-w-xs truncate">{app.ghi_chu || 'Không có'}</td>
                  <td className="p-4">
                    <select 
                      value={app.trang_thai_tham_gia || 'Chưa rõ'}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      className={`border rounded-md px-2 py-1 outline-none text-sm font-medium cursor-pointer
                        ${app.trang_thai_tham_gia === 'Đã tham gia' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : ''}
                        ${app.trang_thai_tham_gia === 'Không đến' ? 'bg-red-100 text-red-800 border-red-200' : ''}
                        ${app.trang_thai_tham_gia === 'Đổi lịch' ? 'bg-orange-100 text-orange-800 border-orange-200' : ''}
                        ${(!app.trang_thai_tham_gia || app.trang_thai_tham_gia === 'Chưa rõ') ? 'bg-gray-100 text-gray-700 border-gray-200' : ''}
                      `}
                    >
                      <option value="Chưa rõ">Chưa rõ</option>
                      <option value="Đã tham gia">Đã tham gia</option>
                      <option value="Không đến">Không đến</option>
                      <option value="Đổi lịch">Đổi lịch</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>

  </main>
</div>


);
}
