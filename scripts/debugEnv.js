const fs = require('fs');
const path = require('path');
const p = path.resolve(__dirname, '../.env.local');
console.log('Reading', p);
const src = fs.readFileSync(p, 'utf8');
console.log('RAW_START');
console.log(src);
console.log('RAW_END');
const out = {};
src.split(/\r?\n/).forEach((line, idx) => {
  console.log(idx+1, JSON.stringify(line));
  if(!line) return;
  const t = line.trim();
  if(!t || t.startsWith('#')) return;
  const i = t.indexOf('=');
  if(i>-1){
    const k = t.slice(0,i).trim();
    let v = t.slice(i+1);
    if(v.startsWith('"') && v.endsWith('"')) v = v.slice(1,-1);
    out[k]=v;
  }
});
console.log('PARSED', out);
