const {initializeApp,getAuth,si,su,fp,onAuthStateChanged,signOut,initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,fsSetDoc,fsGetDoc,fsGetDocs,getDocFromCache,getDocsFromCache,deleteDoc,collection,query,orderBy,where,limit} = window.__FB;
const firebaseConfig={
  apiKey:"AIzaSyDK4s6dw-Rm_pK1zEABEbSbTz7_5gPk_4k",
  authDomain:"ngs-bt.firebaseapp.com",
  projectId:"ngs-bt",
  storageBucket:"ngs-bt.firebasestorage.app",
  messagingSenderId:"1087138498515",
  appId:"1:1087138498515:web:366cf3dbefd2ddbcadd126",
  measurementId:"G-5J86PEPJKJ"
};
const ADMIN_UID='awJRagh6wWhjEkpfyu6qbedWEUG3';
const isAdmin=()=>(U?.uid===ADMIN_UID);
const canManageCls=()=>isAdmin();
const canManageAny=()=>isAdmin();
let MY={};const BADK=new Set(); // MY = this student's OWN Groq key (every student has to add one; there is no shared class key any more)
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache({cacheSizeBytes:64*1024*1024,tabManager:persistentMultipleTabManager()})});
// ---------- OFFLINE-AWARE FIRESTORE ----------
// Firestore keeps a local copy of everything already read. When the phone has no connection we answer from that copy straight away
// (the SDK itself waits ~10 s to notice it is offline), and writes never block the screen: they are saved locally at once and
// synced when the connection is back.
const OFFLINE=()=>navigator.onLine===false;
const SLOWMS=8000,SLOW={};
const fsRead=(live,cache)=>{
  if(OFFLINE())return cache();
  const p=live();
  let tid=0;
  return Promise.race([p.finally(()=>clearTimeout(tid)),new Promise(r=>{tid=setTimeout(()=>r(SLOW),SLOWMS)})]).then(r=>r!==SLOW?r:cache().then(c=>((c.exists?c.exists():!c.empty)?c:p),()=>p));
};
const getDoc=r=>fsRead(()=>fsGetDoc(r),()=>getDocFromCache(r));
const getDocs=q=>fsRead(()=>fsGetDocs(q),()=>getDocsFromCache(q));
const setDoc=(...a)=>{
  const p=fsSetDoc(...a);
  if(OFFLINE()){p.catch(()=>{});return Promise.resolve()}
  let tid=0,done=false;
  p.then(()=>{done=true;clearTimeout(tid)},()=>{done=true;clearTimeout(tid)});
  return Promise.race([
    p,
    new Promise(r=>{tid=setTimeout(()=>{if(!done)p.catch(()=>{});r()},3000)})
  ]);
};
const lsGet=(k,d='')=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};
const _libP={};
const loadLib=(url,check)=>check()?Promise.resolve():(_libP[url]||(_libP[url]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=url;s.onload=()=>check()?ok():(delete _libP[url],no(new Error('Library unavailable')));s.onerror=()=>{delete _libP[url];no(new Error('Failed to load '+url))};document.head.appendChild(s)})));
const PDFJS_URL='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_WORKER='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const MAMMOTH_URL='https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
async function ensurePdfJs(){await loadLib(PDFJS_URL,()=>!!window.pdfjsLib);window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_WORKER;return window.pdfjsLib}
async function ensureMammoth(){await loadLib(MAMMOTH_URL,()=>!!window.mammoth);return window.mammoth}

const S=[ // order: language first, then the sciences, then the social subjects, English last
  ["khm","ភាសាខ្មែរ","Khmer","fa-book-open","#ef4444"],
  ["math","គណិតវិទ្យា","Math","fa-square-root-variable","#3b82f6"],
  ["phys","រូបវិទ្យា","Physics","fa-atom","#8b5cf6"],
  ["chem","គីមីវិទ្យា","Chemistry","fa-flask","#10b981"],
  ["bio","ជីវវិទ្យា","Biology","fa-dna","#22c55e"],
  ["earth","ផែនដីវិទ្យា","Earth Science","fa-mountain","#f97316"],
  ["hist","ប្រវត្តិវិទ្យា","History","fa-landmark","#a78bfa"],
  ["geo","ភូមិវិទ្យា","Geography","fa-earth-asia","#06b6d4"],
  ["civ","សីលធម៌ពលរដ្ឋ","Civics & Morality","fa-scale-balanced","#f59e0b"]
];
const SCI=new Set(['math','phys','chem','bio']);
const T=[
  ["files","ឯកសារ","Files","fa-folder-open"],
  ["mist","កំហុស","Mistakes","fa-book-bookmark"],
  ["form","រូបមន្ត","Formulas","fa-compass-drafting"],
  ["terms","ពាក្យគន្លឹះ","Key terms","fa-key"],
  ["notes","កំណត់ត្រា","Notes","fa-note-sticky"],
  ["hw","កិច្ចការ","Tasks","fa-list-check"],
  ["ai","គ្រូ AI","AI Tutor","fa-wand-magic-sparkles"],
  ["quiz","សំណួរ","Quiz","fa-circle-question"],
  ["graph","ក្រាប","Graph","fa-chart-line"],
  ["cards","ប័ណ្ណចងចាំ","Cards","fa-clone"]
];

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toLocaleDateString('en-CA');
const toast=m=>{const t=$('#toast');toast.p=0;const msg=typeof isEN=='function'&&isEN()&&typeof trE=='function'?trE(String(m??'')):String(m??'');t.textContent=msg;t.classList.remove('hide');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.add('hide'),2700)};
const toastL=(m,ms=8000)=>{toast(m);clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').classList.add('hide'),ms)}; // a message the student must really read
const subj=k=>S.find(x=>x[0]==k);
let U,D={},view='dash',tab='files',chat={},Q,streakN=1,ME={},TM=null,IMGS=[],MEMIMG={},RAIN=null;
const A={};
// ---------- CLASS (ថ្នាក់រៀន): matching ignores case and any spaces, e.g. "12ngs-b " == "12NGS-B" ----------
const normCls=s=>String(s||'').normalize('NFKC').replace(/[‐-―−]/g,'-').replace(/[\s​-‍﻿]+/g,'').toUpperCase();
const CLS=()=>normCls(ME.profile&&ME.profile.cls);
const LEGACY_CLS='12NGS-B'; // notices & practice items created before multi-class split belong strictly to 12NGS-B
const activeCls=()=>CLS()||(isAdmin()?LEGACY_CLS:'');
const itemCls=d=>normCls(d?.cls||LEGACY_CLS);
const noticeDocId=c=>{const x=normCls(c)||LEGACY_CLS;return x===LEGACY_CLS?'notices':'notices_'+x};
const prIdxDocId=()=>'practiceIndex';
const sd=k=>D[k]||(D[k]={notes:'',hw:[],files:[],scores:[],lang:'km'});
const hwArch=d=>{const l=d.hw||[];if(!l.some(h=>h.done))return false;d.hwOld=[...(d.hwOld||[]),...l.filter(h=>h.done).map(h=>{const r={...h};delete r.done;return r})];d.hw=l.filter(h=>!h.done);return true}; // the 'finished' state was removed: tasks finished earlier are kept here, out of sight
const sanitizeMistPairs=d=>{if(d&&Array.isArray(d.mist))d.mist.forEach(m=>{if(m?.z?.ty=='match'&&Array.isArray(m.z.pairs)&&m.z.pairs.some(Array.isArray))m.z={...m.z,pairs:m.z.pairs.map(p=>Array.isArray(p)?{l:p[0],r:p[1]}:p)}});return d};
const save=k=>!U?Promise.resolve():setDoc(doc(db,'users',U.uid,'subjects',k),sanitizeMistPairs(sd(k))).catch(e=>toast('រក្សាទុកមិនបាន៖ '+(e?.code||'')));
// Some models copy the template of the prompt and answer "<front: …>" / "<back: …>": strip those brackets and labels. Thai/Lao letters mean the model drifted into the wrong language.
const unang=x=>{let t=String(x??'').trim(),had=false;t=t.replace(/^<\s*(?:front|back|question|option|answer|why|explanation|term)\s*[:：]\s*/i,()=>(had=true,''));t=t.replace(/^<([^<>]*)>$/,'$1');if(had)t=t.replace(/>\s*$/,'');return t.trim()};
const LANGX=/[\u0400-\u052F\u0590-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u109F\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFB50-\uFDFF\uFE70-\uFEFF]/; // Arabic, Hebrew, Cyrillic, Indic, Thai, Lao, Myanmar, Japanese, Chinese, Korean letters
const wrongLang=x=>LANGX.test(String(x||''));
const noTH=x=>String(x??'').replace(new RegExp(LANGX.source,'g'),'');const MAXIMG=3; // Thai/Lao/Chinese letters never belong in this app: models sometimes slip into them when they read Khmer (e.g. \u6D53\u5EA6 inside a Khmer sentence); MAXIMG = photos per AI message (the free vision model on Groq takes 3)
const txtRef=(k,id)=>doc(db,'users',U.uid,'subjects',k,'texts',id);

// IndexedDB for local files
const idb=new Promise(r=>{const q=indexedDB.open('studyhub',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result)});
const idbPut=async(k,v)=>(await idb).transaction('f','readwrite').objectStore('f').put(v,k);
const idbDel=async k=>(await idb).transaction('f','readwrite').objectStore('f').delete(k);
const idbGet=async k=>{const d=await idb;return new Promise(r=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()})};

// ---------- AUTH ----------
let mode='in',WANT_PR=false;
const am=t=>{const e=$('#amsg');e.textContent=t;e.classList.remove('hide')};
$('#bmode').onclick=()=>{mode=mode=='in'?'up':'in';$('#bgo').textContent=mode=='in'?'ចូលគណនី':'បង្កើតគណនី';$('#bmode').textContent=mode=='in'?'បង្កើតគណនីថ្មី':'ខ្ញុំមានគណនីរួចហើយ'};
if($('#bgpr'))$('#bgpr').onclick=()=>openPracticeHub();
$('#bgo').onclick=async()=>{try{await (mode=='in'?si:su)(auth,$('#em').value.trim(),$('#pw').value)}catch(e){am((e.code||e.message).replace('auth/','').replace(/-/g,' '))}};
$('#bforgot').onclick=async()=>{try{await fp(auth,$('#em').value.trim());am('បានផ្ញើអ៊ីមែលកំណត់ពាក្យសម្ងាត់ឡើងវិញ។ សូមពិនិត្យប្រអប់សំបុត្រ។')}catch(e){am('សូមវាយអ៊ីមែលរបស់អ្នកជាមុនសិន។')}};
$('#out').onclick=()=>signOut(auth);
const side=o=>{$('#side').classList.toggle('-translate-x-full',!o);$('#ov').classList.toggle('hide',!o)};
$('#burger').onclick=()=>side(true);$('#ov').onclick=()=>side(false);
$('#mprof').onclick=()=>go('profile');

