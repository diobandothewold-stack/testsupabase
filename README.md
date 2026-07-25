# ☕ Espresso & Bakery POS (ระบบ POS ร้านกาแฟ สะสมแต้ม และคลังเบเกอรี่)

แอปพลิเคชัน **Point of Sale (POS)** สำหรับร้านกาแฟและเบเกอรี่ ดีไซน์ทันสมัยแบบ **Warm Dark Glassmorphism** ครบครันด้วยระบบเข้าสู่ระบบ (Login), ตะกร้าสินค้าปรับความหวาน/ท็อปปิ้ง, ระบบสะสมแต้มสมาชิก, การจัดการสต็อกเบเกอรี่ และรายงานสรุปยอดขาย

---

## 🌟 ฟีเจอร์หลัก (Key Features)

1. **🔐 ระบบเข้าสู่ระบบ (Login & Roles)**
   - สิทธิ์พนักงานขาย (`Cashier` - PIN: `1234`) และ เจ้าของร้าน (`Admin` - PIN: `8888`)
   - ระบบสลับผู้ใช้งานและบันทึกสถานะการล็อกอินอัตโนมัติ

2. **☕ ระบบ POS หน้าร้าน (Cashier & Cart)**
   - หมวดหมู่สินค้า: Coffee, Non-Coffee, Bakery & Pastry
   - ตัวเลือกกาแฟ: เลือกร้อน/เย็น/ปั่น, ระดับความหวาน 0%-100%, ประเภทนม (นมอัลมอนด์, นมโอ๊ต ฯลฯ) และท็อปปิ้ง
   - ตะกร้าคำนวณราคาอัตโนมัติ ชำระเงินสด (คำนวณเงินทอน), PromptPay QR Code หรือบัตรเครดิต
   - แสดง/พิมพ์ใบเสร็จรับเงิน (Receipt Modal & Print view)

3. **⭐ ระบบสมาชิก & สะสมแต้ม (Loyalty Program)**
   - สมัครสมาชิกใหม่/ค้นหาด้วยเบอร์โทรศัพท์
   - คำนวณแต้มสะสมอัตโนมัติ: **ทุกๆ 50 บาท = 1 แต้ม**
   - การแลกแต้ม: **10 แต้ม ใช้เป็นส่วนลดเงินสด 50 บาท**

4. **🥐 ระบบคลังเบเกอรี่ (Inventory Control)**
   - สต็อกเบเกอรี่ตัดอัตโนมัติเมื่อสั่งซื้อ
   - แสดงสถานะสินค้า (พร้อมขาย / ใกล้หมด Low Stock / สินค้าหมด Out of Stock)
   - ระบบเพิ่ม/แก้ไขรายการสินค้าและเติมสต็อกสำหรับ Admin

5. **📊 รายงานสรุปยอดขาย & Dashboard (Analytics)**
   - สรุปยอดขายรวมประจำวัน, จำนวนออเดอร์, ยอดขายเบเกอรี่ และแต้มที่ถูกแลก
   - ตารางประวัติใบเสร็จย้อนหลัง พร้อมปุ่มกดดูใบเสร็จย้อนหลัง

---

## 🚀 วิธีเปิดใช้งานโปรเจกต์ (Getting Started)

เนื่องจากเป็นเว็บแอปพลิเคชันแบบ Native ES Modules ท่านสามารถเปิดใช้งานได้ทันทีโดยไม่ต้องลง `npm install`:

### วิธีที่ 1: เปิดผ่าน Live Server หรือ Web Server (แนะนำ)
- ใช้ส่วนขยาย **Live Server** ใน VS Code หรือ
- รันคำสั่ง HTTP Server ใน Terminal:
  ```bash
  npx serve .
  ```
  หรือ
  ```bash
  python -m http.server 8000
  ```
- เปิดเบราว์เซอร์ไปที่ `http://localhost:8000` (หรือ port ที่เซิร์ฟเวอร์เปิดใช้งาน)

---

## 🐙 วิธีนำโปรเจกต์ขึ้น GitHub (Push to GitHub)

โปรเจกต์นี้ได้รับการตั้งค่า Git Repository และ Commit ล่าสุดเรียบร้อยแล้ว หากต้องการอัปโหลดขึ้น GitHub ของคุณ ให้ทำตามขั้นตอนดังนี้:

