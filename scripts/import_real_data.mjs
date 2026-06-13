import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc } from "firebase/firestore";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const csvFilePath = path.join(__dirname, "../data/danh_sach_hoc_sinh.csv");

async function clearCollection(collectionName) {
  console.log(`Đang xóa dữ liệu cũ trong collection ${collectionName}...`);
  const querySnapshot = await getDocs(collection(db, collectionName));
  const deletePromises = [];
  querySnapshot.forEach((d) => {
    deletePromises.push(deleteDoc(doc(db, collectionName, d.id)));
  });
  await Promise.all(deletePromises);
  console.log(`Đã xóa ${deletePromises.length} bản ghi trong ${collectionName}.`);
}

async function run() {
  try {
    // 1. Xóa dữ liệu cũ
    await clearCollection("students");
    await clearCollection("appointments");

    // 2. Đọc file CSV
    console.log("Đang đọc file CSV...");
    const csvContent = fs.readFileSync(csvFilePath, "utf8");
    const lines = csvContent.split(/\r?\n/).filter(line => line.trim() !== "");
    
    // Bỏ qua dòng tiêu đề (header)
    const students = [];
    const uniqueClasses = new Set();

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",");
      if (parts.length >= 3) {
        const id = parts[0].trim();
        const ten_hoc_sinh = parts[1].trim();
        const lop = parts[2].trim();
        students.push({ id, ten_hoc_sinh, lop });
        uniqueClasses.add(lop);
      }
    }

    console.log(`Tìm thấy ${students.length} học sinh và ${uniqueClasses.size} lớp từ CSV.`);

    // 3. Import danh sách học sinh
    console.log("Đang import dữ liệu học sinh...");
    const studentPromises = students.map(student => 
      setDoc(doc(db, "students", student.id), student)
    );
    await Promise.all(studentPromises);
    console.log("Đã import xong học sinh.");

    // 4. Tạo các khung giờ họp cho các lớp
    console.log("Đang tạo các khung giờ họp trống...");
    const dates = ["22/6", "23/6"];
    const timeSlots = ["9h-10h", "10h-11h", "14h-15h", "15h-16h"];
    
    let aptIdCounter = 1;
    const appointmentPromises = [];

    for (const lop of uniqueClasses) {
      for (const ngay of dates) {
        for (const gio of timeSlots) {
          const id = `APT${aptIdCounter.toString().padStart(4, '0')}`;
          const apt = {
            id: id,
            ngay_hop: ngay,
            gio_hop: gio,
            lop: lop,
            trang_thai: "trống",
            ten_hoc_sinh: ""
          };
          appointmentPromises.push(setDoc(doc(db, "appointments", id), apt));
          aptIdCounter++;
        }
      }
    }
    await Promise.all(appointmentPromises);
    console.log(`Đã tạo xong ${appointmentPromises.length} khung giờ họp.`);

    console.log("Hoàn tất mọi thao tác!");
    process.exit(0);
  } catch (error) {
    console.error("Lỗi trong quá trình chạy script:", error);
    process.exit(1);
  }
}

run();