async function streak(){
  if(!U)return 1;
  const r=doc(db,'users',U.uid);
  let s={};
  try{s=(await getDoc(r)).data()||{}}catch(e){s={}}
  const t=today(),y=new Date(Date.now()-864e5).toLocaleDateString('en-CA');
  if(s.last!==t){s.streak=s.last===y?(s.streak||0)+1:1;s.best=Math.max(s.best||0,s.streak);s.last=t;await setDoc(r,s,{merge:true}).catch(()=>{})}
  ME=s;return s.streak||1;
}
async function checkShareInbox(){
  try{
    const p=await idbGet('_share_inbox');
    if(location.search.includes('shared=1')){try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}}
    if(!p||Date.now()-(p.ts||0)>6e5)return;
    await idbDel('_share_inbox');
    openShareModal(p);
  }catch(e){}
}
function openShareModal(p){
  let m=$('#share-m');if(m)m.remove();
  m=document.createElement('div');m.id='share-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  const en=uiLang()=='en',fs=Array.isArray(p.files)?p.files:[],txt=[p.title,p.text,p.url].filter(Boolean).join('\n').trim();
  const hasImg=fs.some(f=>/^image\//.test(f.type||''));
  m.innerHTML=`<div class="glass w-full max-w-md p-4 space-y-3">
    <div class="flex items-center justify-between"><h3 class="font-bold text-sm text-sky-300"><i class="fa-solid fa-share-from-square mr-1.5"></i>${en?'Shared to NGS-HUB':'បានចែករំលែកមក NGS-HUB'}</h3><button data-sa="close" class="ib">✕</button></div>
    <div class="glass-soft p-2.5 text-xs text-slate-300 space-y-1">
      ${fs.length?`<p>📎 ${fs.map(f=>esc(f.name)).join(', ')}</p>`:''}
      ${txt?`<p class="line-clamp-3 break-words">${esc(txt.slice(0,220))}</p>`:''}
    </div>
    <label class="block text-xs text-slate-400">${en?'Choose subject':'ជ្រើសមុខវិជ្ជា'}<select id="sh-subj" class="inp mt-1">${S.map(s=>`<option value="${s[0]}">${en?s[2]:s[1]}</option>`).join('')}</select></label>
    <div class="grid grid-cols-2 gap-2">
      <button data-sa="ai" class="btn text-xs"><i class="fa-solid fa-wand-magic-sparkles"></i>${en?'Ask AI Tutor':'សួរគ្រូ AI'}</button>
      <button data-sa="files" class="btn btn-sec text-xs"><i class="fa-solid fa-folder-open text-blue-400"></i>${en?'Save to Files':'ទុកក្នុងឯកសារ'}</button>
      <button data-sa="hw" class="btn btn-sec text-xs"><i class="fa-solid fa-list-check text-orange-400"></i>${en?'Add Homework':'បន្ថែមកិច្ចការ'}</button>
    </div>
  </div>`;
  m.onclick=async e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-sa]');if(!b)return;
    const act=b.dataset.sa,k=m.querySelector('#sh-subj')?.value||'math';
    if(act=='close'){m.remove();return}
    m.remove();
    const realFiles=fs.map(f=>f.blob instanceof File?f.blob:new File([f.blob],f.name||'shared',{type:f.type||'application/octet-stream'}));
    if(act=='ai'){
      view=k;tab='ai';nav();render();
      const imgs=realFiles.filter(f=>/^image\//.test(f.type));
      if(imgs.length)await addImgs(imgs);
      const docF=realFiles.find(f=>!/^image\//.test(f.type));
      if(docF){const t=(await extract(docF)).trim();if(t.length>=10){ATT={name:docF.name,t:t.slice(0,12000)};if($('#pan'))$('#pan').textContent=docF.name;$('#pa')?.classList.remove('hide')}}
      if(txt&&$('#ci'))$('#ci').value=txt;
      toast(en?'Ready in AI Tutor ✓':'បានផ្ញើទៅគ្រូ AI រួចរាល់ ✓');
    }else if(act=='files'){
      const d=sd(k);
      for(const f of realFiles){
        const id=NID();
        if(/\.(txt|md|json)$/i.test(f.name)){const t=(await f.text()).trim().slice(0,200000);await idbPut(id,f);if(t)await setDoc(txtRef(k,id),{t});d.files.push({id,name:f.name,tag:'មេរៀន',d:today(),n:t.length})}
        else{await idbPut(id,f);d.files.push({id,name:f.name,tag:'មេរៀន',d:today(),n:1,pend:true})}
        syncFile(k,id);
      }
      if(!realFiles.length&&txt){
        const id=NID(),nm='Shared '+today()+'.md',f=new File([txt],nm,{type:'text/markdown'});
        await idbPut(id,f);await setDoc(txtRef(k,id),{t:txt.slice(0,200000)});d.files.push({id,name:nm,tag:'មេរៀន',d:today(),n:txt.length});syncFile(k,id);
      }
      await save(k);view=k;tab='files';nav();render();toast(en?'Saved to Files ✓':'បានរក្សាទុកក្នុងឯកសារ ✓');
    }else if(act=='hw'){
      const d=sd(k),pics=[];
      for(const f of realFiles.filter(x=>/^image\//.test(x.type)).slice(0,4)){const pid=NID(),sm=await jpegOf(f,1400,.82);await idbPut(pid,sm||f);pics.push(pid)}
      d.hw.push({id:NID(),t:txt.slice(0,120)||(realFiles[0]?.name||'កិច្ចការផ្ទះ'),due:'',ty:[1],...(pics.length?{pics}:{})});
      await save(k);view=k;tab='hw';nav();render();toast(en?'Added to Homework ✓':'បានបន្ថែមក្នុងកិច្ចការ ✓');
    }
  };
  document.body.appendChild(m);
}

// ---------- NAV ----------
const NAV_SUBJ_ORDER=['math','phys','chem','bio','khm','hist','geo','earth','civ'];
function nav(){
  const _en=uiLang()=='en';
  const row=([k,n,i,c])=>`<button data-k="${k}" class="nav-row w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[13.5px] text-slate-300 hover:bg-slate-800/60 text-left transition ${view==k?'navon':''}"><span class="nav-ic w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style="background:${c}1a;color:${c}"><i class="fa-solid ${i} text-xs"></i></span><span class="truncate flex-1">${n}</span></button>`;
  const searchBtn=`<button data-k="srch" class="nav-srch w-full flex items-center gap-2.5 px-3 py-2 mb-2 rounded-xl text-xs font-medium text-left transition ${view=='srch'?'on':''}"><i class="fa-solid fa-magnifying-glass text-sky-400 text-xs"></i><span class="truncate flex-1">${_en?'Search lessons & notes…':'ស្វែងរកមេរៀន និងឯកសារ…'}</span></button>`;
  const mainItems=[
    ['dash',_en?'Home':'ទំព័រដើម','fa-house','#60a5fa'],
    ['sched',_en?'Schedule':'កាលវិភាគ','fa-calendar-days','#38bdf8'],
    ['allhw',_en?'Homework':'កិច្ចការ','fa-list-check','#fb923c'],
    ['vault',_en?'Files':'ឯកសារ','fa-folder-open','#facc15'],
    ['practice',_en?'Practice':'ហ្វឹកហាត់','fa-graduation-cap','#818cf8'],
    ['report',_en?'Report':'របាយការណ៍','fa-chart-simple','#f472b6'],
    ['friends',_en?'Class':'ថ្នាក់រៀន','fa-users','#34d399']
  ];
  const orderedS=NAV_SUBJ_ORDER.map(k=>S.find(x=>x[0]==k)).filter(Boolean);
  const subjItems=orderedS.map(s=>[s[0],_en?s[2]:s[1],s[3],s[4]]);
  $('#nav').innerHTML=searchBtn
    +`<p class="nav-sec">${_en?'Workspace':'ទូទៅ'}</p>`
    +mainItems.map(row).join('')
    +`<p class="nav-sec mt-3">${_en?'Subjects':'មុខវិជ្ជាទាំង ៩'}</p>`
    +subjItems.map(row).join('');
  document.querySelectorAll('#bnav [data-k]').forEach(b=>b.classList.toggle('bon',b.dataset.k==view));
}
$('#nav').onclick=e=>{const b=e.target.closest('[data-k]');if(b)go(b.dataset.k)};
$('#bnav').onclick=e=>{const b=e.target.closest('[data-k]');if(b)go(b.dataset.k)};
function go(k){if(k=='practice'){side(false);if(typeof SFX!='undefined')SFX.play('nav');openPracticeHub();return}const changed=view!==k;flushT();view=k;tab='files';if(k=='vault')VSUB='';side(false);nav();render();if(changed&&typeof SFX!='undefined')SFX.play('nav');const _m=$('#main');if(_m){_m.scrollTop=0;_m.classList.remove('view-in');void _m.offsetWidth;_m.classList.add('view-in')}}

// Timetables are per class (key = normalised class). A class with no entry here simply sees no timetable.
const SCH_CFG={
  '12NGS-B':{
    days:5,breakAfter:4,breakLabel:'11:00 – 12:30',hoursLabel:'07:30 – 14:05',
    slots:[['07:30','08:15'],['08:20','09:05'],['09:25','10:10'],['10:15','11:00'],['12:30','13:15'],['13:20','14:05']],
    map:{
      1:[['07:30','09:05','math','F-M2'],['09:25','11:00','phys','F-P1'],['12:30','14:05','chem','F-C1']],
      2:[['07:30','09:05','math','H-M4'],['09:25','10:10','civ','G-FL3'],['10:15','11:00','hist','F-G1'],['12:30','14:05','eng','K2']],
      3:[['07:30','08:15','earth','H-ES1'],['08:20','09:05','hist','H-FL1'],['09:25','11:00','phys','F-P1'],['12:30','14:05','khm','H-K3']],
      4:[['07:30','09:05','khm','F-K1'],['09:25','11:00','bio','F-B1'],['12:30','14:05','math','F-M2']],
      5:[['07:30','08:15','geo','F-G1'],['08:20','09:05','eng','K2'],['09:25','11:00','bio','F-B2'],['12:30','14:05','chem','F-C1']]
    }
  }
};
const SCH_EXTRA={eng:["eng","ភាសាអង់គ្លេស","English","fa-language","#ec4899"]};
const schSubj=k=>{const s=subj(k);return s?{s,link:true}:(SCH_EXTRA[k]?{s:SCH_EXTRA[k],link:false}:null)};
const KNOWN_CLASSES=Object.keys(SCH_CFG);
const SCHS=Object.fromEntries(KNOWN_CLASSES.map(c=>[c,SCH_CFG[c].map]));
let SCH={},SCHM=null,SD=null;
const applyClass=()=>{const c=activeCls();SCHM=SCH_CFG[c]||null;SCH=SCHM?SCHM.map:{};if(typeof SCH_DAY!='undefined')SCH_DAY=0};
// ---------- SMART SEARCH + HIGHLIGHT JUMP ACROSS ALL LESSONS ----------
let SFLT='',SCAT='',SINDEXING=false,SHITS=[];
const escRe=s=>String(s||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const hiMark=(txt,q)=>{
  const s=esc(String(txt||''));if(!q||q.length<2)return s;
  return s.replace(new RegExp('('+escRe(esc(q))+')','gi'),'<mark class="shl">$1</mark>');
};
async function warmAllTexts(onProg){
  if(SINDEXING)return;SINDEXING=true;
  const todo=[];
  S.forEach(s=>{for(const f of sd(s[0]).files)if(f.n&&TXT[f.id]==null)todo.push([s[0],f.id])});
  let done=0;
  const workers=Array.from({length:4},async()=>{
    while(todo.length){
      if(!U)return;
      const [k,id]=todo.shift();
      try{const r=await getDoc(txtRef(k,id));TXT[id]=r.exists()?(r.data().t||''):''}catch(e){TXT[id]=''}
      done++;if(onProg)onProg(done);
    }
  });
  await Promise.all(workers);
  SINDEXING=false;
  if(view=='srch'){const q=($('#sq')?.value||'').trim();if(q.length>=2)doSearch(q)}
}
function srch(){
  const en=uiLang()=='en';
  $('#ttl').textContent=en?'Search':'ស្វែងរក';
  const totalFiles=S.reduce((n,s)=>n+sd(s[0]).files.filter(f=>f.n).length,0);
  const loadedFiles=S.reduce((n,s)=>n+sd(s[0]).files.filter(f=>f.n&&TXT[f.id]!=null).length,0);
  const cats=[['',en?'All':'ទាំងអស់'],['lesson',en?'Lessons':'មេរៀន'],['form',en?'Formulas':'រូបមន្ត'],['notes',en?'Notes':'កំណត់ត្រា'],['cards',en?'Cards':'ប័ណ្ណ'],['mist',en?'Mistakes':'កំហុស'],['terms',en?'Terms':'ពាក្យគន្លឹះ']];
  $('#main').innerHTML=`<div class="max-w-3xl mx-auto space-y-2.5">
    <div class="flex items-center justify-between gap-2">
      <h2 class="font-extrabold text-xl">${en?'Smart Search':'ស្វែងរកឆ្លាតវៃ'}</h2>
      <span id="sidx" class="text-[11px] text-slate-400">${totalFiles?`📚 ${loadedFiles}/${totalFiles} ${en?'lessons indexed':'មេរៀន'}`:''}</span>
    </div>
    <div class="flex gap-2">
      <input id="sq" class="inp flex-1" placeholder="${en?'Search inside all lessons, formulas, notes, cards…':'ស្វែងរកក្នុងអត្ថបទមេរៀនទាំងអស់ រូបមន្ត កំណត់ត្រា ប័ណ្ណ…'}">
      <select id="sfs" class="inp" style="max-width:9.5rem"><option value="">${en?'All subjects':'គ្រប់មុខវិជ្ជា'}</option>${S.map(s=>`<option value="${s[0]}" ${SFLT==s[0]?'selected':''}>${en?s[2]:s[1]}</option>`).join('')}</select>
    </div>
    <div class="flex flex-wrap gap-1.5">${cats.map(([v,l])=>`<button data-a="scat" data-v="${v}" class="chip text-xs ${SCAT==v?'bg-blue-600/35 text-blue-200 border-blue-400/50':''}">${l}</button>`).join('')}</div>
    <div id="sr"><p class="text-sm text-slate-400 py-3">${en?'Type at least 2 characters to search inside every uploaded lesson & formula — tap any match to jump & highlight it.':'វាយយ៉ាងតិច ២ អក្សរ ដើម្បីស្វែងរកក្នុងអត្ថបទមេរៀន រូបមន្ត និងកំណត់ត្រាទាំង ៩ មុខវិជ្ជា — ចុចលទ្ធផលដើម្បីលោតទៅចំណុចនោះភ្លាម។'}</p></div>
  </div>`;
  $('#sq').oninput=e=>doSearch(e.target.value.trim());
  $('#sfs').onchange=e=>{SFLT=e.target.value;doSearch(($('#sq')?.value||'').trim())};
  $('#sq').focus();
  if(loadedFiles<totalFiles){
    warmAllTexts(n=>{const el=$('#sidx');if(el)el.textContent=`📚 ${Math.min(loadedFiles+n,totalFiles)}/${totalFiles} ${en?'lessons indexed':'មេរៀន'}`});
  }
}
A.scat=v=>{SCAT=v;const q=($('#sq')?.value||'').trim();srch();if($('#sq'))$('#sq').value=q;if(q.length>=2)doSearch(q)};
function doSearch(q){
  const o=$('#sr');if(!o)return;const en=uiLang()=='en';
  if(q.length<2){o.innerHTML=`<p class="text-sm text-slate-400 py-3">${en?'Type at least 2 characters':'វាយយ៉ាងតិច ២ អក្សរ'}</p>`;return}
  const Qs=q.toLowerCase(),hits=[];
  S.forEach(s=>{
    if(SFLT&&SFLT!=s[0])return;
    const k=s[0],d=sd(k);
    const push=(cat,type,tb,title,body,extra={})=>{
      if(SCAT&&SCAT!=cat)return;
      const hay=(String(title)+'\n'+String(body)).toLowerCase(),pos=hay.indexOf(Qs);
      if(pos<0)return;
      let snip=String(body||'');
      const bp=snip.toLowerCase().indexOf(Qs);
      if(bp>=0){const a=Math.max(0,bp-65),b=Math.min(snip.length,bp+q.length+115);snip=(a>0?'…':'')+snip.slice(a,b).replace(/\s+/g,' ')+(b<snip.length?'…':'')}
      else snip=snip.slice(0,140).replace(/\s+/g,' ');
      hits.push({k,cat,type,tb,title:String(title),snip,q,...extra});
    };
    d.files.forEach(f=>{
      const tx=TXT[f.id]||'';
      if(f.name.toLowerCase().includes(Qs)||tx.toLowerCase().includes(Qs)){
        const occ=tx?Math.max(1,(tx.toLowerCase().split(Qs).length-1)):1;
        push('lesson','📄 '+(en?'Lesson':'មេរៀន')+(occ>1?' · '+occ+'×':''),'files',f.name,tx,{fid:f.id,fname:f.name});
      }
    });
    (d.forms||[]).forEach((f,i)=>push('form','📐 '+(en?'Formula':'រូបមន្ត'),'form',f.t,f.b,{src:f.src||'',idx:i}));
    (d.nl||[]).forEach(n=>push('notes','📝 '+(en?'Note':'កំណត់ត្រា'),'notes',n.t||'កំណត់ត្រា',n.b||'',{nid:n.id}));
    (d.cards||[]).forEach((c,i)=>push('cards','🃏 '+(en?'Card':'ប័ណ្ណ'),'cards',c.f,c.b,{idx:i}));
    (d.mist||[]).forEach(m=>push('mist','📒 '+(en?'Mistake':'កំហុស'),'mist',m.q,mistOk(m),{mid:m.i}));
    (d.terms||[]).forEach((t,i)=>push('terms','🔑 '+(en?'Key term':'ពាក្យគន្លឹះ'),'terms',t.w,t.m,{idx:i}));
    (d.hw||[]).forEach(h=>push('notes','✅ '+(en?'Homework':'កិច្ចការ'),'hw',h.t,''));
  });
  SHITS=hits.slice(0,80);
  o.innerHTML=SHITS.length?`<p class="text-xs text-slate-400 mb-2">${SHITS.length} ${en?'matches found — tap to jump & highlight':'លទ្ធផល — ចុចដើម្បីលោតទៅចំណុចនោះ'}</p>`+SHITS.map((h,i)=>{
    const s=subj(h.k);
    return `<button data-a="sjump" data-v="${i}" class="w-full text-left glass-soft p-3 mb-2 rounded-xl hover:bg-slate-800/70 transition"><p class="text-[11px] text-slate-400"><i class="fa-solid ${s[3]} mr-1" style="color:${s[4]}"></i>${en?s[2]:s[1]} · ${h.type}</p><p class="text-sm font-semibold mt-0.5">${hiMark(h.title.slice(0,120),q)}</p>${h.snip?`<p class="text-xs text-slate-300 mt-1 leading-relaxed">${hiMark(h.snip,q)}</p>`:''}</button>`;
  }).join(''):`<p class="text-sm text-slate-400 py-4 text-center">${en?'No matches found':'រកមិនឃើញទេ'}</p>`;
}
function openLessonHit(k,fid,fname,q){
  let tx=TXT[fid]||'';
  const show=text=>{
    const body=text?`<div class="sticky top-0 z-10 flex items-center justify-between gap-2 mb-3 px-3 py-2 rounded-xl bg-slate-900/95 border border-sky-400/35 text-xs"><span class="text-sky-300 font-semibold truncate">🔍 ${esc(q)} · <b id="fvm-c">0</b></span><div class="flex gap-1.5 shrink-0"><button id="fvm-p" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700">◀</button><button id="fvm-n" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700">▶</button></div></div><div id="fvm-tx" class="glass-soft p-4 text-sm leading-relaxed whitespace-pre-wrap break-words noen">${hiMark(text.slice(0,140000),q)}</div>`:'<p class="text-sm text-slate-400 py-10 text-center">គ្មានអត្ថបទសម្រាប់បង្ហាញ</p>';
    fvOpen(fname,body,false);
    setTimeout(()=>{
      const marks=[...document.querySelectorAll('#fvm-tx mark.shl')];
      let cur=0;
      const goM=idx=>{
        if(!marks.length)return;
        cur=(idx+marks.length)%marks.length;
        marks.forEach((el,j)=>el.classList.toggle('cur',j==cur));
        const cEl=$('#fvm-c');if(cEl)cEl.textContent=(cur+1)+'/'+marks.length;
        marks[cur].scrollIntoView({behavior:'smooth',block:'center'});
      };
      if(marks.length){
        goM(0);
        if($('#fvm-p'))$('#fvm-p').onclick=()=>goM(cur-1);
        if($('#fvm-n'))$('#fvm-n').onclick=()=>goM(cur+1);
      }
    },80);
  };
  if(tx)show(tx);
  else{
    fvOpen(fname,'<p class="text-sm text-slate-400 py-12 text-center animate-pulse">កំពុងផ្ទុកអត្ថបទ…</p>',false);
    getDoc(txtRef(k,fid)).then(r=>{const t=r.exists()?(r.data().t||''):'';TXT[fid]=t;show(t)}).catch(()=>show(''));
  }
}
function hiScrollPane(q){
  setTimeout(()=>{
    const p=$('#pane');if(!p)return;
    const Qs=q.toLowerCase();
    p.querySelectorAll('details').forEach(dt=>{if(dt.textContent.toLowerCase().includes(Qs))dt.open=true});
    const cards=[...p.querySelectorAll('.glass-soft,.rounded-xl')];
    const hit=cards.find(el=>!el.querySelector('.glass-soft')&&el.textContent.toLowerCase().includes(Qs))||cards.find(el=>el.textContent.toLowerCase().includes(Qs));
    if(hit){hit.classList.add('jhl');hit.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>hit.classList.remove('jhl'),3200)}
  },120);
}
A.sjump=i=>{
  const h=SHITS[+i];if(!h)return;
  view=h.k;tab=h.tb;
  if(h.cat=='form')FSEL[h.k]=h.src||'';
  nav();render();
  if(h.cat=='lesson'&&h.fid){openLessonHit(h.k,h.fid,h.fname,h.q);return}
  hiScrollPane(h.q);
};
function nextCls(k){const now=new Date();for(let off=0;off<8;off++){const d=new Date(now);d.setDate(now.getDate()+off);for(const [a,,kk] of (SCH[d.getDay()]||[])){if(kk!=k)continue;const [h,m]=a.split(':'),t=new Date(d);t.setHours(+h,+m,0,0);if(t>now)return t.getTime()}}return 9e15}
function readiness(k){
  const d=sd(k),sc=(d.scores||[]).slice(-5),qa=sc.length?sc.reduce((a,b)=>a+b.s/b.n,0)/sc.length*100:null,cs=d.cards||[],cm=cs.length?cs.filter(c=>c.box>=4).length/cs.length*100:null;
  if(qa==null&&cm==null)return null;
  const parts=[];if(qa!=null){parts.push([qa,60]);parts.push([Math.max(0,100-(d.mist||[]).length*4),15])}if(cm!=null)parts.push([cm,25]);
  const w=parts.reduce((a,b)=>a+b[1],0);return Math.round(parts.reduce((a,b)=>a+b[0]*b[1],0)/w);
}
function readyCard(){
  const en=uiLang()=='en',rows=S.map(s=>[s,readiness(s[0])]).sort((a,b)=>(a[1]==null?101:a[1])-(b[1]==null?101:b[1])),have=rows.filter(r=>r[1]!=null),avg=have.length?Math.round(have.reduce((a,b)=>a+b[1],0)/have.length):null;
  const barCol=v=>v<50?'#ef4444':v<75?'#f59e0b':'#10b981',clsCol=v=>v<50?'rc-low':v<75?'rc-mid':'rc-hi';
  return `<div class="glass p-4"><div class="flex items-center justify-between mb-2.5"><h3 class="font-bold text-sm flex items-center gap-1.5"><i class="fa-solid fa-bullseye text-blue-400 text-xs"></i><span>${en?'Exam Readiness':'ភាពត្រៀមខ្លួនប្រឡង'}</span></h3>${avg!=null?`<span class="text-sm font-extrabold tabular-nums ${clsCol(avg)}">${avg}%</span>`:''}</div>${avg==null?`<p class="text-xs text-slate-400">${en?'Take a quiz or review cards to see readiness by subject':'ធ្វើសំណួរ ឬប័ណ្ណចងចាំ ដើម្បីឃើញភាពត្រៀមខ្លួនតាមមុខវិជ្ជា'}</p>`:''}${rows.map(([s,v],i)=>`<button data-a="gos" data-v="${s[0]}" class="w-full flex items-center gap-2.5 py-1.5 text-left rounded-lg hover:bg-slate-800/40 px-1 -mx-1 transition"><i class="fa-solid ${s[3]} w-4 text-center text-xs shrink-0" style="color:${s[4]}"></i><span class="text-xs font-medium w-28 truncate">${en?s[2]:s[1]}</span><div class="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full bar-x" style="width:${v==null?0:v}%;background:${v==null?'transparent':barCol(v)};animation-delay:${i*28}ms"></div></div><span class="text-[11px] font-semibold tabular-nums w-9 text-right ${v==null?'text-slate-500':clsCol(v)}">${v==null?'—':v+'%'}</span></button>`).join('')}${have.length?`<div class="mt-2.5 pt-2.5 border-t border-slate-700/40 flex items-center justify-between text-[11px] text-slate-400"><span>${en?'Focus next:':'ចាប់ផ្តើមពី៖'} <b class="text-blue-400">${en?have[0][0][2]:have[0][0][1]}</b></span><span>${en?'Lowest score':'ខ្សោយជាងគេ'}</span></div>`:''}</div>`;
}
let NOTES=null,NOTESTS=0;
// Students only see notices for their own class; the admin sees all of them (each tagged with its class).
let NOTES_CLS='';
const myNotes=()=>(NOTES||[]).filter(n=>normCls(n.cls||LEGACY_CLS)==activeCls());
function noticeInner(){
  const en=uiLang()=='en',c=activeCls(),can=canManageCls(c),seen=+lsGet('nseen:'+c,0)||0;
  return `<div class="flex items-center justify-between gap-2 mb-1.5"><h3 class="font-bold text-sm flex items-center gap-1.5"><i class="fa-solid fa-bullhorn text-rose-400 text-xs"></i><span>${en?'Class Notices':'ប្រកាសពីថ្នាក់'}${c?' · '+esc(c):''}</span></h3>${isAdmin()?`<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-400/25">Admin</span>`:''}</div>`+(myNotes().length?myNotes().slice(0,5).map(n=>`<div class="py-2 border-b border-slate-700/40 last:border-0"><p class="text-sm whitespace-pre-wrap break-words">${n.ts>seen?`<span class="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 mr-1.5">${en?'New':'ថ្មី'}</span>`:''}${esc(n.t)}</p><div class="flex justify-between mt-1"><span class="text-[11px] text-slate-500 tabular-nums">${esc(n.d||'')}</span>${can?`<button data-a="ndelpub" data-v="${n.id}" class="text-[11px] text-red-400 hover:underline">${en?'Delete':'លុប'}</button>`:''}</div></div>`).join(''):`<p class="text-xs text-slate-400">${en?'No announcements yet':'មិនទាន់មានប្រកាសទេ'}</p>`)+(can?`<div class="flex gap-2 mt-3 items-center"><input id="nti" class="inp flex-1 min-w-0" placeholder="${en?`Write a notice for ${esc(c)}…`:`សរសេរប្រកាសដល់ថ្នាក់ ${esc(c)}…`}"><button data-a="npost" class="btn whitespace-nowrap shrink-0">${en?'Post':'ផ្សាយ'}</button></div>`:'');
}
function noticeCard(){return `<div id="ntb" class="glass p-4 hide"></div>`}
let _noticeP=null,_noticeSeenT=0;
async function loadNotices(force){
  const c=activeCls();if(!c)return;
  if(force||!NOTES||NOTES_CLS!=c||Date.now()-NOTESTS>120000){
    if(!_noticeP||force){
      const p=(async()=>{
        try{
          const r=await getDoc(doc(db,'config',noticeDocId(c)));
          if(activeCls()!==c)return;
          NOTES=r.exists()?(r.data().items||[]):[];NOTES_CLS=c;NOTESTS=Date.now();
        }catch(e){NOTES=NOTES||[]}
      })().finally(()=>{if(_noticeP===p)_noticeP=null});
      _noticeP=p;
    }
    await _noticeP;
  }
  if(activeCls()!==c)return;
  const b=$('#ntb');if(!b)return;b.classList.toggle('hide',!(myNotes().length||canManageCls(c)));b.innerHTML=noticeInner();
  if(_noticeSeenT){clearTimeout(_noticeSeenT);_noticeSeenT=0}
  if(myNotes().length){
    const maxTs=Math.max(...myNotes().map(n=>n.ts||0));
    _noticeSeenT=setTimeout(()=>{if(activeCls()===c)lsSet('nseen:'+c,maxTs)},5000);
  }
}
function weekDots(){
  const b=new Date(),dow=(b.getDay()+6)%7,nm=uiLang()=='en'?['M','T','W','T','F','S','S']:['ច','អ','ព','ព្រ','សុ','ស','អា'];
  return nm.map((n,i)=>{const d=new Date(b);d.setDate(b.getDate()-dow+i);const on=minsOn(d.toLocaleDateString('en-CA'))>0,t=i==dow;return `<div class="flex flex-col items-center gap-1"><div class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold ${on?'bg-emerald-500 text-white':'bg-slate-800 text-slate-500'} ${t?'ring-2 ring-blue-400 day-today':''}">${on?'✓':''}</div><span class="text-[10px] ${t?'text-blue-300 font-bold':'text-slate-500'}">${n}</span></div>`}).join('');
}
function todayCard(){
  const en=uiLang()=='en',g=new Date().getDay(),now=new Date().toTimeString().slice(0,5);
  const maxD=SCHM?.days||5;
  let d=g>=1&&g<=maxD?g:1,lab=g>=1&&g<=maxD?(en?'Today’s Classes':'ថ្ងៃនេះរៀន'):(en?'Next Monday':'ថ្ងៃច័ន្ទខាងមុខ');
  if(g>=1&&g<=maxD){
    const last=(SCH[g]||[]).slice(-1)[0];
    if(!last||now>=last[1]){
      d=g>=maxD?1:g+1;
      lab=g>=maxD?(en?'Next Monday':'ថ្ងៃច័ន្ទខាងមុខ'):(en?'Tomorrow’s Classes':'ថ្ងៃស្អែករៀន');
    }
  }
  const rows=(SCH[d]||[]).map(([a,b,k,r,tc])=>{
    const info=schSubj(k);if(!info)return '';const {s,link}=info,live=g==d&&now>=a&&now<b;
    const inner=`<span class="w-[5.2rem] shrink-0 text-blue-400 font-semibold tabular-nums">${a}–${b}</span>
      <span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style="background:${s[4]}22;color:${s[4]}"><i class="fa-solid ${s[3]} text-[11px]"></i></span>
      <span class="flex-1 min-w-0 truncate"><span class="font-semibold">${en?s[2]:s[1]}</span>${tc?` <span class="text-[10.5px] text-slate-400 font-normal">· ${esc(tc)}</span>`:''}${live?' <span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 ml-1 align-middle"></span>':''}</span>
      <span class="px-2 py-0.5 rounded-md text-[10.5px] font-semibold tabular-nums bg-slate-800/70 text-slate-300 shrink-0">${esc(r||'—')}</span>`;
    return link
      ?`<button data-a="gos" data-v="${k}" class="w-full flex items-center gap-2.5 text-xs py-2 border-b border-slate-700/40 last:border-0 text-left hover:bg-slate-800/35 rounded-lg px-1.5 -mx-1.5 transition">${inner}</button>`
      :`<div class="w-full flex items-center gap-2.5 text-xs py-2 border-b border-slate-700/40 last:border-0 text-left rounded-lg px-1.5 -mx-1.5">${inner}</div>`;
  }).join('');
  return `<div class="glass p-4"><div class="flex items-center justify-between mb-2"><h3 class="font-bold text-sm flex items-center gap-1.5"><i class="fa-regular fa-calendar text-blue-400 text-xs"></i><span>${lab}</span></h3><button data-a="gosched" class="text-xs font-medium text-blue-400 hover:underline">${en?'Full schedule →':'កាលវិភាគទាំងអស់ →'}</button></div>${rows||`<p class="text-xs text-slate-400">${en?'No schedule set':'មិនទាន់មានកាលវិភាគ'}</p>`}</div>`;
}
const SLOTS_DEF=[['07:30','08:15'],['08:20','09:05'],['09:25','10:10'],['10:15','11:00'],['12:30','13:15'],['13:20','14:05']];
const SCH_SHORT={
  khm:['ខ្មែរ','Khmer'],math:['គណិត','Math'],phys:['រូបវិទ្យា','Physics'],chem:['គីមី','Chem'],
  bio:['ជីវៈ','Biology'],earth:['ផែនដី','Earth'],hist:['ប្រវត្តិ','History'],geo:['ភូមិ','Geo'],
  civ:['សីលធម៌','Civics'],eng:['អង់គ្លេស','English']
};
let SCH_VIEW='week',SCH_DAY=0;
function sched(){
  const en=uiLang()=='en',g=new Date().getDay(),now=new Date().toTimeString().slice(0,5);
  $('#ttl').textContent=en?'Schedule':'កាលវិភាគ';
  const cfg=SCHM,maxD=cfg?.days||5,slots=cfg?.slots||SLOTS_DEF,brkAfter=cfg?.breakAfter??4,brkLbl=cfg?.breakLabel||'11:00 – 12:30',hrsLbl=cfg?.hoursLabel||'07:30 – 14:05';
  const allShort=en?['Mon','Tue','Wed','Thu','Fri','Sat']:['ច័ន្ទ','អង្គារ','ពុធ','ព្រហ','សុក្រ','សៅរ៍'];
  const allFull=en?['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['ថ្ងៃច័ន្ទ','ថ្ងៃអង្គារ','ថ្ងៃពុធ','ថ្ងៃព្រហស្បតិ៍','ថ្ងៃសុក្រ','ថ្ងៃសៅរ៍'];
  const daysShort=allShort.slice(0,maxD),daysFull=allFull.slice(0,maxD);
  const hasSch=Object.keys(SCH||{}).some(d=>(SCH[d]||[]).length>0);
  if(!SCH_DAY||SCH_DAY>maxD)SCH_DAY=(g>=1&&g<=maxD)?g:1;

  let body='';
  if(!hasSch){
    body=`<div class="glass p-6 text-center"><p class="text-sm text-slate-400">${CLS()?(en?'No schedule configured for class '+esc(CLS())+'.':'មិនទាន់មានកាលវិភាគសម្រាប់ថ្នាក់ '+esc(CLS())+' ទេ។'):(en?'Please set your class in Profile first.':'សូមបញ្ចូលថ្នាក់រៀនក្នុងប្រវត្តិរូបជាមុនសិន។')}</p></div>`;
  }else if(SCH_VIEW=='day'){
    const list=SCH[SCH_DAY]||[],morn=list.filter(([a])=>a<'12:00'),aft=list.filter(([a])=>a>='12:00');
    const minsOf=(a,b)=>{const [h1,m1]=a.split(':').map(Number),[h2,m2]=b.split(':').map(Number);return (h2*60+m2)-(h1*60+m1)};
    const rowHTML=([a,b,k,r,tc])=>{
      const info=schSubj(k);if(!info)return '';const {s,link}=info,live=g==SCH_DAY&&now>=a&&now<b,dur=minsOf(a,b);
      const inner=`<div class="w-16 shrink-0 tabular-nums">
          <p class="text-xs font-bold">${a}</p>
          <p class="text-[11px] text-slate-400">${b}</p>
        </div>
        <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}1f;color:${s[4]};border:1px solid ${s[4]}38"><i class="fa-solid ${s[3]} text-sm"></i></div>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-bold truncate">${en?s[2]:s[1]}${live?` <span class="inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 align-middle"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>${en?'Now':'កំពុងរៀន'}</span>`:''}</p>
          <p class="text-[11px] text-slate-400 mt-0.5 truncate">${tc?`${esc(tc)} · `:''}${dur} ${en?'min':'នាទី'}</p>
        </div>
        <span class="px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums bg-slate-800/75 border border-slate-700/50 text-slate-300 shrink-0">${esc(r||'—')}</span>
        ${link?'<i class="fa-solid fa-chevron-right text-[10px] text-slate-500 shrink-0"></i>':''}`;
      return link
        ?`<button data-a="gos" data-v="${k}" class="sday-row" style="--c:${s[4]}">${inner}</button>`
        :`<div class="sday-row sday-ro" style="--c:${s[4]}">${inner}</div>`;
    };
    const sec=(lbl,ic,arr)=>arr.length?`<div class="space-y-2"><p class="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1 flex items-center gap-1.5"><i class="fa-solid ${ic} text-blue-400"></i>${lbl}</p>${arr.map(rowHTML).join('')}</div>`:'';
    body=`<div class="space-y-3.5">
      <div class="grid gap-1.5" style="grid-template-columns:repeat(${maxD},minmax(0,1fr))">${daysShort.map((d,i)=>{const di=i+1,on=SCH_DAY==di,td=g==di;return `<button data-a="schd" data-v="${di}" class="seg py-2 !px-1 flex-col !gap-0.5 ${on?'on':''}"><span>${d}</span>${td?`<span class="w-1.5 h-1.5 rounded-full ${on?'bg-white':'bg-blue-400'}"></span>`:''}</button>`}).join('')}</div>
      <div class="glass p-3.5 sm:p-4 space-y-4">
        <div class="flex items-center justify-between"><h3 class="font-bold text-sm">${daysFull[SCH_DAY-1]}</h3><span class="text-xs text-slate-400">${list.length} ${en?'sessions':'ម៉ោងសិក្សា'}</span></div>
        ${sec(en?'Morning':'ពេលព្រឹក','fa-sun',morn)}
        ${sec(en?'Afternoon':'ពេលរសៀល','fa-cloud-sun',aft)}
      </div>
    </div>`;
  }else{
    const rowOf=idx=>idx<brkAfter?idx+2:idx+3;
    const aftCnt=Math.max(1,slots.length-brkAfter);
    let cells='';
    daysShort.forEach((_,di)=>(SCH[di+1]||[]).forEach(([a,b,k,r,tc])=>{
      const r1=slots.findIndex(x=>x[0]==a),r2=slots.findIndex(x=>x[1]==b);if(r1<0||r2<0)return;
      const info=schSubj(k);if(!info)return;const {s,link}=info,live=g==di+1&&now>=a&&now<b;
      const nm=(SCH_SHORT[k]||[s[1],s[2]])[en?1:0];
      const tip=esc((en?s[2]:s[1])+' · '+a+'–'+b+(tc?' · '+tc:'')+(r?' · '+r:''));
      const st=`grid-column:${di+2};grid-row:${rowOf(r1)}/${rowOf(r2)+1};--c:${s[4]}`;
      cells+=link
        ?`<button data-a="gos" data-v="${k}" class="sc${live?' live':''}" title="${tip}" style="${st}"><b>${esc(nm)}</b><span>${esc(r||'—')}</span></button>`
        :`<div class="sc sc-ro${live?' live':''}" title="${tip}" style="${st}"><b>${esc(nm)}</b><span>${esc(r||'—')}</span></div>`;
    }));
    const head=daysShort.map((d,i)=>`<button data-a="schd" data-v="${i+1}" class="sh ${g==i+1?'on':''}" style="grid-column:${i+2};grid-row:1" title="${esc(daysFull[i])}">${d}</button>`).join('');
    const times=slots.map((t,i)=>`<div class="st" style="grid-column:1;grid-row:${rowOf(i)}"><span>${t[0]}</span><i>${t[1]}</i></div>`).join('');
    const brk=`<div class="sbrk">${esc(brkLbl)} · ${en?'Lunch Break':'សម្រាកថ្ងៃត្រង់'}</div>`;
    body=`<div class="glass p-2 sm:p-4"><div class="sgrid" data-cols="${maxD}" style="--cols:${maxD};--morn:${brkAfter};--aft:${aftCnt};--brk:${brkAfter+2}">${head}${times}${brk}${cells}</div><p class="text-[11px] text-slate-400 mt-3 text-center">${en?'Tap any subject to open it · Tap a day header for full day details':'ចុចលើមុខវិជ្ជាដើម្បីបើកមេរៀន · ចុចលើឈ្មោះថ្ងៃដើម្បីមើលលម្អិត'}</p></div>`;
  }

  const dayRange=maxD==6?(en?'Mon – Sat':'ច័ន្ទ – សៅរ៍'):(en?'Mon – Fri':'ច័ន្ទ – សុក្រ');
  $('#main').innerHTML=`<div class="max-w-3xl mx-auto space-y-3.5">
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <div>
        <h2 class="font-extrabold text-xl leading-tight">${en?'Class Schedule':'កាលវិភាគសិក្សា'}${activeCls()?' · '+esc(activeCls()):''}</h2>
        <p class="text-xs text-slate-400 mt-0.5">${dayRange} · ${esc(hrsLbl)}</p>
      </div>
      ${hasSch?`<div class="inline-flex p-1 rounded-xl bg-slate-800/60 border border-slate-700/50 gap-1">
        <button data-a="schv" data-v="week" class="seg !border-0 !py-1.5 !px-3 ${SCH_VIEW=='week'?'on':'!bg-transparent'}"><i class="fa-solid fa-table-cells text-[11px]"></i>${en?'Week':'សប្តាហ៍'}</button>
        <button data-a="schv" data-v="day" class="seg !border-0 !py-1.5 !px-3 ${SCH_VIEW=='day'?'on':'!bg-transparent'}"><i class="fa-solid fa-list text-[11px]"></i>${en?'Day':'ប្រចាំថ្ងៃ'}</button>
      </div>`:''}
    </div>
    ${body}
  </div>`;
}
A.schv=v=>{SCH_VIEW=v=='day'?'day':'week';sched()};
A.schd=v=>{SCH_DAY=+v||1;SCH_VIEW='day';sched()};
// ---------- PURE FILE STORAGE VAULT (Sidebar "ឯកសារ" -> 10 subjects, 0% AI + Class File Sharing up to 20MB) ----------
let VSUB='',VBF={},VSHC={};
const vList=k=>{const d=sd(k);if(!Array.isArray(d.vault))d.vault=[];return d.vault};
const fmtBytes=b=>{b=+b||0;if(!b)return '';return b<1024?b+' B':b<1048576?(b/1024).toFixed(0)+' KB':(b/1048576).toFixed(1)+' MB'};
const vIcon=f=>{
  const n=String(f.name||'').toLowerCase(),t=String(f.ct||'').toLowerCase();
  if(/pdf/.test(t)||n.endsWith('.pdf'))return ['fa-file-pdf','text-red-400'];
  if(/^image\//.test(t)||/\.(jpe?g|png|webp|gif|bmp|heic)$/i.test(n))return ['fa-image','text-purple-400'];
  if(/\.(docx?|rtf)$/i.test(n))return ['fa-file-word','text-blue-400'];
  if(/\.(pptx?|key)$/i.test(n))return ['fa-file-powerpoint','text-orange-400'];
  if(/\.(xlsx?|csv)$/i.test(n))return ['fa-file-excel','text-emerald-400'];
  if(/\.(txt|md|json|html?|css|js)$/i.test(n))return ['fa-file-lines','text-sky-400'];
  return ['fa-file','text-slate-300'];
};
const shfChunkRef=(sid,n)=>doc(db,'sharedFileChunks',sid+'_'+n);
function syncVaultFile(k,id){
  const f=vList(k).find(x=>x.id==id);if(!f||f.cl>0||SYNCING[id])return Promise.resolve();
  SYNCING[id]=1;
  return cloudCopy(k,f).then(()=>{if(f.cl)return save(k)}).catch(()=>{}).finally(()=>{delete SYNCING[id]});
}
async function backfillVault(k){
  if(VBF[k]||OFFLINE())return;VBF[k]=1;let ch=false;
  for(const f of [...vList(k)]){if(!(f.cl>0)){const prev=f.cl;await syncVaultFile(k,f.id);if(f.cl!==prev)ch=true;await sleep(200)}}
  if(ch&&view=='vault'&&VSUB==k)vaultView();
}
function vaultPreviewBlob(name,b,ct,sz,cl,onEdit=null){
  const tk=FVT;
  FVB=b||null;
  if(!b){
    fvOpen(name,`<div class="glass-soft p-6 text-center space-y-2 max-w-md mx-auto mt-6"><i class="fa-solid fa-mobile-screen text-3xl text-amber-400"></i><p class="text-sm font-semibold">${cl===-1?'ឯកសារនេះធំជាង 20MB — រក្សាទុកតែលើឧបករណ៍ដែលបានផ្ទុកឡើងប៉ុណ្ណោះ។':'មិនអាចទាញឯកសារនេះបានទេ (សូមពិនិត្យអ៊ីនធឺណិត ឬបើកលើឧបករណ៍ដើម)។'}</p></div>`,false,{noSel:true});
    return;
  }
  const type=(b.type||ct||'').toLowerCase(),nm=String(name||'').toLowerCase();
  const isPdf=/pdf/.test(type)||nm.endsWith('.pdf');
  const isImg=/^image\//.test(type)||/\.(jpe?g|png|webp|gif|bmp)$/i.test(nm);
  const isDocx=nm.endsWith('.docx');
  const isTxt=/^text\//.test(type)||/\.(txt|md|json|csv|html?|css|js)$/i.test(nm);
  if(isImg){
    const u=URL.createObjectURL(b);FVU.push(u);
    fvOpen(name,`<div id="fvo"><div id="fvz"><img id="fvi" data-fv="zm" src="${u}" alt=""></div></div>`,true,{img:true,noSel:true});
    fvImg();return;
  }
  if(isPdf){
    fvOpen(name,'<div id="fvo"><div id="fvp"></div><p id="fvs" class="text-xs text-slate-400 text-center py-2 animate-pulse">កំពុងបង្ហាញទំព័រ PDF…</p></div>',true,{pdf:true,noSel:true});
    fvPdf(b,$('#fvp'),tk).then(()=>$('#fvs')?.remove()).catch(()=>{if(tk===FVT&&$('#fvb'))$('#fvb').innerHTML='<div class="glass-soft p-6 text-center space-y-3 max-w-md mx-auto mt-6"><p class="text-sm text-amber-300">មិនអាចបង្ហាញ PDF នេះក្នុងផ្ទាំងបានទេ។ សូមចុចទាញយកដើម្បីបើក។</p><button data-fv="dl" class="btn text-xs"><i class="fa-solid fa-download"></i>ទាញយក PDF</button></div>'});
    return;
  }
  if(isDocx){
    Promise.all([ensureMammoth(),b.arrayBuffer()]).then(([mm,ab])=>mm.extractRawText({arrayBuffer:ab})).then(r=>{
      if(tk!==FVT)return;
      fvOpen(name,`<div class="glass-soft p-4 text-sm leading-relaxed whitespace-pre-wrap break-words noen">${esc((r.value||'').slice(0,120000))||'ឯកសារទទេ'}</div>`,true,{noSel:true});
    }).catch(()=>{});
    return;
  }
  if(isTxt){
    b.text().then(tx=>{
      if(tk!==FVT)return;
      fvOpen(name,nm.endsWith('.md')?`<div class="glass-soft p-4 sm:p-5 text-sm leading-relaxed md noen max-w-3xl mx-auto">${md(tx.slice(0,120000))}</div>`:`<div class="glass-soft p-4 text-sm leading-relaxed whitespace-pre-wrap break-words noen max-w-3xl mx-auto">${esc(tx.slice(0,120000))}</div>`,true,{noSel:true,mdDl:nm.endsWith('.md'),...(onEdit?{onEdit}:{})});
      if(nm.endsWith('.md')&&$('#fvb'))rm($('#fvb'));
    }).catch(()=>{});
    return;
  }
  const [ic,cl2]=vIcon({name,ct});
  fvOpen(name,`<div class="glass-soft p-6 text-center space-y-3 max-w-md mx-auto mt-6"><i class="fa-solid ${ic} ${cl2} text-4xl"></i><p class="font-bold text-sm break-words">${esc(name)}</p><p class="text-xs text-slate-400">${fmtBytes(b.size||sz)} · ចុចទាញយកដើម្បីបើកឯកសារនេះក្នុងឧបករណ៍របស់អ្នក</p><button data-fv="dl" class="btn text-xs"><i class="fa-solid fa-download"></i>ទាញយក / បើកឯកសារ</button></div>`,true,{noSel:true});
}
function vaultView(){
  const en=uiLang()=='en';
  if(!VSUB){
    $('#ttl').textContent=en?'Files':'ឯកសារ';
    const tot=S.reduce((a,s)=>a+vList(s[0]).length,0);
    $('#main').innerHTML=`<div class="max-w-3xl mx-auto space-y-4">
      <div>
        <h2 class="font-extrabold text-xl"><i class="fa-solid fa-folder-open text-amber-400 mr-2"></i>${en?'Files':'ឯកសារ'}</h2>
        <p class="text-xs text-slate-400 mt-0.5">${en?('Choose a subject to store, preview & share files ('+tot+' total) · AI does not read these files'):('ជ្រើសមុខវិជ្ជាដើម្បីផ្ទុក មើល និងចែករំលែកឯកសារ (សរុប '+tot+' ឯកសារ) · AI មិនអានឯកសារនៅទីនេះទេ')}</p>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">${S.map(s=>{
        const cnt=vList(s[0]).length;
        return `<button data-a="vsub" data-v="${s[0]}" class="glass p-3.5 text-left hover:-translate-y-0.5 transition group">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-2" style="background:${s[4]}24;color:${s[4]};border:1px solid ${s[4]}44"><i class="fa-solid ${s[3]}"></i></div>
          <p class="font-bold text-sm group-hover:text-blue-300 transition truncate">${en?s[2]:s[1]}</p>
          <p class="text-[11.5px] text-slate-400 mt-0.5">${cnt} ${en?(cnt==1?'file':'files'):'ឯកសារ'}</p>
        </button>`;
      }).join('')}</div>
    </div>`;
    return;
  }
  const k=VSUB,s=subj(k)||S[0],list=vList(k).slice().reverse();
  $('#ttl').textContent=(en?'Files · ':'ឯកសារ · ')+(en?s[2]:s[1]);
  $('#main').innerHTML=`<div class="max-w-3xl mx-auto space-y-3.5">
    <div class="flex items-center justify-between gap-2 flex-wrap">
      <div class="flex items-center gap-2.5 min-w-0">
        <button data-a="vback" class="btn btn-sec px-3 text-xs shrink-0" aria-label="ត្រឡប់"><i class="fa-solid fa-arrow-left"></i></button>
        <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}26;color:${s[4]};border:1px solid ${s[4]}55"><i class="fa-solid ${s[3]}"></i></div>
        <div class="min-w-0">
          <h2 class="font-extrabold text-lg leading-tight truncate">${en?s[2]:s[1]}</h2>
          <p class="text-xs text-slate-400">${list.length} ${en?(list.length==1?'file':'files'):'ឯកសារ'}</p>
        </div>
      </div>
      <label class="btn cursor-pointer whitespace-nowrap"><i class="fa-solid fa-upload"></i>${en?'Upload (multi)':'ផ្ទុកឡើង'}<input id="vup" type="file" multiple class="hide"></label>
    </div>
    <div class="space-y-2">${list.map(f=>{
      const [ic,cl]=vIcon(f),sz=fmtBytes(f.sz);
      return `<div class="flex items-center gap-2 glass-soft p-3">
        <i class="fa-solid ${ic} ${cl} text-lg w-6 text-center shrink-0"></i>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium truncate">${esc(f.name)}</p>
          <p class="text-xs text-slate-400">${esc(f.d||'')}${sz?' · '+sz:''}${f.cl>0?' · <span title="មើលបានគ្រប់ឧបករណ៍">☁️</span>':f.cl===-1?' · <span title="ធំជាង 20MB — មានតែលើឧបករណ៍នេះ">📱</span>':''}${f.sh?' · <span class="text-emerald-400" title="បានចែករំលែកក្នុងថ្នាក់">👥</span>':''}${f.from?' · ពី '+esc(f.from):''}</p>
        </div>
        <button data-a="vsh" data-v="${f.id}" class="${f.sh?'text-emerald-400 hover:text-emerald-300':'text-slate-400 hover:text-emerald-300'} px-2 py-1.5 hover:bg-slate-800 rounded-lg" title="${f.sh?(en?'Shared (tap to unshare)':'បានចែករំលែក (ចុចដើម្បីឈប់ចែករំលែក)'):(en?'Share with classmates':'ចែករំលែកឱ្យមិត្តរួមថ្នាក់')}" aria-label="ចែករំលែក"><i class="fa-solid fa-share-nodes"></i></button>
        <button data-a="vopen" data-v="${f.id}" class="text-blue-300 px-2 py-1.5 hover:bg-slate-800 rounded-lg" title="${en?'Preview':'មើលឯកសារ'}" aria-label="មើលឯកសារ"><i class="fa-solid fa-eye"></i></button>
        <button data-a="vren" data-v="${f.id}" class="text-emerald-300 px-2 py-1.5 hover:bg-slate-800 rounded-lg" title="${en?'Rename':'កែឈ្មោះ'}" aria-label="កែឈ្មោះ"><i class="fa-solid fa-pen"></i></button>
        <button data-a="vdel" data-v="${f.id}" class="text-red-400 px-2 py-1.5 hover:bg-slate-800 rounded-lg" title="${en?'Delete':'លុប'}" aria-label="លុប"><i class="fa-solid fa-trash"></i></button>
      </div>`;
    }).join('')||`<div class="glass-soft p-8 text-center text-sm text-slate-400"><i class="fa-solid fa-folder-open text-3xl text-slate-500 mb-2 block"></i>${en?'No files stored here yet. Tap Upload to add PDFs, images, or documents.':'មិនទាន់មានឯកសារក្នុងមុខវិជ្ជានេះទេ។ ចុច «ផ្ទុកឡើង» ដើម្បីរក្សាទុក PDF រូបភាព ឬឯកសារផ្សេងៗ។'}</div>`}</div>
    <details id="vshd" class="mt-3 glass-soft p-3"><summary data-a="vshopen" class="cursor-pointer text-sm font-semibold">👥 ${en?'Files from classmates':'ឯកសារពីមិត្តក្នុងថ្នាក់'}</summary><div id="vshl" class="space-y-2 mt-2.5"></div></details>
  </div>`;
  $('#vup').onchange=vaultUpload;
  backfillVault(k);
}
A.vsub=k=>{VSUB=k;vaultView()};
A.vback=()=>{VSUB='';vaultView()};
async function vaultUpload(e){
  const k=VSUB;if(!k)return;
  const list=vList(k),ids=[];let n=0;
  for(const f of e.target.files){
    try{
      const id='v_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
      await idbPut(id,f);
      list.push({id,name:f.name,d:today(),sz:f.size||0,ct:f.type||'',cl:0});
      ids.push(id);n++;
    }catch(x){toast('មិនអាចផ្ទុក '+f.name)}
  }
  e.target.value='';
  if(!n)return;
  await save(k);
  if(view=='vault'&&VSUB==k)vaultView();
  toast('បានរក្សាទុក '+n+' ឯកសារ ✓');
  (async()=>{for(const id of ids)await syncVaultFile(k,id);if(view=='vault'&&VSUB==k)vaultView()})();
}
A.vopen=async id=>{
  const k=VSUB,f=vList(k).find(x=>x.id==id);if(!f)return;
  FVID=id;FVK=k;const tk=++FVT;
  fvOpen(f.name,'<p class="text-sm text-slate-400 py-12 text-center animate-pulse">កំពុងបើកឯកសារ…</p>',false,{noSel:true});
  const b=await getFileBlob(k,f);if(tk!==FVT)return;
  vaultPreviewBlob(f.name,b,f.ct,f.sz,f.cl,/\.(md|txt)$/i.test(f.name)?()=>openMdEditor({scope:'vault',k,id}):null);
};
async function deleteSharedVaultFile(sid,chunks){
  if(!sid)return;
  try{await deleteDoc(doc(db,'sharedFiles',sid))}catch(e){}
  const n=Math.max(0,+chunks||0);
  for(let i=0;i<n;i+=6){
    await Promise.all(Array.from({length:Math.min(6,n-i)},(_,j)=>deleteDoc(shfChunkRef(sid,i+j)).catch(()=>{})));
  }
}
A.vsh=async id=>{
  if(needNet())return;
  const k=VSUB,f=vList(k).find(x=>x.id==id);if(!f)return;
  if(f.sh){
    if(!confirm('ឈប់ចែករំលែកឯកសារ «'+f.name+'» ក្នុងថ្នាក់ឬ?'))return;
    prog('កំពុងឈប់ចែករំលែក…');
    await deleteSharedVaultFile(f.sh,f.shn||0);
    delete f.sh;delete f.shn;
    await save(k);endProg();
    if(view=='vault'&&VSUB==k)vaultView();
    toast('បានឈប់ចែករំលែក ✓');
    return;
  }
  prog('📤 កំពុងរៀបចំឯកសារដើម្បីចែករំលែក…');
  try{
    let b=await getFileBlob(k,f);
    if(!b){endProg();return toast('មិនមានឯកសារដើមនៅលើឧបករណ៍នេះទេ')}
    if(/^image\//.test(b.type||'')&&(b.size>900000||!/jpe?g/.test(b.type))){try{b=await (await fetch(await shrink(b,1800,.86))).blob()}catch(e){}}
    if(b.size>BLOBMAX){endProg();return toast('ឯកសារធំជាង 20MB មិនអាចចែករំលែកតាម Cloud បានទេ')}
    const sid=NID(),s=await b64(b),n=Math.max(1,Math.ceil(s.length/CHUNK));
    const uploaded=[];
    try{
      for(let i=0;i<n;i+=4){
        const batch=[];
        for(let j=i;j<Math.min(n,i+4);j++){
          uploaded.push(j);
          batch.push(withTimeout(fsSetDoc(shfChunkRef(sid,j),{uid:U.uid,d:s.slice(j*CHUNK,(j+1)*CHUNK)}),30000));
        }
        await Promise.all(batch);
        prog('📤 កំពុងផ្ញើទៅថ្នាក់រៀន ('+Math.min(n,i+4)+'/'+n+')…');
      }
      await withTimeout(fsSetDoc(doc(db,'sharedFiles',sid),{uid:U.uid,by:dname(ME.profile?.name)||'មិត្តក្នុងថ្នាក់',cls:activeCls(),k,name:dname(f.name).slice(0,120),ct:String(b.type||f.ct||'application/octet-stream').slice(0,100),sz:b.size||f.sz||0,chunks:n,ts:Date.now()}),15000);
    }catch(err){
      uploaded.forEach(j=>deleteDoc(shfChunkRef(sid,j)).catch(()=>{}));
      throw err;
    }
    f.sh=sid;f.shn=n;
    await save(k);endProg();
    if(view=='vault'&&VSUB==k)vaultView();
    toastL('📤 បានចែករំលែក «'+f.name+'» ឱ្យមិត្តរួមថ្នាក់ទាំងអស់ ✓ — គេឃើញក្នុង «👥 ឯកសារពីមិត្តក្នុងថ្នាក់»',6500);
  }catch(e){
    endProg();
    toastL(e&&e.code=='permission-denied'?'⚠ មុខងារនេះត្រូវការឱ្យ Admin ចុច Publish ក្បួន firestore.rules ថ្មី (sharedFiles) ក្នុង Firebase Console ជាមុនសិន':'ចែករំលែកមិនបាន៖ '+String(e?.code||e?.message||'').slice(0,50));
  }
};
A.vshopen=()=>{if($('#vshd')?.open)return;vshLoad()};
async function vshLoad(){
  const k=VSUB,z=$('#vshl'),en=uiLang()=='en';if(!z||!k)return;
  if(OFFLINE()){z.innerHTML=`<p class="text-xs text-slate-400">📴 ${en?'Internet required':'ត្រូវការអ៊ីនធឺណិត'}</p>`;return}
  if(!CLS()){z.innerHTML=`<p class="text-xs text-amber-300">${en?'Please set your class in Profile first.':'សូមបញ្ចូលថ្នាក់រៀនក្នុងប្រវត្តិរូបជាមុនសិន។'}</p>`;return}
  z.innerHTML=`<p class="text-xs text-slate-400">${en?'Loading…':'កំពុងផ្ទុក…'}</p>`;
  try{
    const cls=activeCls(),canDel=canManageCls(cls);
    const r=await withTimeout(fsGetDocs(query(collection(db,'sharedFiles'),where('cls','==',cls),limit(100))));
    const L=[];
    r.forEach(d=>{const x=d.data();if(x&&x.k==k&&x.uid!=U.uid&&normCls(x.cls)==cls)L.push({id:d.id,...x})});
    L.sort((a,b)=>(b.ts||0)-(a.ts||0));
    VSHC[k]=L;
    if(view!='vault'||VSUB!=k||!$('#vshl'))return;
    $('#vshl').innerHTML=L.length?L.map(x=>{
      const [ic,cl]=vIcon({name:x.name,ct:x.ct}),sz=fmtBytes(x.sz);
      return `<div class="rounded-xl p-2.5 bg-black/10 text-sm flex items-center justify-between gap-2">
        <i class="fa-solid ${ic} ${cl} text-base w-5 text-center shrink-0"></i>
        <div class="min-w-0 flex-1">
          <p class="font-semibold truncate">${esc(x.name)}</p>
          <p class="text-xs text-slate-400">${esc(x.by||(en?'Classmate':'មិត្តក្នុងថ្នាក់'))}${sz?' · '+sz:''}</p>
        </div>
        <span class="flex gap-3 shrink-0 text-sm">
          <button data-a="vsprev" data-v="${x.id}" class="text-blue-300 hover:text-white" title="${en?'Preview':'មើលជាមុន'}" aria-label="Preview"><i class="fa-solid fa-eye"></i></button>
          <button data-a="vssave" data-v="${x.id}" class="text-emerald-300 hover:text-white" title="${en?'Save to my files':'រក្សាទុកក្នុងឯកសាររបស់ខ្ញុំ'}" aria-label="Save"><i class="fa-solid fa-download"></i></button>
          ${canDel?`<button data-a="vshdel" data-v="${x.id}" class="text-red-400/80 hover:text-red-400" title="លុបចេញពីថ្នាក់"><i class="fa-solid fa-trash-can"></i></button>`:''}
        </span>
      </div>`;
    }).join(''):`<p class="text-xs text-slate-400">${en?'No files shared by classmates in this subject yet.':'មិនទាន់មានមិត្តចែករំលែកឯកសារក្នុងមុខវិជ្ជានេះទេ។'}</p>`;
  }catch(e){
    if($('#vshl'))$('#vshl').innerHTML='<p class="text-xs text-amber-300">'+(e&&e.code=='permission-denied'?(en?'⚠ Admin must publish the updated firestore.rules (sharedFiles) in Firebase Console first.':'⚠ មុខងារនេះត្រូវការឱ្យ Admin ចុច Publish ក្បួន firestore.rules ថ្មី (sharedFiles) ក្នុង Firebase Console ជាមុនសិន។'):(en?'Could not load shared files. Please try again.':'មិនអាចផ្ទុកបានទេ សូមព្យាយាមម្តងទៀត។'))+'</p>';
  }
}
async function fetchSharedVaultBlob(x){
  const n=Math.max(1,+x.chunks||1),parts=[];
  try{
    for(let i=0;i<n;i+=6){
      const ps=await Promise.all(Array.from({length:Math.min(6,n-i)},(_,j)=>withTimeout(fsGetDoc(shfChunkRef(x.id,i+j)),25000)));
      if(ps.some(p=>!p.exists()))return null;
      ps.forEach(p=>parts.push(p.data().d));
      if(n>4)prog('☁️ កំពុងទាញឯកសារ ('+Math.min(n,i+6)+'/'+n+')…');
    }
    if(n>4)endProg();
    return unb64Parts(parts,x.ct||'application/octet-stream',x.name||'file');
  }catch(e){if(n>4)endProg();return null}
}
A.vsprev=async id=>{
  const k=VSUB,x=(VSHC[k]||[]).find(y=>y.id==id);if(!x)return;
  FVID=id;FVK=k;const tk=++FVT;
  fvOpen(x.name,'<p class="text-sm text-slate-400 py-12 text-center animate-pulse">កំពុងទាញឯកសារពីមិត្ត…</p>',false,{noSel:true});
  const b=await fetchSharedVaultBlob(x);if(tk!==FVT)return;
  vaultPreviewBlob(x.name,b,x.ct,x.sz,1);
};
A.vshdel=async id=>{
  const k=VSUB,x=(VSHC[k]||[]).find(y=>y.id==id);if(!x||!canManageCls(x.cls))return;
  if(!confirm('លុបឯកសារ «'+x.name+'» ចេញពីការចែករំលែកក្នុងថ្នាក់ '+normCls(x.cls)+' ឬ?'))return;
  prog('កំពុងលុប…');await deleteSharedVaultFile(x.id,x.chunks||0);endProg();vshLoad();toast('បានលុប ✓');
};
A.vssave=async id=>{
  const k=VSUB,x=(VSHC[k]||[]).find(y=>y.id==id);if(!x)return;
  prog('💾 កំពុងរក្សាទុក «'+x.name+'»…');
  const b=await fetchSharedVaultBlob(x);
  if(!b){endProg();return toast('មិនអាចទាញឯកសារនេះបានទេ')}
  const nid='v_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  await idbPut(nid,b);
  vList(k).push({id:nid,name:x.name,d:today(),sz:b.size||x.sz||0,ct:b.type||x.ct||'',cl:0,from:dname(x.by)});
  await save(k);endProg();
  if(view=='vault'&&VSUB==k)vaultView();
  toast('💾 បានរក្សាទុក «'+x.name+'» ក្នុងឯកសាររបស់អ្នក ✓');
  syncVaultFile(k,nid).then(()=>{if(view=='vault'&&VSUB==k)vaultView()});
};
A.vren=async id=>{
  const k=VSUB,f=vList(k).find(x=>x.id==id);if(!f)return;
  let nm=(prompt('ឈ្មោះថ្មីនៃឯកសារ',f.name)||'').replace(/\s+/g,' ').trim().slice(0,120);
  if(!nm||nm==f.name)return;
  const ex=/\.[A-Za-z0-9]{2,5}$/.exec(f.name)?.[0];
  if(ex&&!/\.[A-Za-z0-9]{2,5}$/.test(nm))nm+=ex;
  f.name=nm;await save(k);
  if(f.sh)fsSetDoc(doc(db,'sharedFiles',f.sh),{name:nm},{merge:true}).catch(()=>{});
  vaultView();toast('បានប្តូរឈ្មោះ ✓');
};
A.vdel=async id=>{
  const k=VSUB,f=vList(k).find(x=>x.id==id);if(!f)return;
  if(!confirm('លុបឯកសារ «'+f.name+'» ឬ?'+(f.sh?' (នឹងឈប់ចែករំលែកក្នុងថ្នាក់ដែរ)':'')))return;
  if(f.sh)deleteSharedVaultFile(f.sh,f.shn||0);
  for(let i=0;i<(f.cl>0?f.cl:0);i++)deleteDoc(blobRef(k,id,i)).catch(()=>{});
  sd(k).vault=vList(k).filter(x=>x.id!=id);
  idbDel(id);await save(k);vaultView();toast('បានលុបឯកសារ ✓');
};
let PREV_TAB='files';
function render(){
  hshChk();
  const isAiFs=!!subj(view)&&tab=='ai';
  document.body.classList.toggle('ai-fs',isAiFs);
  if(view=='dash')return dash();
  if(view=='profile')return profile();
  if(view=='report')return report();
  if(view=='allhw')return allhw();
  if(view=='vault')return vaultView();
  if(view=='sched')return sched();
  if(view=='srch')return srch();
  if(view=='friends')return friends();
  const s=subj(view),EN=isEN();$('#ttl').textContent=EN?s[2]:s[1];
  if(tab=='ai')return ai();
  const d=sd(s[0]);
  $('#main').innerHTML=`<div class="max-w-3xl mx-auto space-y-3.5" style="--c:${s[4]}">
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-11 h-11 rounded-2xl flex items-center justify-center shadow shrink-0" style="background:${s[4]}28;color:${s[4]};border:1px solid ${s[4]}55"><i class="fa-solid ${s[3]} text-lg"></i></div>
        <div class="min-w-0"><h2 class="font-extrabold text-xl leading-tight truncate">${EN?s[2]:s[1]}</h2><p class="text-xs text-slate-400 truncate">${EN?(s[1]+' · Grade 12 · ⏱ '+Math.round(d.log?.[today()]||0)+' min today'):`${s[2]} · ថ្នាក់រៀន · ⏱ ${Math.round(d.log?.[today()]||0)} នាទីថ្ងៃនេះ`}</p></div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">${SCI.has(s[0])?`<button type="button" data-a="pcalc" data-v="${s[0]}" class="wib" style="background:#0b62e8;color:#fff;border-color:rgba(255,255,255,.18)" title="${EN?'Scientific Calculator':'ម៉ាស៊ីនគិតលេខវិទ្យាសាស្ត្រ'}" aria-label="${EN?'Open scientific calculator':'បើកម៉ាស៊ីនគិតលេខវិទ្យាសាស្ត្រ'}"><i class="fa-solid fa-calculator text-xs"></i></button>`:''}<button data-t="ai" class="chip shrink-0 flex items-center gap-1.5 font-bold" style="color:${s[4]};border-color:color-mix(in srgb,${s[4]} 36%,transparent);background:color-mix(in srgb,${s[4]} 12%,transparent)"><i class="fa-solid fa-wand-magic-sparkles"></i>${EN?'Ask AI tutor':'សួរគ្រូ AI'}</button></div>
    </div>
    <div class="tabs" role="tablist">${(()=>{if(tab=='cards'&&view=='math')tab='graph';else if(tab=='graph'&&view!='math')tab='cards';if((tab=='form'&&!SCI.has(view))||(tab=='terms'&&SCI.has(view)))tab='files';return T.filter(t=>t[0]=='ai'?false:t[0]=='form'?SCI.has(view):t[0]=='terms'?!SCI.has(view):t[0]=='graph'?view=='math':t[0]=='cards'?view!='math':true)})().map(([k,kh,en,i])=>`<button data-t="${k}" role="tab" aria-selected="${tab==k?'true':'false'}" class="tab ${tab==k?'on':''}"><i class="fa-solid ${i}"></i><span class="block leading-tight mt-0.5">${k=='terms'?ktm(view).n:EN?en:kh}</span></button>`).join('')}</div>
    <div id="pane" class="glass p-4 md:p-5"></div>
  </div>`;
  pane();
}
const pane=()=>{hshChk();return ({files,mist,form,terms,notes:nlist,hw,ai,quiz,graph:mathGraph,cards})[tab]()};
// ---------- THEME (light / dark / auto) ----------
// The early <script> in <head> already applied the saved mode; this keeps it in sync after the user changes it.
const THEMES=['light','dark','auto'];
const themeMode=()=>{try{const m=localStorage.getItem('ngs-theme');return THEMES.includes(m)?m:'dark'}catch(e){return 'dark'}};
const themeLight=m=>m=='light'||(m=='auto'&&matchMedia('(prefers-color-scheme: light)').matches);
function applyTheme(){
  const m=themeMode(),l=themeLight(m),h=document.documentElement;
  h.classList.toggle('dark',!l);h.classList.toggle('light',l);h.style.colorScheme=l?'light':'dark';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',l?'#f4f6fb':'#080b12');
  document.querySelectorAll('[data-themeicon]').forEach(e=>{e.classList.toggle('fa-moon',l);e.classList.toggle('fa-sun',!l)});
  document.querySelectorAll('[data-a="theme"]').forEach(b=>b.classList.toggle('on',b.dataset.v==m));
}
function setTheme(m){try{localStorage.setItem('ngs-theme',m)}catch(e){}applyTheme()}
const flipTheme=()=>{
  const next=themeLight(themeMode())?'dark':'light';
  const doFlip=()=>{
    setTheme(next);
    document.querySelectorAll('[data-themeicon]').forEach(el=>{el.classList.remove('thm-spin');void el.offsetWidth;el.classList.add('thm-spin')});
  };
  if(!REDUCED_MOTION()&&typeof document.startViewTransition==='function'){
    const x=LAST_PT?.x||window.innerWidth-36,y=LAST_PT?.y||28;
    const endR=Math.hypot(Math.max(x,window.innerWidth-x),Math.max(y,window.innerHeight-y));
    try{
      const vt=document.startViewTransition(()=>doFlip());
      vt.ready.then(()=>{
        document.documentElement.animate(
          {clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${endR}px at ${x}px ${y}px)`]},
          {duration:440,easing:'cubic-bezier(.22,1,.36,1)',pseudoElement:'::view-transition-new(root)'}
        );
      }).catch(()=>{});
    }catch(e){doFlip()}
  }else{
    doFlip();
    if(!REDUCED_MOTION()){
      const w=document.createElement('div');w.className='thm-wave';
      w.style.left=(LAST_PT?.x||window.innerWidth/2)+'px';w.style.top=(LAST_PT?.y||28)+'px';
      w.style.background=next=='light'?'radial-gradient(circle,rgba(59,130,246,.28),transparent 70%)':'radial-gradient(circle,rgba(15,23,42,.5),transparent 70%)';
      document.body.appendChild(w);setTimeout(()=>w.remove(),580);
    }
  }
  if(typeof SFX!='undefined')SFX.play('pop');
  toast(next=='light'?'☀️ ពន្លឺ':'🌙 ងងឹត');
};
const uiLang=()=>{try{return localStorage.getItem('ngslang')||ME?.profile?.lang||'km'}catch(e){return 'km'}};
const isEN=()=>uiLang()=='en'||view=='eng';
function updLngBtn(){const l=uiLang()=='en'?'EN':'KH';if($('#lng'))$('#lng').textContent=l;if($('#lng2'))$('#lng2').textContent=l}
function setUiLang(l){
  l=l=='en'?'en':'km';
  try{localStorage.setItem('ngslang',l)}catch(e){}
  if(ME?.profile){ME.profile.lang=l;if(U)setDoc(doc(db,'users',U.uid),{profile:ME.profile},{merge:true}).catch(()=>{})}
  updLngBtn();
  if(l=='km'){location.reload();return}
  document.documentElement.lang='en';
  document.title='NGS-HUB — Grade 12 Study Hub';
  nav();pbtn();render();applyGlobalLang();
  toast('🌐 Language: English (AI still replies in pure Khmer for Khmer subjects)');
}
const flipLang=()=>setUiLang(uiLang()=='en'?'km':'en');
A.lang=v=>setUiLang(v);
if($('#lng'))$('#lng').onclick=flipLang;
if($('#lng2'))$('#lng2').onclick=flipLang;
updLngBtn();
$('#thm').onclick=$('#thm2').onclick=flipTheme;
try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>{if(themeMode()=='auto')applyTheme()})}catch(e){}
applyTheme();

let FS=+(lsGet('fs',16)||16);document.documentElement.style.fontSize=FS+'px';
const setFS=v=>{FS=Math.min(22,Math.max(13,v));lsSet('fs',FS);document.documentElement.style.fontSize=FS+'px'};
// ---------- OFFLINE UX ----------
const netUI=()=>$('#offb').classList.toggle('hide',!OFFLINE());
const needNet=()=>{if(OFFLINE()){toast('📴 គ្មានអ៊ីនធឺណិត — មុខងារ AI ត្រូវការអ៊ីនធឺណិត');return true}return false};
// ask the service worker to keep everything this page loaded from CDNs (styles, fonts, libraries) so the app also opens with no connection
const LIBH=/^(cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com|tessdata\.projectnaptha\.com)$/;
function warmSW(){
  if(!('serviceWorker' in navigator)||OFFLINE())return;
  navigator.serviceWorker.ready.then(reg=>{
    const urls=[...new Set(performance.getEntriesByType('resource').map(e=>e.name))].filter(u=>{try{const x=new URL(u);return LIBH.test(x.hostname)&&(x.hostname!='www.gstatic.com'||x.pathname.startsWith('/firebasejs/'))}catch(e){return false}});
    (navigator.serviceWorker.controller||reg.active)?.postMessage({t:'warm',urls});
  }).catch(()=>{});
}
addEventListener('offline',()=>{netUI();toast('📴 គ្មានអ៊ីនធឺណិត — កំណត់ត្រា ប័ណ្ណ សំណួរ នៅតែមើលបាន')});
addEventListener('online',()=>{netUI();toast('✅ ត្រឡប់មកអនឡាញវិញ — កំពុងធ្វើសមកាលកម្ម');warmSW()});
netUI();
A.theme=v=>{if(THEMES.includes(v))setTheme(v)};
A.npost=async()=>{
  const c=activeCls();if(!canManageCls(c))return toast('មុខងារនេះសម្រាប់តែ Admin ថ្នាក់នេះប៉ុណ្ណោះ');
  const i=$('#nti'),t=(i&&i.value||'').trim();if(!t)return;if(!c)return toast('សូមបញ្ចូលថ្នាក់រៀន');
  await loadNotices(true);
  const items=[{id:Date.now().toString(36),t,d:today(),ts:Date.now(),cls:c},...(NOTES||[])].slice(0,30);
  try{await setDoc(doc(db,'config',noticeDocId(c)),{items});NOTES=items;NOTES_CLS=c;NOTESTS=Date.now();toast('បានផ្សាយប្រកាសសម្រាប់ '+c+' ✓');loadNotices()}
  catch(e){toast('មិនអាចផ្សាយបាន៖ '+(e.code=='permission-denied'?'សូម Publish firestore.rules ថ្មីជាមុនសិន':e.message))}
};
A.ndelpub=async id=>{
  const c=activeCls();if(!canManageCls(c))return;
  if(!confirm('លុបប្រកាសនេះឬ?'))return;
  const items=(NOTES||[]).filter(n=>n.id!=id);
  try{await setDoc(doc(db,'config',noticeDocId(c)),{items});NOTES=items;loadNotices()}catch(e){toast('មិនអាចលុបបាន')}
};
A.fsm=()=>{setFS(FS-1);toast('ទំហំអក្សរ '+FS)};A.fsp=()=>{setFS(FS+1);toast('ទំហំអក្សរ '+FS)};
A.gosched=()=>{view='sched';render()};
A.sgo=v=>{const [k,t]=v.split('|');view=k;tab=t;render()};


document.addEventListener('click',e=>{const t=e.target;if(t&&t.matches&&t.matches('input[type=date]')){try{t.showPicker()}catch(_){}}});
$('#main').onclick=e=>{
  const b=e.target.closest('[data-t],[data-a]');if(!b)return;
  if(b.dataset.t){
    const nt=b.dataset.t;
    if(nt==='ai'){
      if(tab!=='ai')PREV_TAB=tab||'files';
      tab='ai';
      render();
      return;
    }
    if(tab===nt&&$('#pane')?.childElementCount)return;
    if(tab!=='ai')PREV_TAB=tab;
    tab=nt;
    if($('#pane')&&subj(view)&&!document.body.classList.contains('ai-fs')){
      document.querySelectorAll('#main .tabs .tab[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
      const pn=$('#pane');
      pn.classList.remove('pane-fade');void pn.offsetWidth;pn.classList.add('pane-fade');
      pane();
    }else render();
    return;
  }
  if(AI_PLUS&&!e.target.closest('#ai-plus-menu,[data-a="aiplus"]')){AI_PLUS=false;$('#ai-plus-menu')?.classList.add('hide');$('#ai-plus-btn')?.classList.remove('on')}
  A[b.dataset.a]?.(b.dataset.v,b);
};

// ---------- DASHBOARD ----------
function dash(){
  const en=uiLang()=='en';
  $('#ttl').textContent=en?'Home':'ទំព័រដើម';
  const due=[];S.forEach(s=>sd(s[0]).hw.forEach(h=>due.push({...h,s})));
  due.sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
  const avg=k=>{const x=sd(k).scores;return x.length?Math.round(x.reduce((a,b)=>a+b.s/b.n,0)/x.length*100):null};
  const mEst=moeysEstScore(avg);
  const gradeBadge=!mEst?(en?'No scores yet':'មិនទាន់មានពិន្ទុ'):(en?`Grade ${mEst.g} · ${mEst.pts}/475`:`និទ្ទេស ${mEst.g} · ${mEst.pts}/475`);
  const orderedS=NAV_SUBJ_ORDER.map(k=>S.find(x=>x[0]==k)).filter(Boolean);

  $('#main').innerHTML=`<div class="max-w-3xl mx-auto space-y-4">
    <div class="flex items-center justify-between gap-3">
      <div class="min-w-0">
        <h2 class="font-extrabold text-xl md:text-2xl tracking-tight truncate">${en?'Hi':'សួស្តី'} ${esc(ME.profile?.name||(en?'Student':'សិស្សឆ្នើម'))} 👋</h2>
        <p class="text-xs text-slate-400 mt-0.5">${en?"Let's prepare for Grade A together today!":'ត្រៀមខ្លួនសម្រាប់និទ្ទេស A ជាមួយគ្នាថ្ងៃនេះ!'}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">${typeof nyInWindow==='function'&&nyInWindow()?`<button type="button" data-a="nySurprise" class="ny-reopen no-print" title="${en?'New Year 2027 Surprise':'កាដូឆ្នាំថ្មី ២០២៧'}" aria-label="${en?'Open New Year 2027 Surprise':'បើកកាដូឆ្នាំថ្មី ២០២៧'}">🎁</button>`:''}<span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/12 text-blue-400 border border-blue-400/25 shrink-0">${gradeBadge}</span></div>
    </div>

    <div id="ai-helper-banner">${keyBanner()}</div>${practiceAdminCard()}${noticeCard()}

    <div class="glass p-4 sm:p-5 bg-gradient-to-br from-blue-600/12 via-indigo-600/8 to-transparent">
      <div class="flex items-center gap-3.5">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-400/25 flex items-center justify-center text-2xl shrink-0">🔥</div>
        <div class="flex-1 min-w-0">
          <p class="text-[10.5px] text-slate-400 font-bold tracking-widest uppercase">STREAK</p>
          <div class="flex items-baseline gap-1.5 mt-0.5">
            <p class="text-3xl font-extrabold leading-none tabular-nums" data-count="${streakN}">${streakN}</p>
            <span class="text-xs font-semibold text-slate-400">${en?(streakN==1?'day':'days'):'ថ្ងៃជាប់គ្នា'}</span>
          </div>
        </div>
      </div>
      <div class="flex justify-between mt-4">${weekDots()}</div>
    </div>

    ${todayCard()}
    ${readyCard()}
    ${examCard()}

    <div class="glass p-4 sm:p-5">
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-bold text-sm flex items-center gap-1.5"><i class="fa-solid fa-list-check text-orange-400 text-xs"></i><span>${en?'Upcoming Homework':'កិច្ចការផ្ទះត្រូវធ្វើ'}</span></h3>
        <button data-a="gos" data-v="allhw" class="text-xs font-medium text-blue-400 hover:underline">${en?'View all →':'មើលទាំងអស់ →'}</button>
      </div>
      ${due.slice(0,6).map(h=>`<button data-a="gos" data-v="${h.s[0]}" class="w-full flex items-center gap-2.5 text-left text-sm py-2.5 border-b border-slate-700/35 last:border-0 hover:bg-slate-800/30 rounded-lg px-1.5 -mx-1.5 transition"><i class="fa-solid ${h.s[3]} w-5 text-center" style="color:${h.s[4]}"></i><span class="flex-1 truncate font-medium">${esc(htitle(h)||hty(h).map(c=>c[0]).join(' + ')||'កិច្ចការ')}</span><span class="text-xs tabular-nums ${h.due&&h.due<today()?'text-red-400 font-semibold':'text-slate-400'}">${h.due||(en?'No date':'មិនកំណត់')}</span></button>`).join('')||`<p class="text-sm text-slate-400">${en?'No homework due 🎉':'គ្មានកិច្ចការដល់កំណត់ទេ 🎉'}</p>`}
    </div>

    <div>
      <h3 class="font-bold text-sm mb-2.5 px-1">${en?'All 9 Subjects':'មុខវិជ្ជាទាំង ៩'}</h3>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">${orderedS.map(s=>{
        const p=sd(s[0]).hw.length,a=avg(s[0]),cd=dueC(s[0]).length;
        return `<button data-a="gos" data-v="${s[0]}" class="glass subj-card p-3.5 text-left group" style="--sc:${s[4]}">
          <div class="flex items-center justify-between mb-2.5">
            <div class="w-9 h-9 rounded-xl flex items-center justify-center" style="background:${s[4]}1f;color:${s[4]};border:1px solid ${s[4]}38"><i class="fa-solid ${s[3]}"></i></div>
            <i class="fa-solid fa-arrow-up-right text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"></i>
          </div>
          <p class="font-bold text-sm group-hover:text-blue-400 transition">${en?s[2]:s[1]}</p>
          <p class="text-[11.5px] text-slate-400 mt-0.5 tabular-nums">${en?plEn(p,'task'):`${p} កិច្ចការ`}${a!=null?` · ${en?'avg':'ពិន្ទុ'} ${a}%`:''}${cd?` · ${en?plEn(cd,'card'):`${cd} ប័ណ្ណ`}`:''}</p>
        </button>`;
      }).join('')}</div>
    </div>
  </div>`;
  animNums($('#main'));
  clearTimeout(dash._t);
  dash._t=setTimeout(()=>{if(view=='dash'&&U){loadNotices();if(canManageAny())loadPrStats()}},60);
}
A.gos=k=>{if(subj(k))go(k)};

