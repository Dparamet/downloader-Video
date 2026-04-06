# Bro Downloader

Bro Downloader คือเว็บดาวน์โหลดวิดีโอที่เน้นใช้งานง่าย รองรับมือถือ และมีโครงสร้างหน้าแบบ dynamic สำหรับแต่ละแพลตฟอร์ม เช่น YouTube, TikTok, Facebook, Instagram และ Vimeo

## โปรเจกต์นี้เกี่ยวกับอะไร

โปรเจกต์นี้เป็น front-end สำหรับ workflow การดาวน์โหลดวิดีโอ โดยผู้ใช้สามารถวางลิงก์ ดูคำแนะนำแบบ step-by-step และดูประวัติการดาวน์โหลดล่าสุดได้จากเครื่องตัวเอง

## Tech Stack

- **Next.js 16** — ใช้ App Router และ dynamic routes
- **React 19** — สร้าง UI แบบ component-based
- **TypeScript** — เพิ่มความปลอดภัยของ type และลดบั๊ก
- **Tailwind CSS 4** — ทำ responsive layout และ styling แบบ utility-first
- **ESLint** — ตรวจคุณภาพโค้ดและช่วยลด error

## ฟีเจอร์หลัก

- หน้าโฮมสำหรับวางลิงก์ดาวน์โหลด
- หน้า `app/[platform]/page.tsx` สำหรับแต่ละแพลตฟอร์ม
- Responsive layout รองรับมือถือและจอใหญ่
- Step-by-step guide: Copy Link → Paste → Download
- Recent Downloads เก็บไว้ด้วย `localStorage`
- ตรวจสอบและ sanitize URL ก่อนใช้งาน

## โครงสร้างไฟล์หลัก

- `app/page.tsx` — หน้าแรก
- `app/[platform]/page.tsx` — หน้าเฉพาะ platform
- `components/Navbar.tsx` — แถบนำทาง
- `hooks/useDownloader.ts` — logic การดาวน์โหลด, validation, error state
- `utils/validation.ts` — ตรวจสอบและทำความสะอาด URL

## วิธีติดตั้งและรัน

### ติดตั้ง dependency

```bash
npm install
```

### รันโหมดพัฒนา

```bash
npm run dev
```

เปิดเว็บที่:

```text
http://localhost:3000
```

### ตรวจโค้ด

```bash
npm run lint
```

### สร้าง build สำหรับโปรดักชัน

```bash
npm run build
```

### รันโปรดักชัน

```bash
npm run start
```

## วิธีใช้งานเว็บ

1. เปิดหน้าโฮมหรือหน้าแพลตฟอร์มที่ต้องการ
2. วางลิงก์วิดีโอลงในช่อง input
3. ระบบจะตรวจสอบลิงก์ให้อัตโนมัติ
4. กดปุ่มดาวน์โหลด
5. เมื่อดาวน์โหลดสำเร็จ ระบบจะบันทึกข้อมูลไว้ใน `Recent Downloads`

## Recent Downloads ทำงานยังไง

- ข้อมูลจะถูกเก็บใน `localStorage` ของเบราว์เซอร์
- ไม่ต้องใช้ฐานข้อมูล จึงประหยัดต้นทุน
- เหมาะกับการย้อนดูสิ่งที่เคยดาวน์โหลดบนเครื่องเดิม

> หมายเหตุ: ถ้าล้างข้อมูลเบราว์เซอร์หรือเปลี่ยนเครื่อง ประวัติจะไม่ตามไปด้วย

## หมายเหตุสำหรับการต่อยอด

ตอนนี้โปรเจกต์นี้เน้น front-end flow เป็นหลัก ถ้าจะเชื่อม backend จริงในอนาคต สามารถต่อได้ เช่น:

- API ตรวจสอบ URL แบบละเอียด
- ดึงชื่อวิดีโอจริงจากแพลตฟอร์ม
- สร้างไฟล์ดาวน์โหลด
- เก็บ history แบบถาวรในฐานข้อมูล

## License

ยังไม่ได้กำหนด license อย่างเป็นทางการ
