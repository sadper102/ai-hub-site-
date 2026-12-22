# เว็บคลังความรู้ AI (tamnganwai.pages.dev)

โค้ดของเว็บคลังความรู้ AI ของเพจ สั่ง AI สร้าง (ชื่อเดิม ทำงานไวด้วย AI)
ขึ้นบน Cloudflare Pages แผนฟรี project ชื่อ `tamnganwai`

## ไฟล์
- `data.json` บทความ เครื่องมือ prompt และหมวดทั้งหมด
- `render.js` ตัวสร้างหน้า HTML จาก data.json
- `local-render.cjs` สั่ง build: `node local-render.cjs dist` แล้ว `cp -r support dist/`
- `site.css`, `site.js` หน้าตาเว็บ ปุ่มก๊อป กล่องสนับสนุน และคลิปตัวอย่างจาก YouTube
- `support/promptpay-qr.png` QR พร้อมเพย์ (ตัดจากรูปของเจ้าของเพจ ห้ามสร้าง QR ใหม่เอง)

## ขึ้นเว็บอัตโนมัติ
push เข้า `main` แล้ว GitHub Actions จะ build และ deploy ให้เอง (`.github/workflows/deploy.yml`)
ต้องมี repo secret `CLOUDFLARE_API_TOKEN` (สิทธิ์ Account > Cloudflare Pages > Edit)
ห้ามใส่ token หรือรหัสใดๆ ลงในไฟล์ของ repo
