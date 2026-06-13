import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDP1DuUKARaKbEgdGBf7IenYCAE6Zl__4A",
  authDomain: "hop-phu-huynh.firebaseapp.com",
  projectId: "hop-phu-huynh",
  storageBucket: "hop-phu-huynh.firebasestorage.app",
  messagingSenderId: "339965630200",
  appId: "1:339965630200:web:adb87b4ab881677fd2cd0d",
  measurementId: "G-4WDCKQJYEY"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const students = [
  { id: "SV01", ten_hoc_sinh: "Nguyễn Văn A", lop: "Lớp 1" },
  { id: "SV02", ten_hoc_sinh: "Trần Thị B", lop: "Lớp 1" },
  { id: "SV03", ten_hoc_sinh: "Lê Văn C", lop: "Lớp 2" },
  { id: "SV04", ten_hoc_sinh: "Phạm Thị D", lop: "Lớp 2" },
  { id: "SV05", ten_hoc_sinh: "Hoàng Văn E", lop: "Lớp 3" },
  { id: "SV06", ten_hoc_sinh: "Vũ Thị F", lop: "Lớp 3" },
  { id: "SV07", ten_hoc_sinh: "Đặng Văn G", lop: "Lớp 4" },
  { id: "SV08", ten_hoc_sinh: "Bùi Thị H", lop: "Lớp 4" },
  { id: "SV09", ten_hoc_sinh: "Đỗ Văn I", lop: "Lớp 5" },
  { id: "SV10", ten_hoc_sinh: "Hồ Thị K", lop: "Lớp 5" }
];

const classes = ["Lớp 1", "Lớp 2", "Lớp 3", "Lớp 4", "Lớp 5"];
const dates = ["22/6", "23/6"];
const timeSlots = ["9h-10h", "10h-11h", "14h-15h", "15h-16h"];

async function seed() {
  try {
    console.log("Đang tạo dữ liệu học sinh...");
    for (const student of students) {
      await setDoc(doc(db, "students", student.id), student);
    }
    console.log("Đã tạo xong dữ liệu học sinh.");

    console.log("Đang tạo dữ liệu lịch hẹn...");
    let aptId = 1;
    for (const lop of classes) {
      for (const ngay of dates) {
        for (const gio of timeSlots) {
          const id = `APT${aptId.toString().padStart(3, '0')}`;
          const apt = {
            id: id,
            ngay_hop: ngay,
            gio_hop: gio,
            lop: lop,
            trang_thai: "trống",
            ten_hoc_sinh: ""
          };
          await setDoc(doc(db, "appointments", id), apt);
          aptId++;
        }
      }
    }
    console.log("Đã tạo xong dữ liệu lịch hẹn.");
    console.log("Hoàn tất!");
    process.exit(0);
  } catch (error) {
    console.error("Lỗi:", error);
    process.exit(1);
  }
}

seed();
