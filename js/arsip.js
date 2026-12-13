"use strict";
{
const R='bariqpriyadi/Laprak-Bariq',BR='main';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=p=>p.split('/').map(encodeURIComponent).join('/');
const nice=s=>s.replace(/[-_]+/g,' ');
const raw=p=>`https://raw.githubusercontent.com/${R}/${BR}/${enc(p)}`;
const kb=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB';
if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js';

let groups={},cur=null,ticket=0;

function build(tree){
  const g={};
  for(const e of tree){
    if(e.type!=='blob')continue;
    const p=e.path.split('/');
    if(p.length<3||p[0].startsWith('.')||p[0].startsWith('_')||p[0]==='data')continue;
    const m=p[0],l=p[1];
    const x=(g[m]??={})[l]??={files:[],pdf:null,tex:null};
    x.files.push({path:e.path,rel:p.slice(2).join('/'),size:e.size||0});
  }
  for(const m in g)for(const l in g[m]){
    const x=g[m][l],pdfs=x.files.filter(f=>/\.pdf$/i.test(f.path)),texs=x.files.filter(f=>/\.tex$/i.test(f.path));
    x.pdf=(pdfs.find(f=>/(^|\/)(main|output)\.pdf$/i.test(f.rel))||pdfs.find(f=>!f.rel.includes('/'))||pdfs[0]||null);
    x.tex=(texs.find(f=>/^main\.tex$/i.test(f.rel))||texs.find(f=>!f.rel.includes('/'))||texs[0]||null);
  }
  return g;
}

function renderLib(){
  const q=$('q').value.trim().toLowerCase();
  const ms=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
  const html=ms.map(m=>{
    const ls=Object.keys(groups[m]).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))
      .filter(l=>!q||(nice(m)+' '+nice(l)).toLowerCase().includes(q));
    if(!ls.length)return'';
    return `<section class="mk"><h2>${esc(nice(m))} <small>${ls.length} laprak</small></h2><div class="grid">${ls.map(l=>{
      const x=groups[m][l];
      return `<button type="button" class="card" data-m="${esc(m)}" data-l="${esc(l)}"><b>${esc(nice(l))}</b><span>${x.pdf?'<i class="tag pdf">PDF</i>':''}<i class="tag">${x.files.length} file</i></span></button>`}).join('')}</div></section>`}).join('');
  $('lib').innerHTML=html||(ms.length?'<p class="muted">Tidak ada laprak yang cocok.</p>':'<p class="muted">Arsipnya masih kosong. Bariq lagi sibuk praktikum ❤️⭐</p>');
}

function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
async function getBuf(p){const r=await fetch(raw(p));if(!r.ok)throw new Error('Gagal mengambil '+p);return r.arrayBuffer()}
async function pool(items,n,fn){let i=0;const run=async()=>{while(i<items.length){const k=i++;await fn(items[k],k)}};await Promise.all(Array.from({length:Math.min(n,items.length)},run))}

async function showPdf(x,my){
  $('vBody').innerHTML='<p class="muted">Memuat PDF…</p>';
  if(!window.pdfjsLib){$('vBody').innerHTML=`<p class="note">Preview tidak bisa dimuat. Pakai tombol Unduh PDF.</p>`;return}
  const pdf=await pdfjsLib.getDocument({url:raw(x.pdf.path),isEvalSupported:false,enableXfa:false}).promise;
  if(my!==ticket)return;
  $('vBody').innerHTML='';
  const w=$('vBody').clientWidth,dpr=Math.min(window.devicePixelRatio||1,2);
  for(let i=1;i<=pdf.numPages;i++){
    if(my!==ticket)return;
    const pg=await pdf.getPage(i);
    const vp=pg.getViewport({scale:Math.min(w,900)/pg.getViewport({scale:1}).width*dpr});
    const c=document.createElement('canvas');c.className='page';c.width=vp.width;c.height=vp.height;c.style.maxWidth='900px';
    c.setAttribute('aria-label',`Halaman ${i} dari ${pdf.numPages}`);
    $('vBody').append(c);
    await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
  }
}

async function showTex(x,my){
  const list=`<ul class="files">${x.files.map(f=>`<li>${esc(f.rel)} · ${kb(f.size)}</li>`).join('')}</ul>`;
  $('vBody').innerHTML=`<div class="note">Belum ada PDF untuk laprak ini, jadi yang ditampilkan source LaTeX-nya. Unduh ZIP lalu upload ke Overleaf untuk meng-compile.</div>${list}<p class="muted">Memuat…</p>`;
  if(!x.tex){$('vBody').lastElementChild.remove();return}
  const t=new TextDecoder().decode(await getBuf(x.tex.path));
  if(my!==ticket)return;
  $('vBody').lastElementChild.outerHTML=`<p><b>${esc(x.tex.rel)}</b></p><pre></pre>`;
  $('vBody').querySelector('pre').textContent=t;
}

