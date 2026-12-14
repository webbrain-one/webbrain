import { buildPlatforms } from "./platforms.mjs";
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
import {LANGUAGES} from '../../src/chrome/src/ui/i18n.js';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

const root=fileURLToPath(new URL('.',import.meta.url));
const rows=LANGUAGES.map(({code,label,englishLabel})=>{
  const locale=({zh:'zh_CN',pt:'pt_BR',tl:'fil'})[code]||code;
  const text=readFileSync(root+'../chrome-store-descriptions/'+locale+'.txt','utf8').trim();
  const files=readdirSync(root+'screenshots/'+locale).sort();
  assert.equal(files.length,5);
  return [locale,englishLabel,label,text,files];
}).sort((a,b)=>a[1].localeCompare(b[1],'en'));

// A local script works when the browser blocks fetch() between file URLs.
writeFileSync(root+'descriptions.js','const rows = '+JSON.stringify(rows,null,2)+';\n');
execFileSync('python3',['-c',`
import json,sys,zipfile
with zipfile.ZipFile('WebBrain-23-descriptions.zip','w') as z:
    for code,name,_,text,_ in json.load(sys.stdin):
        z.writestr(zipfile.ZipInfo(name+' ('+code+').txt'),text,compress_type=zipfile.ZIP_DEFLATED)
`],{cwd:root,input:JSON.stringify(rows)});
await buildPlatforms(rows);