1. **สร้าง Repository ใหม่บน GitHub** (เช่น ชื่อ `coffee-bakery-pos`)
2. **คัดลอก Remote URL ของ Repository บน GitHub**
3. **เปิด Terminal ในโฟลเดอร์นี้ แล้วรันคำสั่ง:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/coffee-bakery-pos.git
   git branch -M main
   git push -u origin main
   ```

---

## ⚡ การตั้งค่า Supabase Database (ทั้งภายในและภายนอกไฟล์)

ระบบนี้รองรับการเชื่อมต่อกับ **Supabase Database** เพื่อซิงค์ข้อมูลออเดอร์, สินค้าสต็อก และแต้มสมาชิกได้ทันที โดยสามารถตั้งค่าได้ 2 รูปแบบ:

### 1. ใส่ค่าภายในไฟล์ (Internal Configuration)
สามารถเปิดไฟล์ [`config.js`](file:///d:/wep%20git/config.js) แล้วใส่ค่า `url` และ `anonKey` ของคุณโดยตรง:
```javascript
export const SUPABASE_CONFIG = {
  url: 'https://your-project-id.supabase.co',
  anonKey: 'your-anon-public-key',
  ...
};
```

### 2. ใส่ค่าผ่านหน้าจอเว็บ UI (External Configuration)
- กดปุ่ม **`Supabase Status (⚙️)`** บริเวณแถบด้านบนขวาของหน้าจอ
- กรอก `Supabase Project URL` และ `Anon Key` แล้วกด **"บันทึกการตั้งค่า"** (ระบบจะจำค่าไว้ใน LocalStorage)

### 🗄️ SQL Schema สำหรับสร้างตารางใน Supabase
หากต้องการสร้างตารางใน Supabase สามารถคัดลอก SQL ด้านล่างนี้ไปรันใน **Supabase SQL Editor**:

```sql
-- 1. ตารางสินค้า (Products)
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT,
  name_th TEXT,
  category TEXT,
  price NUMERIC,
  stock INT
);

-- 2. ตารางสมาชิก (Members)
CREATE TABLE members (
  id TEXT PRIMARY KEY,
  name TEXT,
  phone TEXT UNIQUE,
  points INT DEFAULT 0,
  tier TEXT DEFAULT 'Silver'
);

-- 3. ตารางออเดอร์ (Orders)
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  subtotal NUMERIC,
  discount NUMERIC,
  total NUMERIC,
  payment_method TEXT,
  member_id TEXT,
  member_name TEXT,
  points_earned INT,
  points_redeemed INT,
  cashier_name TEXT,
  items_json JSONB
);
```

*หมายเหตุ: หากไม่มีการเชื่อมต่อ Supabase หรืออยู่ในโหมด Offline ระบบจะทำงานผ่าน LocalStorage ในเบราว์เซอร์ได้อย่างสมบูรณ์แบบ 100%*

---

## 🔺 การอัปโหลดและ Deploy ขึ้น Vercel (Vercel Deployment)

โปรเจกต์นี้รองรับการ Deploy บน **Vercel** แบบ Zero-Config ทันที (พร้อมไฟล์ `vercel.json` และ `package.json`):

### วิธีที่ 1: Deploy ผ่าน GitHub (แนะนำที่สุด)
1. นำโค้ดขึ้น GitHub Repository
2. เข้าไปที่ [Vercel Dashboard](https://vercel.com/dashboard)
3. กดปุ่ม **"Add New..." > "Project"**
4. เลือก Repository `coffee-bakery-pos` จาก GitHub ของคุณ
5. กด **"Deploy"** (Vercel จะตรวจพบว่าเป็น Static Site และเริ่ม Deploy ทันที)
6. เมื่อเสร็จแล้วจะได้ URL สำหรับใช้งานจริงทันที (เช่น `https://coffee-bakery-pos.vercel.app`)

### วิธีที่ 2: Deploy ผ่าน Vercel Drag & Drop (ไม่ต้องใช้ Command Line)
1. ล็อกอินเข้าใช้งาน [Vercel Dashboard](https://vercel.com/dashboard)
2. ลากโฟลเดอร์ `d:/wep git` วางลงในหน้า Vercel Dashboard ได้โดยตรง
3. ระบบจะทำการ Deploy ให้อัตโนมัติและมอบ URL ให้ใช้งานทันที

### วิธีที่ 3: Deploy ผ่าน Vercel CLI
```bash
npx vercel
```

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```
d:/wep git/
├── index.html       # โครงสร้างหน้าเว็บ UI ทั้งหมด (MODALs & Layout)
├── styles.css       # ระบบสไตล์ Dark Glassmorphism, CSS Variables, Responsive Layout
├── app.js           # โลจิกหลักของ POS, Audio Effects, Loyalty Calculations, Inventory
├── data.js          # ข้อมูลเริ่มต้น (Mock Data สินค้า, สมาชิก, ผู้ใช้, ออเดอร์)
├── vercel.json      # การตั้งค่า Vercel Routing & Security Headers
├── package.json     # การตั้งค่า NPM Scripts & Metadata
├── .gitignore       # กำหนดไฟล์ที่ไม่ต้องส่งขึ้น Git
└── README.md        # คู่มือการใช้งานและโครงสร้างโปรเจกต์
```

---
*Developed with Passion & Modern Web Technologies for Coffee Lovers ☕*
