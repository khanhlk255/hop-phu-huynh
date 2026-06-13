import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc, setDoc } from "firebase/firestore";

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
  { id: "1", ten_hoc_sinh: "Nguyễn Hoàng Khôi", lop: "Lớp 1" },
  { id: "2", ten_hoc_sinh: "Nguyễn Minh Anh", lop: "Lớp 1" },
  { id: "3", ten_hoc_sinh: "Lê Thanh Phúc", lop: "Lớp 2" },
  { id: "4", ten_hoc_sinh: "Lê Thảo Nguyên", lop: "Lớp 3" },
  { id: "5", ten_hoc_sinh: "Nguyễn Hoàng Vinh", lop: "Lớp 4" },
  { id: "6", ten_hoc_sinh: "Nguyễn Thiên Phú", lop: "Lớp 5" },
  { id: "7", ten_hoc_sinh: "Lê Phong", lop: "Lớp 5" }
];

const timeSlots = ["9h-10h", "10h-11h", "14h-15h", "15h-16h"];
const dates = ["22/6", "23/6"];

async function main() {
  console.log("Xóa dữ liệu cũ...");
  const studentsSnap = await getDocs(collection(db, "students"));
  for (const d of studentsSnap.docs) {
    await deleteDoc(d.ref);
  }
  const apptsSnap = await getDocs(collection(db, "appointments"));
  for (const d of apptsSnap.docs) {
    await deleteDoc(d.ref);
  }

  console.log("Thêm dữ liệu học sinh với Font chuẩn Tiếng Việt...");
  const classes = new Set();
  for (const student of students) {
    await setDoc(doc(db, "students", student.id), {
      ten_hoc_sinh: student.ten_hoc_sinh,
      lop: student.lop
    });
    classes.add(student.lop);
  }

  console.log("Tạo các khung giờ trống cho từng lớp...");
  for (const lop of classes) {
    for (const date of dates) {
      for (const slot of timeSlots) {
        const id = `${lop.replace(" ", "")}-${date.replace("/", "")}-${slot}`;
        await setDoc(doc(db, "appointments", id), {
          lop: lop,
          ngay_hop: date,
          gio_hop: slot,
          trang_thai: "trống",
          ten_hoc_sinh: "",
          nguoi_tham_du: "",
          ghi_chu: ""
        });
      }
    }
  }

  console.log("Hoàn tất nạp dữ liệu Firebase!");
  process.exit(0);
}

main().catch(console.error);
