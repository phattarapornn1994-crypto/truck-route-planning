# Truck Route Planning App

ระบบวางแผนเส้นทางขนส่งอัจฉริยะสำหรับการจัดส่งสินค้า

## คุณสมบัติ

- ✅ วางแผนเส้นทาง VRP (Vehicle Routing Problem)
- ✅ วางแผนเส้นทาง TSP (Traveling Salesman Problem)
- ✅ รองรับ VRP-TW (Vehicle Routing Problem with Time Windows)
- ✅ ใช้อัลกอริทึม Nearest Neighbor + Local Search + Meta Heuristics (Simulated Annealing)
- ✅ แสดงแผนที่ด้วย Longdo Map API
- ✅ เปรียบเทียบต้นทุนระหว่างรถลานและจ้างภายนอก
- ✅ แสดงการจัดวางสินค้าในรถ (Animation)
- ✅ กรองข้อมูลตามวัน/สัปดาห์/เดือน/ปี
- ✅ แปลงหน่วยจาก kg เป็นก้อน

## 🚀 Deploy เป็นเว็บไซต์ (แนะนำ)

### วิธีที่ 1: Vercel (ง่ายที่สุด) ⭐

1. Push โค้ดไป GitHub
2. ไปที่ https://vercel.com
3. Import repository
4. Deploy (ได้ URL ทันที!)

**ดูรายละเอียด:** `DEPLOY_TO_GITHUB.md` หรือ `QUICK_DEPLOY.md`

### วิธีที่ 2: GitHub Pages

1. Push โค้ดไป GitHub
2. Settings > Pages > Source: GitHub Actions
3. รอ deploy

### วิธีที่ 3: Netlify

1. Push โค้ดไป GitHub
2. ไปที่ https://www.netlify.com
3. Import from GitHub
4. Deploy

---

## 💻 Development (รันในเครื่อง)

### วิธีที่ 1: ใช้สคริปต์อัตโนมัติ (แนะนำ)
- **Windows:** ดับเบิลคลิก `START.bat` หรือ `START.ps1`
- สคริปต์จะตรวจสอบและติดตั้ง dependencies อัตโนมัติ

### วิธีที่ 2: ติดตั้งด้วยตนเอง
```bash
npm install
```

### การรัน

```bash
npm run dev
```

เปิดเบราว์เซอร์ที่ [http://localhost:3000](http://localhost:3000)

## ⚠️ ต้องติดตั้ง Node.js ก่อน!

### 🏢 สำหรับคอมบริษัท (ติดตั้งโปรแกรมไม่ได้)

**ใช้ Online IDE แทน - ไม่ต้องติดตั้งอะไรเลย! ⭐ แนะนำ:**
- 🌐 **CodeSandbox:** https://codesandbox.io/ (แนะนำที่สุด)
- 🌐 **StackBlitz:** https://stackblitz.com/
- 📖 ดูรายละเอียดใน `FOR_COMPANY_COMPUTER.md` (คู่มือสำหรับคอมบริษัท)
- ⚡ เริ่มต้นด่วน: `QUICK_START_COMPANY.md`

**หรือใช้ Node.js Portable (ไม่ต้องมีสิทธิ์ Admin):**
- 📖 ดูรายละเอียดใน `ALTERNATIVE_SOLUTIONS.md`
- 🚀 รัน `RUN_WITH_PORTABLE.ps1` หลังจากติดตั้ง Portable

### 🔄 ติดตั้ง Node.js ไม่ได้?

**ใช้ Online IDE แทน (ไม่ต้องติดตั้งอะไร!):**
- 🌐 **CodeSandbox:** https://codesandbox.io/ (แนะนำ)
- 🌐 **StackBlitz:** https://stackblitz.com/
- 📖 ดูรายละเอียดใน `USE_ONLINE_IDE.md`

### ❌ หากเห็น error: "npm is not recognized"

**วิธีแก้ด่วน:**
1. **ดับเบิลคลิก:** `INSTALL_NODEJS_NOW.bat` หรือ `INSTALL_NODEJS_NOW.ps1`
   - สคริปต์จะเปิดเว็บไซต์ Node.js ให้อัตโนมัติ
2. ดาวน์โหลดและติดตั้ง Node.js (LTS version)
3. ⚠️ **สำคัญ:** ปิดและเปิด PowerShell/Command Prompt **ใหม่**
4. รัน `npm install` และ `npm run dev`

**หรือติดตั้งด้วยตนเอง:**
- ไปที่ https://nodejs.org/
- ดาวน์โหลด LTS version
- ติดตั้งตามขั้นตอน (ตรวจสอบว่าเลือก "Add to PATH")
- **ปิดและเปิด PowerShell ใหม่**

**ดูรายละเอียดเพิ่มเติม:**
- `USE_ONLINE_IDE.md` - ใช้ Online IDE (ไม่ต้องติดตั้ง Node.js) ⭐ แนะนำ
- `ALTERNATIVE_SOLUTIONS.md` - ทางเลือกอื่นเมื่อติดตั้ง Node.js ไม่ได้
- `FIX_NPM_ERROR.md` - แก้ไขปัญหา "npm is not recognized" แบบละเอียด
- `INSTALL_NODEJS.md` - คู่มือติดตั้ง Node.js แบบละเอียด
- `QUICK_START.md` - คู่มือเริ่มต้นใช้งาน
- `TROUBLESHOOTING.md` - แก้ไขปัญหาต่างๆ

## โครงสร้างโปรเจกต์

```
├── app/
│   ├── page.tsx          # หน้าหลัก
│   ├── layout.tsx        # Layout
│   └── globals.css       # Global styles
├── components/
│   ├── MapView.tsx       # แสดงแผนที่
│   ├── RouteComparison.tsx # เปรียบเทียบเส้นทาง
│   ├── DateFilter.tsx    # กรองวันที่
│   └── TruckLayoutView.tsx # แสดงการจัดวางสินค้า
├── data/
│   └── masters.ts        # ข้อมูล Master
├── utils/
│   ├── vrp-algorithm.ts # อัลกอริทึม VRP/TSP
│   └── csv-parser.ts    # Parse CSV
└── public/
    └── ยอดขายกระดาษภายใน.csv # ข้อมูลยอดขาย
```

## อัลกอริทึมที่ใช้

1. **Nearest Neighbor**: หาเส้นทางเริ่มต้น
2. **2-opt Local Search**: ปรับปรุงเส้นทาง
3. **Simulated Annealing**: Meta Heuristic สำหรับหาคำตอบที่ดีที่สุด

## API Key

Longdo Map API Key: `be18ff5b483db0626748b0c4d17ee5a9`

## ข้อมูล Master

- ลาน: 33 แห่งทั่วประเทศ
- ลูกค้า: 11 ราย
- รถ: 6 ล้อ (ความจุ 200 ก้อน), 10 ล้อ (ความจุ 400 ก้อน)

