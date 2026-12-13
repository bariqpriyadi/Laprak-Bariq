"use strict";
// Tolak ditampilkan di dalam frame situs lain (anti-clickjacking)
if(window.top!==window.self){document.documentElement.innerHTML='';throw new Error('framed')}
{
const $=id=>document.getElementById(id);
const JUNK=/\.(aux|log|out|toc|lof|lot|fls|fdb_latexmk|synctex\.gz|synctex|bbl|blg|bcf|run\.xml|nav|snm|vrb|xdv|dvi)$/i;
const SKIP=/(^|\/)(__MACOSX|\.DS_Store|Thumbs\.db|\.git)(\/|$)/;
let files=[],groups={},branchNow='main';
const QUIPS=['Bariq sangat senang mengerjakan laprak ❤️⭐ (katanya sih)','Laprak: karena tidur itu overrated ❤️⭐','Deadline 23.59, mulai ngerjain 23.00. Profesional ❤️⭐','Data nggak sesuai teori? Tenang, namanya juga galat ❤️⭐','Satu laprak selesai, sepuluh laprak menunggu ❤️⭐','Asisten praktikum pasti terharu baca laprak ini ❤️⭐','Hidup Bariq: praktikum, laprak, revisi, ulangi ❤️⭐'];
const DONE=['Satu laprak beres. Bariq makin bahagia ❤️⭐ (bohong)','Mantap, tinggal nunggu revisi dari asisten ❤️⭐','Contribution hijau +1, kewarasan −1 ❤️⭐','Laprak terkirim. Saatnya tidur… eh, masih ada laprak lain ❤️⭐'];
$('quip').textContent=QUIPS[Math.floor(Math.random()*QUIPS.length)];

// Path file harus relatif dan tidak boleh keluar dari folder laprak
const safePath=p=>!!p&&!p.startsWith('/')&&!p.includes('\\')&&!/[\u0000-\u001f]/.test(p)&&p.split('/').every(s=>s&&s!=='.'&&s!=='..');
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
if(store.get('lp_token')){$('token').value=store.get('lp_token');$('remember').checked=true}
if(store.get('lp_repo'))$('repo').value=store.get('lp_repo');
if(!$('token').value)$('acct').open=true;

const kb=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.trim().replace(/\s+/g,'-').replace(/[^\p{L}\p{N}._-]/gu,'').replace(/-+/g,'-').replace(/^[-.]+|[-.]+$/g,'');
const nice=s=>s.replace(/[-_]+/g,' ');
const enc=p=>p.split('/').map(encodeURIComponent).join('/');
const log=(t,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.textContent=t;$('log').append(d);$('log').scrollTop=1e9};
const isJunk=p=>$('junk').checked&&JUNK.test(p);
const keep=()=>files.filter(f=>!isJunk(f.path));
const repoName=()=>$('repo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,'').replace(/\/+$/,'');
const mkVal=()=>slug($('mk').value==='__new'?$('mkNew').value:$('mk').value);
const lpVal=()=>slug($('lp').value);

async function gh(path,opt={}){
  const token=$('token').value.trim();
  const h={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
  if(token)h.Authorization='Bearer '+token;
  if(opt.body)h['Content-Type']='application/json';
  const r=await fetch('https://api.github.com'+path,{method:opt.method||'GET',headers:h,body:opt.body?JSON.stringify(opt.body):undefined});
  const t=await r.text();let j={};try{j=t?JSON.parse(t):{}}catch{}
  if(!r.ok){const e=new Error(j.message||('HTTP '+r.status));e.status=r.status;throw e}
  return j;
}

function update(){
  const k=keep();
  $('files').innerHTML=files.length?`<b>${k.length} file akan di-push</b>${files.length>k.length?` <span class="muted">(${files.length-k.length} diabaikan)</span>`:''}<ul id="list">${files.map(f=>`<li class="${isJunk(f.path)?'junk':''}"><span>${esc(f.path)}</span><span>${kb(f.data.length)}</span></li>`).join('')}</ul>`:'';
  const m=mkVal(),l=lpVal();
  $('path').textContent=m&&l?`Disimpan di: ${m}/${l}/`:'';
  $('msg').placeholder=m&&l?`${nice(l)} (${nice(m)})`:'Otomatis diisi';
  $('go').disabled=!(k.length&&m&&l);
}

async function load(list){
  files=[];$('log').textContent='';
  for(const f of list){
    if(/\.zip$/i.test(f.name)){
      const z=await JSZip.loadAsync(f);const out=[];
      for(const [p,e] of Object.entries(z.files)){if(!e.dir&&!SKIP.test(p)&&safePath(p))out.push({path:p,data:await e.async('uint8array')})}
      const tops=new Set(out.map(x=>x.path.split('/')[0]));
      if(tops.size===1&&out.every(x=>x.path.includes('/')))out.forEach(x=>x.path=x.path.slice(x.path.indexOf('/')+1));
      files.push(...out);
      if(!$('lp').value)$('lp').value=f.name.replace(/\.zip$/i,'').replace(/[-_]+/g,' ').trim();
    }else if(!SKIP.test(f.name)){
      if(safePath(f.name))files.push({path:f.name,data:new Uint8Array(await f.arrayBuffer())});
    }
  }
  files.sort((a,b)=>a.path.localeCompare(b.path));
  update();
}

function fillMk(){
  const cur=$('mk').value,last=store.get('lp_mk');
  const ms=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
  $('mk').innerHTML='<option value="">Pilih mata kuliah</option>'+ms.map(m=>`<option value="${esc(m)}">${esc(nice(m))}</option>`).join('')+'<option value="__new">+ Mata kuliah baru…</option>';
  const want=cur||last||'';
  if([...$('mk').options].some(o=>o.value===want))$('mk').value=want;
  else if(!ms.length)$('mk').value='__new';
  $('mkNew').hidden=$('mk').value!=='__new';
  update();
}

function renderLib(){
  const R=repoName();
  const ms=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
  if(!ms.length){$('lib').innerHTML='<p class="muted">Belum ada laprak. Nikmati masa tenang ini selagi bisa ❤️⭐</p>';return}
  $('lib').innerHTML=ms.map(m=>{
    const ls=Object.keys(groups[m]).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
    return `<details open><summary><b>${esc(nice(m))}</b><span>${ls.length} laprak</span></summary><ul>${ls.map(l=>{
      const x=groups[m][l],base=`https://github.com/${enc(R)}`;
      return `<li><span>${esc(nice(l))}<small>${x.n} file</small></span><span class="acts"><a href="./?l=${encodeURIComponent(m+'/'+l)}" target="_blank" rel="noopener">Preview</a><a href="${base}/tree/${enc(branchNow)}/${enc(m+'/'+l)}" target="_blank" rel="noopener">Lihat</a><button type="button" class="sm" data-m="${esc(m)}" data-l="${esc(l)}">Perbarui</button></span></li>`}).join('')||'<li class="muted">Belum ada laprak di sini</li>'}</ul></details>`}).join('');
}

async function loadLib(){
  const R=repoName();
  if(!/^[\w.-]+\/[\w.-]+$/.test(R)){$('lib').innerHTML='<p class="err">Format repo harus pemilik/nama.</p>';return}
  $('lib').innerHTML='<p class="muted">Memuat…</p>';
  try{
    const info=await gh(`/repos/${R}`);
    branchNow=$('branch').value.trim()||info.default_branch;
    let t;
    try{t=await gh(`/repos/${R}/git/trees/${enc(branchNow)}?recursive=1`)}
    catch(e){if(e.status===409||e.status===404)t={tree:[]};else throw e}
    const g={};
    for(const e of t.tree){
      if(e.type!=='blob')continue;
      const p=e.path.split('/');
      if(p.length<2||p[0].startsWith('.')||p[0].startsWith('_')||p[0]==='data')continue;
      const m=p[0];g[m]??={};
      if(p.length>=3){const x=g[m][p[1]]??={n:0,pdf:null};x.n++;if(!x.pdf&&/\.pdf$/i.test(e.path))x.pdf=e.path}
    }
    groups=g;renderLib();fillMk();
    const nm=Object.values(groups).filter(o=>Object.keys(o).length).length,nl=Object.values(groups).reduce((a,o)=>a+Object.keys(o).length,0);
$('stat').textContent=nl?`${nl} laprak · ${nm} mata kuliah · dan masih bertambah ❤️⭐`:'';
  }catch(e){$('lib').innerHTML=`<p class="err">Gagal memuat: ${esc(e.status===404?'repo tidak ditemukan (atau token tidak punya akses).':e.message)}</p>`}
}

async function checkAcct(){
  const token=$('token').value.trim();
  if(!token){$('acctState').textContent='belum terhubung';return}
  try{const u=await gh('/user');$('acctState').textContent='terhubung: '+u.login}
  catch{$('acctState').textContent='token tidak valid'}
}

function b64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
async function pool(items,n,fn){let i=0;const run=async()=>{while(i<items.length){const k=i++;await fn(items[k],k)}};await Promise.all(Array.from({length:Math.min(n,items.length)},run))}

async function push(){
  const token=$('token').value.trim(),R=repoName();
  if(!token){$('acct').open=true;$('token').focus();log('Isi token GitHub dulu.','err');return}
  if(!/^[\w.-]+\/[\w.-]+$/.test(R)){log('Format repo harus pemilik/nama.','err');return}
  const m=mkVal(),l=lpVal();
  if(!m||!l){log('Isi mata kuliah dan nama laprak dulu.','err');return}
  store.set('lp_token',$('remember').checked?token:null);store.set('lp_repo',R);store.set('lp_mk',m);
  const pre=`${m}/${l}/`;
  const msg=$('msg').value.trim()||`${nice(l)} (${nice(m)})`;
  const k=keep();
  $('go').disabled=true;$('log').textContent='';
  try{
    log('Membaca repo…');
    const repo=await gh(`/repos/${R}`);
    const branch=$('branch').value.trim()||repo.default_branch;
    if(branch!==repo.default_branch)log(`Catatan: branch default repo ini "${repo.default_branch}". Commit di "${branch}" baru dihitung kontribusi setelah di-merge.`);
    let head;
    try{head=await gh(`/repos/${R}/git/ref/heads/${branch}`)}
    catch(e){
      if(e.status===409){
        log('Repo masih kosong, membuat commit pertama (README)…');
        await gh(`/repos/${R}/contents/README.md`,{method:'PUT',body:{message:'Inisialisasi repo',branch,content:b64(new TextEncoder().encode(`# ${repo.name}\n\nKumpulan laporan praktikum.\n`))}});
        head=await gh(`/repos/${R}/git/ref/heads/${branch}`);
      }else if(e.status===404)throw new Error(`Branch "${branch}" tidak ditemukan.`);
      else throw e;
    }
    const parent=head.object.sha;
    const base=(await gh(`/repos/${R}/git/commits/${parent}`)).tree.sha;
    const items=new Array(k.length);let done=0;
    await pool(k,4,async(f,i)=>{
      const b=await gh(`/repos/${R}/git/blobs`,{method:'POST',body:{content:b64(f.data),encoding:'base64'}});
      items[i]={path:pre+f.path,mode:'100644',type:'blob',sha:b.sha};
      log(`Upload ${++done}/${k.length}: ${f.path}`);
    });
    if($('sync').checked){
      const t=await gh(`/repos/${R}/git/trees/${base}?recursive=1`);
      const now=new Set(items.map(x=>x.path));
      for(const e of t.tree)if(e.type==='blob'&&e.path.startsWith(pre)&&!now.has(e.path)){items.push({path:e.path,mode:e.mode,type:'blob',sha:null});log('Hapus: '+e.path)}
    }
    const tree=await gh(`/repos/${R}/git/trees`,{method:'POST',body:{base_tree:base,tree:items}});
    if(tree.sha===base){log('Tidak ada perubahan, isi repo sudah sama. Tidak ada commit baru.','ok');return}
    const c=await gh(`/repos/${R}/git/commits`,{method:'POST',body:{message:msg,tree:tree.sha,parents:[parent]}});
    await gh(`/repos/${R}/git/refs/heads/${branch}`,{method:'PATCH',body:{sha:c.sha}});
    log(`Berhasil! Tersimpan di ${pre} (commit ${c.sha.slice(0,7)}).`,'ok');
    log(DONE[Math.floor(Math.random()*DONE.length)]);
    const a=document.createElement('a');a.href=c.html_url||`https://github.com/${R}/commit/${c.sha}`;a.target='_blank';a.rel='noopener';a.textContent='Lihat commit di GitHub →';
    $('log').append(a);
    files=[];$('lp').value='';$('msg').value='';
    await loadLib();
  }catch(e){
    const m=e.status===401?'Token tidak valid atau sudah kedaluwarsa.':e.status===403||e.status===404?'Token tidak punya akses tulis ke repo ini (cek izin Contents: Read and write).':e.message;
    log('Gagal: '+m,'err');
  }finally{update()}
}

