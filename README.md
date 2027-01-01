# เว็บคลังความรู้ AI (tamnganwai.pages.dev)

โค้ดของเว็บคลังความรู้ AI ของเพจ สั่ง AI สร้าง (ชื่อเดิม ทำงานไวด้วย AI)
ขึ้นบน Cloudflare Pages แผนฟรี project ชื่อ `tamnganwai`

## ไฟล์
- `data.json` บทความ เครื่องมือ prompt และหมวดทั้งหมด
- `content/` บทความและการ์ดเกมที่เพิ่มทีหลัง ไฟล์ละเรื่อง build จะรวมกับ data.json ให้เอง
- `render.js` ตัวสร้างหน้า HTML จาก data.json
- `games.json` เกมในหน้า `/games/` ช่อง `read` ใส่ได้หลายบทความ ใช้อันแรกที่มีบนเว็บ
- `content/night.html` เกมหลอนที่อยู่เหนือโซนอาร์เคด แยกจากเกมเบาสมอง ลบไฟล์นี้คือเอาออก
- `content/arcade.html` โซนอาร์เคดบนสุดของหน้า `/games/` ใช้คู่กับ `public/arcade.css` และ `public/arcade.js` ลบไฟล์นี้คือปิดโซน เกมในโซนจะไม่ขึ้นซ้ำในรายการด้านล่าง ต้นฉบับอยู่ที่ `game-arcade/play`
- `local-render.cjs` สั่ง build: `node local-render.cjs dist` แล้ว `cp -r public/. dist/`
- `site.css`, `site.js` หน้าตาเว็บ ปุ่มก๊อป กล่องสนับสนุน และคลิปตัวอย่างจาก YouTube
- `public/` ไฟล์ที่ copy ไปตรงๆ: `og.png` รูปตอนแชร์ลิงก์, `logo.png`, `support/promptpay-qr.png` QR พร้อมเพย์ (ตัดจากรูปของเจ้าของเพจ ห้ามสร้าง QR ใหม่เอง)

## เพิ่มบทความหรือเกม
- บทความ: สร้าง `content/articles/<slug>.md` (ชื่อไฟล์คือที่อยู่หน้าเว็บ) ใส่ title, summary, cat, tools, updated, order ระหว่างเส้น `---` ด้านบน แล้วเขียนเนื้อต่อด้านล่าง ดูไฟล์ที่มีอยู่เป็นตัวอย่าง
- การ์ดเกมหน้าแรก: สร้าง `content/games/<ชื่อ>.json` มี name, desc, img, alt, url (มีบทความด้วยก็ใส่ read กับ readText)
- รูปวางใน `public/img/` เรียกแบบ `![คำอธิบายรูป](/img/ชื่อ.webp =กว้างxสูง)` เว้นบรรทัดว่างก่อนรูป
- ลืมช่อง ใส่หมวดหรือเครื่องมือที่ไม่มี หรือชื่อซ้ำ build จะหยุดและบอกว่าไฟล์ไหน

## SEO
- ทุกหน้ามี title, description, canonical, Open Graph, Twitter card และรูปแชร์ `og.png`
- JSON-LD: WebSite + Organization ที่หน้าแรก, Article + BreadcrumbList ที่บทความ, BreadcrumbList ที่หน้าเครื่องมือ
- Google Search Console: ใส่โค้ดยืนยันใน `data.json` ช่อง `gsc` (เฉพาะค่า content ของ meta tag) แล้ว push

## ขึ้นเว็บอัตโนมัติ
push เข้า `main` แล้ว GitHub Actions จะ build และ deploy ให้เอง (`.github/workflows/deploy.yml`)
ต้องมี repo secret `CLOUDFLARE_API_TOKEN` (สิทธิ์ Account > Cloudflare Pages > Edit)
ห้ามใส่ token หรือรหัสใดๆ ลงในไฟล์ของ repo
