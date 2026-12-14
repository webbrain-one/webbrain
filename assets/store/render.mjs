import { chromium } from 'playwright';
import { readFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { LANGUAGES } from '../../src/chrome/src/ui/i18n.js';
import { actScene, html, dataUri } from '../webstore-explainer-2026/render.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const copy = new Map(readFileSync(root+'copy.txt','utf8').trim().split(/\n\s*\n/).map(block=>{
  const [code,...rows]=block.split('\n');
  const fields=rows.map(row=>row.split('|'));
  assert.deepEqual(fields.map(row=>row.length),[5,4,1,6,4],code);
  return [code,fields];
}));
const codes=LANGUAGES.map(({code})=>({zh:'zh_CN',pt:'pt_BR',tl:'fil'})[code]||code);
assert.deepEqual([...copy.keys()].sort(),codes.slice().sort());
const names=['01-flights','02-ask','03-models','04-workflows','05-safesocial'];
const providers=[
  ['llamacpp','llama.cpp'],['ollama','Ollama'],['lmstudio','LM Studio'],
  ['azure_openai','Azure OpenAI'],['aws_bedrock','AWS Bedrock'],['openai','OpenAI'],
  ['anthropic','Anthropic Claude'],['gemini','Google Gemini']
].map(([id,name])=>[name,'data:image/svg+xml;base64,'+readFileSync(root+'../../src/chrome/icons/providers/'+id+'.svg').toString('base64')]);

function flights(d,[prompt,search,found,entered,pause]){
  const scene=actScene();
  const replacements=[
    ['Tell the browser what to do.',d['install.showcase.act.title']],
    ['Search for the cheapest flights from Istanbul to San Francisco',prompt],
    ['WebBrain is acting','WebBrain · '+d['sp.mode.act']],
    ['Found the flight search form',found],
    ['Typed “Istanbul (IST)”',entered+' · <bdi>Istanbul (IST)</bdi>'],
    ['Typed “San Francisco (SFO)”',entered+' · <bdi>San Francisco (SFO)</bdi>'],
    ['Clicking Search…',search+'…'],['>Search<','>'+search+'<'],
    ['Pauses before anything irreversible',pause]
  ];
  for(const [source,target] of replacements){
    assert(scene.body.includes(source),source);
    scene.body=scene.body.replace(source,()=>target);
  }
  return scene;
}

function scenes(code,d){
  const [flight,[question,...points],[count],[title,body,prompt,...steps],[categories,...tags]]=copy.get(code);
  const local=code==='vi'?'Cục bộ':d['st.providers.filter.local'];
  const cloud=({hi:'क्लाउड',bn:'ক্লাউড',fa:'ابری'})[code]||d['st.providers.filter.cloud'];
  const intro=key=>`<section><h1>${d['install.'+key+'.title']}</h1><div class="sub">${d['install.'+key+'.body']}</div></section>`;
  return [
    flights(d,flight),
    {theme:'read',body:`<div class="pair">${intro('showcase.ask')}
      <article class="answer">
        <header><strong>${d['sp.mode.ask']}</strong><span>${d['sp.mode.act']}</span></header>
        <div class="question">${question}</div>
        <ul>${points.map(p=>'<li>'+p+'</li>').join('')}</ul>
        <footer dir="ltr">✦ GPT-4o</footer>
      </article></div>`},
    {theme:'provider',body:`<div class="pair"><div>${intro('showcase.model')}<b class="pill">${count}</b></div>
      <div class="providers">${providers.map(([name,icon],i)=>`<div><img width="34" height="34" src="${icon}"><bdi>${name}</bdi><small class="${i<3?'local':''}">${i<3?local:cloud}</small></div>`).join('')}</div></div>`},
    // The store still features the workflow board from b3d0e61a8 and the SafeSocial card from 6da190593^.
    {theme:'flow',body:`<header class="brand"><img width="44" height="44" src="${dataUri('assets/store-icon-128.png')}">WebBrain</header>
      <div class="pair"><section><h1>${title}</h1><div class="sub">${body}</div>
      <div class="prompt">${prompt}</div><div class="chips"><span>${d['install.chip.shot']}</span><span>${d['st.display.scheduled_tasks.label']}</span></div></section>
      <div class="board"><img src="${dataUri('assets/screenshots_v1/s6-act-search.png')}">
      <div class="steps">${steps.map((label,i)=>`<div><b>${i+1}</b>${label}</div>`).join('')}</div></div></div>`},
    {theme:'release',body:`<div class="pair"><div><b class="label">● SafeSocial</b>${intro('safesocial')}
      <div class="chips">${d['install.mock.safesocial_note'].split('·').map(s=>'<span>'+s.trim()+'</span>').join('')}</div></div>
      <article class="social"><header>SafeSocial <small>13.6 MB</small></header>
      <div class="photo"><img src="${dataUri('web/assets/webbrain-36-8-safesocial-instagram.png')}"><b>${d['install.mock.show_image']}</b></div>
      <strong>${categories}</strong><div class="chips">${tags.map(s=>'<span>'+s+'</span>').join('')}</div></article></div>`}
  ];
}

const css=readFileSync(root+'slides.css','utf8');
const browser=await chromium.launch();
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  for(const [index,code] of codes.entries()){
    if(process.argv.length>2 && !process.argv.slice(2).includes(code))continue;
    const {default:d}=await import('../../src/chrome/src/ui/locales/'+LANGUAGES[index].code+'.js');
    const dir=root+'screenshots/'+code;
    mkdirSync(dir,{recursive:true});
    const rtl=['ar','he','fa'].includes(code);
    for(const [i,scene] of scenes(code,d).entries()){
      const doc=html(scene).replace('<html>',`<html lang="${code.replace('_','-')}" dir="${rtl?'rtl':'ltr'}">`).replace('</style>',css+'</style>');
      await page.setContent(doc);
      await page.evaluate(async()=>{
        await Promise.all([...document.images].map(img=>img.decode()));
        await document.fonts.ready;
        const title=document.querySelector('h1');
        const limit=document.querySelector('.act')?90:330;
        while(title.offsetHeight>limit && parseFloat(getComputedStyle(title).fontSize)>40)
          title.style.fontSize=(parseFloat(getComputedStyle(title).fontSize)-1)+'px';
        const range=document.createRange();
        const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
        while(walker.nextNode()){
          if(!walker.currentNode.textContent.trim())continue;
          range.selectNodeContents(walker.currentNode);
          for(const r of range.getClientRects()){
            if(r.left<8||r.right>1272||r.top<6||r.bottom>794)
              throw Error('Text outside canvas: '+walker.currentNode.textContent);
          }
        }
        if(document.body.innerText.includes('undefined'))throw Error('Missing copy');
      });
      await page.screenshot({path:dir+'/'+names[i]+'.png'});
    }
    const files=names.map(name=>name+'.png');
    assert.deepEqual(readdirSync(dir).sort(),files);
    execFileSync('zip',['-0','-X','-q','../'+code+'.zip',...files],{cwd:dir});
    console.log(code);
  }
}finally{await browser.close()}