const drop=$('drop');
drop.addEventListener('click',()=>$('pick').click());
drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('pick').click()}});
['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));
['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('over')}));
drop.addEventListener('drop',e=>load([...e.dataTransfer.files]).catch(err=>log('Gagal membaca file: '+err.message,'err')));
$('pick').addEventListener('change',e=>{load([...e.target.files]).catch(err=>log('Gagal membaca file: '+err.message,'err'));e.target.value=''});
$('mk').addEventListener('change',()=>{$('mkNew').hidden=$('mk').value!=='__new';if(!$('mkNew').hidden)$('mkNew').focus();update()});
['mkNew','lp','junk'].forEach(id=>$(id).addEventListener('input',update));
$('token').addEventListener('change',()=>{checkAcct();loadLib()});
$('repo').addEventListener('change',loadLib);
$('branch').addEventListener('change',loadLib);
$('reload').addEventListener('click',loadLib);
$('go').addEventListener('click',push);
$('lib').addEventListener('click',e=>{
  const b=e.target.closest('button[data-m]');if(!b)return;
  $('mk').value=b.dataset.m;$('mkNew').hidden=true;$('lp').value=b.dataset.l;update();
  drop.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
  log(`Siap memperbarui "${nice(b.dataset.l)}". Pilih zip versi terbarunya.`);
});

checkAcct();loadLib();
}
