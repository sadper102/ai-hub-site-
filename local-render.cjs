// Renders the site locally with the same renderer used for the Cloudflare deploy
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=__dirname, out=process.argv[2]||path.join(dir,'dist');
eval(fs.readFileSync(path.join(dir,'render.js'),'utf8')+';global.R=R');
const D=JSON.parse(fs.readFileSync(path.join(dir,'data.json'),'utf8'));
D.gamePage=JSON.parse(fs.readFileSync(path.join(dir,'games.json'),'utf8')); // หน้า /games/
for(const k of ['night','arcade']){const f=path.join(dir,'content',k+'.html');D[k]=fs.existsSync(f)?fs.readFileSync(f,'utf8'):''} // เกมหลอนกับโซนอาร์เคดบนสุดของหน้า /games/ ลบไฟล์ไหนคือปิดส่วนนั้น

// content/articles/<slug>.md and content/games/<name>.json are merged into data.json here.
// Anything wrong in them stops the build and names the file.
const bad=(f,why)=>{throw new Error(`${f}: ${why}`)};
const read=(sub,ext)=>{const d=path.join(dir,'content',sub);return fs.existsSync(d)?fs.readdirSync(d).filter(f=>f.endsWith(ext)).sort().map(f=>[`content/${sub}/${f}`,f.slice(0,-ext.length),fs.readFileSync(path.join(d,f),'utf8').replace(/\r/g,'')]):[]};
const need=(f,o,keys)=>{for(const k of keys)if(!String(o[k]??'').trim())bad(f,`ไม่มีช่อง ${k}`)};
const image=(f,src)=>{if(src.startsWith('/')&&!fs.existsSync(path.join(dir,'public',src)))bad(f,`ไม่พบรูป public${src}`)};

const FIELDS=['title','summary','cat','tools','updated','order'];
const articles=read('articles','.md').map(([f,slug,text])=>{
  const m=text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!m)bad(f,'ต้องขึ้นต้นด้วยช่องข้อมูลระหว่างเส้น ---');
  const a={slug,body:m[2].trim()};
  for(const l of m[1].split('\n'))if(l.trim()){const i=l.indexOf(':'),k=l.slice(0,i).trim();if(!FIELDS.includes(k))bad(f,`ไม่รู้จักบรรทัดนี้: ${l}`);a[k]=l.slice(i+1).trim()}
  need(f,a,[...FIELDS,'body']);
  if(!/^[a-z0-9-]+$/.test(slug))bad(f,'ชื่อไฟล์ใช้ได้แค่ a-z 0-9 และขีดกลาง');
  if(!D.cats.some(c=>c.slug===a.cat))bad(f,`ไม่มีหมวด ${a.cat}`);
  a.tools=a.tools.split(',').map(t=>t.trim());
  for(const t of a.tools)if(!D.tools.some(x=>x.slug===t))bad(f,`ไม่มีเครื่องมือ ${t}`);
  if(!/^\d{1,2} (ม\.ค|ก\.พ|มี\.ค|เม\.ย|พ\.ค|มิ\.ย|ก\.ค|ส\.ค|ก\.ย|ต\.ค|พ\.ย|ธ\.ค)\. 25\d\d$/.test(a.updated))bad(f,`updated ต้องเป็นแบบ 26 ธ.ค. 2569 ไม่ใช่ ${a.updated}`);
  if(!Number.isFinite(a.order=Number(a.order)))bad(f,'order ต้องเป็นตัวเลข');
  a.body.split('\n').forEach((l,i,L)=>{if(!l.startsWith('!['))return;const p=l.match(/^!\[[^\]]+\]\((\S+) =\d+x\d+\)$/);if(!p||(i&&L[i-1].trim()))bad(f,`รูปต้องอยู่บรรทัดของตัวเอง มีบรรทัดว่างนำหน้า และเขียนแบบ ![คำอธิบาย](/img/x.webp =1000x700): ${l}`);image(f,p[1])});
  return a;
});
D.arts=[...articles,...D.arts].sort((a,b)=>(a.order??99)-(b.order??99));
D.arts.forEach((a,i)=>{if(D.arts.findIndex(b=>b.slug===a.slug)!==i)bad(`content/articles/${a.slug}.md`,'slug ซ้ำกับบทความที่มีอยู่')});

const games=read('games','.json').map(([f,,text])=>{
  let g;try{g=JSON.parse(text)}catch(e){bad(f,e.message)}
  need(f,g,['name','desc','img','alt','url',...(g.read?['readText']:[])]);
  image(f,g.img);
  if((D.games||[]).some(x=>x.name===g.name))bad(f,`มีเกม ${g.name} แล้ว`);
  const s=(g.read||'').match(/^\/articles\/(.+)\/$/);
  if(s&&!D.arts.some(a=>a.slug===s[1]))bad(f,`read ชี้ไปบทความที่ไม่มี: ${g.read}`);
  return g;
});
D.games=[...(D.games||[]),...games];

const files=R(D,()=>true);
for(const f of ['site.css','site.js','favicon.svg'])files['/'+f]=fs.readFileSync(path.join(dir,f),'utf8');
const man={};
for(const [p,c] of Object.entries(files)){const fp=path.join(out,p);fs.mkdirSync(path.dirname(fp),{recursive:true});fs.writeFileSync(fp,c);man[p]=crypto.createHash('sha256').update(Buffer.from(c,'utf8')).digest('hex').slice(0,32)}
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(man,null,1));
console.log(Object.keys(files).length,'files');
