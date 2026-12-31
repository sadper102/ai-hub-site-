// Renders the site locally with the same renderer used for the Cloudflare deploy
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=__dirname, out=process.argv[2]||path.join(dir,'dist');
eval(fs.readFileSync(path.join(dir,'render.js'),'utf8')+';global.R=R');
const D=JSON.parse(fs.readFileSync(path.join(dir,'data.json'),'utf8'));
D.gamePage=JSON.parse(fs.readFileSync(path.join(dir,'games.json'),'utf8')); // หน้า /games/
const files=R(D,()=>true);
for(const f of ['site.css','site.js','favicon.svg'])files['/'+f]=fs.readFileSync(path.join(dir,f),'utf8');
const man={};
for(const [p,c] of Object.entries(files)){const fp=path.join(out,p);fs.mkdirSync(path.dirname(fp),{recursive:true});fs.writeFileSync(fp,c);man[p]=crypto.createHash('sha256').update(Buffer.from(c,'utf8')).digest('hex').slice(0,32)}
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(man,null,1));
console.log(Object.keys(files).length,'files');