function open(m,l,push){
  const x=groups[m]?.[l];if(!x)return close(false);
  cur={m,l,x};const my=++ticket;
  $('home').hidden=true;$('view').hidden=false;
  $('vMk').textContent=nice(m);$('vLp').textContent=nice(l);
  document.title=`${nice(l)} · ${nice(m)} · PUSAT LAPRAK BARIQ ⚡`;
  $('dlPdf').hidden=!x.pdf;
  $('gh').href=`https://github.com/${R}/tree/${BR}/${enc(m+'/'+l)}`;
  if(push)history.pushState(null,'','?l='+encodeURIComponent(m+'/'+l));
  scrollTo(0,0);
  (x.pdf?showPdf(x,my):showTex(x,my)).catch(e=>{if(my===ticket)$('vBody').innerHTML=`<p class="err">Gagal memuat: ${esc(e.message)}</p>`});
}
function close(push){
  ticket++;cur=null;$('view').hidden=true;$('home').hidden=false;$('vBody').innerHTML='';
  document.title='PUSAT LAPRAK BARIQ ⚡';
  if(push)history.pushState(null,'',location.pathname);
}
function route(){
  const v=new URLSearchParams(location.search).get('l');
  if(v){const [m,...rest]=v.split('/');open(m,rest.join('/'),false)}else close(false);
}

async function withBtn(btn,fn){
  const t=btn.textContent;btn.disabled=true;
  try{await fn(s=>btn.textContent=s)}catch(e){btn.textContent='Gagal, coba lagi';setTimeout(()=>btn.textContent=t,2500);btn.disabled=false;return}
  btn.textContent=t;btn.disabled=false;
}

$('lib').addEventListener('click',e=>{const c=e.target.closest('.card');if(c)open(c.dataset.m,c.dataset.l,true)});
$('q').addEventListener('input',renderLib);
$('back').addEventListener('click',()=>close(true));
addEventListener('popstate',route);
$('dlPdf').addEventListener('click',()=>{const {l,x}=cur;withBtn($('dlPdf'),async s=>{s('Mengunduh…');save(new Blob([await getBuf(x.pdf.path)],{type:'application/pdf'}),`${l}.pdf`)})});
$('dlZip').addEventListener('click',()=>{const {m,l,x}=cur;withBtn($('dlZip'),async s=>{
  const z=new JSZip();let n=0;
  await pool(x.files,4,async f=>{z.file(f.rel,await getBuf(f.path));s(`Mengunduh ${++n}/${x.files.length}`)});
  s('Membuat ZIP…');save(await z.generateAsync({type:'blob'}),`${m}-${l}.zip`);
})});
$('copy').addEventListener('click',async()=>{
  const url=location.origin+location.pathname+'?l='+encodeURIComponent(cur.m+'/'+cur.l);
  try{await navigator.clipboard.writeText(url);$('copy').textContent='Tersalin ✓'}
  catch{window.prompt?.('Salin link ini:',url)}
  setTimeout(()=>$('copy').textContent='Salin link',2000);
});

fetch(raw('data/harian.json')).then(r=>r.ok?r.json():null).then(d=>{const h=d?.riwayat?.[0];if(!h)return;$('fTeks').textContent=h.fakta;$('fHari').textContent=`· hari ke-${h.hari_ke}`;$('fakta').hidden=false}).catch(()=>{});

(async()=>{
  try{
    const r=await fetch(`https://api.github.com/repos/${R}/git/trees/${BR}?recursive=1`,{headers:{Accept:'application/vnd.github+json'}});
    if(!r.ok)throw new Error(r.status===403||r.status===429?'batas akses GitHub tercapai, coba lagi beberapa menit lagi.':'HTTP '+r.status);
    groups=build((await r.json()).tree);
    renderLib();route();
    const nm=Object.values(groups).filter(o=>Object.keys(o).length).length,nl=Object.values(groups).reduce((a,o)=>a+Object.keys(o).length,0);
$('stat').textContent=nl?`${nl} laprak · ${nm} mata kuliah · dan masih bertambah ❤️⭐`:'';
  }catch(e){$('lib').innerHTML=`<p class="err">Gagal memuat arsip: ${esc(e.message)}</p>`}
})();
}
