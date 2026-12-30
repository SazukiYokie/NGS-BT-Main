// ---------- QUIZ ----------
// quiz sessions are kept per subject (memory + localStorage) so leaving the tab and coming back resumes them
const QSES={},GENQ={},GENC={},QOPT={};
const qKey=k=>'qz:'+(U?.uid||'x')+':'+k;
const qSave=k=>{try{QSES[k]?localStorage.setItem(qKey(k),JSON.stringify(QSES[k])):localStorage.removeItem(qKey(k))}catch(e){}};
const qGet=k=>{if(QSES[k]===undefined){try{QSES[k]=JSON.parse(localStorage.getItem(qKey(k))||'null')}catch(e){QSES[k]=null}}return QSES[k]};
const QPW=new WeakSet(); // sessions that are open in the practice pop-up (not saved: after a reload the student taps «បន្តហាត់»)
const setQ=s=>{FX_COMBO=0;if(s&&Array.isArray(s.qs)&&s.qs.length&&(s.i||0)===0)s.qs=shufQuiz(s.qs);Q=s;QSES[s.k]=s;QPW.add(s);qSave(s.k)};
// pictures as a source: the photos are read by the picture model and the text is used for the next quiz / cards / worksheet. Nothing is saved to Files.
const PHT={},QBUSY={};
const phChip=k=>PHT[k]?`<p class="text-xs text-emerald-300 flex items-center gap-2 flex-wrap"><span>📷 ${PHT[k].n} រូប · AI ប្រើអត្ថបទក្នុងរូបទាំងនេះជាប្រភព (មិនរក្សាទុកក្នុងឯកសារ)</span><button data-a="phx" class="underline text-slate-300">ដកចេញ</button></p>`:'';
const phDraw=()=>document.querySelectorAll('.phc').forEach(e=>e.innerHTML=phChip(view));
A.phx=()=>{delete PHT[view];phDraw()};
const phSlice=(t,rot,n=5200)=>t.length<=n?t:t.slice(((rot||0)*Math.floor(n*.7))%(t.length-n+1)).slice(0,n);
async function phRead(k,files){
  if(needNet())return false;
  const imgs=[];for(const f of files.slice(0,4)){const u=await shrink(f,1280);if(u)imgs.push({u})}
  if(!imgs.length){toast('មិនអាចអានរូបបានទេ');return false}
  if(files.length>4)toast('ប្រើបានអតិបរមា 4 រូបម្តង — ប្រើ 4 រូបដំបូង');
  const txs=await readPhotos(imgs);endProg();
  const ok=txs.filter(Boolean),t=ok.join('\n\n').trim();
  if(t.length<20){toastL('មិនអាចអានអត្ថបទពីរូបបានទេ'+(PHERR?' ('+String(PHERR).slice(0,80)+')':'')+' — សូមថតឱ្យច្បាស់ ហើយព្យាយាមម្តងទៀត');return false}
  PHT[k]={t,n:ok.length};phDraw();return true;
}
function quiz(){
  const k=view,ss=qGet(k),sci=SCI.has(k),isM=k=='math',en=isEN(),mc=MOEYS_CFG[k];
  const mainTitle=sci?(en?'Create Exam Worksheet':'បង្កើតសន្លឹកលំហាត់'):(en?'Create Task Sheet':'បង្កើតសន្លឹកកិច្ចការ');
  const mainSub=isM?(en?'All-in-one: QCM · True/False · Exercises · Fill · Matching':'ជ្រើសចំនួន QCM · ត្រូវ/ខុស · លំហាត់ · បំពេញចន្លោះ · ផ្គូផ្គង'):sci?(en?'All-in-one: QCM · True/False · Questions · Exercises · Fill · Matching':'ជ្រើសចំនួន QCM · ត្រូវ/ខុស · សំណួរ · លំហាត់ · បំពេញចន្លោះ · ផ្គូផ្គង'):(en?'All-in-one: QCM · True/False · Questions · Fill · Matching':'ជ្រើសចំនួន QCM · ត្រូវ/ខុស · សំណួរ · បំពេញចន្លោះ · ផ្គូផ្គង');
  const moeysBtn=`<button data-a="moeysopen" class="btn btn-sec w-full py-2.5 flex items-center justify-between gap-2 px-3.5 text-left border-amber-400/35">
    <span class="min-w-0 flex items-center gap-2.5">
      <span class="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-landmark text-xs"></i></span>
      <span class="min-w-0">
        <span class="block text-xs sm:text-sm font-bold truncate">${en?'Official MoEYS Full Paper':'វិញ្ញាសាពេញលេញតាមទម្រង់ក្រសួង (MoEYS)'}</span>
        <span class="block text-[11px] text-slate-400 truncate">${en?`${mc.pts} pts · ${mc.dur} min · Official rubric`:`${mc.pts} ពិន្ទុ · ${mc.dur} នាទី · មានអត្រាកំណែផ្លូវការ`}</span>
      </span>
    </span>
    <i class="fa-solid fa-chevron-right text-xs text-amber-400 shrink-0"></i>
  </button>`;
  const khmEssayBtn=k=='khm'?`<button data-a="kheopen" class="btn btn-sec w-full py-2.5 flex items-center justify-between gap-2 px-3.5 text-left border-rose-400/35">
    <span class="min-w-0 flex items-center gap-2.5">
      <span class="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-feather-pointed text-xs"></i></span>
      <span class="min-w-0">
        <span class="block text-xs sm:text-sm font-bold truncate">${en?'Khmer Essay Studio (50 pts)':'ស្ទូឌីយោតែងសេចក្តី (៥០ ពិន្ទុ · MoEYS)'}</span>
        <span class="block text-[11px] text-slate-400 truncate">${en?'Explanatory · Discussion · Comparison + Rubric':'ប្រធានពន្យល់ · ពិភាក្សា · ប្រៀបធៀប + ដាក់ពិន្ទុអត្រាកំណែ'}</span>
      </span>
    </span>
    <i class="fa-solid fa-chevron-right text-xs text-rose-400 shrink-0"></i>
  </button>`:'';
  const btns=sci
    ?`<button data-a="wsbopen" class="btn w-full py-3.5 flex-col !gap-0.5 text-center">
        <span class="text-sm sm:text-base font-bold flex items-center justify-center gap-2"><i class="fa-solid fa-file-signature"></i>${mainTitle}</span>
        <span class="text-[11px] font-normal opacity-90">${mainSub}</span>
      </button>
      <div class="grid grid-cols-2 gap-2">
        <button data-a="qzmopen" class="btn btn-sec text-xs sm:text-sm px-2.5"><i class="fa-solid fa-bolt text-sky-400"></i>${en?'Quick Quiz':'បង្កើតសំណួរ'}</button>
        <button data-a="lkmopen" class="btn btn-sec text-xs sm:text-sm px-2.5">${isM?`📝 ${en?'Likely Exam Exercises':'លំហាត់ងាយចេញប្រឡង'}`:`🔮 ${en?'Likely Exam':'សំណួរងាយចេញប្រឡង'}`}</button>
      </div>${moeysBtn}`
    :`<button data-a="wsbopen" class="btn w-full py-3.5 flex-col !gap-0.5 text-center">
        <span class="text-sm sm:text-base font-bold flex items-center justify-center gap-2"><i class="fa-solid fa-clipboard-list"></i>${mainTitle}</span>
        <span class="text-[11px] font-normal opacity-90">${mainSub}</span>
      </button>
      <button data-a="lkmopen" class="btn btn-sec w-full text-xs sm:text-sm">🔮 ${en?'Likely Exam Questions':'សំណួរងាយចេញប្រឡង'}</button>${moeysBtn}${khmEssayBtn}`;
  $('#pane').innerHTML=`<div class="space-y-2.5 mb-3">${btns}</div>
  <div id="qz"></div>
  <div id="qsw"></div>
  ${shBox('q')}`;
  shWire();qsLoad(k).then(()=>{if(view==k&&tab=='quiz')drawQS()});
  if(ss){Q=ss;showQ()}
  
}
A.mk=async(_,b,cfg)=>{
  const k=view;if(needNet())return;if(GENQ[k]&&Date.now()-GENQ[k]<6e5)return toast('កំពុងបង្កើតសំណួរ… សូមរង់ចាំបន្តិច');
  const N=Math.max(1,Math.min(150,Math.floor(+(cfg?.n??$('#qn')?.value??10)))),LV=cfg?.l||$('#ql')?.value||'medium',KD=cfg?.ty||$('#qk')?.value||'mcq';
  if(N>60&&!confirm('សំណួរ '+N+' ត្រូវប្រើពេលយូរ។ បន្តឬ?'))return;
  const top=String(cfg?.t??$('#qt')?.value??'').trim(),lbl=String(cfg?.lbl||top||'').trim(),src=cfg?.src??$('#src')?.value??'all';
  GENQ[k]=Date.now();QOPT[k]={t:top,n:String(N),l:LV,ty:KD,src};
  if(b)b.disabled=true;
  const job=jobStart({k,title:'សំណួរតេស្ត'+(lbl?' · '+lbl.slice(0,22):''),total:N,estSec:Math.max(12,Math.round(N*1.8+8)),step:'កំពុងអានមេរៀន…',onCancel:()=>{GENQ[k]=0;if(b)b.disabled=false;if(view==k&&tab=='quiz'&&$('#qz'))$('#qz').innerHTML=''}});
  
  const fullTxt=await getFullSrcText(k,src,top);
  const pMax=(KD=='short'||KD=='match')?6:15,srcB=mkSrcBatcher(fullTxt,N,pMax);
  const qs=await genMany(N,'កំពុងបង្កើតសំណួរ',async(n,prev,o)=>{
    const cx=srcB.pick(o.rot),ang=srcB.angle(o.rot),realTop=topicMatchesSrc(fullTxt,top)?top:'';
    const avoidStr=prev.length?' STRICT NO-DUPLICATE CONCEPT RULE: NEVER ask again, rephrase, or flip any of these already-covered concepts: '+prev.join(' | ').slice(0,4200)+'.':'';
    const r=await ask([{role:'system',content:sys(k)+qPrompt(k,KD,n,LV)+(cx?' STRICT UPLOADED-LESSON-ONLY RULE: Use ONLY the uploaded lesson excerpt provided below — NEVER add outside chapters.':'')+avoidStr},{role:'user',content:`Make ${n} DISTINCT, non-overlapping questions${realTop?` about: ${realTop}`:''}. ${ang}${cx?`\nLesson excerpt:\n"""${cx.slice(0,8500)}"""`:''}`}],false,false,t=>parseQ2(t,k).some(x=>wantTy(KD,x)),job.sig,{rot:o.rot,effort:KD=='short'?'high':'medium',deep:KD=='short'?1:0,mt:(KD=='mcq'||KD=='tf'?2800+n*440:2800+n*540)});
    return await verifyQuiz(k,parseQ2(r,k).filter(x=>wantTy(KD,x)),job.sig);
  },'q',(d,t,st)=>jobStep(job,d,st),job.sig,{perMax:pMax,distinctChunks:srcB.chunks.length});
  if(b)b.disabled=false;GENQ[k]=0;const here=view==k&&tab=='quiz';
  if(job.cancelled)return;
  if(!qs.length){jobFail(job,'មិនអាចបង្កើតសំណួរបានទេ '+(ERR||''));if(here&&$('#qz'))$('#qz').innerHTML='<p class="text-sm text-amber-300">មិនអាចបង្កើតសំណួរបានទេ '+esc(ERR||'សូមព្យាយាមម្តងទៀត')+'</p>';return}
  const sid=NID();setQ({k,qs,i:0,s:0,sid,t:top});if(here)showQ();jobDone(job,qs.length+' សំណួរ',()=>jobGoTab(k,'quiz',()=>{Q=qGet(k);if(Q)A.qzopen();else A.qsplay(sid)}));
  qsLoad(k).then(()=>{QSETS[k].unshift({id:sid,t:defTitle(lbl,'q',qs.length,k),d:today(),qs:qs.map(slimQ)});return qsSave(k)}).then(()=>{if(view==k&&tab=='quiz')drawQS()});
  if(qs.length<N)toastL('⚠ បានតែ '+qs.length+'/'+N+' សំណួរ ('+(ERR?ERR.slice(0,70):'AI ឆ្លើយមិនគ្រប់')+') · អ្នកអាចធ្វើឥឡូវ ឬចុចម្តងទៀត');
};
function qBody(q){
  if(q.ty=='fill')return `<input id="qa" class="inp" placeholder="វាយចម្លើយរបស់អ្នក…" autocomplete="off" autocapitalize="off" spellcheck="false"><button data-a="qfill" class="btn w-full mt-2.5">ពិនិត្យចម្លើយ</button>`;
  if(q.ty=='short')return `<textarea id="qa" rows="3" class="inp" placeholder="សរសេរចម្លើយរបស់អ្នកនៅទីនេះ…"></textarea><button data-a="qshort" class="btn w-full mt-2.5"><i class="fa-solid fa-wand-magic-sparkles"></i>ឱ្យ AI ពិនិត្យចម្លើយ</button>`;
  if(q.ty=='match'){
    if(!q.sh||q.sh.length!=q.pairs.length){const n=q.pairs.length;let o;do{o=shuf([...Array(n).keys()])}while(n>1&&o.every((v,i)=>v==i));q.sh=o;if(Q)qSave(Q.k)} // q.sh[x] = which pair stands at letter x
    if(Q&&(!Array.isArray(Q.mp)||Q.mp.length!=q.pairs.length))Q.mp=Array(q.pairs.length).fill(null);
    const mp=Q?.mp||[];
    return `<div class="rounded-xl p-3 mb-3 bg-black/10 text-sm space-y-1.5 border border-slate-700/35">${q.sh.map((j,x)=>`<p class="leading-relaxed"><b class="text-sky-400 mr-1">${KL[x]}.</b> ${esc(fixTex(q.pairs[j][1]))}</p>`).join('')}</div>
    <div class="space-y-2 mb-3">${q.pairs.map((p,i)=>{
      const chosen=mp[i],hasPick=chosen!==null&&chosen!==undefined&&chosen!=='';
      const pills=q.sh.map((_,x)=>`<button type="button" data-a="qmpick" data-v="${i}|${x}" class="mpill${hasPick&&+chosen===x?' on':''}">${KL[x]}</button>`).join('');
      return `<div class="mrow qmr" data-qmr="${i}"><span class="flex-1 min-w-[140px] text-sm leading-relaxed break-words"><b>${i+1}.</b> ${esc(fixTex(p[0]))}</span><div class="mpills">${pills}</div></div>`;
    }).join('')}</div><p id="qm-err" class="hide text-xs font-semibold text-amber-400 mb-2 text-center"></p><button type="button" data-a="qmatch" class="btn w-full">ពិនិត្យចម្លើយ</button>`;
  }
  return '<div class="qopts">'+q.options.map((o,j)=>`<button data-a="pick" data-v="${j}" class="qo glass-soft transition"><span class="ql">${'ABCDEFGH'[j]||j+1}</span><span class="qt">${esc(fixTex(o))}</span></button>`).join('')+'</div>';
}
function qzvOpen(){
  if($('#qzv'))return;
  const o=document.createElement('div');o.id='qzv';o.className='ovbg';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','ហាត់សំណួរ');
  o.onclick=async e=>{
    const hb=e.target.closest('[data-qh]');
    if(hb&&Q&&!Q.done){
      const q=qCur(Q);if(!q)return;
      const runAiH=async()=>{
        if(Q.hBusy)return;
        Q.hBusy=true;const b0=$('#qh-hbox');if(b0)b0.outerHTML=hintBoxHTML(q,Q.k,true,'qh',true);
        const got=await aiMakeHint(Q.k,q);
        Q.hBusy=false;
        if(got&&Q&&qCur(Q)===q){q.hint=got;qSave(Q.k)}
        const b1=$('#qh-hbox');if(b1){b1.outerHTML=hintBoxHTML(q,Q.k,!!Q.hOpen,'qh',false);rm($('#qh-hbox'))}
      };
      if(hb.dataset.qh=='hint'){
        Q.hOpen=!Q.hOpen;
        if(Q.hOpen&&(!q.hint||!String(q.hint).trim())&&hasKey()&&!OFFLINE()){await runAiH();return}
        const box=$('#qh-hbox');if(box){box.outerHTML=hintBoxHTML(q,Q.k,!!Q.hOpen,'qh',!!Q.hBusy);rm($('#qh-hbox'))}
      }else if(hb.dataset.qh=='aihint'){await runAiH()}
      return;
    }
    const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.v,b);
  };
  o.innerHTML=`<div class="wtop"><button data-a="qzclose" class="wib" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button><div class="wt"><b id="qzv-t"></b><span id="qzv-pg" class="text-xs text-slate-400"></span></div><button type="button" data-a="pcalc" class="wib" style="background:#0b62e8;color:#fff;border-color:rgba(255,255,255,.18)" title="ម៉ាស៊ីនគិតលេខ" aria-label="បើកម៉ាស៊ីនគិតលេខ"><i class="fa-solid fa-calculator text-sm"></i></button></div><div class="wbar"><i id="qzv-bar"></i></div><div id="qzv-b" class="wb"><div class="wi"><div id="qzp"></div></div></div><div id="qw" class="qzf"></div>`;
  document.body.appendChild(o);try{if(history.state&&history.state.wsv)history.replaceState({qzv:1},'');else history.pushState({qzv:1},'')}catch(e){}
}
const SOL_WAIT=90000; // 1 minute 30 seconds wait to view solution/answer after a wrong answer on redo
const qCurIdx=S=>S?.redoMode?(Number.isInteger(S.wrongIdxs?.[S.redoPos])?S.wrongIdxs[S.redoPos]:-1):(S?.i??-1);
const qCur=S=>{const i=qCurIdx(S);return i>=0?(S.qs?.[i]||null):null};
const fmtCd=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
let QTMR=null;
const stopQTmr=()=>{if(QTMR){clearInterval(QTMR);QTMR=null}};
function qzvClose(pop){stopQTmr();const o=$('#qzv');if(!o)return;o.remove();if(!pop&&history.state&&history.state.qzv){try{history.back()}catch(e){}}}
addEventListener('popstate',()=>{if($('#qzv')){if(Q)QPW.delete(Q);qzvClose(true);showQ()}});
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#qzv')&&!$('#fv')&&!$('#hed')&&!$('#ngs-calc-dlg')?.open)A.qzclose()});
A.qzopen=()=>{
  if(!Q)return;
  if(!Q.redoMode&&!(Q.wrongIdxs&&Q.wrongIdxs.length)&&Array.isArray(Q.qs)&&Q.qs.length>1&&Q.i<Q.qs.length){
    const from=Q.done?Q.i+1:Q.i;
    if(Q.qs.length-from>1){
      const head=Q.qs.slice(0,from),tail=shufQuiz(Q.qs.slice(from));
      Q.qs=[...head,...tail];
      qSave(Q.k);
    }
  }
  QPW.add(Q);
  const p=$('#qzp');if(p)p.dataset.i='';
  showQ();
};
A.qzclose=()=>{if(Q)QPW.delete(Q);qzvClose();showQ()};
const qzDone=()=>{const n=Q.qs.length;if(!Q.fin){Q.fin=1;const d=sd(Q.k);d.scores=[...d.scores,{s:Q.s,n,d:today(),...(Q.t?{t:String(Q.t).slice(0,40)}:{})}].slice(-20);save(Q.k);qSave(Q.k)}return n};
// ---------- EXERCISE-SPECIFIC SMART HINT ENGINE (EXACT SAVED HINT + AUTO-AI + PRECISION FALLBACK + BATCH GENERATOR) ----------
function smartHint(q,k){
  if(q&&q.hint&&String(q.hint).trim())return String(q.hint).trim();
  const tx=String(q?.q||''),en=k=='eng';
  const hasC=/°\s*C|\\circ\s*C|អង្សាសេ/i.test(tx),hasAtm=/\batm\b/i.test(tx);
  const cNote=hasC?' (កុំភ្លេចបំប្លែង ${}^{\\circ}\\text{C}$ ទៅ $\\text{K}$ ដោយ $T = t + 273$)':'';
  const atmNote=hasAtm?' (បំប្លែង $1\\text{ atm}=10^{5}\\text{ Pa}$)':'';
  if(k=='phys'){
    if(/កាណូ|Carnot/i.test(tx)){
      if(/Q_?\{?C\}?|Q_?\{?H\}?|បញ្ចេញកម្ដៅ|ស្រូបកម្ដៅ/.test(tx)&&!/ទិន្នផល|e_?C|\\eta/.test(tx))return "ចំពោះម៉ាស៊ីនកាណូ អនុវត្តសមាមាត្រកម្ដៅ និងសីតុណ្ហភាពដាច់ខាត $\\frac{|Q_C|}{Q_H} = \\frac{T_C}{T_H}$ ដើម្បីទាញរកទំហំដែលត្រូវរក"+cNote+"។";
      if(/កម្មន្ត|W\b/.test(tx))return "ចំពោះម៉ាស៊ីនកាណូ រកទិន្នផល $e_C = 1 - \\frac{T_C}{T_H}$ ឬរក $|Q_C|$ តាម $\\frac{|Q_C|}{Q_H} = \\frac{T_C}{T_H}$ រួចគណនាកម្មន្តដោយ $W = e_C Q_H = Q_H - |Q_C|$"+cNote+"។";
      return "ចំពោះម៉ាស៊ីនកាណូ អនុវត្តរូបមន្តទិន្នផល $e_C = 1 - \\frac{T_C}{T_H}$ ដោយប្រើសីតុណ្ហភាពគិតជា $\\text{K}$"+cNote+"។";
    }
    if(/ម៉ាស៊ីនកម្ដៅ|ធុងក្ដៅ|ធុងត្រជាក់|Q_?\{?H\}?|Q_?\{?C\}?/.test(tx)){
      if(/អានុភាព|P\s*=|វិនាទី|នាទី/.test(tx))return "គណនាកម្មន្ត $W = Q_H - |Q_C|$ ឬ $W = e Q_H$ រួចប្រើរូបមន្តអានុភាព $P = \\frac{W}{t}$ ដោយបំប្លែងពេល $t$ ទៅជាវិនាទី ($\\text{s}$)។";
      if(/ទិន្នផល|e\b|\\eta/.test(tx))return "ប្រើរូបមន្តទិន្នផលម៉ាស៊ីនកម្ដៅ $e = \\frac{W}{Q_H} = 1 - \\frac{|Q_C|}{Q_H}$ ដោយផ្ទៀងផ្ទាត់ថា $Q_H$ ជាកម្ដៅស្រូប និង $|Q_C|$ ជាកម្ដៅបញ្ចេញ។";
      return "ប្រើទំនាក់ទំនងរក្សាថាមពលនៃម៉ាស៊ីនកម្ដៅ $W = Q_H - |Q_C|$ ដើម្បីទាញរកទំហំដែលសំណួរសួរ។";
    }
    if(/អាដ្យាបាទិច/.test(tx))return "ក្នុងលំនាំអាដ្យាបាទិច គ្មានការប្តូរកម្ដៅ ($Q = 0$) ដូច្នេះ $\\Delta U = -W$ និងអនុវត្ត $pV^{\\gamma}=\\text{ថេរ}$ ឬ $TV^{\\gamma-1}=\\text{ថេរ}$។";
    if(/សីតុណ្ហភាពថេរ|អ៊ីសូទែម/.test(tx))return "ក្នុងលំនាំសីតុណ្ហភាពថេរ $\\Delta U = 0$ ដូច្នេះ $Q = W = nRT\\ln\\frac{V_2}{V_1}$ និង $p_1V_1 = p_2V_2$"+cNote+"។";
    if(/សម្ពាធថេរ|អ៊ីសូបារ/.test(tx))return "ក្នុងលំនាំសម្ពាធថេរ គណនាកម្មន្តដោយ $W = p\\Delta V = nR\\Delta T$"+atmNote+cNote+"។";
    if(/មាឌថេរ|អ៊ីសូករ/.test(tx))return "ក្នុងលំនាំមាឌថេរ $\\Delta V = 0 \\implies W = 0$ ដូច្នេះ $Q = \\Delta U = nC_V\\Delta T$។";
    if(/ល្បឿនប្រសិទ្ធ|v_?\{?rms\}?/.test(tx))return "ប្រើរូបមន្តល្បឿនប្រសិទ្ធ $v_{rms} = \\sqrt{\\frac{3RT}{M}}$ ដោយបំប្លែងម៉ាសម៉ូល $M$ ទៅជា $\\text{kg/mol}$"+cNote+"។";
    if(/ថាមពលស៊ីនេទិចមធ្យម|E_?k/.test(tx))return "ប្រើរូបមន្តថាមពលស៊ីនេទិចមធ្យមនៃម៉ូលេគុល $\\overline{E}_k = \\frac{3}{2}k_BT$ ដោយ $k_B = 1.38\\times 10^{-23}\\text{ J/K}$"+cNote+"។";
    if(/\\Delta U|ថាមពលក្នុង/.test(tx))return "អនុវត្តច្បាប់ទី១ ទែម៉ូឌីណាមិច $\\Delta U = Q - W$ (ឬ $U = \\frac{3}{2}nRT$ ចំពោះឧស្ម័នម៉ូណូអាតូម) ដោយប្រយ័ត្នសញ្ញា $Q$ និង $W$។";
    if(/ឧស្ម័ន|ប៉ាស្កាល់|ម៉ូល|សម្ពាធ/.test(tx))return "ប្រើសមីការភាពឧស្ម័នបរិសុទ្ធ $pV = nRT = \\frac{m}{M}RT$ ដោយបំប្លែងខ្នាតទៅ SI"+atmNote+cNote+"។";
    if(/រេសូណង់/.test(tx))return "នៅពេលមានរេសូណង់អគ្គិសនី $Z_L = Z_C \\implies Z = R$, $\\omega_0 = \\frac{1}{\\sqrt{LC}}$ និង $I_{\\max} = \\frac{U}{R}$។";
    if(/RLC|អាំងប៉េដង់|ចរន្តឆ្លាស់|ផាស|កុងដង់សាទ័រ|បូប៊ីន/.test(tx))return "គណនា $Z_L = L\\omega$ និង $Z_C = \\frac{1}{C\\omega}$ ជាមុន រួចប្រើ $Z = \\sqrt{R^2+(Z_L-Z_C)^2}$, $U = ZI$ និង $\\cos\\varphi = \\frac{R}{Z}$។";
    if(/ឡូរ៉ង់|បន្ទុក|អេឡិចត្រុង|ប្រូតុង/.test(tx))return "ប្រើរូបមន្តកម្លាំងឡូរ៉ង់ $F = |q|vB\\sin\\theta$ (និងកាំគន្លងរង្វង់ $R = \\frac{mv}{|q|B}$ បើសួររកកាំ)។";
    if(/ភ្លុច|អាំងឌុចស្យុង|កម្លាំងអេឡិចត្រូម៉ូទ័រ|ហ្វារ៉ាដេ/.test(tx))return "គណនាភ្លុចម៉ាញេទិច $\\Phi = NBS\\cos\\theta$ រួចប្រើច្បាប់ហ្វារ៉ាដេ $e = -\\frac{\\Delta\\Phi}{\\Delta t}$ (ឬ $e = -L\\frac{\\Delta i}{\\Delta t}$ ចំពោះអូតូអាំងឌុចស្យុង)។";
    if(/ដែនម៉ាញេទិច|សូលេណូអ៊ីត|ឡាប្លាស/.test(tx))return "ជ្រើសរូបមន្តដែនម៉ាញេទិចឱ្យត្រូវរាងខ្សែចម្លង ($B_{\\text{ត្រង់}}=\\frac{\\mu_0 I}{2\\pi r}$, $B_{\\text{សូលេណូអ៊ីត}}=\\mu_0 n I$) ឬ $F=BIL\\sin\\theta$។";
    if(/ជ្រៀតជ្រែក|យ៉ាំង|អាំងទែហ្វេរ៉ង់/.test(tx))return "ប្រើចន្លោះភ្លឺ $i = \\frac{\\lambda D}{a}$ ឬពិនិត្យលក្ខខណ្ឌផលសងដំណើរ $d_2-d_1 = k\\lambda$ (អតិបរមា) និង $(k+\\frac{1}{2})\\lambda$ (អប្បបរមា)។";
    if(/រលក|ប្រេកង់|ជំហានរលក|ខួប/.test(tx))return "ប្រើទំនាក់ទំនង $v = \\lambda f = \\frac{\\lambda}{T}$ និង $\\omega = 2\\pi f = \\frac{2\\pi}{T}$ ដោយផ្ទៀងផ្ទាត់ខ្នាត SI។";
    if(/ផូតុង|ប្រកាសអគ្គិសនី|វិទ្យុសកម្ម|ពាក់កណ្តាលជីវិត/.test(tx))return "ប្រើ $E = hf = \\frac{hc}{\\lambda}$ (ផលប្រកាសអគ្គិសនី $E_{k,\\max}=hf-W_0$) ឬ $N = N_0 e^{-\\lambda t} = \\frac{N_0}{2^{t/T}}$ សម្រាប់វិទ្យុសកម្ម។";
    return "ស្រង់សមត្ថកម្មទាំងអស់ពីប្រធានលំហាត់ ពិនិត្យខ្នាតឱ្យត្រូវគ្នា រួចជ្រើសរូបមន្តរូបវិទ្យាដែលភ្ជាប់ទំហំស្គាល់ទៅទំហំត្រូវរក។";
  }
  if(k=='math'){
    if(/\\(?:sin|cos|tan|cot)\^\{?-1\}?|arcsin|arccos|arctan|អនុគមន៍ច្រាសត្រីកោណ/.test(tx)){
      if(/ដេរីវេ|f'\(|y'|\\frac\{d/.test(tx))return "អនុវត្តរូបមន្តដេរីវេនៃអនុគមន៍ត្រីកោណមាត្រច្រាស (ដូចជា $(\\sin^{-1}u)'=\\frac{u'}{\\sqrt{1-u^2}}$, $(\\tan^{-1}u)'=\\frac{u'}{1+u^2}$) ដោយប្រយ័ត្នសញ្ញា និង $u'$។";
      return "តាង $\\theta = \\sin^{-1}x$ (ឬ $\\cos^{-1}x$) រួចប្រើអត្តសញ្ញាណមុំបំពេញ $\\cos\\left(\\frac{\\pi}{2}-\\theta\\right) = \\sin\\theta$ ដើម្បីទាញរកទំនាក់ទំនង។";
    }
    if(/\\lim|លីមីត/.test(tx)){
      if(/\\infty|អនន្ត/.test(tx))return "ពិនិត្យរាងមិនកំណត់នៅអនន្ត៖ ចាប់តួដឺក្រេខ្ពស់ជាងគេជាកត្តារួម (ឬគុណកន្សោមឆ្លាស់បើកម្លាំងអនន្តស្មើគ្នា) ហើយប្រយ័ត្នសញ្ញា $\\sqrt{x^2}=|x|$។";
      return "ជំនួសតម្លៃដំបូងដើម្បីស្គាល់រាង $\\frac{0}{0}$ រួចបំបែកកត្តា គុណកន្សោមឆ្លាស់ ឬប្រើលីមីតស្តង់ដារ ($\\frac{\\sin u}{u}\\to 1$, $\\frac{e^u-1}{u}\\to 1$, $\\frac{\\ln(1+u)}{u}\\to 1$)។";
    }
    if(/ដេរីវេ|f'\(|y'|\\frac\{d/.test(tx)){
      if(/និយមន័យ/.test(tx))return "ប្រើនិយមន័យដេរីវេ $f'(x_0) = \\lim_{x\\to x_0}\\frac{f(x)-f(x_0)}{x-x_0}$ (ឬ $\\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}$) រួចសម្រួលកត្តារួម។";
      if(/បន្ទាត់ប៉ះ/.test(tx))return "គណនា $f(x_0)$ និងមេគុណប្រាប់ទិស $k = f'(x_0)$ រួចជំនួសក្នុងសមីការបន្ទាត់ប៉ះ $y = f'(x_0)(x-x_0) + f(x_0)$។";
      return "កំណត់ក្បួនដេរីវេដែលត្រូវប្រើ ($(uv)'=u'v+uv'$, $(\\frac{u}{v})'=\\frac{u'v-uv'}{v^2}$, ឬ $[f(u)]'=u'f'(u)$) ហើយពិនិត្យមេគុណ $u'$ ឱ្យច្បាស់។";
    }
    if(/ភាពជាប់/.test(tx))return "ពិនិត្យលក្ខខណ្ឌភាពជាប់ត្រង់ $x_0$៖ គណនា $\\lim_{x\\to x_0^-}f(x)$, $\\lim_{x\\to x_0^+}f(x)$ និងប្រៀបធៀបជាមួយ $f(x_0)$។";
    if(/\\int|អាំងតេក្រាល|ព្រីមីទីវ/.test(tx))return "ពិនិត្យថាអាចតាងអថេរជំនួយ $u$ ឱ្យចេញរាង $u'f(u)$ ឬប្រើអាំងតេក្រាលដោយផ្នែក $\\int u\\,dv = uv - \\int v\\,du$។";
    if(/កុំផ្លិច|\|z\||\\arg|ដឺម័រ/.test(tx))return "បំបែកផ្នែកពិត $a$ និងផ្នែកនិម្មិត $b$ ដើម្បីរកម៉ូឌុល $r=\\sqrt{a^2+b^2}$ និងអាគុយម៉ង់ $\\theta$ (ឬប្រើរូបមន្តដឺម័រចំពោះស្វ័យគុណ $z^n$)។";
    if(/ឌីផេរ៉ង់ស្យែល|y''/.test(tx))return "សរសេរសមីការសម្គាល់ $ar^2+br+c=0$ រួចគណនា $\\Delta$ ដើម្បីជ្រើសទម្រង់ចម្លើយទូទៅឱ្យត្រូវករណី។";
    if(/\\ln|\\log|លោការីត|e\^|អិចស្ប៉ូ/.test(tx))return "ពិនិត្យដែនកំណត់ជាមុន រួចប្រើលក្ខណៈ $\\ln(ab)=\\ln a+\\ln b$, $\\ln(a^n)=n\\ln a$ ឬ $e^{a+b}=e^a e^b$។";
    if(/ប្រូបាប|បន្សំ|រៀប|ចម្លាស់/.test(tx))return "កំណត់ចំនួនករណីសរុប $n(\\Omega)$ និងពិនិត្យថាលំដាប់សំខាន់ ($A_n^p$) ឬមិនសំខាន់ ($C_n^p$) មុនគណនា $P(A)=\\frac{n(A)}{n(\\Omega)}$។";
    if(/ប្លង់|វ៉ិចទ័រ|លំហ|ស្កាលែ/.test(tx))return "កំណត់កូអរដោណេវ៉ិចទ័រ ឬវ៉ិចទ័រណរម៉ាល់ $\\vec{n}(A,B,C)$ រួចអនុវត្តរូបមន្តផលគុណស្កាលែ ឬចម្ងាយពីចំណុចទៅប្លង់។";
    return "វិភាគទម្រង់កន្សោមក្នុងប្រធានលំហាត់ ជ្រើសរូបមន្តឬទ្រឹស្តីបទដែលសមស្រប ហើយផ្ទៀងផ្ទាត់លក្ខខណ្ឌកំណត់មុនជ្រើសចម្លើយ។";
  }
  if(k=='chem'){
    if(/ពាក់កណ្តាលប្រតិកម្ម|t_?\{?1\/2\}?/.test(tx))return "រកតម្លៃអតិបរមា ឬកំហាប់ដំបូង រួចរកពេលដែលកំហាប់អង្គធាតុប្រតិករនៅសល់ពាក់កណ្តាល ($[A]=\\frac{[A]_0}{2}$)។";
    if(/ល្បឿន|ស៊ីនេទិច|កាតាលីករ/.test(tx))return "ប្រើទំនាក់ទំនងល្បឿនតាមមេគុណសមីការ $\\frac{v(A)}{a}=\\frac{v(C)}{c}$ និងប្រយ័ត្នសញ្ញាដកចំពោះល្បឿនបំបាត់អង្គធាតុប្រតិករ។";
    if(/អត្រាកម្ម|សមមូល/.test(tx))return "នៅចំណុចសមមូល $n(\\mathrm{H_3O^+}) = n(\\mathrm{OH^-}) \\implies a C_a V_a = b C_b V_b$ ដោយផ្ទៀងផ្ទាត់មាឌឱ្យមានខ្នាតដូចគ្នា។";
    if(/pH|pOH|អាស៊ីត|បាស|Ka|Kb|តំប៉ុង/.test(tx))return "កំណត់ថាជាអាស៊ីត/បាសខ្លាំងឬខ្សោយ (ឬតំប៉ុង $\\text{pH}=\\text{p}K_a+\\log\\frac{[\\text{បាស}]}{[\\text{អាស៊ីត}]}$) រួចគណនា $[\\mathrm{H_3O^+}]$ ឬ $\\text{pH}=-\\log[\\mathrm{H_3O^+}]$។";
    if(/លំនឹង|Kc|Kp/.test(tx))return "សរសេរកន្សោម $K_c = \\frac{[C]^c[D]^d}{[A]^a[B]^b}$ ដោយដាក់តែសារធាតុរលាយ និងឧស្ម័ន (មិនដាក់សូលីត ឬទឹកសុទ្ធ)។";
    if(/អគ្គិសនីវិភាគ|ថ្មពិល|ហ្វារ៉ាដេ|អុកស៊ីតកម្ម|រេដុកម្ម/.test(tx))return "កំណត់អាណូត (អុកស៊ីតកម្ម) និងកាតូត (រេដុកម្ម) រួចប្រើ $E^{\\circ}_{\\text{ថ្មពិល}}=E^{\\circ}_{\\text{កាតូត}}-E^{\\circ}_{\\text{អាណូត}}$ ឬ $m=\\frac{MIt}{nF}$។";
    if(/អេស្ទែ|សាប៊ូ|ទិន្នផល|សរីរាង្គ/.test(tx))return "ថ្លឹងសមីការ រកអង្គធាតុប្រតិករកំណត់ដើម្បីគណនាម៉ូលទ្រឹស្តី រួចប្រើ $Rd=\\frac{n_{\\text{ជាក់ស្តែង}}}{n_{\\text{ទ្រឹស្តី}}}\\times 100\\%$។";
    return "ថ្លឹងសមីការគីមីជាមុន គណនាចំនួនម៉ូល $n=\\frac{m}{M}=CV$ រួចប្រើសមាមាត្រម៉ូលតាមមេគុណស្ទ័គីយ៉ូម៉ែត្រ។";
  }
  if(k=='bio'){
    if(/ស្វ័យដំឡើងទ្វេ|ដំឡើងទ្វេ/.test(tx))return "ចំពោះការស្វ័យដំឡើងទ្វេ $k$ ដង ប្រើ $N_{\\text{កូន}}=2^k$, $M_{\\text{សេរី}}=M(2^k-1)$ និង $LH_{\\text{ផ្តាច់}}=LH(2^k-1)$។";
    if(/ADN|DNA|នុយក្លេអូទីត|សម្ព័ន្ធអ៊ីដ្រូសែន|ស្ពៀ/.test(tx))return "ប្រើប្រព័ន្ធសមីការ $M=2A+2G$, $LH=2A+3G$ និងប្រវែង $L=\\frac{M}{2}\\times 3.4\\text{ \\AA}$ ដើម្បីរក $A, T, G, C$។";
    if(/ARNm|ប្រូតេអ៊ីន|កូដុង|អាស៊ីតអាមីនេ|ប៉ិបទីត/.test(tx))return "ប្រើ $rM=\\frac{M}{2}$, ចំនួនកូដុង $=\\frac{rM}{3}$, និងអាស៊ីតអាមីនេក្នុងប្រូតេអ៊ីនពេញលេញ $=\\frac{rM}{3}-2$។";
    if(/មីតូស|មេយ៉ូស|ក្រូម៉ូសូម/.test(tx))return "ពិនិត្យដំណាក់កាលចំណែកកោសិកា និងប្រើ $N_{\\text{កោសិកា}}=a\\cdot 2^k$ សម្រាប់មីតូស $k$ ដង។";
    if(/បង្កាត់|ហ្សែន|ហ្វេណូទីប|ម៉ង់ដែល/.test(tx))return "កំណត់លក្ខណៈលុប/អន់ពីសមាមាត្រកូន $F_1, F_2$ រួចសរសេរហ្សែណូទីបមេបា ($P$) និងកាម៉ែត ($G$)។";
    return "អានពាក្យគន្លឹះជីវវិទ្យាក្នុងសំណួរ រំលឹកដំណាក់កាល ឬរូបមន្តដែលត្រូវនឹងប្រធានបទនេះមុនជ្រើសចម្លើយ។";
  }
  if(en){
    if(q?.ty=='fill')return "Check the grammar structure around the blank (tense, part of speech, singular/plural, or preposition).";
    if(q?.ty=='match')return "Match the pairs you are 100% sure of first, then use elimination for the remaining ones.";
    return "Read key signal words in the sentence (tense markers, subject-verb agreement, context clues) and eliminate clearly wrong options first.";
  }
  if(q?.ty=='match')return "ផ្គូផ្គងគូណាដែលអ្នកច្បាស់ ១០០% ជាមុនសិន រួចប្រើវិធីជម្រុះសម្រាប់គូដែលនៅសល់។";
  if(q?.ty=='fill')return "អានប្រយោគទាំងមូលមុននិងក្រោយចន្លោះ ដើម្បីកំណត់ពាក្យគន្លឹះ ឈ្មោះ ឬកាលបរិច្ឆេទដែលត្រូវបំពេញ។";
  return "អានពាក្យគន្លឹះក្នុងសំណួរឱ្យច្បាស់ (ឈ្មោះ ព្រឹត្តិការណ៍ កាលបរិច្ឆេទ ឬមូលហេតុ) រួចជម្រុះចម្លើយដែលមិនទាក់ទងចេញជាមុនសិន។";
}
async function aiMakeHint(k,q){
  if(needNet()||!hasKey())return '';
  const refAns=qAns(q)||'',refWhy=q.why||'';
  const r=await ask([{role:'system',content:'You are a Grade 12 '+subj(k)[2]+' teacher writing ONE ultra-specific, accurate HINT (1-2 short sentences) tailored ONLY to THIS exact problem. Use the hidden teacher solution/explanation below ONLY to identify the exact formula, law, or first solving step needed for THIS problem. CRITICAL RULES: (1) Mention ONLY formulas/steps actually used by THIS problem — NEVER list unrelated formulas. (2) NEVER reveal the final answer, final numerical result, or option letter (A/B/C/D). (3) '+(k=='eng'?'Write in clear English.':KH_PURE)+(SCI.has(k)?' '+MATHF:'')},{role:'user',content:'PROBLEM:\n'+q.q+(refWhy?'\n\n[HIDDEN TEACHER REFERENCE — DO NOT REVEAL THE FINAL ANSWER]: '+refWhy:'')+(refAns?'\n[HIDDEN FINAL ANSWER — DO NOT REVEAL]: '+refAns:'')}],false,false,null,undefined,{effort:'high',deep:1,mt:900});
  return r?fixTex(stripEnParen(noTH(r.trim()),k)).slice(0,420):'';
}
async function fillHintsBatch(k,qs,onProg){
  if(needNet()||!hasKey())return 0;
  const todo=qs.map((q,i)=>[q,i]).filter(([q])=>!q.hint||!String(q.hint).trim());
  if(!todo.length)return 0;
  let filled=0;
  for(let a=0;a<todo.length;a+=12){
    const part=todo.slice(a,a+12);
    if(onProg)onProg(a,todo.length);
    const body=part.map(([q],j)=>(j+1)+'. Q: '+String(q.q||'').replace(/\s+/g,' ').slice(0,260)+(q.why?' | REF: '+String(q.why).replace(/\s+/g,' ').slice(0,180):'')).join('\n');
    const r=await ask([{role:'system',content:'You are a Grade 12 '+subj(k)[2]+' teacher. For EACH numbered problem below, write ONE short, ultra-specific HINT (1 sentence) giving ONLY the exact formula, rule, or first starting step needed to solve THAT specific problem. NEVER include unrelated formulas, and NEVER reveal the final answer, final number, or option letter (A/B/C/D). '+(k=='eng'?'Write in clear English.':KH_PURE)+(SCI.has(k)?' '+MATHF:'')+' Output ONLY numbered lines in exact format:\n1: <hint for #1>\n2: <hint for #2>\n…nothing else.'},{role:'user',content:body}],false,false,t=>/^\s*1\s*[:：.)\-]/m.test(t),undefined,{effort:'high',deep:1,mt:3800});
    if(r){
      for(const ln of r.split('\n')){
        const m=ln.match(/^\s*(\d+)\s*[:：.)\-]\s*(.+)$/);
        if(!m)continue;
        const idx=+m[1]-1;
        if(idx>=0&&idx<part.length){
          const h=fixTex(stripEnParen(noTH(m[2].trim()),k)).slice(0,420);
          if(h&&!wrongLang(h)){part[idx][0].hint=h;filled++}
        }
      }
    }
  }
  if(onProg)onProg(todo.length,todo.length);
  return filled;
}
function hintBoxHTML(q,k,open,actPrefix,busy){
  const hasReal=!!(q&&q.hint&&String(q.hint).trim());
  const txt=smartHint(q,k),en=isEN();
  return `<div class="hbox" id="${actPrefix}-hbox">
    <button type="button" data-${actPrefix}="hint" class="hbtn">
      <span><i class="fa-solid fa-lightbulb mr-1.5"></i>${open?(en?'Hide hint':'លាក់គន្លឹះសម្រាប់លំហាត់នេះ'):(en?'Need a hint for this exercise?':'💡 មើលគន្លឹះសម្រាប់លំហាត់នេះ')}</span>
      <i class="fa-solid fa-chevron-${open?'up':'down'} text-xs opacity-75"></i>
    </button>
    ${open?`<div class="htxt">${busy?`<p class="text-xs text-amber-300 animate-pulse"><i class="fa-solid fa-spinner fa-spin mr-1.5"></i>${en?'Analyzing this exercise to create a specific hint…':'កំពុងវិភាគលំហាត់ និងរៀបចំគន្លឹះជាក់លាក់…'}</p>`:`<div class="md">${md(txt)}</div>${!hasReal&&hasKey()?`<button type="button" data-${actPrefix}="aihint" class="mt-2 text-xs text-sky-300 hover:underline font-semibold"><i class="fa-solid fa-wand-magic-sparkles mr-1"></i>${en?'Refresh specific AI hint':'បង្កើតគន្លឹះជាក់លាក់ដោយ AI'}</button>`:''}`}</div>`:''}
  </div>`;
}
function showQ(){
  stopQTmr();
  const z=$('#qz');if(!z||!Q||Q.k!==view)return;const qi=qCurIdx(Q),q=qCur(Q),pop=QPW.has(Q);
  if(!q){
    const n=qzDone(),rf=Q.redoFixed||0,html=`<div class="text-center py-5 qres glass rounded-2xl"><p class="text-5xl font-extrabold text-emerald-400 score-pop"><span data-count="${Q.s}">${Q.s}</span>/${n}</p><p class="text-sm text-slate-400 mt-1">បានរក្សាទុកពិន្ទុ ✓${rf?` · 🔁 កែត្រូវឡើងវិញ ${rf}`:''}</p><div class="flex gap-2 justify-center mt-3"><button data-a="qclear" class="btn btn-sec">សំណួរថ្មី</button>${pop?'<button data-a="qzclose" class="btn">បិទ</button>':''}</div></div>`;
    if(pop){qzvOpen();$('#qw').innerHTML='';$('#qzp').innerHTML=html;$('#qzv-pg').textContent='បានចប់ '+Q.s+'/'+n;$('#qzv-bar').style.width='100%'}
    else z.innerHTML=html;
    animNums(pop?$('#qzp'):z);if(n>0&&Q.s/n>=0.7)burstConfetti();
    return}
  if(!pop){ // not practising right now: one line with a button that opens the pop-up again
    qzvClose(true);
    const statTxt=Q.redoMode?`កំពុងធ្វើឡើងវិញសំណួរដែលខុស · ${(Q.redoPos||0)+1}/${(Q.wrongIdxs||[]).length}`:`កំពុងហាត់ · សំណួរទី ${Q.i+1}/${Q.qs.length}`;
    z.innerHTML=`<div class="glass-soft p-3.5 flex items-center gap-3"><div class="min-w-0 flex-1"><p class="font-bold text-sm">${statTxt}</p><p class="text-xs text-slate-400">ពិន្ទុ ${Q.s} · គ្មានម៉ោងកំណត់</p></div><button data-a="qzopen" class="btn whitespace-nowrap"><i class="fa-solid fa-play"></i>បន្តហាត់</button></div>`;
    return}
  z.innerHTML='';qzvOpen();const p=$('#qzp'),curKey=Q.redoMode?('r'+(Q.redoPos||0)):('q'+Q.i),first=p.dataset.i!=curKey;p.dataset.i=curKey;
  $('#qzv-t').textContent=(Q.redoMode?'🔁 ធ្វើឡើងវិញ · ':'ហាត់សំណួរ · ')+subj(Q.k)[1]+(Q.t?' · '+Q.t:'');
  if(Q.redoMode){
    const rt=(Q.wrongIdxs||[]).length,rp=Q.redoPos||0;
    $('#qzv-pg').textContent=`🔁 ធ្វើឡើងវិញ ${rp+1}/${rt} · សំណួរទី ${qi+1}`;
    $('#qzv-bar').style.width=Math.round(rp/Math.max(1,rt)*100)+'%';
  }else{
    $('#qzv-pg').textContent='សំណួរទី '+(Q.i+1)+'/'+Q.qs.length+' · ពិន្ទុ '+Q.s;
    $('#qzv-bar').style.width=Math.round(Q.i/Q.qs.length*100)+'%';
  }
  const redoBanner=Q.redoMode?`<div class="px-3 py-2 mb-2.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs font-bold text-amber-300 flex items-center justify-between gap-2"><span><i class="fa-solid fa-rotate-right mr-1.5"></i>ធ្វើឡើងវិញនូវសំណួរដែលខុស (${(Q.redoPos||0)+1}/${(Q.wrongIdxs||[]).length})</span><span class="opacity-80">សំណួរទី ${qi+1}</span></div>`:'';
  p.innerHTML=redoBanner+`<div class="qh"><span>សំណួរទី ${qi+1}/${Q.qs.length}${QTAG[q.ty]?' · '+QTAG[q.ty]:''}</span><button data-a="qclear" class="underline">លុបសំណួរនេះ</button></div><div class="qq">${esc(fixTex(q.q))}</div>`+qBody(q)+(!Q.done?hintBoxHTML(q,Q.k,!!Q.hOpen,'qh',!!Q.hBusy):'');$('#qw').innerHTML='';rm(p);
  if(first)$('#qzv-b').scrollTop=0;
  const e=$('#qa');if(e&&q.ty=='fill')e.onkeydown=ev=>{if(ev.key=='Enter')A.qfill()};
  if((Q.done||Q.selfChk)&&Q.pk!=null)revealQ();
}
function revealQ(){
  stopQTmr();
  const qi=qCurIdx(Q),q=qCur(Q);if(!q)return;const ty=q.ty,a=+q.answer,open=ty&&ty!='tf';
  const good=!open?Q.pk==a:!!Q.ok;
  const rem=(!good&&Q.redoMode&&Q.unlockAt)?Math.max(0,Q.unlockAt-Date.now()):0;
  const showSol=good||!!Q.solOpen||!!Q.selfChk;
  if(!open){
    document.querySelectorAll('.qo').forEach((e,i)=>{
      e.classList.remove('ok','bad');
      if(showSol&&i==a)e.classList.add('ok');
      else if(i==Q.pk&&!good)e.classList.add('bad');
      else if(i==a&&good)e.classList.add('ok');
    });
  }else if(ty=='match'){
    document.querySelectorAll('.qmr').forEach((row,i)=>{
      const p=(Q.pk||[])[i],ok=q.sh[p]==i;
      row.classList.remove('miss','ok','bad');
      row.classList.add(ok?'ok':'bad');
      row.querySelectorAll('.mpill').forEach((btn,x)=>{
        btn.disabled=true;
        btn.classList.remove('on','ok','bad');
        if(+p===x)btn.classList.add(ok?'ok':'bad');
        else if(showSol&&q.sh[x]==i)btn.classList.add('ok');
      });
      row.querySelector('.qmans')?.remove();
      if(!ok&&showSol)row.querySelector('.mpills')?.insertAdjacentHTML('beforeend','<span class="qmans text-xs font-bold text-emerald-400 ml-1 whitespace-nowrap">✓ '+KL[q.sh.indexOf(i)]+'</span>');
    });
    $('#qm-err')?.remove();
    $('[data-a="qmatch"]')?.remove();
  }else{
    const e=$('#qa');if(e){e.value=Q.pk;e.disabled=true;e.classList.remove('!border-emerald-500','!border-red-500');e.classList.add(Q.ok?'!border-emerald-500':'!border-red-500')}
    document.querySelector('[data-a="qfill"],[data-a="qshort"]')?.remove();
  }
  const wLen=(Q.wrongIdxs||[]).length;
  const nxLbl=Q.redoMode
    ?((Q.redoPos||0)+1<wLen?'សំណួរធ្វើឡើងវិញបន្ទាប់ →':'មើលលទ្ធផល')
    :(Q.i+1<Q.qs.length?'សំណួរបន្ទាប់ →':(wLen>0?`🔁 ធ្វើឡើងវិញសំណួរដែលខុស (${wLen}) →`:'មើលលទ្ធផល'));
  if(!showSol){
    if(!Q.redoMode){
      $('#qw').innerHTML=`<div class="qfb"><p class="font-bold text-base mb-1 text-red-300">✗ មិនត្រឹមត្រូវ</p><div class="text-sm text-slate-300 p-3 rounded-xl bg-slate-900/60 space-y-1.5"><p class="text-xs text-amber-200">🔁 បន្តទៅសំណួរបន្ទាប់សិន — សំណួរនេះនឹងចេញឱ្យអ្នកធ្វើឡើងវិញបន្ទាប់ពីចប់ឈុតនេះ។</p>${Q.fb?`<p class="text-xs text-sky-200">${esc(fixTex(Q.fb))}</p>`:''}</div>${(ty=='fill'||ty=='short')?'<button data-a="qok" class="btn btn-sec w-full mt-2 text-xs text-emerald-300 border-emerald-400/40"><i class="fa-solid fa-check"></i>ចម្លើយខ្ញុំត្រូវដែរ (ដាក់ពិន្ទុឱ្យខ្ញុំ)</button>':''}</div><button data-a="nx" class="btn w-full qnx">${nxLbl}</button>`;
      return;
    }
    const locked=rem>0;
    $('#qw').innerHTML=`<div class="qfb"><p class="font-bold text-base mb-1 text-red-300">✗ នៅតែមិនត្រឹមត្រូវ</p><div class="text-sm text-slate-300 p-3 rounded-xl bg-slate-900/60 space-y-2">${locked?`<p class="text-amber-300 font-semibold">⏳ សូមគិត និងសាកល្បងធ្វើដោយខ្លួនឯងសិន — អាចបើកមើលចម្លើយ និងដំណោះស្រាយក្នុង <b class="sol-cd font-mono">${fmtCd(rem)}</b></p>`:`<p class="text-emerald-300 font-semibold">🔓 គ្រប់ ១ នាទី ៣០ វិនាទីហើយ! អ្នកអាចបើកមើលចម្លើយ និងដំណោះស្រាយបានឥឡូវនេះ។</p>`}<div class="flex flex-wrap gap-2 pt-0.5"><button data-a="qretry" class="btn btn-sec text-xs flex-1"><i class="fa-solid fa-rotate-right text-sky-400"></i>សាកល្បងឆ្លើយម្តងទៀត</button>${locked?`<button disabled class="btn btn-sec text-xs flex-1 opacity-70"><i class="fa-solid fa-lock text-amber-400"></i>មើលដំណោះស្រាយ (<span class="sol-cd font-mono">${fmtCd(rem)}</span>)</button>`:`<button data-a="qshowsol" class="btn text-xs flex-1"><i class="fa-solid fa-eye"></i>បើកមើលដំណោះស្រាយ</button>`}</div></div></div><button data-a="nx" class="btn btn-sec w-full qnx">${nxLbl}</button>`;
    if(locked){
      const S0=Q,qi0=qi;
      QTMR=setInterval(()=>{
        if(Q!==S0||qCurIdx(Q)!==qi0||!$('#qw')){stopQTmr();return}
        const left=Math.max(0,(Q.unlockAt||0)-Date.now());
        if(left<=0){stopQTmr();revealQ();return}
        const txt=fmtCd(left);
        document.querySelectorAll('#qw .sol-cd').forEach(el=>el.textContent=txt);
      },500);
    }
    return;
  }
  if(Q.selfChk&&(ty=='short'||ty=='fill')&&!Q.done){
    $('#qw').innerHTML=`<div class="qfb space-y-2.5">
      <div class="text-sm p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 space-y-1.5">
        <p class="text-xs font-bold text-emerald-300">✓ ចម្លើយគំរូ៖</p>
        <div class="md text-sm">${md(String(qAns(q)||'').replace(/\n/g,'  \n'))}</div>
        ${q.why?`<div class="text-xs text-amber-300 pt-1.5 border-t border-slate-700/40"><p class="font-bold mb-0.5">💡 ការពន្យល់៖</p><div class="md">${md(q.why)}</div></div>`:''}
      </div>
      <p class="text-xs text-slate-400 text-center">ប្រៀបធៀបអត្ថន័យចម្លើយរបស់អ្នក (មិនបាច់ដូចពាក្យ ១០០% ទេ ឱ្យតែត្រូវន័យ)៖</p>
      <div class="grid grid-cols-2 gap-2">
        <button data-a="qself" data-v="1" class="btn text-xs" style="background:#059669"><i class="fa-solid fa-check"></i>ចម្លើយខ្ញុំត្រូវដែរ</button>
        <button data-a="qself" data-v="0" class="btn text-xs" style="background:#dc2626"><i class="fa-solid fa-xmark"></i>ខ្ញុំធ្វើខុស</button>
      </div>
    </div>`;
    rm($('#qw'));return;
  }
  const bits=[];
  if(Q.fb)bits.push('<p>'+esc(fixTex(Q.fb))+'</p>');
  if((open&&!Q.ok&&ty!='match')||ty=='short')bits.push('<div class="text-emerald-300"><b>✓ ចម្លើយគំរូ៖</b><div class="md mt-0.5">'+md(String(qAns(q)||'').replace(/\n/g,'  \n'))+'</div></div>');
  if(q.why)bits.push('<div class="md">'+md(q.why)+'</div>');
  $('#qw').innerHTML=`<div class="qfb"><p class="font-bold text-base mb-1 ${good?'text-emerald-300':'text-red-300'}">${good?(Q.redoMode?'✓ ត្រឹមត្រូវ! (កែត្រូវឡើងវិញ)':'✓ ត្រឹមត្រូវ!')+(Q.man?' (អ្នកដាក់ពិន្ទុខ្លួនឯង)':''):'✗ មិនត្រឹមត្រូវ'}</p><div class="text-sm text-slate-300 p-3 rounded-xl bg-slate-900/60 space-y-1.5">${bits.join('')}</div>${(ty=='fill'||ty=='short')&&!Q.ok?'<button data-a="qok" class="btn btn-sec w-full mt-2 text-xs text-emerald-300 border-emerald-400/40"><i class="fa-solid fa-check"></i>ចម្លើយខ្ញុំត្រូវដែរ (ដាក់ពិន្ទុឱ្យខ្ញុំ)</button>':''}</div><button data-a="nx" class="btn w-full qnx">${nxLbl}</button>`;rm($('#qw'));requestAnimationFrame(()=>document.querySelector('#qzp .qo.ok')?.scrollIntoView({block:'nearest'}));
}
// records one answer of any type; S is the session so that a slow AI marking still counts after the student left the tab
function qEnd(S,ok,mine,fb,wasSelfChk=false){
  const qi=qCurIdx(S),q=S.qs[qi],d=sd(S.k),firstTry=!S.hadWrong;
  S.done=true;S.selfChk=false;S.pk=mine;S.ok=ok;if(fb)S.fb=fb;
  if(S.redoMode){
    if(ok){
      S.unlockAt=0;S.solOpen=true;
      if(firstTry){S.redoFixed=(S.redoFixed||0)+1;popPlusOne()}
    }else{
      FX_COMBO=0;if(typeof SFX!='undefined')SFX.play('bad');try{navigator.vibrate?.([20,28,20])}catch(e){}
      S.hadWrong=true;
      if(wasSelfChk){S.unlockAt=0;S.solOpen=true}
      else{S.unlockAt=(S.unlockAt&&S.unlockAt>Date.now())?S.unlockAt:(Date.now()+SOL_WAIT);S.solOpen=false}
    }
    qSave(S.k);return;
  }
  if(ok){
    S.unlockAt=0;S.solOpen=true;
    if(firstTry){S.s++;popPlusOne();if(S.retry){d.mist=(d.mist||[]).filter(x=>x.q!=q.q);save(S.k)}}
  }else{
    FX_COMBO=0;if(typeof SFX!='undefined')SFX.play('bad');try{navigator.vibrate?.([20,28,20])}catch(e){}
    S.hadWrong=true;
    S.unlockAt=0;
    S.solOpen=false;
    S.wrongIdxs=Array.isArray(S.wrongIdxs)?S.wrongIdxs:[];
    if(qi>=0&&!S.wrongIdxs.includes(qi))S.wrongIdxs.push(qi);
    if(firstTry){
      S.mid=null;
      if(!S.retry){(d.cards=d.cards||[]).push({...cardOf(q),box:1,due:today()});(d.mist=d.mist||[]).push({i:(S.mid=Date.now().toString(36)),q:q.q,...(q.options?{o:q.options,a:q.answer}:{z:packMistZ(q)}),m:mine,d:today()});d.mist=d.mist.slice(-100);save(S.k)}
      else S.mid=((d.mist||[]).find(x=>x.q==q.q)||{}).i||null;
    }
  }
  qSave(S.k);
}
const qLive=(S,i,rm0)=>Q===S&&qCurIdx(S)==i&&!!S.redoMode===!!rm0&&view==S.k&&tab=='quiz'&&$('#qw');
A.qretry=()=>{if(!Q||!Q.done||Q.ok)return;stopQTmr();const q=qCur(Q);if(q?.ty=='match'&&Array.isArray(Q.pk))Q.mp=[...Q.pk];Q.done=false;Q.pk=null;Q.ok=null;Q.fb='';qSave(Q.k);showQ()};
A.qshowsol=()=>{if(!Q||!Q.done)return;const left=Math.max(0,(Q.unlockAt||0)-Date.now());if(left>0)return toast('សូមរង់ចាំ '+fmtCd(left)+' ទៀត ទើបអាចមើលដំណោះស្រាយបាន');Q.solOpen=true;qSave(Q.k);revealQ()};
A.pick=j=>{if(Q.done)return;const q=qCur(Q);if(!q)return;qEnd(Q,+j==+q.answer,+j);revealQ()};
A.qfill=async(_,b)=>{
  const S=Q;if(!S||S.done||S.selfChk||QBUSY[S.k])return;
  const qi0=qCurIdx(S),rm0=!!S.redoMode,q=qCur(S),v=($('#qa')?.value||'').trim();
  if(!q)return;
  if(!v)return toast('សូមវាយចម្លើយសិន');
  if(sameAns(v,[q.ans,...(q.alt||[])])){qEnd(S,true,v);revealQ();return}
  if(hasKey()&&!OFFLINE()){
    QBUSY[S.k]=1;if(b){b.disabled=true;b.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>AI កំពុងពិនិត្យអត្ថន័យ…'}
    let g=null;try{g=await gradeFill(S.k,q,v)}finally{QBUSY[S.k]=0}
    if(qCurIdx(S)!=qi0||!!S.redoMode!==rm0||S.done)return;
    if(g){qEnd(S,g.ok,v,g.fb);if(qLive(S,qi0,rm0))revealQ();return}
  }
  // No AI key, offline, or AI unavailable -> instant self-check (0-second wait!)
  S.selfChk=true;S.pk=v;qSave(S.k);if(qLive(S,qi0,rm0))revealQ();
};
A.qmpick=v=>{
  const S=Q;if(!S||S.done)return;const q=qCur(S);if(!q||q.ty!='match')return;
  const [ri,oi]=String(v||'').split('|').map(Number);
  if(!Number.isInteger(ri)||!Number.isInteger(oi)||ri<0||ri>=q.pairs.length)return;
  if(!Array.isArray(S.mp)||S.mp.length!=q.pairs.length)S.mp=Array(q.pairs.length).fill(null);
  S.mp[ri]=oi;
  const row=document.querySelector(`.qmr[data-qmr="${ri}"]`);
  if(row){row.classList.remove('miss');row.querySelectorAll('.mpill').forEach((p,x)=>p.classList.toggle('on',x===oi))}
  if(!S.mp.some(x=>x===null||x===undefined||x===''))$('#qm-err')?.classList.add('hide');
};
A.qmatch=()=>{
  const S=Q;if(!S||S.done)return;const q=qCur(S);if(!q||q.ty!='match')return;
  if(!Array.isArray(S.mp)||S.mp.length!=q.pairs.length)S.mp=Array(q.pairs.length).fill(null);
  const miss=[];S.mp.forEach((x,i)=>{if(x===null||x===undefined||x===''||Number.isNaN(+x))miss.push(i)});
  if(miss.length){
    document.querySelectorAll('.qmr').forEach((r,i)=>r.classList.toggle('miss',miss.includes(i)));
    const err=$('#qm-err'),msg=isEN()?`⚠ Please tap a letter for row ${miss.map(i=>i+1).join(', ')}`:`⚠ សូមចុចជ្រើសអក្សរសម្រាប់ជួរទី ${miss.map(i=>i+1).join(', ')} ជាមុនសិន`;
    if(err){err.textContent=msg;err.classList.remove('hide')}
    document.querySelector(`.qmr[data-qmr="${miss[0]}"]`)?.scrollIntoView({block:'center',behavior:'smooth'});
    return toast(msg);
  }
  const m=S.mp.map(Number);qEnd(S,m.every((p,i)=>q.sh[p]==i),m);revealQ();
};
async function gradeShort(k,q,v){
  const maxPts=+q.pts>0?+q.pts:0;
  const sysMsg=maxPts
    ?('You are a fair, official Cambodian Grade 12 MoEYS BacII '+subj(k)[2]+' examiner grading one written answer with PARTIAL CREDIT out of '+maxPts+' points. Award points fairly for correct formulas, method, intermediate steps, and final result (even if wording differs or a different valid method is used). Reply with EXACTLY three lines:\nVERDICT: CORRECT or PARTIAL or WRONG\nSCORE: <number from 0 to '+maxPts+' (half-points like 7.5 allowed)> / '+maxPts+'\nFEEDBACK: <2 short sentences detailing earned points per step and what is missing, '+(k=='eng'?'in English':'in Khmer')+'>\nNever write Thai, Lao or Chinese.')
    :('You are a fair, careful '+subj(k)[2]+' teacher marking one short answer. The answer is CORRECT when it states the key idea(s) of the model answer (different wording, order or a shorter form is fine, and so is a different but equally correct method); it is WRONG when a key idea is missing or incorrect. Reply with exactly two lines:\nVERDICT: CORRECT or WRONG\nFEEDBACK: <one or two short sentences telling what is right or what is missing, '+(k=='eng'?'in English':'in Khmer')+'>\nNever write Thai, Lao or Chinese.');
  const uMsg='QUESTION: '+q.q+(maxPts?'\nMAX POINTS: '+maxPts:'')+(q.rubric?'\nOFFICIAL RUBRIC (អត្រាកំណែ): '+q.rubric:'')+'\nMODEL ANSWER: '+q.ans+(q.why?'\nEXPLANATION: '+q.why:'')+'\nSTUDENT ANSWER: '+v;
  const r=await ask([{role:'system',content:sysMsg},{role:'user',content:uMsg}],false,false,t=>/VERDICT\s*[:：]\s*(CORRECT|PARTIAL|WRONG)/i.test(t),undefined,{effort:'high',deep:1,mt:1100});
  if(!r)return null;
  const m=r.match(/VERDICT\s*[:：]\s*(CORRECT|PARTIAL|WRONG)/i);
  const sm=maxPts?r.match(/SCORE\s*[:：]\s*([\d.]+)/i):null;
  const sc=maxPts&&sm?Math.max(0,Math.min(maxPts,Math.round(+sm[1]*2)/2)):null;
  const f=(r.match(/FEEDBACK\s*[:：]\s*([\s\S]*)/i)||[])[1]||'';
  const isOk=/^CORRECT/i.test(m[1])||(sc!=null&&maxPts>0&&sc>=maxPts*0.75);
  return {ok:isOk,partial:/^PARTIAL/i.test(m[1]),score:sc,maxPts,fb:fixTex(noTH(f.trim())).slice(0,550)};
}
async function gradeFill(k,q,v){
  const alts=(q.alt||[]).filter(Boolean);
  const sysMsg='You are a fair Cambodian Grade 12 '+subj(k)[2]+' teacher grading ONE fill-in-the-blank answer. Mark CORRECT if the student answer has the SAME MEANING, is a valid synonym, equivalent math/chemical/unit form, or has only a minor Khmer spelling/diacritic difference (e.g. នុយក្លេអូទីដ vs នុយក្លេអូទីត, short form vs full term). Mark WRONG only if the meaning, value, or concept is wrong. Reply with EXACTLY two lines:\nVERDICT: CORRECT or WRONG\nFEEDBACK: <one concise sentence in '+(k=='eng'?'English':'Khmer')+'>\nNever write Thai, Lao or Chinese.';
  const uMsg='QUESTION: '+q.q+'\nMODEL ANSWER: '+q.ans+(alts.length?'\nACCEPTED ALTERNATIVES: '+alts.join(' | '):'')+'\nSTUDENT ANSWER: '+v;
  const r=await ask([{role:'system',content:sysMsg},{role:'user',content:uMsg}],false,false,t=>/VERDICT\s*[:：]\s*(CORRECT|WRONG)/i.test(t),undefined,{effort:'low',deep:0,mt:450});
  if(!r)return null;
  const m=r.match(/VERDICT\s*[:：]\s*(CORRECT|WRONG)/i);
  if(!m)return null;
  const f=(r.match(/FEEDBACK\s*[:：]\s*([\s\S]*)/i)||[])[1]||'';
  return {ok:/^CORRECT/i.test(m[1]),fb:fixTex(noTH(f.trim())).slice(0,320)};
}
A.qself=v=>{
  const S=Q;if(!S||S.done||!S.selfChk)return;
  const ok=v=='1';
  S.man=ok?1:0;
  qEnd(S,ok,S.pk||'','',true);
  revealQ();
};
A.qshort=async(_,b)=>{
  const S=Q;if(!S||S.done||S.selfChk||QBUSY[S.k])return;
  const qi0=qCurIdx(S),rm0=!!S.redoMode,q=qCur(S),v=($('#qa')?.value||'').trim();
  if(!q)return;
  if(!v)return toast('សូមសរសេរចម្លើយសិន');
  if(sameAns(v,[q.ans])){qEnd(S,true,v);revealQ();return}
  if(hasKey()&&!OFFLINE()){
    QBUSY[S.k]=1;if(b){b.disabled=true;b.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>AI កំពុងពិនិត្យអត្ថន័យ…'}
    let g=null;try{g=await gradeShort(S.k,q,v)}finally{QBUSY[S.k]=0}
    if(qCurIdx(S)!=qi0||!!S.redoMode!==rm0||S.done)return;
    if(g){qEnd(S,g.ok,v,g.fb);if(qLive(S,qi0,rm0))revealQ();return}
  }
  // No AI key, offline, or AI unavailable -> instant self-check (0-second wait!)
  S.selfChk=true;S.pk=v;qSave(S.k);if(qLive(S,qi0,rm0))revealQ();
};
A.qok=()=>{const S=Q;if(!S||!S.done||S.ok)return;const qi=qCurIdx(S),q=qCur(S);if(!q||!q.ty||q.ty=='tf')return;const d=sd(S.k);S.ok=true;S.man=1;S.solOpen=true;S.unlockAt=0;
  if(!S.redoMode){S.s++;if(Array.isArray(S.wrongIdxs))S.wrongIdxs=S.wrongIdxs.filter(x=>x!==qi)}else{S.redoFixed=(S.redoFixed||0)+1}
  d.mist=(d.mist||[]).filter(x=>x.q!=q.q);
  if(!S.retry){const f=cardOf(q).f,ci=(d.cards||[]).map(c=>c.f==f&&!c.g&&c.box==1).lastIndexOf(true);if(ci>=0)d.cards.splice(ci,1)}
  save(S.k);qSave(S.k);revealQ()};
A.nx=()=>{
  stopQTmr();
  if(!Q.redoMode){
    Q.i++;
    if(Q.i>=Q.qs.length&&Array.isArray(Q.wrongIdxs)&&Q.wrongIdxs.length>0){
      Q.redoMode=true;Q.redoPos=0;
      toast(`🔁 ចេញសំណួរដែលខុស ${Q.wrongIdxs.length} ឱ្យអ្នកធ្វើឡើងវិញ!`);
    }
  }else{
    Q.redoPos=(Q.redoPos||0)+1;
    if(Q.redoPos>=(Q.wrongIdxs||[]).length)Q.redoMode=false;
  }
  Q.done=false;Q.selfChk=false;Q.pk=null;Q.mp=[];Q.ok=null;Q.fb='';Q.man=0;Q.mid=null;Q.unlockAt=0;Q.solOpen=false;Q.hadWrong=false;Q.hOpen=false;Q.hBusy=false;qSave(Q.k);showQ();
};
A.qclear=()=>{stopQTmr();const k=view;QSES[k]=null;qSave(k);if(Q)QPW.delete(Q);Q=null;qzvClose();quiz()};

// ---------- NAMED SETS: quiz sets and card decks can be renamed, played again and shared with the class ----------
// Shared sets live in the Firestore collection "sharedSets" (rules in firestore.rules). If the rules are not published yet, or the set is too big,
// the set is handed over as a small file instead that a classmate imports with «📥».
const NID=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const dname=t=>{const s=String(t||'').replace(/\s+/g,' ').trim();if(s.length<=78)return s;const cut=s.slice(0,78).replace(/[\s+·•:\-–—]+[^\s+·•:\-–—]*$/,'').trim();return (cut.length>=20?cut:s.slice(0,78)).replace(/[\s+·•:\-–—]+$/,'')};
const defTitle=(top,kd,n,k=view)=>dname(top)||((kd=='q'?'សំណួរ ':kd=='w'?(SCI.has(k)?'សន្លឹកលំហាត់ ':'សន្លឹកកិច្ចការ '):kd=='l'?'🔮 សំណួរងាយចេញប្រឡង ':kd=='x'?'📝 លំហាត់ងាយចេញប្រឡង ':'ប័ណ្ណ ')+today()+' ('+n+')');
const safeT=x=>String(x??'').replace(/(?:javascript|vbscript|data)\s*:/gi,'').slice(0,1200).trim(); // text from a classmate is data: no script links
const cleanQ=a=>(Array.isArray(a)?a:[]).map(x=>{
  if(!x||typeof x!='object')return null;const q=safeT(x.q),why=safeT(x.why);if(!q)return null;
  const ht=safeT(x.hint).slice(0,400),rb=safeT(x.rubric).slice(0,500),pt=+x.pts>0?Math.min(125,+x.pts):0,sc={...(['qcm','tf','q','ex','fill','match'].includes(x.sec)?{sec:x.sec}:{}),...(ht?{hint:ht}:{}),...(pt?{pts:pt}:{}),...(rb?{rubric:rb}:{})};
  if(x.ty=='fill'||x.ty=='short'){const ans=safeT(x.ans);return ans?{ty:x.ty,q,ans,...(x.ty=='fill'?{alt:(Array.isArray(x.alt)?x.alt:[]).slice(0,5).map(safeT).filter(Boolean)}:{ln:Math.max(2,Math.min(10,Math.floor(+x.ln)||4))}),why,...sc}:null}
  if(x.ty=='match'){const pairs=(Array.isArray(x.pairs)?x.pairs:[]).slice(0,6).map(p=>[safeT(p&&p[0]),safeT(p&&p[1])]).filter(p=>p[0]&&p[1]);return pairs.length>=3?{ty:'match',q,pairs,why,...sc}:null}
  const n=x.ty=='tf'?2:4,options=(Array.isArray(x.options)?x.options:[]).slice(0,n).map(safeT);
  if(options.length!=n||!options.every(Boolean))return null;
  return {...(x.ty=='tf'?{ty:'tf'}:{}),q,options,answer:Math.max(0,Math.min(n-1,Math.floor(+x.answer)||0)),why,...sc};
}).filter(Boolean).slice(0,500);
const cleanC=a=>(Array.isArray(a)?a:[]).map(x=>({f:safeT(x&&x.f),b:safeT(x&&x.b)})).filter(x=>x.f&&x.b).slice(0,150);
const cleanF=a=>(Array.isArray(a)?a:[]).map(x=>({t:safeT(x&&x.t).slice(0,120),b:String(x&&x.b||'').replace(/(?:javascript|vbscript|data)\s*:/gi,'').slice(0,4000).trim()})).filter(x=>x.t&&x.b).slice(0,60);
const cleanD=a=>(Array.isArray(a)?a:[]).map(x=>{if(!x||typeof x!='object')return null;const name=dname(x.name||'ឯកសារពីមិត្ត'),tag=String(x.tag||'មេរៀន').slice(0,30),t=String(x.t||'').slice(0,200000).trim(),img=/^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(String(x.img||''))?String(x.img):'';return (t||img)?{name,tag,t,img}:null}).filter(Boolean).slice(0,5);
const QSETS={},SHC={};
const qsRef=k=>txtRef(k,'_qsets');
async function qsLoad(k){if(QSETS[k])return QSETS[k];let a=[];try{const x=await getDoc(qsRef(k));if(x.exists())a=JSON.parse(x.data().j||'[]')}catch(e){}return QSETS[k]=Array.isArray(a)?a:[]}
const qsSave=k=>setDoc(qsRef(k),{j:JSON.stringify((QSETS[k]||[]).slice(0,30))}).catch(()=>toast('រក្សាទុកមិនបាន'));
const sbtn=(a,v,ic,t,cl='')=>`<button data-a="${a}" data-v="${v}" title="${t}" aria-label="${t}" class="${cl||'text-slate-300 hover:text-white'}"><i class="fa-solid ${ic}"></i></button>`;
function drawQS(){
  const k=view,z=$('#qsw');if(!z)return;const L=QSETS[k]||[],adm=canManageCls(activeCls());
  z.innerHTML=L.length?`<details class="mt-3 glass-soft p-3"><summary class="cursor-pointer text-sm font-semibold">📂 ឈុតសំណួររបស់ខ្ញុំ (${L.length})</summary><div class="space-y-2 mt-2.5 max-h-[45vh] overflow-y-auto pr-1">${L.map(x=>`<div class="rounded-xl p-2.5 bg-black/10 text-sm flex items-center justify-between gap-2"><button data-a="qsplay" data-v="${x.id}" class="min-w-0 text-left"><span class="font-semibold break-words">${esc(x.t)}</span></button><span class="flex gap-3 shrink-0 text-sm">${adm?sbtn('qsap',x.id,'fa-circle-check',x.pub?'បានអនុម័តក្នុងហ្វឹកហាត់ ✓ (ចុចដើម្បីដកចេញ)':'អនុម័តដាក់ចូលហ្វឹកហាត់ (Admin)',x.pub?'text-emerald-400 hover:text-emerald-300':'text-slate-400 hover:text-emerald-300'):''}${sbtn('qsprint',x.id,'fa-print','បោះពុម្ពជាសន្លឹកលំហាត់')}${sbtn('qsren',x.id,'fa-pen','ប្តូរឈ្មោះ')}${sbtn('qssh',x.id,'fa-share-nodes',x.sh?'បានចែករំលែក ✓ (ចុចដើម្បីឈប់ចែករំលែក)':'ចែករំលែក',x.sh?'text-emerald-400 hover:text-emerald-300':'text-slate-400 hover:text-emerald-300')}${sbtn('qsdel',x.id,'fa-trash','លុប','text-red-400')}</span></div>`).join('')}</div></details>`:'';
}
const qsFind=id=>(QSETS[view]||[]).find(x=>x.id==id);
A.qsplay=id=>{const x=qsFind(id);if(!x||!(x.qs||[]).length)return;openPracticeHub({id:x.id,k:view,t:x.t||'ឈុតសំណួរ',d:x.d||'',ws:!!x.ws,lk:!!x.lk,moeys:!!x.moeys,qs:x.qs.map(q=>({...q,k:view}))})};
A.qsren=async id=>{const x=qsFind(id);if(!x)return;const n=dname(prompt('ឈ្មោះថ្មីនៃឈុតសំណួរ',x.t));if(!n)return;x.t=n;await qsSave(view);if(x.sh)shPut('q',view,n,x.qs,x,true);if(x.pub&&canManageCls(activeCls()))pubGuestQuiz(view,x,true);drawQS();$('#qsw details')?.setAttribute('open','')};
A.qssh=async id=>{
  const x=qsFind(id);if(!x)return;
  if(x.sh){
    if(!confirm('ឈប់ចែករំលែកឈុត «'+x.t+'» ក្នុងថ្នាក់ឬ?'))return;
    deleteDoc(doc(db,'sharedSets',x.sh)).catch(()=>{});delete x.sh;
    await qsSave(view);drawQS();$('#qsw details')?.setAttribute('open','');
    toast('បានឈប់ចែករំលែក ✓');return;
  }
  if(await shPut('q',view,x.t,x.qs,x)){await qsSave(view);drawQS();$('#qsw details')?.setAttribute('open','')}
};
A.qsdel=async id=>{const x=qsFind(id);if(!x||!confirm('លុបឈុត «'+x.t+'»?'+(x.sh||x.pub?' (នឹងដកចេញពីការចែករំលែក / ហ្វឹកហាត់ ដែរ)':'')))return;if(x.sh)deleteDoc(doc(db,'sharedSets',x.sh)).catch(()=>{});if(x.pub&&canManageCls(activeCls())){deleteDoc(doc(db,'publicQuizzes',x.pub)).then(()=>rebuildPrIndex(true)).catch(()=>{})}QSETS[view]=QSETS[view].filter(y=>y!==x);await qsSave(view);drawQS()};
// ---------- PRINTABLE WORKSHEET: numbered exercises with ruled answer lines like the school sheets, answer key on the last page ----------
function parseWs(t,k){
  const clean=String(t||'').replace(/^\s*```(?:text|markdown|md)?\s*$/gim,'');
  return clean.split(/^\s*-{3,}\s*$/m).map(b=>{
    const f={q:[],a:[],w:[],h:[],r:[],ln:0,pts:0};let cur=null,inBlk=false;
    for(const l of b.split('\n')){
      if(/^\s*```/.test(l)){inBlk=!inBlk;if(cur=='a')f.a.push(l);else if(cur=='q')f.q.push(l);continue}
      if(inBlk){if(cur=='a')f.a.push(l);else if(cur=='q')f.q.push(l);continue}
      let m;
      if(m=l.match(/^\s*Q\s*\d*\s*[:：.)]\s*(.*)$/i)){cur='q';f.q.push(m[1]);continue}
      if(m=l.match(/^\s*(?:PTS|POINTS|ពិន្ទុ)\s*[:：]\s*([\d.]+)/i)){f.pts=+m[1]||0;cur=null;continue}
      if(m=l.match(/^\s*LINES\s*[:：]\s*(\d+)/i)){f.ln=+m[1];cur=null;continue}
      if(m=l.match(/^\s*(?:HINT|CLUE|គន្លឹះ)\s*[:：]\s*(.*)$/i)){cur='h';f.h.push(m[1]);continue}
      if(m=l.match(/^\s*(?:RUBRIC|MARKING|អត្រាកំណែ)\s*[:：]\s*(.*)$/i)){cur='r';f.r.push(m[1]);continue}
      if(m=l.match(/^\s*(?:ANS|ANSWER|ចម្លើយ)\s*[:：]\s*(.*)$/i)){cur='a';f.a.push(m[1]);continue}
      if(m=l.match(/^\s*(?:WHY|REASON)\s*[:：]\s*(.*)$/i)){cur='w';f.w.push(m[1]);continue}
      if(l.trim()){if(cur=='q')f.q.push(l);else if(cur=='a')f.a.push(l);else if(cur=='h')f.h.push(l);else if(cur=='w')f.w.push(l);else if(cur=='r')f.r.push(l)}
    }
    const q=ux(f.q.join('\n')),ans=ux(f.a.join('\n')),why=ux(f.w.join('\n')),hint=ux(f.h.join(' ')),rubric=ux(f.r.join('\n'));
    return q&&ans&&!wrongLang(q+ans+why+hint)?{ty:'short',q,ans,why,...(hint?{hint}:{}),...(f.pts>0?{pts:f.pts}:{}),...(rubric?{rubric}:{}),ln:Math.max(2,Math.min(10,f.ln||4)),k}:null;
  }).filter(Boolean);
}
// a second examiner solves every exercise of a science worksheet; one whose key is wrong is dropped (the loop then asks for a replacement)
async function verifyWs(k,items,isTheory,sig){
  if(!SCI.has(k)||!items.length||sig?.aborted)return items;
  const sysChk=isTheory
    ?'You are a strict Grade 12 BacII '+subj(k)[2]+' examiner checking lesson-content theory questions. Verify that (1) the question asks strictly about lesson content (definitions, laws, concepts, properties, phenomena, or formula meanings) and is NOT a numerical calculation problem or exercise-analysis question, and (2) the model answer is scientifically accurate. Output ONLY one line per item: "N: OK" if accurate, or "N: BAD" if factually wrong or if it is a calculation/exercise-analysis problem. No explanations.'
    :'You are a strict '+subj(k)[2]+' examiner checking an answer key. Solve every exercise yourself, carefully and independently, then compare with the given model answer. Output ONLY one line per exercise: "N: OK" when the final result(s) of the model answer are correct, or "N: BAD" when any final result or key fact is wrong. No explanations.';
  const lbl=isTheory?'QUESTION':'EXERCISE';
  const r=await ask([{role:'system',content:sysChk},{role:'user',content:items.map((x,i)=>(i+1)+'. '+lbl+':\n'+x.q+'\nMODEL ANSWER:\n'+x.ans).join('\n\n')}],false,false,null,sig,{effort:isTheory?'low':'medium',deep:0,mt:1800,to:65000});
  if(!r)return items;
  const bad=new Set;r.split('\n').forEach(l=>{const m=l.match(/^\s*(\d+)\s*[:.)\-]\s*BAD/i);if(m)bad.add(+m[1]-1)});
  return items.filter((_,i)=>!bad.has(i));
}
const WSB_DEF={};
const wsbState=k=>{
  const sci=SCI.has(k),isM=k=='math';
  if(!WSB_DEF[k])WSB_DEF[k]={src:'all',top:'',lv:'hard',likely:true,qcm:0,tf:0,q:0,ex:0,fill:0,match:0};
  if(isM)WSB_DEF[k].q=0;
  return WSB_DEF[k];
};
const srcOptsHTML=(k,cur)=>{
  let o=`<option value="all" ${!cur||cur=='all'?'selected':''}>📚 ឯកសារទាំងអស់</option>`;
  ftsOf(k).forEach(([t])=>{
    const fs=sd(k).files.filter(f=>rd(f)&&f.tag==t);
    if(fs.length)o+=`<optgroup label="${t}">${fs.map(f=>`<option value="${f.id}" ${f.id==cur?'selected':''}>${esc(f.name)}</option>`).join('')}</optgroup>`;
  });
  return o;
};
// ---------- ALL-IN-ONE EXAM SHEET / TASK SHEET BUILDER MODAL ----------
A.wsbopen=()=>{
  const k=view,sci=SCI.has(k),isM=k=='math',en=isEN(),st={...wsbState(k)};
  let m=$('#wsb-m');if(m)m.remove();
  m=document.createElement('div');m.id='wsb-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  const fields=sci?[
    {id:'qcm',ic:'🅰️',km:'QCM',en:'QCM',subKm:'សំណួរពហុជ្រើសរើស ក ខ គ ឃ',subEn:'Multiple choice A-D',max:150},
    {id:'tf',ic:'✅',km:'ត្រូវ / ខុស',en:'True / False',subKm:'ពិនិត្យសំណើ ត្រូវ ឬ ខុស (លក្ខណៈ ច្បាប់ និងកំហុសញឹកញាប់)',subEn:'Judge statements True or False (laws, rules & concept traps)',max:150},
    {id:'q',ic:'❓',km:'សំណួរ',en:'Questions',subKm:'សំណួរតាមខ្លឹមសារមេរៀន (និយមន័យ ច្បាប់ លក្ខណៈ — មិនមែនលំហាត់)',subEn:'Lesson-content theory questions (definitions, laws, concepts)',max:150},
    {id:'ex',ic:'📐',km:'លំហាត់',en:'Exercises',subKm:'លំហាត់គណនា និងអនុវត្តតាមទម្រង់បាក់ឌុប',subEn:'Full calculation & problem-solving exercises',max:150},
    {id:'fill',ic:'✏️',km:'បំពេញចន្លោះ',en:'Fill in the blank',subKm:'បំពេញពាក្យ រូបមន្ត ឬតម្លៃសំខាន់',subEn:'Fill missing terms, formulas or values',max:150},
    {id:'match',ic:'🔗',km:'ផ្គូផ្គង',en:'Matching',subKm:'ផ្គូផ្គងរូបមន្ត និយមន័យ ឬលក្ខណៈ',subEn:'Match formulas, definitions or properties',max:150}
  ]:[
    {id:'qcm',ic:'🅰️',km:'QCM',en:'QCM',subKm:'សំណួរពហុជ្រើសរើស ក ខ គ ឃ',subEn:'Multiple choice A-D',max:150},
    {id:'tf',ic:'✅',km:'ត្រូវ / ខុស',en:'True / False',subKm:'ពិនិត្យសំណើ ត្រូវ ឬ ខុស តាមខ្លឹមសារមេរៀន',subEn:'Judge statements True or False from the lesson',max:150},
    {id:'q',ic:'❓',km:'សំណួរ',en:'Questions',subKm:'សំណួរតាមខ្លឹមសារមេរៀន (និយមន័យ មូលហេតុ ចំណុចសំខាន់)',subEn:'Lesson-content questions (definitions, key facts, causes)',max:150},
    {id:'fill',ic:'✏️',km:'បំពេញចន្លោះ',en:'Fill in the blank',subKm:'បំពេញពាក្យ ឬចំណុចសំខាន់',subEn:'Fill missing terms or facts',max:150},
    {id:'match',ic:'🔗',km:'ផ្គូផ្គង',en:'Matching',subKm:'ផ្គូផ្គងពាក្យ កាលបរិច្ឆេទ ឬគំនិត',subEn:'Match pairs of terms or events',max:150}
  ];
  if(isM)fields.splice(fields.findIndex(f=>f.id=='q'),1);
  const title=sci?(en?'Create Exam Worksheet':'បង្កើតសន្លឹកលំហាត់'):(en?'Create Task Sheet':'បង្កើតសន្លឹកកិច្ចការ');
  const sub=isM?(en?'Choose QCM · True/False · Exercises · Fill · Matching':'ជ្រើសចំនួន QCM · ត្រូវ/ខុស · លំហាត់ · បំពេញចន្លោះ · ផ្គូផ្គង'):sci?(en?'Choose QCM · True/False · Questions · Exercises · Fill · Matching':'ជ្រើសចំនួន QCM · ត្រូវ/ខុស · សំណួរ · លំហាត់ · បំពេញចន្លោះ · ផ្គូផ្គង'):(en?'Choose QCM · True/False · Questions · Fill · Matching':'ជ្រើសចំនួន QCM · ត្រូវ/ខុស · សំណួរ · បំពេញចន្លោះ · ផ្គូផ្គង');
  const totOf=()=>fields.reduce((a,f)=>a+(+st[f.id]||0),0);
  const updTot=()=>{
    const tot=totOf();
    const tEl=m.querySelector('#wb-tot');if(tEl)tEl.textContent=(en?'Total: ':'សរុប ')+tot+(en?' items':' ចំណុច');
    const go=m.querySelector('[data-wa="go"]');if(go)go.disabled=tot<=0;
    fields.forEach(f=>{const inp=m.querySelector('#wb-n-'+f.id);if(inp&&document.activeElement!==inp)inp.value=st[f.id]>0?st[f.id]:''});
  };
  m.innerHTML=`<div class="glass w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div class="min-w-0">
        <h3 class="font-bold text-sm text-sky-300"><i class="fa-solid ${sci?'fa-file-signature':'fa-clipboard-list'} mr-1.5"></i>${title}</h3>
        <p class="text-[11px] text-slate-400">${sub}</p>
      </div>
      <button data-wa="close" class="ib" aria-label="បិទ">✕</button>
    </div>
    <div class="flex-1 overflow-y-auto p-4 space-y-3.5">
      <div class="space-y-2">
        <div>
          <p class="text-xs text-slate-400 mb-1">${en?'Lesson source':'ប្រភពមេរៀន'}</p>
          <div id="wb-src"></div>
        </div>
        <div id="wb-lp" class="hide"></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input id="wb-top" class="inp text-sm" placeholder="${en?'Sheet name or topic':'ឈ្មោះសន្លឹក ឬប្រធានបទ'}" value="${esc(st.top||'')}">
          <select id="wb-lv" class="inp text-sm">
            <option value="easy" ${st.lv=='easy'?'selected':''}>${en?'Easy':'កម្រិតងាយ'}</option>
            <option value="medium" ${st.lv=='medium'?'selected':''}>${en?'Medium':'កម្រិតមធ្យម'}</option>
            <option value="hard" ${st.lv=='hard'?'selected':''}>${en?'Hard (BacII)':'កម្រិតពិបាក (បាក់ឌុប)'}</option>
          </select>
        </div>
      </div>
      <div class="space-y-2">
        <p class="text-xs font-semibold text-slate-300">${en?'Choose number of items per section (up to 150)':'ជ្រើសចំនួនតាមផ្នែកនីមួយៗ (រហូតដល់ ១៥០)'}</p>
        ${fields.map(f=>`<div class="glass-soft p-3 flex items-center justify-between gap-2.5">
          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold">${f.ic} ${en?f.en:f.km}</p>
            <p class="text-[11px] text-slate-400 leading-snug">${en?f.subEn:f.subKm}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-wa="dec" data-wv="${f.id}" class="w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-slate-700 font-bold text-base flex items-center justify-center" aria-label="ដក">−</button>
            <input id="wb-n-${f.id}" data-wf="${f.id}" type="number" min="0" max="${f.max}" value="${st[f.id]>0?st[f.id]:''}" placeholder="0" class="inp text-center font-bold px-1 py-1.5" style="width:3.8rem">
            <button type="button" data-wa="inc" data-wv="${f.id}" class="w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-slate-700 font-bold text-base flex items-center justify-center" aria-label="បូក">+</button>
          </div>
        </div>`).join('')}
      </div>
      <button type="button" data-wa="lk" id="wb-lk" class="rchip w-full${st.likely?' on':''}">
        <span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[11px] ${st.likely?'bg-sky-500 text-slate-950 font-bold':'border border-slate-500/60 text-transparent'}">✓</span>
        <span class="text-xs leading-relaxed">🔮 ${isM?(en?'Focus on likely BacII exam exercises':'ផ្តោតលើលំហាត់ងាយចេញប្រឡង (បាក់ឌុប)'):(en?'Focus on likely BacII exam questions & exercises':'ផ្តោតលើសំណួរ និងលំហាត់ងាយចេញប្រឡង (បាក់ឌុប)')}</span>
      </button>
    </div>
    <div class="p-3.5 border-t border-slate-700/50 flex items-center justify-between gap-2">
      <span id="wb-tot" class="text-xs font-bold text-sky-300"></span>
      <div class="flex gap-2">
        <button data-wa="close" class="btn btn-sec text-xs">${en?'Cancel':'បោះបង់'}</button>
        <button data-wa="go" class="btn text-xs"><i class="fa-solid fa-wand-magic-sparkles"></i>${title}</button>
      </div>
    </div>
  </div>`;
  m.oninput=e=>{
    const el=e.target;if(!el?.dataset?.wf)return;
    const f=fields.find(x=>x.id==el.dataset.wf);if(!f)return;
    st[f.id]=Math.max(0,Math.min(f.max,Math.floor(+el.value||0)));
    updTot();
  };
  m.onclick=e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-wa]');if(!b)return;
    const act=b.dataset.wa,v=b.dataset.wv;
    if(act=='close'){m.remove();return}
    if(act=='dec'||act=='inc'){
      const f=fields.find(x=>x.id==v);if(!f)return;
      st[f.id]=Math.max(0,Math.min(f.max,(+st[f.id]||0)+(act=='inc'?1:-1)));
      updTot();return;
    }
    if(act=='lk'){
      st.likely=!st.likely;
      const lb=m.querySelector('#wb-lk');
      if(lb){lb.classList.toggle('on',st.likely);const ck=lb.querySelector('span');if(ck)ck.className='w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[11px] '+(st.likely?'bg-sky-500 text-slate-950 font-bold':'border border-slate-500/60 text-transparent')}
      return;
    }
    if(act=='go'){
      const tot=totOf();
      if(tot<=0)return toast('សូមជ្រើសចំនួនយ៉ាងតិច ១');
      if(tot>60&&!confirm('សរុប '+tot+' ចំណុច ត្រូវប្រើពេលបង្កើតយូរបន្តិច។ បន្តឬ?'))return;
      st.src=_wbPick.getVal()||'all';
      st.top=(m.querySelector('#wb-top')?.value||'').trim();
      st.lbl=st.top||(st.src!='all'?_wbPick.getTopic():'');
      st.lv=m.querySelector('#wb-lv')?.value||'hard';
      WSB_DEF[k]={...st};
      m.remove();
      runAllInOneSheet(k,{...st});
    }
  };
  document.body.appendChild(m);
  const _wbPick=mountMultiSrcPicker(k,m.querySelector('#wb-src'),m.querySelector('#wb-lp'),st.src||'all');
  updTot();
};

// ---------- QUICK QUIZ MODAL (Science only) ----------
A.qzmopen=()=>{
  const k=view,en=isEN(),o=QOPT[k]||{t:'',n:'',l:'medium',ty:'mcq',src:'all'};
  let m=$('#qzm-m');if(m)m.remove();
  m=document.createElement('div');m.id='qzm-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-md overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <h3 class="font-bold text-sm text-sky-300"><i class="fa-solid fa-bolt mr-1.5"></i>${en?'Create Quick Quiz':'បង្កើតសំណួរហាត់ធ្វើ'}</h3>
      <button data-qa="close" class="ib" aria-label="បិទ">✕</button>
    </div>
    <div class="p-4 space-y-2.5">
      <div>
        <p class="text-xs text-slate-400 mb-1">${en?'Lesson source':'ប្រភពមេរៀន'}</p>
        <div id="qm-src"></div>
      </div>
      <div id="qm-lp" class="hide"></div>
      <input id="qm-top" class="inp text-sm" placeholder="${en?'Sheet name or topic':'ឈ្មោះសន្លឹក ឬប្រធានបទ'}" value="${esc(o.t||'')}">
      <div class="grid grid-cols-2 gap-2">
        <label class="block text-xs text-slate-400">${en?'Count':'ចំនួនសំណួរ'}<input id="qm-n" type="number" min="1" max="150" value="" placeholder="${en?'Enter amount (1–150)':'បញ្ចូលចំនួន (1–150)'}" class="inp mt-1"></label>
        <label class="block text-xs text-slate-400">${en?'Difficulty':'កម្រិត'}<select id="qm-lv" class="inp mt-1"><option value="easy" ${o.l=='easy'?'selected':''}>កម្រិតងាយ</option><option value="medium" ${!o.l||o.l=='medium'?'selected':''}>កម្រិតមធ្យម</option><option value="hard" ${o.l=='hard'?'selected':''}>កម្រិតពិបាក (បាក់ឌុប)</option></select></label>
      </div>
      <label class="block text-xs text-slate-400">${en?'Question type':'ប្រភេទសំណួរ'}<select id="qm-ty" class="inp mt-1">${QTYPES.map(([v,t])=>`<option value="${v}" ${o.ty==v?'selected':''}>${t}</option>`).join('')}</select></label>
      <div class="grid grid-cols-2 gap-2 pt-2">
        <button data-qa="close" class="btn btn-sec text-xs">${en?'Cancel':'បោះបង់'}</button>
        <button data-qa="go" class="btn text-xs"><i class="fa-solid fa-wand-magic-sparkles"></i>${en?'Generate':'បង្កើតសំណួរ'}</button>
      </div>
    </div>
  </div>`;
  m.onclick=e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-qa]');if(!b)return;
    if(b.dataset.qa=='close'){m.remove();return}
    if(b.dataset.qa=='go'){
      const _rawN=Math.floor(+(m.querySelector('#qm-n')?.value||0));
      if(!_rawN||_rawN<1)return toast(en?'Please enter the number of questions':'សូមបញ្ចូលចំនួនសំណួរជាមុនសិន');
      const _sv=_qmPick.getVal()||'all',_tp=(m.querySelector('#qm-top')?.value||'').trim();
      const cfg={src:_sv,t:_tp,lbl:_tp||(_sv!='all'?_qmPick.getTopic():''),n:Math.min(150,_rawN),l:m.querySelector('#qm-lv')?.value||'medium',ty:m.querySelector('#qm-ty')?.value||'mcq'};
      m.remove();
      A.mk(null,null,cfg);
    }
  };
  document.body.appendChild(m);
  const _qmPick=mountMultiSrcPicker(k,m.querySelector('#qm-src'),m.querySelector('#qm-lp'),o.src||'all');
};

// ---------- LIKELY EXAM QUESTIONS / EXERCISES MODAL ----------
A.lkmopen=()=>{
  const k=view,sci=SCI.has(k),isM=k=='math',en=isEN(),o=QOPT[k]||{t:'',n:'',l:'hard',src:'all'};
  let m=$('#lkm-m');if(m)m.remove();
  let mode=isM?'ex':'q';
  m=document.createElement('div');m.id='lkm-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-md overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <h3 class="font-bold text-sm text-amber-300">${isM?`📝 ${en?'Likely Exam Exercises':'លំហាត់ងាយចេញប្រឡង'}`:`🔮 ${en?'Likely Exam Questions':'សំណួរងាយចេញប្រឡង'}`}</h3>
      <button data-la="close" class="ib" aria-label="បិទ">✕</button>
    </div>
    <div class="p-4 space-y-2.5">
      ${sci&&!isM?`<div class="grid grid-cols-2 gap-1.5">
        <button type="button" data-la="md" data-lv="q" class="seg on">🔮 ${en?'Likely Questions':'សំណួរងាយចេញ'}</button>
        <button type="button" data-la="md" data-lv="ex" class="seg">📝 ${en?'Likely Exercises':'លំហាត់ងាយចេញ'}</button>
      </div>`:''}
      <div>
        <p class="text-xs text-slate-400 mb-1">${en?'Lesson source':'ប្រភពមេរៀន'}</p>
        <div id="lk-src"></div>
      </div>
      <div id="lk-lp" class="hide"></div>
      <input id="lk-top" class="inp text-sm" placeholder="${en?'Sheet name or topic':'ឈ្មោះសន្លឹក ឬប្រធានបទ'}" value="${esc(o.t||'')}">
      <div class="grid grid-cols-2 gap-2">
        <label class="block text-xs text-slate-400">${en?'Count':'ចំនួន'}<input id="lk-n" type="number" min="1" max="150" value="" placeholder="${en?'Enter amount (1–150)':'បញ្ចូលចំនួន (1–150)'}" class="inp mt-1"></label>
        <label class="block text-xs text-slate-400">${en?'Difficulty':'កម្រិត'}<select id="lk-lv" class="inp mt-1"><option value="easy">កម្រិតងាយ</option><option value="medium">កម្រិតមធ្យម</option><option value="hard" selected>កម្រិតពិបាក (បាក់ឌុប)</option></select></label>
      </div>
      <div class="grid grid-cols-2 gap-2 pt-2">
        <button data-la="close" class="btn btn-sec text-xs">${en?'Cancel':'បោះបង់'}</button>
        <button data-la="go" class="btn text-xs"><i class="fa-solid fa-wand-magic-sparkles"></i>${en?'Generate':'បង្កើតឥឡូវ'}</button>
      </div>
    </div>
  </div>`;
  m.onclick=e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-la]');if(!b)return;
    const act=b.dataset.la;
    if(act=='close'){m.remove();return}
    if(act=='md'){
      mode=b.dataset.lv;
      m.querySelectorAll('[data-la="md"]').forEach(x=>x.classList.toggle('on',x.dataset.lv==mode));
      return;
    }
    if(act=='go'){
      const _rawN=Math.floor(+(m.querySelector('#lk-n')?.value||0));
      if(!_rawN||_rawN<1)return toast(en?'Please enter the amount first':'សូមបញ្ចូលចំនួនជាមុនសិន');
      const _sv=_lkPick.getVal()||'all',_tp=(m.querySelector('#lk-top')?.value||'').trim();
      const cfg={src:_sv,t:_tp,lbl:_tp||(_sv!='all'?_lkPick.getTopic():''),n:Math.min(150,_rawN),l:m.querySelector('#lk-lv')?.value||'hard'};
      m.remove();
      if(sci&&mode=='ex')A.mklx(null,null,cfg);
      else A.mklk(null,null,cfg);
    }
  };
  document.body.appendChild(m);
  const _lkPick=mountMultiSrcPicker(k,m.querySelector('#lk-src'),m.querySelector('#lk-lp'),o.src||'all');
};

// ---------- RUN ALL-IN-ONE SHEET GENERATION (QCM + Questions + Exercises / Fill / Match) ----------
async function runAllInOneSheet(k,cfg){
  if(needNet())return;
  if(GENQ[k]&&Date.now()-GENQ[k]<6e5)return toast('កំពុងបង្កើត… សូមរង់ចាំបន្តិច');
  const sci=SCI.has(k),sheetLbl=sci?'សន្លឹកលំហាត់':'សន្លឹកកិច្ចការ';
  const top=String(cfg.top||'').trim(),lbl=String(cfg.lbl||top||'').trim(),src=cfg.src||'all',LV=cfg.lv||'hard',lk=!!cfg.likely,pl=k=='eng'?'a. b. c.':'ក. ខ. គ.';
  const counts=k=='math'?[['qcm',+cfg.qcm||0],['tf',+cfg.tf||0],['fill',+cfg.fill||0],['match',+cfg.match||0],['ex',+cfg.ex||0]]:sci?[['qcm',+cfg.qcm||0],['tf',+cfg.tf||0],['fill',+cfg.fill||0],['match',+cfg.match||0],['q',+cfg.q||0],['ex',+cfg.ex||0]]:[['qcm',+cfg.qcm||0],['tf',+cfg.tf||0],['fill',+cfg.fill||0],['match',+cfg.match||0],['q',+cfg.q||0]];
  const plan=counts.filter(([,n])=>n>0);
  if(!plan.length)return toast('សូមជ្រើសចំនួនយ៉ាងតិច ១');
  const totalWant=plan.reduce((a,[,n])=>a+n,0);
  const estSec=Math.max(14,Math.round(plan.reduce((a,[sc,n])=>a+n*(sc=='ex'?9:sc=='q'?5.5:1.9),8)));
  const job=jobStart({k,title:sheetLbl+(lbl?' · '+lbl.slice(0,22):''),total:totalWant,estSec,step:'កំពុងអានមេរៀន និងរៀបចំ…',onCancel:()=>{GENQ[k]=0;if(view==k&&tab=='quiz'&&$('#qz'))$('#qz').innerHTML=''}});
  GENQ[k]=Date.now();
  const here=()=>view==k&&tab=='quiz'&&$('#qz');
  
  const fullTxt=await getFullSrcText(k,src,top),ctx=fullTxt;
  const strictFileHint=ctx?' STRICT UPLOADED-LESSON-ONLY RULE: Write questions STRICTLY and EXCLUSIVELY from the provided uploaded lesson excerpt below — NEVER invent or introduce chapters, formulas, or topics that are NOT in the excerpt. Every single item MUST test a distinct fact/concept/formula — ZERO rephrased or flipped duplicates.':'';
  const lkHint=(lk?' Focus specifically on concepts, formulas, definitions, and problem patterns MOST LIKELY to appear in the national Grade 12 BacII exam.':'')+strictFileHint;
  const all=[],prevQs=[];
  const addPrev=items=>items.forEach(x=>{const qS=String(x.q||'').replace(/\s+/g,' ').trim().slice(0,52),aS=_qAnsStr(x).replace(/\s+/g,' ').trim().slice(0,28);prevQs.push(aS?`${qS} => ${aS}`:qS)});
  try{
    const secResults=new Map(),secDone=new Map();
    const bumpJobProg=st=>{
      let sum=0;secDone.forEach(v=>{sum+=v});
      jobStep(job,Math.min(totalWant,sum),st);
    };
    const runSec=async(sec,N)=>{
      if(job.cancelled)return;
      if(sec=='qcm'||sec=='tf'||sec=='fill'||sec=='match'){
        const kd=sec=='qcm'?'mcq':sec,lbl=sec=='qcm'?'QCM':sec=='tf'?'ត្រូវ/ខុស':sec=='fill'?'បំពេញចន្លោះ':'ផ្គូផ្គង';
        const pMax=sec=='match'?6:15,secB=mkSrcBatcher(fullTxt,N,pMax);
        const got=await genMany(N,'កំពុងបង្កើត '+lbl,async(n,prev,o)=>{
          const cx=secB.pick(o.rot),ang=secB.angle(o.rot),realTop=topicMatchesSrc(fullTxt,top)?top:'';
          const avoid=[...prevQs,...prev].slice(-80);
          const avoidStr=avoid.length?' STRICT NO-DUPLICATE CONCEPT RULE: NEVER ask again, rephrase, or flip any of these already-covered concepts: '+avoid.join(' | ').slice(0,4200)+'.':'';
          const r=await ask([{role:'system',content:sys(k)+qPrompt(k,kd,n,LV)+lkHint+avoidStr},{role:'user',content:`Make ${n} DISTINCT, non-overlapping ${lbl} questions${realTop?` about: ${realTop}`:''}. ${ang}${cx?`\nLesson excerpt:\n"""${cx.slice(0,8500)}"""`:''}`}],false,false,t=>parseQ2(t,k).some(x=>wantTy(kd,x)),job.sig,{rot:o.rot,effort:'medium',deep:0,mt:(kd=='mcq'||kd=='tf'?2800+n*440:2800+n*560)});
          return await verifyQuiz(k,parseQ2(r,k).filter(x=>wantTy(kd,x)),job.sig);
        },'q',(d,t,st)=>{secDone.set(sec,d);bumpJobProg(st)},job.sig,{perMax:pMax,distinctChunks:secB.chunks.length});
        secDone.set(sec,got.length);
        secResults.set(sec,got.map(x=>({...x,sec})));
        addPrev(got);
      }else if(sec=='q'){
        const qRule=sci
          ?'STRICT BACII THEORY-QUESTION RULE (CRITICAL): In the Cambodian BacII exam, the "សំណួរ" (Questions) section tests ONLY LESSON CONTENT (definitions/និយមន័យ, laws/ច្បាប់, theorems/ទ្រឹស្តីបទ, principles/គោលការណ៍, properties/លក្ខណៈ, factors/កត្តាប៉ះពាល់, phenomena/បាតុភូត, comparisons/ការប្រៀបធៀប, conditions/លក្ខខណ្ឌ, and stating formulas with the meaning and units of each symbol) directly from the uploaded lesson. STRICTLY FORBIDDEN: Do NOT ask to analyze an exercise, do NOT ask about solving steps of an exercise, and do NOT write numerical calculation problems or word problems with given numbers to compute (numerical exercises belong strictly to the separate លំហាត់ section).'
          :'STRICT LESSON-CONTENT QUESTION RULE (CRITICAL): Write direct BacII-style lesson questions based strictly on the content of the uploaded lesson (definitions/និយមន័យ, key concepts/ខ្លឹមសារសំខាន់, causes & effects/មូលហេតុ និងផលវិបាក, events & dates/ព្រឹត្តិការណ៍ និងកាលបរិច្ឆេទ, characteristics/លក្ខណៈ, comparisons/ការប្រៀបធៀប, literary characters/values). STRICTLY FORBIDDEN: Do NOT ask questions about analyzing exercises or meta-questions about how to do a worksheet; ask directly about the lesson content itself.'+COMP_RULE;
        const lkQHint=lk?' Focus specifically on the core lesson-content questions (definitions, laws, properties, key facts, and explanations) MOST LIKELY to appear in the national Grade 12 BacII exam.':'';
        const secB=mkSrcBatcher(fullTxt,N,8);
        const got=await genMany(N,'កំពុងបង្កើតសំណួរ',async(n,prev,o)=>{
          const cx=secB.pick(o.rot);
          const avoid=[...prevQs,...prev].slice(-80);
          const r=await ask([{role:'system',content:sys(k)+' You are an experienced Grade 12 BacII '+subj(k)[2]+' examiner. Write '+n+' '+LV+' BacII LESSON-CONTENT QUESTIONS (សំណួរខ្លឹមសារមេរៀន). '+qRule+lkQHint+' Output ONLY '+n+' blocks separated by a line containing only ---. No JSON, no code fences. Format:\nQ: <the direct lesson-content question; if it has sub-parts put each on its own line starting with '+pl+'>\nLINES: <3 to 6>\nHINT: <1 concise clue reminding the relevant lesson concept/section WITHOUT giving the answer>\nANS: <clear, accurate model answer matching the uploaded lesson content>\nWHY: <one short sentence noting the key lesson concept tested>\nReplace each <…> with real text — never write the < > symbols. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script. '+(SCI.has(k)?MATHF+' ':'')+LQ(k)+(avoid.length?' Do NOT repeat these: '+avoid.join(' | ').slice(0,3800)+'.':'')},{role:'user',content:`Write ${n} ${LV} BacII lesson-content questions (សំណួរតាមខ្លឹមសារមេរៀន — NO exercise-analysis and NO numerical calculation problems)${top?` about: ${top}`:''}.${cx?`\nBase them strictly on this uploaded lesson:\n"""${cx.slice(0,8200)}"""`:''}`}],false,false,t=>parseWs(t,k).length>0,job.sig,{rot:o.rot,effort:'high',deep:1,mt:2600+n*850});
          return await verifyWs(k,parseWs(r,k),true,job.sig);
        },'q',(d,t,st)=>{secDone.set(sec,d);bumpJobProg(st)},job.sig,{perMax:8,distinctChunks:secB.chunks.length});
        secDone.set(sec,got.length);
        secResults.set(sec,got.map(x=>({...x,sec:'q'})));
        addPrev(got);
      }else if(sec=='ex'){
        const secB=mkSrcBatcher(fullTxt,N,4);
        const got=await genMany(N,'កំពុងបង្កើតលំហាត់',async(n,prev,o)=>{
          const cx=secB.pick(o.rot);
          const avoid=[...prevQs,...prev].slice(-80);
          const r=await ask([{role:'system',content:sys(k)+' You are an experienced Grade 12 BacII '+subj(k)[2]+' examiner. Write '+n+' '+LV+' FULL APPLIED EXERCISES / CALCULATION PROBLEMS with concrete numbers, data, and units (NOT simple recall definitions).'+lkHint+' Output ONLY '+n+' blocks separated by a line containing only ---. No JSON, no code fences. Format:\nQ: <the complete exercise with all given data and units; put every sub-part on its own line starting with '+pl+'>\nLINES: <5 to 10>\nHINT: <1 concise exercise-specific hint: exact formula or first step to start solving WITHOUT giving the final result>\nANS: <complete step-by-step model solution showing every formula, substitution, intermediate step, unit, and verified final result>\nWHY: <one short sentence noting the key formula/method tested>\nReplace each <…> with real text — never write the < > symbols. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script. Solve every exercise yourself carefully first and verify all numbers. '+MATHF+' '+LQ(k)+(avoid.length?' Do NOT repeat these: '+avoid.join(' | ').slice(0,3800)+'.':'')},{role:'user',content:`Write ${n} ${LV} applied exam exercises${top?` about: ${top}`:''}.${cx?`\nBase them on:\n"""${cx.slice(0,8200)}"""`:''}`}],false,false,t=>parseWs(t,k).length>0,job.sig,{rot:o.rot,effort:'high',deep:1,mt:3200+n*1100});
          return await verifyWs(k,parseWs(r,k),false,job.sig);
        },'q',(d,t,st)=>{secDone.set(sec,d);bumpJobProg(st)},job.sig,{perMax:4,distinctChunks:secB.chunks.length});
        secDone.set(sec,got.length);
        secResults.set(sec,got.map(x=>({...x,sec:'ex'})));
        addPrev(got);
      }
    };
    // Overlap small non-QCM sections (tf / fill / match <= 10 items) 2 at a time to cut total wait time!
    const isSmallSec=([sec,N])=>(sec=='tf'||sec=='fill'||sec=='match')&&N<=10;
    const bigPlan=plan.filter(x=>!isSmallSec(x)),smallPlan=plan.filter(isSmallSec);
    for(const [sec,N] of bigPlan){
      if(job.cancelled)break;
      await runSec(sec,N);
    }
    for(let si=0;si<smallPlan.length&&!job.cancelled;si+=2){
      const batch=smallPlan.slice(si,si+2);
      await Promise.all(batch.map(([sec,N])=>runSec(sec,N)));
    }
    // Assemble final worksheet strictly in canonical plan order (QCM -> T/F -> Fill -> Match -> Q -> Ex)
    for(const [sec] of plan){
      const items=secResults.get(sec);
      if(items?.length)all.push(...items);
    }
  }finally{
    GENQ[k]=0;endProg();
  }
  if(job.cancelled)return;
  if(!all.length){
    jobFail(job,'មិនអាចបង្កើត'+sheetLbl+'បានទេ '+(ERR||''));
    if(here())$('#qz').innerHTML='<p class="text-sm text-amber-300">មិនអាចបង្កើត'+sheetLbl+'បានទេ '+esc(ERR||'សូមព្យាយាមម្តងទៀត')+'</p>';
    return;
  }
  const id=NID();await qsLoad(k);
  const title=defTitle(lbl,'w',all.length,k);
  QSETS[k].unshift({id,t:title,d:today(),qs:all.map(slimQ),ws:1,lk:lk?1:0});
  await qsSave(k);
  const partsSummary=plan.map(([sec])=>{
    const cnt=all.filter(x=>x.sec==sec).length;
    const nm={qcm:'QCM',tf:'ត្រូវ/ខុស',q:'សំណួរ',ex:'លំហាត់',fill:'បំពេញចន្លោះ',match:'ផ្គូផ្គង'}[sec]||sec;
    return cnt?nm+' '+cnt:'';
  }).filter(Boolean).join(' · ');
  if(here()){
    $('#qz').innerHTML=`<div class="glass-soft p-4 text-center space-y-2.5">
      <p class="font-bold text-emerald-400">✅ ${sheetLbl}រួចរាល់ (${all.length} ចំណុច)</p>
      ${partsSummary?`<p class="text-xs text-sky-300">${esc(partsSummary)}</p>`:''}
      <div class="flex flex-wrap gap-2 justify-center pt-1">
        <button data-a="qsplay" data-v="${id}" class="btn"><i class="fa-solid fa-play"></i>ហាត់ធ្វើឥឡូវ</button>
        <button data-a="wsopen" data-v="${id}" class="btn btn-sec"><i class="fa-solid fa-expand"></i>បើកធំ · សរសេរចម្លើយ</button>
        <button data-a="qsprint" data-v="${id}" class="btn btn-sec"><i class="fa-solid fa-print"></i>PDF (មានចម្លើយ)</button>
        <button data-a="qsprint" data-v="${id}|0" class="btn btn-sec">PDF (គ្មានចម្លើយ)</button>
      </div>
    </div>`;
    drawQS();
  }
  jobDone(job,all.length+' ចំណុច'+(partsSummary?' · '+partsSummary:''),()=>jobGoTab(k,'quiz',()=>{drawQS();A.qsplay(id)}));
  if(all.length<totalWant)toastL('⚠ បានតែ '+all.length+'/'+totalWant+' ចំណុច ('+(ERR?ERR.slice(0,70):'AI ឆ្លើយមិនគ្រប់')+')');
}

A.mkws=()=>A.wsbopen();
A.mklk=async(_,b,cfg)=>{
  const k=view;if(needNet())return;if(GENQ[k]&&Date.now()-GENQ[k]<6e5)return toast('កំពុងបង្កើត… សូមរង់ចាំបន្តិច');
  const N=Math.max(1,Math.min(150,Math.floor(+(cfg?.n||8)))),LV=cfg?.l||'hard',top=String(cfg?.t||'').trim(),lbl=String(cfg?.lbl||top||'').trim(),src=cfg?.src||'all';
  GENQ[k]=Date.now();QOPT[k]={t:top,n:String(N),l:LV,src};if(b)b.disabled=true;
  const job=jobStart({k,title:'🔮 សំណួរងាយចេញប្រឡង'+(lbl?' · '+lbl.slice(0,20):''),total:N,estSec:Math.max(16,Math.round(N*8.5+6)),step:'កំពុងវិភាគមេរៀន…',onCancel:()=>{GENQ[k]=0;if(b)b.disabled=false;if(view==k&&tab=='quiz'&&$('#qz'))$('#qz').innerHTML=''}});
  
  const ctx=await getFullSrcText(k,src,top),secB=mkSrcBatcher(ctx,N,8),pl=k=='eng'?'a. b. c.':'ក. ខ. គ.',sci=SCI.has(k);
  const lkRule=sci
    ?'STRICT BACII LESSON-CONTENT QUESTION RULE (CRITICAL): Write ONLY theory/lesson-content questions (សំណួរខ្លឹមសារមេរៀន) directly from the uploaded lesson: core definitions (និយមន័យ), laws (ច្បាប់), theorems (ទ្រឹស្តីបទ), principles, properties, affecting factors, phenomena, comparisons, conditions, and stating formulas with symbol meanings/units. STRICTLY FORBIDDEN: Do NOT ask to analyze an exercise and do NOT write numerical calculation problems (calculation problems belong to the separate លំហាត់ងាយចេញប្រឡង section).'
    :'STRICT BACII LESSON-CONTENT QUESTION RULE (CRITICAL): Write ONLY direct lesson-content questions based strictly on the uploaded lesson (definitions, key events, dates, causes, effects, characteristics, comparisons, literary themes/characters/values). STRICTLY FORBIDDEN: Do NOT ask meta-questions about analyzing exercises.'+COMP_RULE;
  const ex=await genMany(N,'🔮 កំពុងទស្សន៍ទាយសំណួរ',async(n,prev,o)=>{
    const cx=secB.pick(o.rot);
    const r=await ask([{role:'system',content:sys(k)+' You are an experienced BacII (Cambodia, Grade 12) '+subj(k)[2]+' examiner who knows what the exam keeps asking. '+lkRule+(cx?' STRICT UPLOADED-LESSON-ONLY RULE: Ask ONLY about topics present in the uploaded lesson material below — NEVER introduce un-uploaded chapters.':'')+' Most likely first. Output ONLY '+n+' blocks separated by a line containing only ---. Format of each block:\nQ: <the direct lesson-content exam question; when it has parts, put every part on its own line and start it with '+pl+'>\nLINES: <a number from 2 to 6: ruled answer lines needed>\nHINT: <1 concise clue reminding the relevant lesson concept WITHOUT revealing the answer>\nANS: <the complete, accurate model answer strictly matching the uploaded lesson content>\nWHY: <one short sentence: why this lesson point is likely to appear in the exam>\nReplace each <…> with real text — never write the < > symbols. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script. '+(sci?MATHF+' ':'')+LQ(k)+(prev.length?' Do NOT repeat these questions: '+prev.join(' | ').slice(0,3800)+'.':'')},{role:'user',content:`Write the ${n} most likely ${LV} BacII lesson-content exam questions (សំណួរតាមខ្លឹមសារមេរៀន — NO exercise-analysis and NO numerical calculation problems)${top?` about: ${top}`:''}.${o.of>1?` (This is part ${o.part+1} of ${o.of}: cover different parts of the lesson.)`:''}${cx?`\nUploaded lesson material:\n"""${cx.slice(0,8200)}"""`:''}`}],false,false,t=>parseWs(t,k).length>0,job.sig,{rot:o.rot,effort:'high',deep:1,mt:2600+n*850});
    return await verifyWs(k,parseWs(r,k),true,job.sig);
  },'q',(d,t,st)=>jobStep(job,d,st),job.sig,{perMax:8,distinctChunks:secB.chunks.length});
  if(b)b.disabled=false;GENQ[k]=0;const here=()=>view==k&&tab=='quiz'&&$('#qz');
  if(job.cancelled)return;
  if(!ex.length){jobFail(job,'មិនអាចបង្កើតសំណួរងាយចេញបានទេ '+(ERR||''));if(here())$('#qz').innerHTML='<p class="text-sm text-amber-300">មិនអាចបង្កើតបានទេ '+esc(ERR||'សូមព្យាយាមម្តងទៀត')+'</p>';return}
  const id=NID();await qsLoad(k);QSETS[k].unshift({id,t:defTitle(lbl,'l',ex.length,k),d:today(),qs:ex.map(x=>slimQ({...x,sec:'q'})),lk:1});await qsSave(k);
  if(here()){
    $('#qz').innerHTML=`<div class="glass-soft p-3.5"><p class="font-bold text-sm">🔮 សំណួរងាយចេញប្រឡង (${ex.length})</p><p class="text-xs text-slate-400 mt-0.5 mb-1">ជាការទស្សន៍ទាយរបស់ AI ពីមេរៀនរបស់អ្នក និងទម្រង់ប្រឡងបាក់ឌុប — ចុចសំណួរដើម្បីមើលចម្លើយគំរូ។</p>${ex.map((q,i)=>`<details class="mt-2 rounded-xl bg-black/10 p-2.5"><summary class="cursor-pointer text-sm whitespace-pre-line"><b>${i+1}.</b> ${esc(fixTex(q.q))}</summary><div class="md text-sm mt-2">${md(q.ans)}</div>${q.why?`<div class="md text-xs text-amber-300 mt-1.5">🔮 ${md(q.why)}</div>`:''}</details>`).join('')}<div class="flex flex-wrap gap-2 mt-3"><button data-a="wsopen" data-v="${id}" class="btn"><i class="fa-solid fa-expand"></i>បើកធំ · ធ្វើលំហាត់</button><button data-a="qsplay" data-v="${id}" class="btn btn-sec">▶ ហាត់ជាសំណួរ</button><button data-a="qsprint" data-v="${id}" class="btn btn-sec"><i class="fa-solid fa-print"></i>បោះពុម្ព</button>${k=='math'?'':`<button data-a="lk2c" data-v="${id}" class="btn btn-sec">🃏 ធ្វើជាប័ណ្ណ</button>`}</div></div>`;rm($('#qz'));drawQS();
  }
  jobDone(job,ex.length+' សំណួរ',()=>jobGoTab(k,'quiz',()=>A.wsopen(id)));
  if(ex.length<N)toastL('⚠ បានតែ '+ex.length+'/'+N+' សំណួរ ('+(ERR?ERR.slice(0,70):'AI ឆ្លើយមិនគ្រប់')+')');
};
A.mklx=async(_,b,cfg)=>{
  const k=view;if(needNet())return;if(GENQ[k]&&Date.now()-GENQ[k]<6e5)return toast('កំពុងបង្កើត… សូមរង់ចាំបន្តិច');
  const N=Math.max(1,Math.min(150,Math.floor(+(cfg?.n||6)))),LV=cfg?.l||'hard',top=String(cfg?.t||'').trim(),lbl=String(cfg?.lbl||top||'').trim(),src=cfg?.src||'all';
  GENQ[k]=Date.now();QOPT[k]={t:top,n:String(N),l:LV,src};if(b)b.disabled=true;
  const job=jobStart({k,title:'📝 លំហាត់ងាយចេញប្រឡង'+(lbl?' · '+lbl.slice(0,20):''),total:N,estSec:Math.max(20,Math.round(N*12+6)),step:'កំពុងគិតជ្រៅ និងវិភាគមេរៀន…',onCancel:()=>{GENQ[k]=0;if(b)b.disabled=false;if(view==k&&tab=='quiz'&&$('#qz'))$('#qz').innerHTML=''}});
  
  const ctx=await getFullSrcText(k,src,top),secB=mkSrcBatcher(ctx,N,4),pl=k=='eng'?'a. b. c.':'ក. ខ. គ.';
  const ex=await genMany(N,'📝 កំពុងបង្កើតលំហាត់ងាយចេញប្រឡង',async(n,prev,o)=>{
    const cx=secB.pick(o.rot);
    const r=await ask([{role:'system',content:sys(k)+' You are an experienced BacII (Cambodia, Grade 12) '+subj(k)[2]+' examiner. '+(cx?'STRICT UPLOADED-LESSON-ONLY RULE: Write exercises STRICTLY and EXCLUSIVELY from the uploaded lesson material provided below — NEVER invent or include un-uploaded chapters. ':'')+'From the lesson material, write the '+n+' FULL APPLIED EXERCISES / CALCULATION PROBLEMS that are MOST LIKELY to appear in the national BacII exam (NOT simple recall definitions — write real exam-style multi-part calculation, proof, problem-solving, or structured analytical exercises with concrete numbers/data/scenarios). Most likely first. Output ONLY '+n+' blocks separated by a line containing only ---. Format of each block:\nQ: <the complete exam exercise with all given data and units; put every sub-part on its own line starting with '+pl+'>\nLINES: <a number from 4 to 10: ruled answer lines needed>\nHINT: <1 concise exercise-specific hint: exact formula or first step to solve WITHOUT giving the final result>\nANS: <the complete step-by-step model solution showing every formula, substitution, intermediate calculation, unit, and final verified result for every part>\nWHY: <one short sentence explaining why this exercise type frequently appears on BacII exams>\nReplace each <…> with real text — never write the < > symbols. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script. Solve every exercise yourself carefully first and double-check all numerical calculations. '+(SCI.has(k)?MATHF+' ':'')+LQ(k)+(prev.length?' Do NOT repeat these exercises: '+prev.join(' | ').slice(0,3800)+'.':'')},{role:'user',content:`Write the ${n} most likely ${LV} BacII exam exercises/problems${top?` about: ${top}`:''}.${o.of>1?` (This is part ${o.part+1} of ${o.of}: cover different exercise types from the other parts.)`:''}${cx?`\nLesson material:\n"""${cx.slice(0,8200)}"""`:''}`}],false,false,t=>parseWs(t,k).length>0,job.sig,{rot:o.rot,effort:'high',deep:1,mt:3200+n*1100});
    return await verifyWs(k,parseWs(r,k),false,job.sig);
  },'q',(d,t,st)=>jobStep(job,d,st),job.sig,{perMax:4,distinctChunks:secB.chunks.length});
  if(b)b.disabled=false;GENQ[k]=0;const here=()=>view==k&&tab=='quiz'&&$('#qz');
  if(job.cancelled)return;
  if(!ex.length){jobFail(job,'មិនអាចបង្កើតលំហាត់ងាយចេញបានទេ '+(ERR||''));if(here())$('#qz').innerHTML='<p class="text-sm text-amber-300">មិនអាចបង្កើតលំហាត់ងាយចេញបានទេ '+esc(ERR||'សូមព្យាយាមម្តងទៀត')+'</p>';return}
  const id=NID();await qsLoad(k);QSETS[k].unshift({id,t:defTitle(lbl,'x',ex.length,k),d:today(),qs:ex.map(x=>slimQ({...x,sec:'ex'})),ws:1,lk:1});await qsSave(k);
  if(here()){
    $('#qz').innerHTML=`<div class="glass-soft p-3.5"><p class="font-bold text-sm">📝 លំហាត់ងាយចេញប្រឡង (${ex.length})</p><p class="text-xs text-slate-400 mt-0.5 mb-1">ជាការទស្សន៍ទាយលំហាត់អនុវត្ត និងគណនាតាមទម្រង់ប្រឡងបាក់ឌុបពីមេរៀនរបស់អ្នក។ ចុចលំហាត់ដើម្បីមើលដំណោះស្រាយគំរូ។</p>${ex.map((q,i)=>`<details class="mt-2 rounded-xl bg-black/10 p-2.5"><summary class="cursor-pointer text-sm whitespace-pre-line"><b>${i+1}.</b> ${esc(fixTex(q.q))}</summary><div class="md text-sm mt-2">${md(q.ans)}</div>${q.why?`<div class="md text-xs text-amber-300 mt-1.5">📝 ${md(q.why)}</div>`:''}</details>`).join('')}<div class="flex flex-wrap gap-2 mt-3"><button data-a="wsopen" data-v="${id}" class="btn"><i class="fa-solid fa-expand"></i>បើកធំ · ធ្វើលំហាត់</button><button data-a="qsplay" data-v="${id}" class="btn btn-sec">▶ ហាត់ជាសំណួរ</button><button data-a="qsprint" data-v="${id}" class="btn btn-sec"><i class="fa-solid fa-print"></i>បោះពុម្ព / PDF</button><button data-a="qsprint" data-v="${id}|0" class="btn btn-sec">បោះពុម្ពគ្មានចម្លើយ</button></div></div>`;rm($('#qz'));drawQS();
  }
  jobDone(job,ex.length+' លំហាត់',()=>jobGoTab(k,'quiz',()=>A.wsopen(id)));
  if(ex.length<N)toastL('⚠ បានតែ '+ex.length+'/'+N+' លំហាត់ ('+(ERR?ERR.slice(0,70):'AI ឆ្លើយមិនគ្រប់')+')');
};
A.lk2c=async id=>{const x=qsFind(id);if(!x)return;const d=sd(view),g=NID();d.dn={...(d.dn||{}),[g]:{t:dname(x.t)}};d.cards=[...(d.cards||[]),...x.qs.map(q=>({...cardOf(q),g,box:1,due:today()}))].slice(-1000);await save(view);toast('✅ បានបង្កើត '+x.qs.length+' ប័ណ្ណ — មើលក្នុងផ្ទាំង «ប័ណ្ណចងចាំ»')};
// ---------- EXECUTIVE STRUCTURED RUBRIC RENDERER (អត្រាកំណែ — works cleanly on existing & new MoEYS sets!) ----------
function renderRubricHTML(raw,totalPts,k='math'){
  const txt=String(raw||'').trim();if(!txt)return '';
  const en=k=='eng',kh=n=>en?String(n):String(n).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
  const fmtPt=v=>{
    const s=String(v||'').replace(/^\s*\+?\s*/,'').replace(/\s*(?:ពិន្ទុ|pts?|points?)\s*$/i,'').trim();
    if(!s)return '';
    return (en?`+${s} pts`:`${kh(s)} ពិន្ទុ`);
  };
  const normScore=(s)=>{
    // Extract trailing score from a single rubric criterion chunk, e.g. "រៀបចំលីមីតត្រឹមត្រូវ (២)" or "គណនា f(1): ២ ពិន្ទុ"
    let t=String(s||'').replace(/^[\s\-*•·▪▸]+/,'').replace(/[។៕.,;\s]+$/,'').trim();
    if(!t)return null;
    let m=t.match(/^([\s\S]+?)\s*[\(（]\s*\+?([០-៩0-9]+(?:[.,][០-៩0-9]+)?)\s*(?:ពិន្ទុ|pts?|points?)?\s*[\)）]\s*$/i);
    if(m)return {txt:m[1].replace(/[:：៖\-–—\s]+$/,'').trim(),pt:m[2]};
    m=t.match(/^([\s\S]+?)\s*(?:[:：៖\-–—=→])\s*\+?([០-៩0-9]+(?:[.,][០-៩0-9]+)?)\s*(?:ពិន្ទុ|pts?|points?)\s*$/i);
    if(m)return {txt:m[1].trim(),pt:m[2]};
    m=t.match(/^[\(（]\s*\+?([០-៩0-9]+(?:[.,][០-៩0-9]+)?)\s*(?:ពិន្ទុ|pts?|points?)?\s*[\)）]\s*[:：៖\-–—]?\s*([\s\S]+)$/i);
    if(m)return {txt:m[2].trim(),pt:m[1]};
    return {txt:t,pt:''};
  };
  const splitCriteria=body=>{
    // Protect math ($...$) before splitting comma/semicolon/dot-separated criteria
    const M=[];
    let s=String(body||'').replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g,x=>{M.push(x);return 'RMX'+(M.length-1)+'XMR'});
    // Split on newline, ·, ;, or right after a score tag like "(២)," / "(៣ ពិន្ទុ),"
    s=s.replace(/([\)）])\s*[,;،·]\s*(?:និង\s+)?/g,'$1\n');
    s=s.replace(/\s*[;·•▪]\s*/g,'\n');
    const items=[];
    for(const part of s.split('\n')){
      const restored=part.replace(/RMX(\d+)XMR/g,(_,i)=>M[i]).trim();
      if(!restored)continue;
      const parsed=normScore(restored);
      if(parsed&&parsed.txt)items.push(parsed);
    }
    return items;
  };

  // Pre-normalize: put each Khmer/English sub-part (ក. ខ. គ. ឃ. or a. b. c.) on its own line
  let pre=txt.replace(/^\s*[-*•·]\s*/gm,'');
  pre=pre.replace(/([។៕.)])\s+([កខគឃងចឆ]\.\s*[\(（:]?)/g,'$1\n$2');
  const groups=[];
  let cur=null;
  for(const rawLn of pre.split('\n')){
    const ln=rawLn.trim();if(!ln)continue;
    // Detect sub-part header like "ក. (៨ពិន្ទុ)៖ ..." or "ខ. ដោះស្រាយ (៩ ពិន្ទុ)៖ ..." or "a) (5 pts): ..."
    const sm=ln.match(/^([កខគឃងចឆ]|[a-f])[\.\)]\s*(?:[\(（]\s*([០-៩0-9]+(?:[.,][០-៩0-9]+)?)\s*(?:ពិន្ទុ|pts?|points?)?\s*[\)）])?\s*[:：៖\-–—]?\s*([\s\S]*)$/i);
    if(sm&&(sm[2]||/[:：៖]/.test(ln.slice(0,28)))){
      let subBadge=sm[1],subPts=sm[2]||'',rest=sm[3]||'';
      // Also handle "ក. ចំណងជើង (៨ពិន្ទុ)៖ body"
      if(!subPts){
        const pm=rest.match(/^([^:：៖]{0,40}?)\s*[\(（]\s*([០-៩0-9]+(?:[.,][០-៩0-9]+)?)\s*(?:ពិន្ទុ|pts?|points?)?\s*[\)）]\s*[:：៖]\s*([\s\S]*)$/i);
        if(pm){subPts=pm[2];rest=pm[3];if(pm[1].trim())subBadge=subBadge+'. '+pm[1].trim()}
      }
      cur={badge:subBadge,subPts,rows:[]};
      groups.push(cur);
      if(rest.trim())cur.rows.push(...splitCriteria(rest));
      continue;
    }
    if(!cur){cur={badge:'',subPts:'',rows:[]};groups.push(cur)}
    cur.rows.push(...splitCriteria(ln));
  }

  const totalRows=groups.reduce((a,g)=>a+g.rows.length,0);
  const scoredRows=groups.reduce((a,g)=>a+g.rows.filter(r=>r.pt).length,0);
  const hdTitle=en?'Marking Scheme':'អត្រាកំណែ';
  const totTag=totalPts?`<span class="rb-hd-tot">${en?`Total ${totalPts} pts`:`សរុប ${kh(totalPts)} ពិន្ទុ`}</span>`:'';

  // If parsed cleanly into structured rubric rows, render the crisp executive card!
  if(totalRows>=1&&(scoredRows>=1||groups.length>=2)){
    const bodyHtml=groups.filter(g=>g.rows.length||g.badge).map(g=>{
      const subHtml=g.badge?`<div class="rb-sub"><span class="rb-sub-l"><span class="rb-sub-b">${esc(g.badge)}</span></span>${g.subPts?`<span class="rb-sub-p">${en?`${g.subPts} pts`:`${kh(g.subPts)} ពិន្ទុ`}</span>`:''}</div>`:'';
      const rowsHtml=g.rows.map(r=>`<div class="rb-row"><span class="rb-txt">${md(r.txt)}</span>${r.pt?`<span class="rb-pt">${esc(fmtPt(r.pt))}</span>`:''}</div>`).join('');
      return `<div class="rb-grp">${subHtml}${rowsHtml}</div>`;
    }).join('');
    return `<div class="rb-card"><div class="rb-hd"><span>📋 ${hdTitle}</span>${totTag}</div><div class="rb-body">${bodyHtml}</div></div>`;
  }
  // Fallback for plain narrative rubric
  return `<div class="rb-card"><div class="rb-hd"><span>📋 ${hdTitle}</span>${totTag}</div><div class="rb-body"><div class="md">${md(txt)}</div></div></div>`;
}
function wsDoc(x,key=true){
  const k=x.k||view,en=k=='eng',TF=TFO(k),T=(a,b)=>en?b:a,kh=n=>en?String(n):String(n).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]),qm=t=>md(String(t||'')),L=x.qs||[],sj=subj(k)||S[0],col=sj[4]||'#2563eb';
  const css=`<style>
@page{size:A4 portrait;margin:14mm 15mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
html,body{margin:0;padding:0;max-width:none;width:auto}
body{font-family:"Kantumruy Pro","Noto Sans Khmer",system-ui,sans-serif;background:#f8fafc;color:#0f172a;line-height:1.74;font-size:13.8px;overflow-wrap:break-word;word-break:normal}
@media screen{body{max-width:840px;margin:0 auto;padding:0 14px 32px}}
.tb{position:sticky;top:0;z-index:10;display:flex;gap:8px;align-items:center;justify-content:space-between;background:#0f172ae6;backdrop-filter:blur(8px);margin:0 -14px 16px;padding:10px 16px;color:#f8fafc}
.tb span{color:#cbd5e1;font-size:12.5px}.tb button{font:inherit;font-size:13px;font-weight:700;border:0;border-radius:999px;padding:6px 16px;cursor:pointer;background:#2563eb;color:#fff}.tb button+button{background:#334155}
.ws{--c:${col}}
.ws .bn{background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 56%,var(--c) 100%);color:#fff;border-radius:15px;padding:15px 20px;margin:0 0 12px;break-inside:avoid;page-break-inside:avoid;break-after:avoid;page-break-after:avoid}
.ws .bn .br{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;font-weight:700;letter-spacing:.03em;opacity:.9}
.ws .bn h1{font-family:"Moul","Kantumruy Pro","Noto Sans Khmer",serif;margin:5px 0 6px;font-size:18.5px;line-height:1.65;color:#fff;font-weight:400}
.ws .st{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.ws .st span{display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,.17);border:1px solid rgba(255,255,255,.26);border-radius:999px;padding:2px 11px;font-size:11.5px;font-weight:600;white-space:nowrap}
.ws .hd{display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;background:#fff;border:1.2px solid #cbd5e1;border-radius:11px;padding:9px 15px;margin:0 0 13px;break-inside:avoid;page-break-inside:avoid;break-after:avoid;page-break-after:avoid}
.ws .hd div{display:flex;align-items:flex-end;gap:7px;min-width:0;font-weight:600;font-size:13.2px;color:#334155}
.ws .hd b{flex:none;font-weight:700;color:#0f172a}.ws .hd i{flex:1;min-width:24px;height:1.25em;border-bottom:1.4px dotted #94a3b8}.ws .hd u{flex:none;text-decoration:none;color:#1e293b;font-weight:700}
.ws .sec-h{margin:13px 0 8px;padding:6px 12px;border-radius:9px;background:#eff6ff;border-left:4px solid var(--c);font-weight:800;font-size:14.2px;color:#1e3a8a;break-after:avoid;page-break-after:avoid}
.ws .ex,.ws .k{position:relative;border:1.2px solid #dbe4f0;border-left:5px solid var(--c);border-radius:11px;padding:10px 14px 11px 15px;margin:0 0 10px;background:#fff;break-inside:auto;page-break-inside:auto;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ws .k{border-left-color:#10b981}
.ws .ex.compact,.ws .k.compact{break-inside:avoid;page-break-inside:avoid}
.ws .eh{display:flex;align-items:center;gap:9px;margin:0 0 6px;padding-bottom:5px;border-bottom:1px dashed #e2e8f0;break-after:avoid;page-break-after:avoid}
.ws .bx{flex:none;width:25px;height:25px;border:1.8px solid var(--c);background:color-mix(in srgb,var(--c) 14%,#fff);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800;color:#0f172a;line-height:1}
.ws .k .bx{border-color:#10b981;background:#d1fae5;color:#065f46}
.ws .nm{font-weight:800;font-size:14.4px;color:#0f172a}
.ws .md{margin:0;line-height:1.75;color:#1e293b}.ws .md p{margin:3px 0;orphans:3;widows:3}.ws .md p:first-child{margin-top:0}.ws .md p:last-child{margin-bottom:0}
.ws .md ul,.ws .md ol{margin:4px 0 2px;padding-left:20px}.ws .md li{margin:2px 0;orphans:3;widows:3}.ws .md li::marker{color:var(--c);font-weight:700}
.ws .k .md li::marker{color:#059669}
.ws .md img{max-width:100%;height:auto}.ws .table-wrap{width:100%;overflow-x:auto;margin:7px 0}
.ws .md table:not(.vt-tbl){border-collapse:collapse;width:100%;margin:6px 0;font-size:12.8px;break-inside:auto}
.ws .md table:not(.vt-tbl) thead{display:table-header-group}.ws .md table:not(.vt-tbl) tr{break-inside:avoid;page-break-inside:avoid}
.ws .md table:not(.vt-tbl) th,.ws .md table:not(.vt-tbl) td{border:1px solid #cbd5e1;padding:5px 8px;overflow-wrap:break-word}
.ws .md table:not(.vt-tbl) th{background:#eff6ff;color:#1e3a8a;font-weight:700}
.ws .katex{font-size:1em}.ws .katex-display{margin:5px 0;overflow-x:auto;overflow-y:hidden;max-width:100%;text-align:left!important;-webkit-overflow-scrolling:touch;break-inside:avoid;page-break-inside:avoid}
.ws .katex-display>.katex{display:inline-block;text-align:left!important}
.ws .katex .khtex,.ws .katex .mord.text{font-family:"Kantumruy Pro","Noto Sans Khmer",sans-serif!important;font-style:normal!important;font-weight:500}
.ws .an{font-weight:700;font-size:13px;margin:7px 0 0;color:#475569;break-after:avoid;page-break-after:avoid}
.ws .lns{margin-top:2px;break-inside:avoid;page-break-inside:avoid}.ws .ln{border-bottom:1px dotted #94a3b8;height:24px}
.ws .bl{display:inline-block;width:55%;min-width:120px;border-bottom:1.5px dotted #64748b}
.ws .op{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;margin:6px 0 2px;break-inside:avoid;page-break-inside:avoid}
.ws .op div,.ws .mi{display:flex;align-items:baseline;gap:6px;min-width:0}.ws .op b,.ws .mi b{flex:none;white-space:nowrap;color:#1e3a8a}
.ws .op .md,.ws .mi .md,.ws .op p,.ws .mi p{margin:0;min-width:0;flex:1}
.ws table.mt{width:100%;border-collapse:collapse;margin:4px 0;table-layout:fixed}.ws table.mt td{padding:3px 6px;vertical-align:top;width:50%;border:0}
.ws .pg{break-before:page;page-break-before:always}
.ws .kh{background:linear-gradient(135deg,#064e3b 0%,#059669 65%,#10b981 100%);color:#fff;border-radius:14px;padding:12px 18px;margin:0 0 12px;break-inside:avoid;page-break-inside:avoid;break-after:avoid;page-break-after:avoid}
.ws .kh b{display:block;font-family:"Moul","Kantumruy Pro","Noto Sans Khmer",serif;font-weight:400;font-size:17.5px;line-height:1.6}
.ws .kh span{display:block;font-size:12.2px;opacity:.92;margin-top:2px}
.ws .wy{font-size:12.2px;color:#78350f;background:#fffbeb;border:1px solid #fde68a;border-left:3px solid #f59e0b;border-radius:7px;padding:5px 10px;margin-top:7px;break-inside:avoid;page-break-inside:avoid}
.ws .rb-card{margin:6px 0 9px;border:1px solid #bbf7d0;border-radius:10px;background:#f7fdf9;overflow:hidden;font-size:12.8px;break-inside:auto;page-break-inside:auto}
.ws .rb-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 11px;background:#ecfdf5;border-bottom:1px solid #bbf7d0;font-weight:800;font-size:12.8px;color:#065f46;break-after:avoid;page-break-after:avoid}
.ws .rb-hd-tot{font-size:11.5px;font-weight:800;padding:1px 9px;border-radius:999px;background:#d1fae5;color:#065f46;white-space:nowrap}
.ws .rb-body{padding:5px 11px 7px}.ws .rb-grp{padding:2.5px 0}.ws .rb-grp+.rb-grp{border-top:1px dashed #cbd5e1;margin-top:4px;padding-top:5px}
.ws .rb-sub{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:2px;break-after:avoid;page-break-after:avoid}
.ws .rb-sub-l{display:inline-flex;align-items:center;gap:6px;font-weight:800;color:#0f172a}
.ws .rb-sub-b{display:inline-flex;align-items:center;justify-content:center;min-width:21px;height:21px;padding:0 5px;border-radius:6px;background:#d1fae5;color:#065f46;font-size:12px;font-weight:800}
.ws .rb-sub-p{font-size:11.2px;font-weight:700;color:#475569;white-space:nowrap}
.ws .rb-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px solid rgba(15,23,42,.06);break-inside:avoid;page-break-inside:avoid}
.ws .rb-row:last-child{border-bottom:0}.ws .rb-txt{min-width:0;flex:1;line-height:1.58;color:#1e293b}.ws .rb-txt p{margin:0!important;display:inline}
.ws .rb-pt{flex:none;font-size:11.2px;font-weight:800;padding:1px 8px;border-radius:999px;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;white-space:nowrap}
.ws .sol-hd{display:flex;align-items:center;gap:6px;margin:9px 0 4px;font-size:12px;font-weight:800;color:#0f766e;break-after:avoid;page-break-after:avoid}
.ws .sol-hd::after{content:"";flex:1;height:1px;background:#e2e8f0}
.vt-wrap,.fg-wrap{border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;margin:8px 0;background:#fff;break-inside:avoid;page-break-inside:avoid}
.fg-wrap{max-width:450px;margin:8px auto;text-align:center;--g-bg:#ffffff;--g-frame:#cbd5e1;--g-grid:rgba(100,116,139,.18);--g-axis:#334155;--g-tick:#475569;--g-curve:#0284c7;--g-asym:#d97706;--g-tan:#7c3aed;--g-pt:#dc2626;--g-pt-ring:#ffffff;--g-lbl:#0f172a}
.vt-hd,.fg-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.vt-ht{font-size:12.5px;font-weight:800;color:#b45309}.fg-ht{font-size:12.5px;font-weight:800;color:#0369a1}.vz-btn{display:none!important}
.vt-frame{border:1.4px solid #93c5fd;border-radius:8px;overflow:hidden;background:#f8fafc}.vt-tbl{width:100%;border-collapse:collapse;text-align:center;font-size:13px;color:#0f172a}
.vt-tbl tr+tr{border-top:1px solid #cbd5e1}.vt-tbl th{background:#eff6ff;color:#1e3a8a;font-weight:800;width:54px;padding:5px 4px;border-right:1.4px solid #93c5fd}
.vt-tbl td{border:0;padding:4px 3px;font-weight:700}.vt-tbl .vt-d1 td{height:36px;position:relative}.vt-tbl .vt-z{position:relative}
.vt-tbl .vt-z::before{content:"";position:absolute;top:0;bottom:0;left:50%;border-left:1.3px dashed #94a3b8}.vt-tbl .vt-z b{position:relative;z-index:1;background:#f8fafc;color:#b45309;padding:0 3px;font-weight:800}
.vt-sgn-p{color:#059669;font-weight:900}.vt-sgn-m{color:#dc2626;font-weight:900}.vt-tbl .vt-bar{position:relative;padding:0!important;width:13px}
.vt-tbl .vt-bar::before,.vt-tbl .vt-bar::after{content:"";position:absolute;top:0;bottom:0;width:1.4px;background:#334155}.vt-tbl .vt-bar::before{left:3px}.vt-tbl .vt-bar::after{right:3px}
.vt-tbl .vt-fx{height:70px}.vt-val-hi{display:block;transform:translateY(-22px);font-weight:800}.vt-val-lo{display:block;transform:translateY(22px);font-weight:800;color:#b45309}.vt-val-mid{display:block;font-weight:800}
.vt-arr{width:100%;height:52px;display:block}.vt-split{display:flex;justify-content:center;gap:12px;position:relative}.vt-split::before,.vt-split::after{content:"";position:absolute;top:-6px;bottom:-6px;left:50%;width:1.4px;background:#334155}
.vt-split::before{transform:translateX(-3px)}.vt-split::after{transform:translateX(2px)}.fg-wrap svg{width:100%;height:auto;display:block;background:#fff;border:1px solid #cbd5e1;border-radius:8px}
.fg-cap{font-size:11.5px;color:#334155;margin:5px 0 0;font-weight:600;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 10px}.fg-leg{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700}.fg-leg i{display:inline-block;width:13px;height:2px}
.ws .ft{margin-top:16px;padding-top:9px;border-top:1px solid #cbd5e1;text-align:center;font-size:11.5px;color:#64748b;font-weight:600;break-inside:avoid;page-break-inside:avoid}
@media screen and (max-width:600px){.ws .op{grid-template-columns:1fr}}
@media print{
  html,body{margin:0!important;padding:0!important;max-width:none!important;background:#fff!important;font-size:13.2px!important;line-height:1.72!important}
  .tb,.no-print{display:none!important}
  .ws .op,.ws .hd{grid-template-columns:1fr 1fr!important}
  .ws .katex-display,.ws .table-wrap{overflow:visible!important;max-width:100%!important;border:none!important;border-radius:0!important}
  .ws .ex,.ws .k{overflow:visible!important}
  .ws .ex.compact,.ws .k.compact{break-inside:avoid!important;page-break-inside:avoid!important}
  .ws .eh,.ws .sec-h,.ws .bn,.ws .hd,.ws .kh{break-after:avoid!important;page-break-after:avoid!important}
  p,li{orphans:3;widows:3}
}</style>`;
  const secMeta={
    qcm:{km:'សំណួរពហុជ្រើសរើស QCM',en:'Multiple Choice (QCM)',itKm:'សំណួរទី ',itEn:'Question '},
    tf:{km:'សំណួរ ត្រូវ / ខុស',en:'True / False',itKm:'សំណួរទី ',itEn:'Question '},
    fill:{km:'បំពេញចន្លោះ',en:'Fill in the Blank',itKm:'សំណួរទី ',itEn:'Question '},
    match:{km:'ផ្គូផ្គង',en:'Matching',itKm:'សំណួរទី ',itEn:'Question '},
    q:{km:'សំណួរ',en:'Questions',itKm:'សំណួរទី ',itEn:'Question '},
    ex:{km:'លំហាត់',en:'Exercises',itKm:'លំហាត់ទី ',itEn:'Exercise '}
  };
  const hasSecs=L.some(q=>q.sec)&&new Set(L.map(q=>q.sec||'')).size>1;
  const sci=SCI.has(k),defNm=sci?T('សន្លឹកលំហាត់','Exam Worksheet'):T('សន្លឹកកិច្ចការ','Task Sheet');
  const allEx=L.length>0&&L.every(q=>q.sec=='ex');
  const allQ=L.length>0&&L.every(q=>q.sec&&q.sec!='ex');
  const unitLbl=allEx?T('លំហាត់','exercises'):allQ?T('សំណួរ','questions'):(sci?T('ចំណុច','items'):T('សំណួរ','questions'));
  let pg='',kg='',lastSec='',secNum=0;
  L.forEach((q,i)=>{
    if(hasSecs&&(q.sec||'')!==lastSec){
      lastSec=q.sec||'';secNum++;
      const sm=secMeta[lastSec]||{km:'សំណួរ និងលំហាត់',en:'Questions'};
      const sh=`<div class="sec-h">${T('ផ្នែកទី ','Part ')}${kh(secNum)}៖ ${en?sm.en:sm.km}</div>`;
      pg+=sh;kg+=sh;
    }
    let body,ak;const no=i+1,why=q.why?`<div class="wy md">${qm(q.why)}</div>`:'';
    const sm=secMeta[q.sec]||(sci?secMeta.ex:secMeta.q);
    const itLbl=(en?sm.itEn:sm.itKm)+kh(no);
    const lnCnt=Math.max(2,Math.min(6,+q.ln||4));
    if(q.ty=='fill'){body=`<div class="md">${qm(q.q)}</div><p class="an">${T('ចម្លើយ','Answer')}៖ <span class="bl"></span></p>`;ak=qm(q.ans)}
    else if(q.ty=='match'){
      const n=q.pairs.length;let ord;do{ord=shuf([...Array(n).keys()])}while(n>1&&ord.every((v,j)=>v==j));
      body=`<div class="md">${qm(q.q)}</div><table class="mt"><tr><td>${q.pairs.map((p,j)=>`<div class="mi"><b>${j+1}.</b>${md(p[0])}</div>`).join('')}</td><td>${ord.map((j,xx)=>`<div class="mi"><b>${KL[xx]}.</b>${md(q.pairs[j][1])}</div>`).join('')}</td></tr></table><p class="an">${T('ចម្លើយ','Answer')}៖ ${q.pairs.map((_,j)=>(j+1)+' → ____').join('&nbsp;&nbsp;&nbsp;')}</p>`;
      ak=q.pairs.map((_,j)=>(j+1)+' → '+KL[ord.indexOf(j)]).join('&nbsp;&nbsp; ');
    }
    else if(q.ty=='short'){body=`<div class="md">${qm(q.q)}</div><p class="an">${T('ចម្លើយ','Answer')}៖</p><div class="lns">${'<div class="ln"></div>'.repeat(lnCnt)}</div>`;ak=qm(q.ans)}
    else if(q.ty=='tf'){body=`<div class="md">${qm(q.q)}</div><p class="an">${TF[0]} ☐ &nbsp;&nbsp;&nbsp; ${TF[1]} ☐</p>`;ak=esc(TF[q.answer])}
    else{body=`<div class="md">${qm(q.q)}</div><div class="op">${(q.options||[]).map((o,j)=>`<div><b>${KL[j]}.</b>${md(o)}</div>`).join('')}</div><p class="an">${T('ចម្លើយ','Answer')}៖ ______</p>`;ak=KL[q.answer]+'. '+esc(q.options[q.answer])}
    // Keep normal/medium Question AND Answer cards intact so they NEVER get cut awkwardly across pages!
    const isQCompact=(String(q.q||'').length<520)&&(q.ty!='short'||lnCnt<=6);
    const ansLen=String(q.ans||q.q||'').length+String(q.why||'').length+String(q.rubric||'').length;
    const isKCompact=ansLen<950&&!/```(?:variation|graph)/i.test(String(q.ans||''));
    const ptTag=q.pts?`<span style="margin-left:auto;font-size:11.5px;font-weight:800;padding:1.5px 9px;border-radius:999px;background:#fffbeb;color:#b45309;border:1px solid #fde68a;white-space:nowrap">${kh(q.pts)} ${T('ពិន្ទុ','pts')}</span>`:'';
    const rbHtml=q.rubric?renderRubricHTML(q.rubric,q.pts,k):'';
    const solHd=q.rubric?`<div class="sol-hd"><span>✍️ ${T('ដំណោះស្រាយលម្អិត','Detailed Solution')}</span></div>`:'';
    pg+=`<div class="ex${isQCompact?' compact':''}"><div class="eh"><span class="bx">${kh(no)}</span><span class="nm">${itLbl}</span>${ptTag}</div>${body}</div>`;
    kg+=`<div class="k${isKCompact?' compact':''}"><div class="eh"><span class="bx">${kh(no)}</span><span class="nm">${itLbl}</span>${ptTag}</div>${rbHtml}${solHd}<div class="md">${ak}</div>${why}</div>`;
  });
  const sumPts=L.reduce((a,q)=>a+(+q.pts||0),0),hasPts=sumPts>0,hasRubric=L.some(q=>q.rubric);
  const ptsPill=hasPts?`<span>🏆 ${kh(sumPts)} ${T('ពិន្ទុ','pts')}</span>`:'';
  const durPill=x.durMin?`<span>⏱ ${kh(x.durMin)} ${T('នាទី','min')}</span>`:'';
  const bn=`<div class="bn"><div class="br"><span>📚 ${esc(sj[1])} · ថ្នាក់ទី១២</span></div><h1>${esc(x.t||defNm)}</h1><div class="st"><span>📝 ${kh(L.length)} ${unitLbl}</span>${ptsPill}${durPill}<span>👤 រៀបរៀងដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍</span>${CLS()?`<span>🎓 ថ្នាក់ ${esc(CLS())}</span>`:''}</div></div>`;
  const hd=`<div class="hd"><div><b>${T('ឈ្មោះ','Name')}៖</b><i></i></div><div><b>${T('ថ្នាក់','Class')}៖</b>${CLS()?'<u>'+esc(CLS())+'</u>':''}<i></i></div><div><b>${T('ថ្ងៃទី','Date')}៖</b><i></i></div><div><b>${T('ពិន្ទុ','Score')}៖</b><i></i><u>/ ${kh(hasPts?sumPts:L.length)}</u></div></div>`;
  const tbar=`<div class="tb no-print"><span>${T('ជ្រើស «រក្សាទុកជា PDF» ក្នុងផ្ទាំងបោះពុម្ព','Choose “Save as PDF” in the print dialog')}</span><div><button onclick="print()">📄 រក្សាទុក PDF</button> <button onclick="closeTab()">✕ ${T('បិទ','Close')}</button></div></div>`;
  const khSub=[sj[1],hasPts?(kh(sumPts)+' '+T('ពិន្ទុ','pts')):'',x.t||''].filter(Boolean).join(' · ');
  return css+tbar+`<div class="pz"><div class="ws">${bn}${hd}${pg}${key?`<div class="pg"></div><div class="kh"><b>${hasRubric?T('ចម្លើយគំរូ និងអត្រាកំណែ','Answer Key & Marking Scheme'):T('ចម្លើយគំរូ','Answer key')}</b><span>${esc(khSub)}</span></div>${kg}`:''}<div class="ft">📚 NGS-HUB · រៀបរៀងដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍ · ${esc(sj[1])}</div></div></div>`;
}
A.qsprint=v=>{const [id,no]=String(v).split('|'),x=qsFind(id);if(!x)return;printDoc(subj(view)[1]+' · '+x.t,wsDoc({...x,k:view},no!=='0'),null,true)};
// ---------- FULL-SCREEN WORKSHEET: read it big, write the answers on the screen, let AI check them (2-min lock on wrong), print when needed ----------
let WSV=null,WSTMR=null; // {k,id,x,a:[typed answers],meta:{ok:{},lock:{}},key:0|1,busy:{}}
const stopWsTmr=()=>{if(WSTMR){clearInterval(WSTMR);WSTMR=null}};
const wsm=t=>md(String(t||'').replace(/\n/g,'  \n'));
const wsKey=W=>'wsa:'+W.k+':'+W.id;
const wsMetaKey=W=>'wsm:'+W.k+':'+W.id;
const wsLoadA=W=>{try{const a=JSON.parse(localStorage.getItem(wsKey(W))||'[]');return Array.isArray(a)?a.map(v=>typeof v=='string'?v:''):[]}catch(e){return[]}};
const wsSaveA=W=>{try{W.a.some(v=>v&&v.trim())?localStorage.setItem(wsKey(W),JSON.stringify(W.a)):localStorage.removeItem(wsKey(W))}catch(e){}};
const wsLoadM=W=>{try{const m=JSON.parse(localStorage.getItem(wsMetaKey(W))||'{}');return{ok:m?.ok&&typeof m.ok=='object'?m.ok:{},lock:m?.lock&&typeof m.lock=='object'?m.lock:{},sc:m?.sc&&typeof m.sc=='object'?m.sc:{}}}catch(e){return{ok:{},lock:{},sc:{}}}};
const wsSaveM=W=>{try{localStorage.setItem(wsMetaKey(W),JSON.stringify(W.meta||{ok:{},lock:{}}))}catch(e){}};
const wsKh=(W,n)=>W.k=='eng'?String(n):String(n).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
const wsT=(W,a,b)=>W.k=='eng'?b:a;
const wsSolState=(W,i)=>{
  if(W.meta?.ok?.[i])return{can:true,rem:0,tried:true};
  const until=W.meta?.lock?.[i]||0;
  if(!until)return{can:false,rem:0,tried:false};
  const rem=Math.max(0,until-Date.now());
  return{can:rem<=0,rem,tried:true};
};
function wsUpdateAnsBtn(W,i){
  const btn=$('#wsab'+i);if(!btn)return;
  const st=wsSolState(W,i),T=(a,b)=>wsT(W,a,b);
  if(st.can){
    btn.innerHTML='<i class="fa-solid fa-eye text-emerald-400"></i>'+T('ចម្លើយគំរូ','Model answer');
    btn.classList.remove('opacity-75');
  }else if(st.tried&&st.rem>0){
    btn.innerHTML='<i class="fa-solid fa-lock text-amber-400"></i>'+T('ចម្លើយគំរូ','Model answer')+' (<span class="font-mono">'+fmtCd(st.rem)+'</span>)';
    btn.classList.add('opacity-75');
  }else{
    btn.innerHTML='<i class="fa-solid fa-lock text-slate-400"></i>'+T('ចម្លើយគំរូ','Model answer');
    btn.classList.add('opacity-75');
  }
}
function wsTick(){
  const W=WSV;if(!W||!$('#wsv')){stopWsTmr();return}
  let anyWait=false;
  W.x.qs.forEach((_,i)=>{
    const st=wsSolState(W,i);
    if(st.tried&&st.rem>0)anyWait=true;
    wsUpdateAnsBtn(W,i);
  });
  if(!anyWait)stopWsTmr();
}
function wsStartTmr(){if(WSTMR)return;WSTMR=setInterval(wsTick,500)}
function wsAns(W,q){ // the model answer of any kind of question as markdown
  if(q.ty=='tf')return TFO(W.k)[q.answer]||'';
  if(q.ty=='match')return (q.pairs||[]).map((p,j)=>(j+1)+'. '+p[0]+' → '+p[1]).join('\n');
  if(q.ty=='fill'||q.ty=='short')return q.ans||'';
  return (q.options&&q.answer!=null?KL[q.answer]+'. '+(q.options[q.answer]||''):'');
}
function wsQ(q){ // the question text plus whatever the kind of question needs to be answerable
  let t=q.q||'';
  if(q.ty=='match')t+='\n'+(q.pairs||[]).map((p,j)=>(j+1)+'. '+p[0]).join('\n')+'\n'+shuf((q.pairs||[]).map(p=>p[1])).map((r,j)=>KL[j]+'. '+r).join('\n');
  else if(!q.ty||q.ty=='mcq')t+='\n'+(q.options||[]).map((o,j)=>KL[j]+'. '+o).join('\n');
  return t;
}
const wsCard=(W,i,pos=i)=>{
  const q=W.x.qs[i],T=(a,b)=>wsT(W,a,b),n=wsKh(W,pos+1),ans=wsAns(W,q),done=!!(W.a[i]||'').trim(),st=wsSolState(W,i);
  const ansLbl=st.can?`<i class="fa-solid fa-eye text-emerald-400"></i>${T('ចម្លើយគំរូ','Model answer')}`:st.tried&&st.rem>0?`<i class="fa-solid fa-lock text-amber-400"></i>${T('ចម្លើយគំរូ','Model answer')} (<span class="font-mono">${fmtCd(st.rem)}</span>)`:`<i class="fa-solid fa-lock text-slate-400"></i>${T('ចម្លើយគំរូ','Model answer')}`;
  const ptBadge=q.pts?` <span class="moeys-pts ml-1">${wsKh(W,q.pts)} ${T('ពិន្ទុ','pts')}</span>`:'';
  const gotSc=W.meta?.sc?.[i];
  const scLbl=gotSc!=null&&q.pts?` (${gotSc}/${q.pts})`:'';
  return `<section class="glass wcd" id="wsc${i}"><div class="wh"><span class="wn">${n}</span><b>${(q.sec=='ex'||(SCI.has(W.k)&&!q.sec))?T('លំហាត់ទី ','Exercise '):T('សំណួរទី ','Question ')}${n}${ptBadge}${q.sec?` <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 ml-1">${{qcm:'QCM',tf:'ត្រូវ/ខុស',q:'សំណួរ',ex:'លំហាត់',fill:'បំពេញចន្លោះ',match:'ផ្គូផ្គង'}[q.sec]||''}</span>`:''}</b><span id="wsd${i}" class="text-xs text-emerald-400${done?'':' hide'}">✓ ${T('បានឆ្លើយ','Answered')}${scLbl}</span></div>
  <div class="md wq">${wsm(wsQ(q))}</div>
  <textarea class="inp wa" id="wsa${i}" data-i="${i}" rows="4" aria-label="${T('ចម្លើយរបស់អ្នក','Your answer')} ${n}" placeholder="${T('សរសេរចម្លើយនៅទីនេះ…','Write your answer here…')}">${esc(W.a[i]||'')}</textarea>
  <div class="wr" style="margin-top:.65rem"><button data-w="chk" data-v="${i}" class="btn" style="min-height:42px"><i class="fa-solid fa-wand-magic-sparkles"></i>${T('AI ពិនិត្យចម្លើយ','AI check')}</button><button data-w="hint" data-v="${i}" class="btn btn-sec" style="min-height:42px"><i class="fa-solid fa-lightbulb text-amber-400"></i>${T('គន្លឹះ','Hint')}</button><button id="wsab${i}" data-w="ans" data-v="${i}" class="btn btn-sec${st.can?'':' opacity-75'}" style="min-height:42px">${ansLbl}</button></div>
  <div id="wsh${i}" class="hbox hide"><div class="md text-xs leading-relaxed">💡 ${md(smartHint(q,W.k))}</div></div>
  <div id="wsf${i}" class="wf hide" role="status"></div>
  <div id="wsk${i}" class="wk hide">${q.rubric?renderRubricHTML(q.rubric,q.pts,W.k):''}<div class="md wq mt-2">${wsm(ans)}</div>${q.why?`<div class="md text-xs text-amber-300 mt-1.5">🔮 ${wsm(q.why)}</div>`:''}</div></section>`;
};
function wsProg(){
  const W=WSV;if(!W)return;const n=W.x.qs.length,d=W.a.slice(0,n).filter(v=>v&&v.trim()).length;
  const maxP=W.x.qs.reduce((a,q)=>a+(+q.pts||0),0);
  const gotP=Object.values(W.meta?.sc||{}).reduce((a,v)=>a+(+v||0),0);
  const hasSc=Object.keys(W.meta?.sc||{}).length>0;
  const e=$('#wsv-pg');if(e)e.textContent=wsT(W,'បានឆ្លើយ ','Answered ')+wsKh(W,d)+'/'+wsKh(W,n)+(maxP?(hasSc?` · ${gotP}/${maxP} ${wsT(W,'ពិន្ទុ','pts')}`:` · ${wsKh(W,maxP)} ${wsT(W,'ពិន្ទុ','pts')}`):'');
  const b=$('#wsv .wbar i');if(b)b.style.width=Math.round(d/Math.max(1,n)*100)+'%';
}
function wsvClose(pop){
  stopWsTmr();
  const o=$('#wsv');if(!o)return;clearTimeout(WSV?.t);if(WSV)wsSaveA(WSV);o.remove();WSV=null;
  if(!pop&&history.state&&history.state.wsv){try{history.back()}catch(e){}}
}
addEventListener('keydown',e=>{if(e.key=='Escape'&&WSV&&!$('#fv')&&!$('#hed')&&!$('#ngs-calc-dlg')?.open)wsvClose()});
addEventListener('popstate',()=>{if($('#wsv'))wsvClose(true)});
A.wsopen=id=>{
  const x=qsFind(id);if(!x||$('#wsv'))return;
  const W=WSV={k:view,id,x:{...x,qs:(x.qs||[]).map(shufQ)},ord:x.moeys?(x.qs||[]).map((_,i)=>i):shufFresh((x.qs||[]).map((_,i)=>i)),key:0,busy:{},t:0};W.a=wsLoadA(W);W.meta=wsLoadM(W);
  const o=document.createElement('div');o.id='wsv';o.className='ovbg';
  o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',x.t);document.body.appendChild(o);
  o.onclick=e=>{const b=e.target.closest('[data-w]');if(b)wsAct(b.dataset.w,b.dataset.v,b)};
  o.oninput=e=>{const t=e.target;if(!t.matches||!t.matches('textarea.wa'))return;const i=+t.dataset.i;W.a[i]=t.value;t.style.height='auto';t.style.height=Math.min(t.scrollHeight+4,window.innerHeight*.6)+'px';$('#wsd'+i)?.classList.toggle('hide',!t.value.trim());wsProg();clearTimeout(W.t);W.t=setTimeout(()=>wsSaveA(W),400)};
  const n=x.qs.length,T=(a,b)=>wsT(W,a,b);
  o.innerHTML=`<div class="wtop"><button data-w="close" class="wib" aria-label="${T('បិទ','Close')}"><i class="fa-solid fa-xmark"></i></button><div class="wt"><b>${esc(x.t)}</b><span id="wsv-pg" class="text-xs text-slate-400"></span></div><button data-w="key" id="wsv-key" class="wib" aria-label="${T('បង្ហាញ/លាក់ចម្លើយគំរូដែលបានដោះសោ','Show or hide unlocked model answers')}" aria-pressed="false"><i class="fa-solid fa-key"></i></button><button data-w="print" data-v="1" class="wib" aria-label="${T('បោះពុម្ព / រក្សាទុកជា PDF','Print / save as PDF')}"><i class="fa-solid fa-print"></i></button></div><div class="wbar"><i></i></div>
  <div id="wsv-b" class="wb"><div class="wi">
    ${W.ord.map((oi,pos)=>wsCard(W,oi,pos)).join('')}
    <div class="glass-soft wfoot text-center"><p class="text-xs text-slate-400">${T('ចម្លើយរបស់អ្នកត្រូវបានរក្សាទុកក្នុងឧបករណ៍នេះដោយស្វ័យប្រវត្តិ','Your answers are saved on this device automatically')}</p><div class="wc"><button data-w="print" data-v="1" class="btn"><i class="fa-solid fa-print"></i>${T('បោះពុម្ព / PDF (មានចម្លើយ)','Print / PDF (with answers)')}</button><button data-w="print" data-v="0" class="btn btn-sec">${T('គ្មានចម្លើយ','No answers')}</button><button data-w="quiz" class="btn btn-sec"><i class="fa-solid fa-play"></i>${T('ហាត់ជាសំណួរ','Practice as quiz')}</button><button data-w="clear" class="btn btn-sec"><i class="fa-solid fa-eraser"></i>${T('លុបចម្លើយ','Clear answers')}</button></div></div>
  </div></div>${window.pcalcFabHTML?.()||''}`;
  rm($('#wsv-b'));wsProg();
  if(x.qs.some((_,i)=>{const st=wsSolState(W,i);return st.tried&&st.rem>0}))wsStartTmr();
  o.querySelectorAll('textarea.wa').forEach(t=>{if(t.value){t.style.height='auto';t.style.height=Math.min(t.scrollHeight+4,window.innerHeight*.6)+'px'}});
  try{history.pushState({wsv:1},'')}catch(e){}
};
async function wsAct(a,v,b){
  const W=WSV;if(!W)return;const T=(x,y)=>wsT(W,x,y);
  if(a=='close')return wsvClose();
  if(a=='print'){wsSaveA(W);return A.qsprint(W.id+'|'+(v=='0'?'0':'1'))}
  if(a=='quiz'){const id=W.id;wsvClose(true);return A.qsplay(id)}
  if(a=='clear'){if(!W.a.some(x=>x&&x.trim())||!confirm(T('លុបចម្លើយទាំងអស់ដែលបានសរសេរ?','Clear all the answers you wrote?')))return;W.a=[];wsSaveA(W);W.x.qs.forEach((_,i)=>{const t=$('#wsa'+i);if(t){t.value='';t.style.height=''}$('#wsd'+i)?.classList.add('hide');$('#wsf'+i)?.classList.add('hide')});wsProg();return}
  if(a=='key'){
    const unlocked=W.x.qs.map((_,i)=>wsSolState(W,i).can);
    if(!unlocked.some(Boolean))return toast(T('សូមសរសេរចម្លើយ និងចុច «AI ពិនិត្យចម្លើយ» សិន (បើខុស ត្រូវរង់ចាំ ១ នាទី ៣០ វិនាទី ទើបអាចមើលដំណោះស្រាយបាន)','Submit and check your answer first (1.5-min wait after a wrong answer)'));
    W.key=W.key?0:1;$('#wsv-key')?.classList.toggle('on',!!W.key);$('#wsv-key')?.setAttribute('aria-pressed',String(!!W.key));
    W.x.qs.forEach((_,i)=>{if(unlocked[i])$('#wsk'+i)?.classList.toggle('hide',!W.key);else $('#wsk'+i)?.classList.add('hide')});
    if(W.key&&unlocked.some(u=>!u))toast(T('បានបង្ហាញតែចម្លើយគំរូនៃលំហាត់ដែលបានដោះសោរួចប៉ុណ្ណោះ','Showing only unlocked model answers'));
    return;
  }
  const i=+v,q=W.x.qs[i];if(!q)return;
  if(a=='hint'){const h=$('#wsh'+i);if(h){h.classList.toggle('hide');if(!h.classList.contains('hide')){rm(h);h.scrollIntoView({block:'nearest',behavior:'smooth'})}}return}
  if(a=='ans'){
    const st=wsSolState(W,i);
    if(!st.can){
      if(!st.tried)return toast(T('សូមសរសេរចម្លើយ រួចចុច «AI ពិនិត្យចម្លើយ» ជាមុនសិន','Write your answer and tap “AI check” first'));
      return toast(T('សូមគិត និងសាកល្បងកែចម្លើយសិន — អាចមើលចម្លើយគំរូក្នុង '+fmtCd(st.rem),'Try revising first — model answer unlocks in '+fmtCd(st.rem)));
    }
    const e=$('#wsk'+i);if(!e)return;e.classList.toggle('hide');if(!e.classList.contains('hide'))e.scrollIntoView({block:'nearest',behavior:'smooth'});return;
  }
  if(a=='chk'){
    const ans=(W.a[i]||'').trim(),f=$('#wsf'+i);if(!f)return;
    if(!ans){toast(T('សូមសរសេរចម្លើយសិន','Write your answer first'));$('#wsa'+i)?.focus();return}
    if(W.busy[i])return;if(needNet())return;
    W.busy[i]=1;b.disabled=true;const lb=b.innerHTML;b.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>'+T('AI កំពុងពិនិត្យ…','Checking…');
    let g=null;try{g=await gradeShort(W.k,{q:q.q,ans:wsAns(W,q),why:q.why,pts:q.pts,rubric:q.rubric},ans)}catch(e){}
    W.busy[i]=0;if(WSV!==W||!$('#wsv'))return;b.disabled=false;b.innerHTML=lb;
    if(g&&g.score!=null){W.meta.sc=W.meta.sc||{};W.meta.sc[i]=g.score;wsSaveM(W);wsProg();const dEl=$('#wsd'+i);if(dEl)dEl.textContent=`✓ ${T('បានឆ្លើយ','Answered')} (${g.score}/${g.maxPts})`}
    if(g&&g.ok){
      W.meta.ok[i]=1;delete W.meta.lock[i];wsSaveM(W);wsUpdateAnsBtn(W,i);
    }else if(g&&!g.ok){
      if(!W.meta.ok[i]){
        W.meta.lock[i]=W.meta.lock[i]||(Date.now()+SOL_WAIT);
        wsSaveM(W);wsUpdateAnsBtn(W,i);wsStartTmr();
      }
    }else{
      if(!W.meta.ok[i]){
        W.meta.lock[i]=W.meta.lock[i]||(Date.now()+SOL_WAIT);
        wsSaveM(W);wsUpdateAnsBtn(W,i);wsStartTmr();
      }
    }
    const st=wsSolState(W,i);
    f.className='wf '+(g?g.ok?'ok':'no':'nt');
    const scTag=g&&g.score!=null?` <span class="moeys-pts ml-1">${g.score} / ${g.maxPts} ${T('ពិន្ទុ','pts')}</span>`:'';
    f.innerHTML=g?`<b>${g.ok?'✅ '+T('ត្រឹមត្រូវ!','Correct!'):g.partial?'🟡 '+T('បានពិន្ទុខ្លះ (Partial Credit)','Partial Credit'):'⚠ '+T('មិនទាន់ត្រឹមត្រូវ','Not quite right yet')}</b>${scTag}<div class="md mt-1">${wsm(g.fb)}</div>${g.ok?'':`<p class="text-xs text-amber-300 mt-1.5">${st.can?T('អ្នកអាចចុច «ចម្លើយគំរូ» ដើម្បីមើលដំណោះស្រាយបានហើយ','You can now view the model answer'):T('⏳ សូមរៀនគិត និងសាកល្បងកែចម្លើយសិន — អាចមើលចម្លើយគំរូក្នុង '+fmtCd(st.rem)+' (ឬបើកែត្រូវភ្លាម នឹងដោះសោភ្លាម)','⏳ Think & try revising — model answer unlocks in '+fmtCd(st.rem)+' (or immediately if you solve it correctly)')}</p>`}`:'<b>'+T('AI ពិនិត្យមិនបាន','AI could not check this')+'</b><div class="mt-1">'+T('សូមសាកល្បងពិនិត្យឡើងវិញ — ចម្លើយគំរូនឹងបើកក្រោយ ១ នាទី ៣០ វិនាទី។','Review your work — the model answer unlocks after 1.5 minutes.')+'</div>';
    rm(f);f.classList.remove('hide');f.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
}
const deckItems=(k,g)=>(sd(k).cards||[]).filter(c=>(c.g||'')==g).map(c=>({f:c.f,b:c.b}));
const reopenCards=()=>$('#pane details')?.setAttribute('open','');
A.cdren=async g=>{const d=sd(view),cur=(d.dn||{})[g];if(!cur)return;const n=dname(prompt('ឈ្មោះថ្មីនៃឈុតប័ណ្ណ',cur.t));if(!n)return;cur.t=n;await save(view);if(cur.sh)shPut('c',view,n,deckItems(view,g),cur,true);cards();reopenCards()};
A.cdsh=async g=>{
  const d=sd(view);d.dn=d.dn||{};const cur=d.dn[g]=d.dn[g]||{t:'ឈុតប័ណ្ណ'};
  if(cur.sh){
    if(!confirm('ឈប់ចែករំលែកឈុតប័ណ្ណ «'+(cur.t||'ឈុតប័ណ្ណ')+'» ក្នុងថ្នាក់ឬ?'))return;
    deleteDoc(doc(db,'sharedSets',cur.sh)).catch(()=>{});delete cur.sh;
    await save(view);cards();reopenCards();toast('បានឈប់ចែករំលែក ✓');return;
  }
  if(await shPut('c',view,cur.t,deckItems(view,g),cur)){await save(view);cards();reopenCards()}
};
A.cddel=async g=>{const d=sd(view),cur=(d.dn||{})[g];if(!confirm('លុបឈុតប័ណ្ណ «'+(cur?.t||'')+'»?'+(cur?.sh?' (នឹងឈប់ចែករំលែកក្នុងថ្នាក់ដែរ)':'')))return;if(cur?.sh)deleteDoc(doc(db,'sharedSets',cur.sh)).catch(()=>{});d.cards=(d.cards||[]).filter(c=>(c.g||'')!=g);if(d.dn)delete d.dn[g];await save(view);cards();reopenCards()};
const withTimeout=(p,ms=12000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);
// put a set into the class library; true = done (library or file). quiet = a rename of a set that is already shared (no message)
async function shPut(kd,k,t,items,cur,quiet){
  if(needNet())return false;
  if(!items.length){toast('ឈុតនេះទទេ');return false}
  const id=cur.sh||NID(),pl={uid:U.uid,by:dname(ME.profile&&ME.profile.name),cls:activeCls(),k,kd,t:dname(t),n:items.length,j:JSON.stringify(items),ts:Date.now()};
  try{await withTimeout(fsSetDoc(doc(db,'sharedSets',id),pl));cur.sh=id;if(!quiet)toast('📤 បានចែករំលែកឱ្យមិត្តក្នុងថ្នាក់ ✓ — គេឃើញក្នុង «👥 ពីមិត្តក្នុងថ្នាក់»');return true}
  catch(e){if(quiet)return false;toastL('ចែករំលែកក្នុងថ្នាក់មិនបាន ('+String(e.code||e.message).slice(0,40)+') — ប្រើឯកសារជំនួស');return shFile(pl)}
}
async function shFile(pl){
  const f=new File([JSON.stringify({ngs:1,k:pl.k,kd:pl.kd,t:pl.t,by:pl.by,items:JSON.parse(pl.j)})],pl.t.replace(/[\\/:*?"<>|]+/g,'_')+'.ngs.json',{type:'application/json'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'NGS-HUB · '+pl.t});return true}}catch(e){if(e&&e.name=='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  toast('📤 បានទាញយកជាឯកសារ — ផ្ញើឱ្យមិត្តភក្តិ ហើយគេចុច «📥 នាំចូល»');return false;
}
async function takeSet(p){
  const k=p.k,t=dname(p.t)||'ឈុតពីមិត្ត',kd=p.kd=='q'?'q':p.kd=='f'?'f':p.kd=='d'?'d':'c';if(!subj(k))return toast('មិនស្គាល់មុខវិជ្ជា');
  if(kd=='q'){const qs=cleanQ(p.items);if(!qs.length)return toast('ឈុតនេះទទេ');await qsLoad(k);QSETS[k].unshift({id:NID(),t,d:today(),qs,from:dname(p.by)});await qsSave(k)}
  else if(kd=='f'){const fs=cleanF(p.items);if(!fs.length)return toast('ឈុតរូបមន្តនេះទទេ');const d=sd(k),id='fl_'+NID();d.fn={...(d.fn||{}),[id]:{t,from:dname(p.by)}};d.forms=[...fL(k),...fs.map(x=>({...x,src:id,auto:false}))];FSEL[k]=id;await save(k)}
  else if(kd=='d'){
    const ds=cleanD(p.items);if(!ds.length)return toast('ឯកសារនេះទទេ');
    const d=sd(k);
    for(const item of ds){
      const id=NID(),tag=ftsOf(k).some(x=>x[0]==item.tag)?item.tag:'មេរៀន';
      let nm=item.name||t;
      if(item.img&&!item.t){
        const bl=await (await fetch(item.img)).blob();
        if(!/\.(jpe?g|png|webp)$/i.test(nm))nm+='.jpg';
        const f=new File([bl],nm,{type:bl.type||'image/jpeg'});
        await idbPut(id,f);
        d.files.push({id,name:nm,tag,d:today(),n:0,img:1,from:dname(p.by)});
      }else{
        if(!/\.(md|txt|json)$/i.test(nm))nm+='.md';
        const f=new File([item.t],nm,{type:'text/markdown'});
        await idbPut(id,f);
        await setDoc(txtRef(k,id),{t:item.t.slice(0,200000)});
        TXT[id]=item.t.slice(0,200000);
        d.files.push({id,name:nm,tag,d:today(),n:item.t.length,from:dname(p.by)});
      }
      FT=tag;syncFile(k,id);
    }
    await save(k);
  }
  else{const cs=cleanC(p.items);if(!cs.length)return toast('ឈុតនេះទទេ');const d=sd(k),g=NID();d.dn={...(d.dn||{}),[g]:{t,from:dname(p.by)}};d.cards=[...(d.cards||[]),...cs.map(c=>({...c,g,box:1,due:today()}))].slice(-1000);await save(k)}
  toast('💾 បានរក្សាទុក «'+t+'» ក្នុង '+subj(k)[1]+' ✓');
  if(view==k&&tab==(kd=='q'?'quiz':kd=='f'?'form':kd=='d'?'files':'cards'))kd=='q'?quiz():kd=='f'?form():kd=='d'?files():cards();
}
const shLbl=kd=>kd=='q'?'សំណួរ':kd=='f'?'រូបមន្ត':kd=='d'?'ឯកសារ':'ប័ណ្ណ';
const shBox=kd=>`<details id="shd" class="mt-3 glass-soft p-3"><summary data-a="shopen" data-v="${kd}" class="cursor-pointer text-sm font-semibold">👥 ${shLbl(kd)}ពីមិត្តក្នុងថ្នាក់</summary><div id="shl" class="space-y-2 mt-2.5"></div></details>`;
const shWire=()=>{const i=$('#shf');if(i)i.onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const p=JSON.parse(await f.text());if(!p||!p.ngs)throw 0;await takeSet({k:p.k,kd:p.kd,t:p.t,by:p.by,items:p.items})}catch(x){toast('ឯកសារនេះមិនមែនជាឈុតរបស់ NGS-HUB ទេ')}}};
A.shopen=kd=>{if($('#shd')?.open)return;shList(kd)};
async function shList(kd){
  const k=view,z=$('#shl');if(!z)return;
  if(OFFLINE()){z.innerHTML='<p class="text-xs text-slate-400">📴 ត្រូវការអ៊ីនធឺណិត</p>';return}
  z.innerHTML='<p class="text-xs text-slate-400">កំពុងផ្ទុក…</p>';
  try{
    const cls=activeCls(),canDel=canManageCls(cls);
    const r=await withTimeout(fsGetDocs(query(collection(db,'sharedSets'),where('cls','==',cls),limit(100))));
    const L=[];r.forEach(d=>{const x=d.data();if(x&&x.k==k&&x.kd==kd&&x.uid!=U.uid&&normCls(x.cls)==cls)L.push({id:d.id,...x})});
    L.sort((a,b)=>(b.ts||0)-(a.ts||0));
    SHC[kd+k]=L;
    if(view!=k||!$('#shl'))return;
    $('#shl').innerHTML=L.length?L.map(x=>`<div class="rounded-xl p-2.5 bg-black/10 text-sm flex items-center justify-between gap-2"><div class="min-w-0"><p class="font-semibold break-words">${esc(x.t)}</p><p class="text-xs text-slate-400">${esc(x.by||'មិត្តក្នុងថ្នាក់')} · ${+x.n||0} ${shLbl(kd)}</p></div><span class="flex gap-3.5 shrink-0 text-sm">${kd=='q'?sbtn('shplay',x.id,'fa-play','ធ្វើតេស្ត'):kd=='d'?sbtn('shview',x.id,'fa-eye','មើលជាមុន'):''}${sbtn('shsave',x.id,'fa-download','រក្សាទុកក្នុងឈុតរបស់ខ្ញុំ')}${canDel?sbtn('shdel',x.id,'fa-trash-can','លុបចេញពីថ្នាក់','text-red-400/80 hover:text-red-400'):''}</span></div>`).join(''):'';
  }catch(e){if($('#shl'))$('#shl').innerHTML='<p class="text-xs text-amber-300">'+(e.code=='permission-denied'?'⚠ មុខងារនេះត្រូវការឲ្យ Admin ដាក់ក្បួន Firestore ថ្មី (firestore.rules)។':'មិនអាចផ្ទុកបានទេ សូមព្យាយាមម្តងទៀត។')+'</p>'}
}
const shGet=id=>(SHC['q'+view]||[]).concat(SHC['c'+view]||[],SHC['f'+view]||[],SHC['d'+view]||[]).find(x=>x.id==id);
A.shview=id=>{
  const x=shGet(id);if(!x)return;
  let items;try{items=cleanD(JSON.parse(x.j))}catch(e){items=[]}
  if(!items.length)return toast('ឯកសារនេះទទេ');
  const it=items[0];
  const body=(it.img?`<img src="${it.img}" alt="" class="w-full rounded-xl mb-3">`:'')+(it.t?`<div class="glass-soft p-4 text-sm leading-relaxed whitespace-pre-wrap break-words noen">${esc(it.t.slice(0,120000))}</div>`:'');
  fvOpen(x.t,body,false);
};
A.shsave=async id=>{const x=shGet(id);if(!x)return;let items;try{items=JSON.parse(x.j)}catch(e){return toast('ឈុតនេះខូច')}await takeSet({k:x.k,kd:x.kd,t:x.t,by:x.by,items})};
A.shplay=id=>{const x=shGet(id);if(!x)return;let qs;try{qs=cleanQ(JSON.parse(x.j))}catch(e){qs=[]}if(!qs.length)return toast('ឈុតនេះខូច');openPracticeHub({id:'sh_'+x.id,k:view,t:x.t||'ឈុតសំណួរ',d:today(),qs:qs.map(q=>({...q,k:view}))})};
A.shren=async id=>{const x=shGet(id);if(!x||x.uid!=U.uid)return;const n=dname(prompt('ឈ្មោះថ្មី',x.t));if(!n)return;try{await withTimeout(fsSetDoc(doc(db,'sharedSets',id),{uid:x.uid,by:x.by,cls:x.cls,k:x.k,kd:x.kd,t:n,n:x.n,j:x.j,ts:x.ts}));toast('បានប្តូរឈ្មោះ ✓');$('#shd').open=false;shList(x.kd)}catch(e){toast('ប្តូរឈ្មោះមិនបាន')}};
A.shdel=async id=>{const x=shGet(id);if(!x||(x.uid!=U.uid&&!canManageCls(x.cls))||!confirm('ដក «'+x.t+'» ចេញពីការចែករំលែកក្នុងថ្នាក់ឬ?'))return;try{await withTimeout(deleteDoc(doc(db,'sharedSets',id)));toast('បានឈប់ចែករំលែក');shList(x.kd)}catch(e){toast('លុបមិនបាន')}};
// ---------- SCALABLE QUESTION BANK & PRACTICE ROOM (LAZY LOAD + LESSON FILTER + UNSEEN-FIRST PROGRESS + ADMIN BANK MANAGER) ----------
let QRLOAD=null;
function loadQRLib(){
  if(window.qrcode)return Promise.resolve(true);
  if(QRLOAD)return QRLOAD;
  QRLOAD=new Promise(ok=>{
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
    s.onload=()=>ok(!!window.qrcode);
    s.onerror=()=>ok(false);
    document.head.appendChild(s);
  });
  return QRLOAD;
}
function drawQRCanvas(cv,url,label){
  const qr=window.qrcode(0,'M');qr.addData(url);qr.make();
  const n=qr.getModuleCount(),pad=28,size=420,cell=Math.floor((size-pad*2)/n),grid=cell*n,ox=Math.floor((size-grid)/2),oy=pad;
  cv.width=size;cv.height=size+46;
  const x=cv.getContext('2d');
  x.fillStyle='#ffffff';x.fillRect(0,0,cv.width,cv.height);
  x.fillStyle='#0f172a';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))x.fillRect(ox+c*cell,oy+r*cell,cell,cell);
  x.fillStyle='#1e3a8a';x.font='bold 18px "Plus Jakarta Sans","Kantumruy Pro",sans-serif';x.textAlign='center';
  x.fillText('NGS-HUB · '+String(label||'Practice Room').slice(0,28),size/2,oy+grid+36);
}
const practiceUrl=()=>location.origin+location.pathname+'?practice=1';

// Canonical question type + compact deterministic hash for seen-tracking across thousands of items
const qCatOf=(q,k)=>{
  if(q.ty=='fill')return 'fill';
  if(q.ty=='match')return 'match';
  if(q.ty=='tf')return 'tf';
  if(q.ty=='short')return q.sec=='q'?'q':(q.sec=='ex'?'ex':(SCI.has(k)?'ex':'q'));
  return 'qcm';
};
const qHash=q=>{
  const s=String(q?.q||q||'').toLowerCase().replace(/[\s\u200B-\u200D]+/g,' ').trim();
  let h=2166136261;
  for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
  return (h>>>0).toString(36);
};
// Cross-Device Account Practice Progress Engine (Dedicated Firestore users/{uid}/practice/{k} + instant localStorage)
let PR_PROG={},PR_MULTI=null,PR_CLOUD_TS=0;
const prOwner=()=>U?.uid||'guest';
const prLocKey=k=>'ngs_prp:'+prOwner()+':'+k;
const prMultiKey=()=>'ngs_prp:'+prOwner()+':_multi';
const prDocRef=id=>doc(db,'users',U.uid,'practice',id);
const gScoreSave=(k,entry)=>{try{const a=JSON.parse(localStorage.getItem('ngs_gscores:'+k)||'[]');const next=[...(Array.isArray(a)?a:[]),entry].slice(-30);localStorage.setItem('ngs_gscores:'+k,JSON.stringify(next))}catch(e){}};

const prProgGet=k=>{
  if(!subj(k))return {seen:[],sets:{},ts:0};
  if(!PR_PROG[k]){
    let loc=null;
    try{loc=JSON.parse(localStorage.getItem(prLocKey(k))||'null')}catch(e){}
    const seen=new Set();
    if(Array.isArray(loc?.seen))loc.seen.forEach(h=>seen.add(h));
    for(const lk of ['ngs_seen:'+prOwner()+':'+k,...(U?[]:['ngs_gseen:'+k])]){
      try{const a=JSON.parse(localStorage.getItem(lk)||'[]');if(Array.isArray(a))a.forEach(h=>seen.add(h))}catch(e){}
    }
    if(U&&Array.isArray(sd(k).seenQ))sd(k).seenQ.forEach(h=>seen.add(h));
    PR_PROG[k]={seen:[...seen].slice(-3000),sets:(loc&&loc.sets&&typeof loc.sets=='object')?loc.sets:{},ts:+loc?.ts||0};
  }
  return PR_PROG[k];
};

const prProgWriteLocal=k=>{
  const p=PR_PROG[k];if(!p)return;
  try{localStorage.setItem(prLocKey(k),JSON.stringify(p))}catch(e){}
};

const normMultiItems=arr=>(Array.isArray(arr)?arr:[]).map(x=>{
  if(typeof x=='string'&&x.includes(':'))return x;
  if(Array.isArray(x)&&x.length>=2)return x[0]+':'+x[1];
  if(x&&typeof x=='object'&&x.k&&x.h)return x.k+':'+x.h;
  return '';
}).filter(Boolean);
const splitMultiItem=it=>{
  if(typeof it=='string'){const i=it.indexOf(':');return i>0?[it.slice(0,i),it.slice(i+1)]:['','']}
  if(Array.isArray(it)&&it.length>=2)return [String(it[0]||''),String(it[1]||'')];
  if(it&&typeof it=='object')return [String(it.k||''),String(it.h||'')];
  return ['',''];
};
const prMultiLoad=()=>{
  if(PR_MULTI){PR_MULTI.items=normMultiItems(PR_MULTI.items);return PR_MULTI}
  try{
    const o=JSON.parse(localStorage.getItem(prMultiKey())||'null');
    if(o&&Array.isArray(o.items)&&o.items.length&&Date.now()-(+o.ts||0)<30*864e5){
      o.items=normMultiItems(o.items);
      if(o.items.length){PR_MULTI=o;return PR_MULTI}
    }
  }catch(e){}
  return null;
};

const prMultiWrite=obj=>{
  if(obj){
    obj={id:String(obj.id||'multi_test'),t:String(obj.t||'តេស្តចម្រុះ'),items:normMultiItems(obj.items),done:(obj.done&&typeof obj.done=='object')?{...obj.done}:{},ts:+obj.ts||Date.now()};
  }
  PR_MULTI=obj||null;
  try{obj?localStorage.setItem(prMultiKey(),JSON.stringify(obj)):localStorage.removeItem(prMultiKey())}catch(e){}
  if(U){
    try{
      if(obj)fsSetDoc(prDocRef('_multi'),obj).catch(()=>{});
      else deleteDoc(prDocRef('_multi')).catch(()=>{});
    }catch(e){}
  }
};

const prCloudMergeSubj=(k,cloud)=>{
  if(!subj(k)||!cloud||typeof cloud!='object')return;
  const loc=prProgGet(k);
  const cReset=+cloud.resetAt||0,lReset=+loc.resetAt||0;
  if(cReset>lReset&&cReset>(+loc.ts||0)){
    PR_PROG[k]={seen:Array.isArray(cloud.seen)?[...new Set(cloud.seen)].slice(-3000):[],sets:(cloud.sets&&typeof cloud.sets=='object')?{...cloud.sets}:{},resetAt:cReset,ts:+cloud.ts||cReset};
    prProgWriteLocal(k);
    return;
  }
  const seen=new Set([...(loc.seen||[]),...(Array.isArray(cloud.seen)?cloud.seen:[])]);
  const sets={...(loc.sets||{})};
  const cSets=(cloud.sets&&typeof cloud.sets=='object')?cloud.sets:{};
  for(const [sid,cs] of Object.entries(cSets)){
    if(!cs||typeof cs!='object')continue;
    const ls=sets[sid];
    if(!ls){sets[sid]=cs;continue}
    const cR=+cs.resetAt||0,lR=+ls.resetAt||0;
    if(cR>lR&&cR>(+ls.ts||0)){sets[sid]=cs}
    else if(lR>cR&&lR>(+cs.ts||0)){}
    else{
      sets[sid]={
        done:{...(cs.done||{}),...(ls.done||{})},
        ...(Math.max(cR,lR)?{resetAt:Math.max(cR,lR)}:{}),
        ts:Math.max(+cs.ts||0,+ls.ts||0)
      };
    }
  }
  PR_PROG[k]={seen:[...seen].slice(-3000),sets,...(Math.max(cReset,lReset)?{resetAt:Math.max(cReset,lReset)}:{}),ts:Math.max(+loc.ts||0,+cloud.ts||0)};
  prProgWriteLocal(k);
};

async function prCloudSync(force=false){
  if(!U)return;
  if(!force&&Date.now()-PR_CLOUD_TS<8000)return;
  PR_CLOUD_TS=Date.now();
  try{
    const colRef=collection(db,'users',U.uid,'practice');
    const snap=OFFLINE()?await getDocsFromCache(colRef):await fsGetDocs(colRef).catch(()=>getDocsFromCache(colRef));
    const foundSubjs=new Set();
    snap.forEach(d=>{
      const id=d.id,data=d.data();
      if(id==='_multi'){
        const loc=prMultiLoad();
        if(data&&Array.isArray(data.items)&&data.items.length){
          if(!loc||(+data.ts||0)>=(+loc.ts||0)){
            PR_MULTI={...data,items:normMultiItems(data.items),done:{...(loc?.done||{}),...(data.done||{})}};
            try{localStorage.setItem(prMultiKey(),JSON.stringify(PR_MULTI))}catch(e){}
          }
        }else if(!data&&loc&&Date.now()-(+loc.ts||0)>15000){
          PR_MULTI=null;try{localStorage.removeItem(prMultiKey())}catch(e){}
        }
      }else if(subj(id)){
        foundSubjs.add(id);
        prCloudMergeSubj(id,data);
      }
    });
    for(const s of S){
      const k=s[0],p=prProgGet(k);
      if(!foundSubjs.has(k)&&(p.seen.length||Object.keys(p.sets||{}).length)){
        fsSetDoc(prDocRef(k),p,{merge:true}).catch(()=>{});
      }
    }
  }catch(e){}
}

const seenSetOf=k=>new Set(prProgGet(k).seen||[]);

const prSetStats=(k,setId,qs)=>{
  const p=prProgGet(k),stObj=p.sets?.[setId]||null,doneMap=stObj?.done||{};
  const explicitReset=!!stObj?.resetAt;
  const seenSet=seenSetOf(k);
  let done=0,right=0;
  for(const q of (qs||[])){
    const h=q._h||qHash(q);
    if(!h)continue;
    if(Object.prototype.hasOwnProperty.call(doneMap,h)){
      done++;if(doneMap[h]===1)right++;
    }else if(!explicitReset&&seenSet.has(h)){
      done++;right++;
    }
  }
  return {done,right,total:(qs||[]).length,stObj};
};

const prRecordProgress=(subK,setId,q,ok,isMulti=false,forceUpd=false)=>{
  const k=subj(q?.k)?q.k:(subj(subK)?subK:'');
  if(!k||!q)return;
  const h=q._h||qHash(q);if(!h)return;
  const p=prProgGet(k);
  if(!p.seen.includes(h)){p.seen.push(h);if(p.seen.length>3000)p.seen=p.seen.slice(-3000)}
  if(setId&&setId!=='multi_test'&&!String(setId).startsWith('mix_')){
    p.sets=p.sets||{};
    const cur=p.sets[setId]||(p.sets[setId]={done:{},ts:0});
    cur.done=cur.done||{};
    if(forceUpd||!Object.prototype.hasOwnProperty.call(cur.done,h))cur.done[h]=ok?1:0;
    cur.ts=Date.now();
  }
  p.ts=Date.now();
  prProgWriteLocal(k);
  if(U){
    if(sd(k))sd(k).seenQ=p.seen;
    try{fsSetDoc(prDocRef(k),p,{merge:true}).catch(()=>{})}catch(e){}
  }
  if(isMulti&&PR_MULTI){
    PR_MULTI.done=PR_MULTI.done||{};
    const mk=k+':'+h;
    if(forceUpd||!Object.prototype.hasOwnProperty.call(PR_MULTI.done,mk))PR_MULTI.done[mk]=ok?1:0;
    PR_MULTI.ts=Date.now();
    prMultiWrite(PR_MULTI);
  }
};

const prResetSetProgress=(k,setId)=>{
  if(!subj(k)||!setId)return;
  const p=prProgGet(k);
  p.sets=p.sets||{};
  p.sets[setId]={done:{},resetAt:Date.now(),ts:Date.now()};
  p.ts=Date.now();
  prProgWriteLocal(k);
  if(U){try{fsSetDoc(prDocRef(k),p,{merge:true}).catch(()=>{})}catch(e){}}
};

const prResetSubjProgress=async k=>{
  if(!subj(k))return;
  const now=Date.now();
  PR_PROG[k]={seen:[],sets:{},resetAt:now,ts:now};
  prProgWriteLocal(k);
  try{localStorage.removeItem('ngs_seen:'+prOwner()+':'+k);localStorage.removeItem('ngs_gseen:'+k)}catch(e){}
  if(U){
    sd(k).seenQ=[];
    await Promise.all([
      fsSetDoc(prDocRef(k),PR_PROG[k]).catch(()=>{}),
      save(k)
    ]);
  }
};

const PR_CATS=[
  {id:'qcm',ic:'🅰️',km:'QCM',en:'QCM',subKm:'ជ្រើសរើស ក ខ គ ឃ',subEn:'Multiple choice A-D'},
  {id:'q',ic:'❓',km:'សំណួរ',en:'Questions',subKm:'សំណួរតាមខ្លឹមសារមេរៀន',subEn:'Lesson-content questions'},
  {id:'ex',ic:'📐',km:'លំហាត់',en:'Exercises',subKm:'លំហាត់គណនា និងអនុវត្ត',subEn:'Applied & calculation exercises'},
  {id:'fill',ic:'✏️',km:'បំពេញចន្លោះ',en:'Fill in the blank',subKm:'បំពេញពាក្យ ឬតម្លៃសំខាន់',subEn:'Fill missing terms or values'},
  {id:'match',ic:'🔗',km:'ផ្គូផ្គង',en:'Matching',subKm:'ផ្គូផ្គងគូពាក្យ ឬរូបមន្ត',subEn:'Match pairs'},
  {id:'tf',ic:'⚖️',km:'ត្រូវ / ខុស',en:'True / False',subKm:'វិនិច្ឆ័យត្រូវ ឬខុស',subEn:'True or False'}
];
const plEn=(n,s,p=s+'s')=>`${n} ${n==1?s:p}`;
const secBadges=(qs,k='')=>{
  const en=uiLang()=='en',c={};(qs||[]).forEach(q=>{const s=qCatOf(q,k);c[s]=(c[s]||0)+1});
  const lb=en?{qcm:'QCM',q:'Questions',ex:'Exercises',fill:'Fill',match:'Matching',tf:'True/False'}:{qcm:'QCM',q:'សំណួរ',ex:'លំហាត់',fill:'បំពេញចន្លោះ',match:'ផ្គូផ្គង',tf:'ត្រូវ/ខុស'};
  return Object.entries(c).map(([id,n])=>`${lb[id]||id} ${n}`).join(' · ');
};

// Shared Practice Bank Index (config/practiceIndex — shared across ALL classes!)
const PRIDX_MAP={};
const getPrIdx=()=>PRIDX_MAP.ALL||null;
function emptySubjStat(){return {sets:0,items:0,forms:0,qcm:0,q:0,ex:0,fill:0,match:0,tf:0}}
async function computePrIndexFromDb(){
  const bySubj={};S.forEach(s=>{bySubj[s[0]]=emptySubjStat()});
  let totalSets=0,totalItems=0,totalForms=0;
  const qSnap=await withTimeout(fsGetDocs(query(collection(db,'publicQuizzes'),limit(400))),15000);
  qSnap.forEach(ds=>{
    const d=ds.data()||{};
    if(!bySubj[d.k])return;
    let qs=[];try{qs=cleanQ(JSON.parse(d.j||'[]'))}catch(e){}
    if(!qs.length)return;
    const st=bySubj[d.k];st.sets++;st.items+=qs.length;totalSets++;totalItems+=qs.length;
    qs.forEach(q=>{const c=qCatOf(q,d.k);if(st[c]!=null)st[c]++});
  });
  try{
    const fSnap=await withTimeout(fsGetDocs(query(collection(db,'publicFormulas'),limit(200))),12000);
    fSnap.forEach(ds=>{
      const d=ds.data()||{};
      if(!bySubj[d.k])return;
      bySubj[d.k].forms++;totalForms++;
    });
  }catch(e){}
  return {cls:'ALL',bySubj,totalSets,totalItems,totalForms,ts:Date.now()};
}
async function rebuildPrIndex(quiet){
  if(!canManageAny()||OFFLINE())return null;
  try{
    const idx=await computePrIndexFromDb();
    PRIDX_MAP.ALL=idx;
    await withTimeout(fsSetDoc(doc(db,'config',prIdxDocId()),idx),12000).catch(()=>{});
    updAdminPrStat();
    return idx;
  }catch(e){
    if(!quiet)toast('មិនអាចធ្វើសមកាលកម្មសន្ទស្សន៍បានទេ');
    return null;
  }
}
async function fetchPrIndex(force){
  const cached=PRIDX_MAP.ALL;
  if(!force&&cached&&Date.now()-(cached.ts||0)<120000)return cached;
  if(!force){
    try{
      const snap=await withTimeout(fsGetDoc(doc(db,'config',prIdxDocId())),10000);
      if(snap.exists()&&snap.data()?.bySubj){PRIDX_MAP.ALL=snap.data();updAdminPrStat();return PRIDX_MAP.ALL}
    }catch(e){}
  }
  const idx=await computePrIndexFromDb();
  PRIDX_MAP.ALL=idx;
  if(canManageAny())fsSetDoc(doc(db,'config',prIdxDocId()),idx).catch(()=>{});
  updAdminPrStat();
  return idx;
}
const prStatLine=(idx,en)=>{
  const ti=idx?.totalItems||0,ts=idx?.totalSets||0,tf=idx?.totalForms||0;
  return en
    ?`${plEn(ti,'item')} (${plEn(ts,'set')})${tf?` · ${plEn(tf,'formula')}`:''}`
    :`ឃ្លាំងសរុប ${ti} ចំណុច (${ts} ឈុត)${tf?` · ${tf} រូបមន្ត`:''}`;
};
function updAdminPrStat(){
  const el=$('#pr-stat'),idx=getPrIdx(activeCls());if(!el||!idx)return;
  el.textContent=prStatLine(idx,uiLang()=='en');
}

// Admin Practice Bank management card on Dashboard
function practiceAdminCard(){
  if(!canManageAny())return '';
  const en=uiLang()=='en',c=activeCls(),idx=getPrIdx(c);
  const statTxt=!idx?(en?'Loading question bank…':'កំពុងពិនិត្យឃ្លាំងសំណួរ…'):prStatLine(idx,en);
  return `<div class="glass p-4 border border-amber-400/30 bg-gradient-to-br from-amber-500/8 via-blue-500/6 to-transparent space-y-3">
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs font-bold text-amber-400 flex items-center gap-1.5"><i class="fa-solid fa-crown"></i><span>${en?'Admin · Question Bank (All Classes)':'Admin · ឃ្លាំងសំណួរ (គ្រប់ថ្នាក់)'}</span></p>
        <p id="pr-stat" class="text-[11.5px] text-slate-400 mt-0.5 tabular-nums">${statTxt}</p>
      </div>
      <button data-a="propen" class="chip text-xs text-blue-400 border-blue-400/35 whitespace-nowrap"><i class="fa-solid fa-graduation-cap mr-1"></i>${en?'Open':'ហ្វឹកហាត់'}</button>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
      <button data-a="bmopen" class="btn text-xs py-2"><i class="fa-solid fa-database"></i>${en?'Manage Bank':'គ្រប់គ្រងឃ្លាំង'}</button>
      <button data-a="prqr" class="btn btn-sec text-xs py-2"><i class="fa-solid fa-qrcode text-amber-400"></i>QR Code</button>
      <button data-a="prcp" class="btn btn-sec text-xs py-2"><i class="fa-solid fa-copy text-sky-400"></i>${en?'Copy Link':'ចម្លងលីង'}</button>
      <button data-a="prsh" class="btn btn-sec text-xs py-2"><i class="fa-solid fa-share-nodes text-emerald-400"></i>${en?'Share':'ចែករំលែក'}</button>
    </div>
  </div>`;
}
async function loadPrStats(){
  if(!canManageAny()||OFFLINE())return;
  try{await fetchPrIndex(false,activeCls())}catch(e){}
}
A.prcp=()=>{
  const url=practiceUrl();
  navigator.clipboard?.writeText(url).then(()=>toast('បានចម្លងលីងហ្វឹកហាត់ ✓')).catch(()=>prompt('ចម្លងលីងនេះ៖',url));
};
A.prsh=()=>{
  const url=practiceUrl();
  if(navigator.share)navigator.share({title:'NGS-HUB · ហ្វឹកហាត់',text:'ហាត់សំណួរត្រៀមប្រឡងបាក់ឌុបទាំង ៩ មុខវិជ្ជាលើ NGS-HUB ដោយមិនបាច់ចូលគណនី (រក្សាទុកវឌ្ឍនភាពលើឧបករណ៍របស់អ្នក)៖',url}).catch(()=>{});
  else A.prcp();
};
A.propen=()=>openPracticeHub();
A.bmopen=()=>openBankManager();
A.prqr=async()=>{
  if(!canManageAny())return toast('មុខងារនេះសម្រាប់តែ Admin ប៉ុណ្ណោះ');
  let m=$('#qr-m');if(m)m.remove();
  const url=practiceUrl(),en=uiLang()=='en',c=activeCls();
  m=document.createElement('div');m.id='qr-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div class="min-w-0">
        <p class="text-xs font-bold ${isAdmin()?'text-amber-300':'text-sky-300'}"><i class="fa-solid ${isAdmin()?'fa-crown':'fa-shield-halved'} mr-1"></i>${en?'Practice Room · All Classes':'ហ្វឹកហាត់ · គ្រប់ថ្នាក់'}</p>
        <p class="text-sm font-bold truncate mt-0.5">${en?'One permanent Link & QR for all 9 subjects':'លីង និង QR តែមួយគត់សម្រាប់មុខវិជ្ជាទាំង ៩'}</p>
      </div>
      <button data-qa="close" class="ib" aria-label="បិទ">✕</button>
    </div>
    <div class="flex-1 overflow-y-auto p-4 space-y-3 text-center">
      <p class="text-xs text-slate-400">${en?'Share this QR or link with anyone — NO login required! Guests pick any of the 9 subjects immediately, and progress saves automatically on their device.':'ចែករំលែក QR ឬលីងនេះទៅមិត្តភក្តិគ្រប់ថ្នាក់ — មិនបាច់ចូលគណនីទេ! ចុចភ្លាមអាចជ្រើសហាត់ទាំង ៩ មុខវិជ្ជា ហើយវឌ្ឍនភាពរក្សាទុកស្វ័យប្រវត្តិលើឧបករណ៍របស់គេ។'}</p>
      <div class="inline-block p-2.5 bg-white rounded-2xl shadow-lg mx-auto">
        <canvas id="qr-cv" width="260" height="290" class="w-60 h-auto block rounded-xl"></canvas>
      </div>
      <div class="glass-soft p-2.5 text-left">
        <p class="text-[11px] text-slate-400 mb-1">${en?'Practice Room Link':'លីងហ្វឹកហាត់'}</p>
        <p class="text-xs font-mono text-sky-300 break-all select-all">${esc(url)}</p>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button data-qa="copy" class="btn btn-sec text-xs"><i class="fa-solid fa-copy"></i>${en?'Copy Link':'ចម្លងលីង'}</button>
        <button data-qa="dl" class="btn text-xs"><i class="fa-solid fa-download"></i>${en?'Download QR':'ទាញយករូប QR'}</button>
      </div>
      <button data-qa="open" class="btn btn-sec w-full text-xs"><i class="fa-solid fa-arrow-up-right-from-square"></i>${en?'Open Practice Room':'បើកហ្វឹកហាត់'}</button>
    </div>
  </div>`;
  m.onclick=e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-qa]');if(!b)return;
    const act=b.dataset.qa;
    if(act=='close')m.remove();
    else if(act=='copy')A.prcp();
    else if(act=='open'){m.remove();openPracticeHub()}
    else if(act=='dl'){
      const cv=m.querySelector('#qr-cv');if(!cv)return;
      const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='NGS-HUB-Practice-QR.png';a.click();
      toast('បានទាញយករូប QR ✓');
    }
  };
  document.body.appendChild(m);
  const ok=await loadQRLib();
  const cv=m.querySelector('#qr-cv');
  if(ok&&cv)drawQRCanvas(cv,url,'All Classes Practice');
  else if(cv)cv.replaceWith(Object.assign(document.createElement('p'),{className:'text-xs text-amber-300 p-4',textContent:'មិនអាចបង្កើត QR បានទេ — សូមចម្លងលីងខាងក្រោមជំនួស'}));
};

// Publish / update / remove a quiz set in the class's Practice Room (Admin for any class)
async function pubGuestQuiz(k,x,quiet){
  const cls='ALL';
  if(!canManageAny()){if(!quiet)toast('មុខងារនេះសម្រាប់តែ Admin ប៉ុណ្ណោះ');return null}
  if(needNet())return null;
  const qs=cleanQ(x.qs||[]);
  if(!qs.length){if(!quiet)toast('ឈុតសំណួរនេះទទេ');return null}
  const pubId=x.pub||NID();
  const payload={k,cls,t:dname(x.t)||'ឈុតសំណួរ',d:x.d||today(),by:dname(ME.profile?.name)||(isAdmin()?'Admin':'Moderator'),ws:x.ws?1:0,lk:x.lk?1:0,n:qs.length,j:JSON.stringify(qs),ts:Date.now()};
  try{
    await withTimeout(fsSetDoc(doc(db,'publicQuizzes',pubId),payload),15000);
    x.pub=pubId;x.pubCls=cls;
    await qsSave(k);
    rebuildPrIndex(true,cls);
    return pubId;
  }catch(e){
    if(!quiet)toastL(e&&e.code=='permission-denied'?'⚠ សូម Publish ក្បួន firestore.rules ថ្មី (publicQuizzes) ក្នុង Firebase Console ជាមុនសិន':'មិនអាចអនុម័តដាក់ចូលឃ្លាំងបានទេ៖ '+String(e.code||e.message).slice(0,50));
    return null;
  }
}
A.qsap=async id=>{
  const cls=activeCls();
  if(!canManageCls(cls))return toast('មុខងារនេះសម្រាប់តែ Admin ថ្នាក់នេះប៉ុណ្ណោះ');
  const k=view,x=qsFind(id);if(!x)return;
  if(x.pub){
    const delCls=normCls(x.pubCls||cls);
    if(!confirm('ដក «'+x.t+'» ចេញពីឃ្លាំងហ្វឹកហាត់ ('+delCls+') ឬ?'))return;
    prog('កំពុងដកចេញពីឃ្លាំងហ្វឹកហាត់…');
    try{await deleteDoc(doc(db,'publicQuizzes',x.pub))}catch(e){}
    delete x.pub;delete x.pubCls;await qsSave(k);await rebuildPrIndex(true,delCls);endProg();
    drawQS();$('#qsw details')?.setAttribute('open','');
    toast('បានដក «'+x.t+'» ចេញពីឃ្លាំងហ្វឹកហាត់ ហើយ ✓');
    return;
  }
  if(hasKey()&&!OFFLINE()&&(x.qs||[]).some(q=>!q.hint||!String(q.hint).trim())){
    const filled=await fillHintsBatch(k,x.qs,(d,tot)=>prog('💡 កំពុងបង្កើតគន្លឹះជាក់លាក់ '+d+'/'+tot+'…'));
    if(filled)await qsSave(k);
  }
  prog('✅ កំពុងអនុម័តដាក់ចូលឃ្លាំងហ្វឹកហាត់ (គ្រប់ថ្នាក់)…');
  const pubId=await pubGuestQuiz(k,x,false);
  endProg();
  if(!pubId)return;
  drawQS();$('#qsw details')?.setAttribute('open','');
  toastL('✅ បានអនុម័ត «'+x.t+'» ចូលឃ្លាំងហ្វឹកហាត់គ្រប់ថ្នាក់ ('+subj(k)[1]+') ✓',5500);
};
async function pubGuestFormula(k,sel,quiet){
  const cls='ALL';
  if(!canManageAny()){if(!quiet)toast('មុខងារនេះសម្រាប់តែ Admin ប៉ុណ្ណោះ');return null}
  if(needNet())return null;
  const items=cleanF(fItems(k,sel));
  if(!items.length){if(!quiet)toast('មេរៀនរូបមន្តនេះទទេ');return null}
  const d=sd(k);d.fn=d.fn||{};const key=sel||'_gen';
  const cur=d.fn[key]=d.fn[key]||{t:fName(k,sel)};
  if(!cur.t)cur.t=fName(k,sel);
  const pubId=cur.pub||NID();
  const payload={k,cls,t:dname(cur.t).slice(0,100),d:today(),by:dname(ME.profile?.name)||(isAdmin()?'Admin':'Moderator'),n:items.length,j:JSON.stringify(items),ts:Date.now()};
  try{
    await withTimeout(fsSetDoc(doc(db,'publicFormulas',pubId),payload),15000);
    cur.pub=pubId;cur.pubCls=cls;
    await save(k);
    rebuildPrIndex(true,cls);
    return pubId;
  }catch(e){
    if(!quiet)toastL(e&&e.code=='permission-denied'?'⚠ សូម Publish ក្បួន firestore.rules ថ្មី (publicFormulas) ក្នុង Firebase Console ជាមុនសិន':'មិនអាចអនុម័តរូបមន្តបានទេ៖ '+String(e.code||e.message).slice(0,50));
    return null;
  }
}
A.fap=async()=>{
  const cls=activeCls();
  if(!canManageCls(cls))return toast('មុខងារនេះសម្រាប់តែ Admin ថ្នាក់នេះប៉ុណ្ណោះ');
  const k=view,sel=fsel(k),key=sel||'_gen',cur=fMeta(k,key);
  if(cur?.pub){
    const delCls=normCls(cur.pubCls||cls);
    if(!confirm('ដកតារាងរូបមន្ត «'+fName(k,sel)+'» ចេញពីឃ្លាំងហ្វឹកហាត់ ('+delCls+') ឬ?'))return;
    prog('កំពុងដករូបមន្តចេញ…');
    try{await deleteDoc(doc(db,'publicFormulas',cur.pub))}catch(e){}
    delete cur.pub;delete cur.pubCls;await save(k);await rebuildPrIndex(true,delCls);endProg();form();
    toast('បានដករូបមន្តចេញពីឃ្លាំងហ្វឹកហាត់ ហើយ ✓');
    return;
  }
  prog('✅ កំពុងអនុម័តរូបមន្តដាក់ចូលឃ្លាំងហ្វឹកហាត់ (គ្រប់ថ្នាក់)…');
  const pubId=await pubGuestFormula(k,sel,false);
  endProg();
  if(!pubId)return;
  form();
  toastL('✅ បានអនុម័តរូបមន្ត «'+fName(k,sel)+'» ចូលឃ្លាំងហ្វឹកហាត់គ្រប់ថ្នាក់ ('+subj(k)[1]+') ✓',5500);
};

// Shared lazy per-subject loader for Practice Room & Bank Manager (ALL classes!)
async function fetchSubjectBank(k,_cls='',qOnly=false){
  const qList=[],fList=[];
  const qRef=query(collection(db,'publicQuizzes'),where('k','==',k),limit(200));
  const qSnap=OFFLINE()?await getDocsFromCache(qRef):await withTimeout(fsGetDocs(qRef),22000).catch(()=>getDocsFromCache(qRef));
  qSnap.forEach(ds=>{
    const d=ds.data()||{};
    let qs=[];try{qs=cleanQ(JSON.parse(d.j||'[]'))}catch(e){}
    if(qs.length)qList.push({id:ds.id,k:d.k,cls:'ALL',t:d.t||'ឈុតសំណួរ',d:d.d||'',by:d.by||'Admin',ws:!!d.ws,lk:!!d.lk,ts:+d.ts||0,qs});
  });
  qList.sort((a,b)=>b.ts-a.ts);
  if(!qOnly){
    try{
      const fRef=query(collection(db,'publicFormulas'),where('k','==',k),limit(80));
      const fSnap=OFFLINE()?await getDocsFromCache(fRef):await withTimeout(fsGetDocs(fRef),14000).catch(()=>getDocsFromCache(fRef));
      fSnap.forEach(ds=>{
        const d=ds.data()||{};
        let items=[];try{items=cleanF(JSON.parse(d.j||'[]'))}catch(e){}
        if(items.length)fList.push({id:ds.id,k:d.k,cls:'ALL',t:d.t||'រូបមន្ត',d:d.d||'',by:d.by||'Admin',ts:+d.ts||0,items});
      });
      fList.sort((a,b)=>b.ts-a.ts);
    }catch(e){}
  }
  return {q:qList,f:fList,hasF:!qOnly,cls:'ALL',ts:Date.now()};
}

// ---------- PILLAR 4: ADMIN QUESTION BANK MANAGER (INSPECT · EDIT QUESTION · DELETE ITEM · SYNC INDEX) ----------
async function openBankManager(initSubj='',targetCls=''){
  if(!canManageAny())return toast('មុខងារនេះសម្រាប់តែ Admin ប៉ុណ្ណោះ');
  let m=$('#bm-m');if(m)m.remove();
  m=document.createElement('div');m.id='bm-m';m.className='fixed inset-0 ovbg flex flex-col';m.style.zIndex='75';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  document.body.appendChild(m);
  const initCls='ALL';
  const BM={step:initSubj?'sub':'hub',k:initSubj||'',cls:initCls,cache:{},setId:'',editIdx:-1,qFlt:'',idx:getPrIdx(initCls)};
  const en=uiLang()=='en';
  const loadSub=async(k,force)=>{
    if(!force&&BM.cache[k])return BM.cache[k];
    BM.cache[k]=await fetchSubjectBank(k,BM.cls);
    return BM.cache[k];
  };
  const paint=()=>{
    const sj=subj(BM.k)||S[0],roleLbl=isAdmin()?'Admin':'Moderator';
    let hdr=en?`${roleLbl} · Question Bank (All Classes)`:`${roleLbl} · ឃ្លាំងសំណួរ (គ្រប់ថ្នាក់)`,sub=en?'Approved sets & formulas shared with all classes':'ឈុតលំហាត់ និងរូបមន្តចែករំលែកគ្រប់ថ្នាក់',back='';
    if(BM.step=='sub'){hdr=en?sj[2]:sj[1];sub=en?'Approved sets & formulas in this subject':'ឈុតលំហាត់ និងរូបមន្តដែលបានអនុម័ត';back='hub'}
    else if(BM.step=='set'){const cur=(BM.cache[BM.k]?.q||[]).find(x=>x.id==BM.setId);hdr=cur?.t||'ឈុតសំណួរ';sub=(en?sj[2]:sj[1])+' · '+(cur?.qs?.length||0)+' ចំណុច';back='sub'}
    m.innerHTML=`<div class="wtop">
      ${back?`<button data-bm="${back}" class="wib" aria-label="ត្រឡប់"><i class="fa-solid fa-arrow-left"></i></button>`:'<span class="wib"><i class="fa-solid fa-database text-amber-400"></i></span>'}
      <div class="min-w-0 flex-1"><b class="block text-sm truncate">${esc(hdr)}</b><span class="text-[11px] text-slate-400 block truncate">${esc(sub)}</span></div>
      ${BM.step=='hub'?`<button data-bm="sync" class="wib" title="ធ្វើសមកាលកម្មសន្ទស្សន៍" aria-label="Sync"><i class="fa-solid fa-rotate text-emerald-400"></i></button>`:''}
      <button data-bm="close" class="wib" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div id="bm-b" class="flex-1 min-h-0 overflow-y-auto p-3.5"><div class="max-w-3xl mx-auto space-y-3" id="bm-i"></div></div>`;
    const box=m.querySelector('#bm-i');

    if(BM.step=='hub'){
      const idx=BM.idx;

      if(!idx){box.innerHTML='<p class="text-sm text-slate-400 text-center py-12 animate-pulse">កំពុងផ្ទុកឃ្លាំងសំណួរ…</p>';return}
      const totTypes={qcm:0,q:0,ex:0,fill:0,match:0,tf:0};
      Object.values(idx.bySubj||{}).forEach(st=>{for(const t of Object.keys(totTypes))totTypes[t]+=(+st[t]||0)});
      const chips=PR_CATS.filter(c=>totTypes[c.id]>0).map(c=>`<span class="chip !py-1 !px-2.5 !text-[11px] font-semibold">${c.ic} ${en?c.en:c.km}: <b>${totTypes[c.id]}</b></span>`).join('');
      const sumLine=en
        ?`${plEn(idx.totalItems||0,'item')} · ${plEn(idx.totalSets||0,'set')} · ${plEn(idx.totalForms||0,'formula')}`
        :`${idx.totalItems||0} ចំណុច · ${idx.totalSets||0} ឈុត · ${idx.totalForms||0} រូបមន្ត`;
      box.innerHTML=`<div class="glass p-4 space-y-2.5 border border-amber-400/30">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div><p class="text-xs font-bold text-amber-400">${en?'📊 Question Bank Summary':'📊 ស្ថិតិឃ្លាំងសំណួរសរុប'}</p><p class="text-lg font-extrabold mt-0.5 tabular-nums">${sumLine}</p></div>
          <button data-bm="sync" class="btn btn-sec px-3" title="${en?'Sync index':'ធ្វើសមកាលកម្ម'}" aria-label="Sync"><i class="fa-solid fa-rotate text-emerald-400"></i></button>
        </div>
        ${chips?`<div class="flex flex-wrap gap-1.5">${chips}</div>`:''}
      </div>
      <div class="space-y-2">${S.map(s=>{
        const st=idx.bySubj?.[s[0]]||emptySubjStat();
        const detail=PR_CATS.filter(c=>st[c.id]>0).map(c=>`${en?c.en:c.km} ${st[c.id]}`).join(' · ');
        const subMeta=st.items
          ?(en?`${plEn(st.items,'item')} (${plEn(st.sets,'set')})${st.forms?` · ${plEn(st.forms,'formula')}`:''}`:`${st.items} ចំណុច (${st.sets} ឈុត)${st.forms?` · ${st.forms} 📐`:''}`)
          :(st.forms?(en?plEn(st.forms,'formula'):`${st.forms} រូបមន្ត`):(en?'No sets yet':'មិនទាន់មានឈុត'));
        return `<button data-bm="sub" data-bv="${s[0]}" class="w-full glass-soft p-3.5 flex items-center gap-3 text-left hover:border-blue-400/40 transition">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}22;color:${s[4]};border:1px solid ${s[4]}42"><i class="fa-solid ${s[3]}"></i></div>
          <div class="min-w-0 flex-1">
            <p class="font-bold text-sm truncate">${en?s[2]:s[1]}</p>
            <p class="text-xs ${st.items||st.forms?'text-emerald-400 font-semibold':'text-slate-400'} mt-0.5 tabular-nums">${subMeta}</p>
            ${detail?`<p class="text-[11px] text-slate-400 truncate mt-0.5">${esc(detail)}</p>`:''}
          </div>
          <i class="fa-solid fa-chevron-right text-slate-400 text-xs"></i>
        </button>`;
      }).join('')}</div>`;
      return;
    }

    if(BM.step=='sub'){
      const data=BM.cache[BM.k];
      if(!data){box.innerHTML='<p class="text-sm text-slate-400 text-center py-12 animate-pulse">កំពុងផ្ទុកឈុតលំហាត់ក្នុង '+esc(sj[1])+'…</p>';return}
      const ql=data.q||[],fl=data.f||[];
      const missAll=ql.reduce((a,x)=>a+x.qs.filter(q=>!q.hint||!String(q.hint).trim()).length,0);
      box.innerHTML=`<div class="space-y-2.5">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <p class="text-xs font-bold text-sky-300">📂 ឈុតលំហាត់ / សំណួរដែលបានអនុម័ត (${ql.length})</p>
          ${missAll&&hasKey()?`<button data-bm="genhall" class="btn text-xs py-1.5"><i class="fa-solid fa-lightbulb text-amber-300"></i>បង្កើតគន្លឹះទាំងអស់ (${missAll})</button>`:''}
        </div>
        ${ql.length?ql.map(x=>{const hc=x.qs.filter(q=>q.hint&&String(q.hint).trim()).length;return `<div class="glass-soft p-3.5 flex items-center justify-between gap-2">
          <button data-bm="openset" data-bv="${x.id}" class="min-w-0 flex-1 text-left">
            <p class="font-bold text-sm break-words">${esc(x.t)}</p>
            <p class="text-xs text-sky-300 mt-0.5">${esc(secBadges(x.qs,BM.k))}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">${x.qs.length} ចំណុច · <span class="${hc==x.qs.length?'text-emerald-300':'text-amber-300'}">💡 ${hc}/${x.qs.length}</span>${x.d?' · '+esc(x.d):''}</p>
          </button>
          <div class="flex gap-2 shrink-0 text-sm">
            <button data-bm="openset" data-bv="${x.id}" class="px-2 py-1 text-sky-300 hover:text-white" title="មើល / កែសំណួរក្នុងឈុត"><i class="fa-solid fa-pen-to-square"></i></button>
            <button data-bm="renq" data-bv="${x.id}" class="px-2 py-1 text-emerald-300 hover:text-white" title="ប្តូរឈ្មោះ"><i class="fa-solid fa-pen"></i></button>
            <button data-bm="delq" data-bv="${x.id}" class="px-2 py-1 text-red-400 hover:text-red-300" title="ដកចេញពីឃ្លាំង"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>`}).join(''):'<p class="text-sm text-slate-400 glass-soft p-5 text-center">មិនទាន់មានឈុតដែលបានអនុម័តក្នុងមុខវិជ្ជានេះទេ។</p>'}
      </div>
      ${fl.length?`<div class="space-y-2.5 pt-2">
        <p class="text-xs font-bold text-amber-300">📐 តារាងរូបមន្តដែលបានអនុម័ត (${fl.length})</p>
        ${fl.map(f=>`<div class="glass-soft p-3.5 flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1"><p class="font-bold text-sm truncate">${esc(f.t)}</p><p class="text-xs text-slate-400">${f.items.length} ផ្នែក · ${esc(f.d||'')}</p></div>
          <div class="flex gap-2 shrink-0 text-sm">
            <button data-bm="renf" data-bv="${f.id}" class="px-2 py-1 text-emerald-300 hover:text-white" title="ប្តូរឈ្មោះ"><i class="fa-solid fa-pen"></i></button>
            <button data-bm="delf" data-bv="${f.id}" class="px-2 py-1 text-red-400 hover:text-red-300" title="ដកចេញពីឃ្លាំង"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>`).join('')}
      </div>`:''}`;
      return;
    }

    if(BM.step=='set'){
      const cur=(BM.cache[BM.k]?.q||[]).find(x=>x.id==BM.setId);
      if(!cur){BM.step='sub';paint();return}
      const flt=BM.qFlt.trim().toLowerCase();
      const rows=cur.qs.map((q,i)=>[q,i]).filter(([q])=>!flt||String(q.q||'').toLowerCase().includes(flt)||String(qAns(q)||'').toLowerCase().includes(flt));
      const missSet=cur.qs.filter(q=>!q.hint||!String(q.hint).trim()).length;
      box.innerHTML=`<div class="flex gap-2 items-center flex-wrap">
        <input id="bm-srch" class="inp text-xs flex-1 min-w-[160px]" placeholder="ស្វែងរកសំណួរក្នុងឈុតនេះដើម្បីកែ ឬលុប…" value="${esc(BM.qFlt)}">
        ${missSet&&hasKey()?`<button data-bm="genhset" class="btn text-xs py-1.5 whitespace-nowrap"><i class="fa-solid fa-lightbulb text-amber-300"></i>បង្កើតគន្លឹះ (${missSet})</button>`:''}
        <span class="text-xs text-slate-400 whitespace-nowrap">${rows.length}/${cur.qs.length}</span>
      </div>
      <div class="space-y-2.5">${rows.map(([q,i])=>{
        const cat=qCatOf(q,BM.k),cMeta=PR_CATS.find(c=>c.id==cat)||{ic:'•',km:cat};
        if(BM.editIdx===i){
          const isMcq=!q.ty||q.ty=='mcq'||q.ty=='tf';
          return `<div class="glass-soft p-3.5 space-y-2 border border-sky-400/50">
            <p class="text-xs font-bold text-sky-300">✏️ កែសំណួរទី ${i+1} (${cMeta.ic} ${cMeta.km})</p>
            <label class="block text-[11px] text-slate-400">សំណួរ<textarea id="be-q" rows="3" class="inp text-xs mt-0.5">${esc(q.q||'')}</textarea></label>
            ${isMcq&&Array.isArray(q.options)?`<div class="space-y-1.5">${q.options.map((op,j)=>`<div class="flex items-center gap-1.5"><span class="text-xs font-bold w-5">${q.ty=='tf'?(j?'✗':'✓'):'ABCD'[j]}</span><input id="be-o${j}" class="inp text-xs flex-1" value="${esc(op)}"></div>`).join('')}<label class="block text-[11px] text-slate-400">ចម្លើយត្រឹមត្រូវ<select id="be-a" class="inp text-xs mt-0.5">${q.options.map((_,j)=>`<option value="${j}" ${+q.answer==j?'selected':''}>${q.ty=='tf'?TFO(BM.k)[j]:'ABCD'[j]}</option>`).join('')}</select></label></div>`
            :(q.ty=='fill'||q.ty=='short'?`<label class="block text-[11px] text-slate-400">ចម្លើយគំរូ<textarea id="be-ans" rows="${q.ty=='short'?4:1}" class="inp text-xs mt-0.5">${esc(q.ans||'')}</textarea></label>`:'')}
            <label class="block text-[11px] text-slate-400">💡 គន្លឹះ (Hint)<input id="be-h" class="inp text-xs mt-0.5" value="${esc(q.hint||'')}" placeholder="គន្លឹះណែនាំរបៀបធ្វើដោយមិនប្រាប់ចម្លើយ…"></label>
            <label class="block text-[11px] text-slate-400">ការពន្យល់ (Why)<textarea id="be-w" rows="2" class="inp text-xs mt-0.5">${esc(q.why||'')}</textarea></label>
            <div class="grid grid-cols-2 gap-2 pt-1"><button data-bm="ecancel" class="btn btn-sec text-xs">បោះបង់</button><button data-bm="esave" data-bv="${i}" class="btn text-xs"><i class="fa-solid fa-floppy-disk"></i>រក្សាទុក</button></div>
          </div>`;
        }
        return `<div class="glass-soft p-3.5 space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <span class="text-[11px] font-bold text-sky-300">#${i+1} · ${cMeta.ic} ${cMeta.km}</span>
            <div class="flex gap-2.5 text-xs shrink-0">
              <button data-bm="eitem" data-bv="${i}" class="text-sky-300 hover:underline"><i class="fa-solid fa-pen mr-1"></i>កែ</button>
              <button data-bm="ditem" data-bv="${i}" class="text-red-400 hover:underline"><i class="fa-solid fa-trash mr-1"></i>លុប</button>
            </div>
          </div>
          <div class="md text-sm font-medium">${md(String(q.q||'').replace(/\n/g,'  \n'))}</div>
          <p class="text-xs text-emerald-300">✓ ${esc(fixTex(String(qAns(q)||'').slice(0,180)))}</p>
          ${q.hint?`<p class="text-[11px] text-amber-300">💡 ${esc(fixTex(q.hint))}</p>`:''}
        </div>`;
      }).join('')}</div>`;
      rm(box);
      const si=box.querySelector('#bm-srch');
      if(si)si.oninput=e=>{BM.qFlt=e.target.value;paint();const s2=m.querySelector('#bm-srch');if(s2){s2.focus();s2.selectionStart=s2.selectionEnd=s2.value.length}};
    }
  };

  m.onclick=async e=>{
    const b=e.target.closest('[data-bm]');if(!b)return;
    const act=b.dataset.bm,v=b.dataset.bv;
    if(act=='close'){m.remove();if(GQS&&$('#gqv')&&GQS.cls===BM.cls){GQS.idx=BM.idx||getPrIdx(GQS.cls);GQS.cache={};const _rb=$('#gqv [data-ga="ref"]');if(_rb)_rb.click()}return}
    if(act=='hub'){BM.step='hub';BM.editIdx=-1;paint();return}
    if(act=='sync'){
      prog('🔄 កំពុងធ្វើសមកាលកម្មឃ្លាំងសំណួរ ('+BM.cls+')…');
      BM.idx=await rebuildPrIndex(false,BM.cls);BM.cache={};endProg();
      paint();toast('បានធ្វើសមកាលកម្មឃ្លាំងសំណួរ ✓');return;
    }
    if(act=='sub'){
      BM.k=v||BM.k;BM.step='sub';BM.editIdx=-1;paint();
      await loadSub(BM.k,false);paint();return;
    }
    if(act=='openset'){BM.setId=v;BM.step='set';BM.editIdx=-1;BM.qFlt='';paint();return}
    if(act=='genhset'){
      const cur=(BM.cache[BM.k]?.q||[]).find(x=>x.id==BM.setId);if(!cur)return;
      if(needNet()||!hasKey())return toast('សូមដាក់ API key ជាមុនសិន');
      b.disabled=true;
      const n=await fillHintsBatch(BM.k,cur.qs,(d,tot)=>prog('💡 កំពុងបង្កើតគន្លឹះជាក់លាក់ '+d+'/'+tot+'…'));
      if(n){
        prog('💾 កំពុងរក្សាទុកគន្លឹះចូលឃ្លាំង…');
        await fsSetDoc(doc(db,'publicQuizzes',cur.id),{k:cur.k,cls:cur.cls||BM.cls,t:cur.t,d:cur.d||today(),by:cur.by||'Admin',ws:cur.ws?1:0,lk:cur.lk?1:0,n:cur.qs.length,j:JSON.stringify(cur.qs),ts:Date.now()});
      }
      endProg();paint();
      toast(n?'✅ បានបង្កើត និងរក្សាទុកគន្លឹះ '+n+' សំណួរ ✓':'គ្មានសំណួរត្រូវបង្កើតគន្លឹះបន្ថែមទេ');
      return;
    }
    if(act=='genhall'){
      const ql=BM.cache[BM.k]?.q||[];
      if(needNet()||!hasKey())return toast('សូមដាក់ API key ជាមុនសិន');
      b.disabled=true;let totalFilled=0;
      for(let si=0;si<ql.length;si++){
        const cur=ql[si];
        if(!cur.qs.some(q=>!q.hint||!String(q.hint).trim()))continue;
        const n=await fillHintsBatch(BM.k,cur.qs,(d,tot)=>prog('💡 '+cur.t.slice(0,22)+' ('+d+'/'+tot+')…'));
        if(n){
          totalFilled+=n;
          await fsSetDoc(doc(db,'publicQuizzes',cur.id),{k:cur.k,cls:cur.cls||BM.cls,t:cur.t,d:cur.d||today(),by:cur.by||'Admin',ws:cur.ws?1:0,lk:cur.lk?1:0,n:cur.qs.length,j:JSON.stringify(cur.qs),ts:Date.now()});
        }
      }
      endProg();paint();
      toast(totalFilled?'✅ បានបង្កើតគន្លឹះជាក់លាក់សរុប '+totalFilled+' សំណួរ ✓':'គ្មានសំណួរត្រូវបង្កើតគន្លឹះបន្ថែមទេ');
      return;
    }
    if(act=='eitem'){BM.editIdx=+v;paint();return}
    if(act=='ecancel'){BM.editIdx=-1;paint();return}
    if(act=='esave'){
      const cur=(BM.cache[BM.k]?.q||[]).find(x=>x.id==BM.setId),idx=+v;
      if(!cur||!cur.qs[idx])return;
      const q=cur.qs[idx];
      const nq=(m.querySelector('#be-q')?.value||'').trim();if(!nq)return toast('សំណួរមិនអាចទទេបានទេ');
      q.q=nq;
      if((!q.ty||q.ty=='mcq'||q.ty=='tf')&&Array.isArray(q.options)){
        q.options=q.options.map((op,j)=>(m.querySelector('#be-o'+j)?.value||'').trim()||op);
        const aEl=m.querySelector('#be-a');if(aEl)q.answer=+aEl.value;
      }else if(q.ty=='fill'||q.ty=='short'){
        const na=(m.querySelector('#be-ans')?.value||'').trim();if(na)q.ans=na;
      }
      const nh=(m.querySelector('#be-h')?.value||'').trim();
      if(nh)q.hint=nh;else delete q.hint;
      q.why=(m.querySelector('#be-w')?.value||'').trim();
      prog('💾 កំពុងរក្សាទុកការកែ…');
      await fsSetDoc(doc(db,'publicQuizzes',cur.id),{k:cur.k,cls:cur.cls||BM.cls,t:cur.t,d:cur.d||today(),by:cur.by||'Admin',ws:cur.ws?1:0,lk:cur.lk?1:0,n:cur.qs.length,j:JSON.stringify(cur.qs),ts:Date.now()});
      BM.idx=await rebuildPrIndex(true,BM.cls);endProg();
      BM.editIdx=-1;paint();toast('បានកែសំណួរក្នុងឃ្លាំង ✓');return;
    }
    if(act=='ditem'){
      const cur=(BM.cache[BM.k]?.q||[]).find(x=>x.id==BM.setId),idx=+v;
      if(!cur||!cur.qs[idx]||!confirm('លុបសំណួរទី '+(idx+1)+' នេះចេញពីឃ្លាំង?'))return;
      cur.qs.splice(idx,1);
      prog('កំពុងលុប…');
      if(!cur.qs.length){
        await deleteDoc(doc(db,'publicQuizzes',cur.id)).catch(()=>{});
        BM.cache[BM.k].q=BM.cache[BM.k].q.filter(x=>x.id!=cur.id);
        BM.step='sub';
      }else{
        await fsSetDoc(doc(db,'publicQuizzes',cur.id),{k:cur.k,cls:cur.cls||BM.cls,t:cur.t,d:cur.d||today(),by:cur.by||'Admin',ws:cur.ws?1:0,lk:cur.lk?1:0,n:cur.qs.length,j:JSON.stringify(cur.qs),ts:Date.now()});
      }
      BM.idx=await rebuildPrIndex(true,BM.cls);endProg();
      paint();toast('បានលុបសំណួរចេញពីឃ្លាំង ✓');return;
    }
    if(act=='renq'){
      const cur=(BM.cache[BM.k]?.q||[]).find(x=>x.id==v);if(!cur)return;
      const nn=dname(prompt('ឈ្មោះថ្មីនៃឈុតសំណួរ',cur.t));if(!nn||nn==cur.t)return;
      cur.t=nn;
      await fsSetDoc(doc(db,'publicQuizzes',cur.id),{k:cur.k,cls:cur.cls||BM.cls,t:nn,d:cur.d||today(),by:cur.by||'Admin',ws:cur.ws?1:0,lk:cur.lk?1:0,n:cur.qs.length,j:JSON.stringify(cur.qs),ts:Date.now()});
      paint();toast('បានប្តូរឈ្មោះ ✓');return;
    }
    if(act=='delq'){
      const cur=(BM.cache[BM.k]?.q||[]).find(x=>x.id==v);if(!cur||!confirm('ដកឈុត «'+cur.t+'» ចេញពីឃ្លាំងហ្វឹកហាត់?'))return;
      prog('កំពុងដកចេញ…');
      await deleteDoc(doc(db,'publicQuizzes',cur.id)).catch(()=>{});
      BM.cache[BM.k].q=BM.cache[BM.k].q.filter(x=>x.id!=cur.id);
      BM.idx=await rebuildPrIndex(true,BM.cls);endProg();
      paint();toast('បានដកឈុតចេញពីឃ្លាំង ✓');return;
    }
    if(act=='renf'){
      const cur=(BM.cache[BM.k]?.f||[]).find(x=>x.id==v);if(!cur)return;
      const nn=dname(prompt('ឈ្មោះថ្មីនៃតារាងរូបមន្ត',cur.t));if(!nn||nn==cur.t)return;
      cur.t=nn;
      await fsSetDoc(doc(db,'publicFormulas',cur.id),{k:cur.k,cls:cur.cls||BM.cls,t:nn,d:cur.d||today(),by:cur.by||'Admin',n:cur.items.length,j:JSON.stringify(cur.items),ts:Date.now()});
      paint();toast('បានប្តូរឈ្មោះរូបមន្ត ✓');return;
    }
    if(act=='delf'){
      const cur=(BM.cache[BM.k]?.f||[]).find(x=>x.id==v);if(!cur||!confirm('ដករូបមន្ត «'+cur.t+'» ចេញពីឃ្លាំងហ្វឹកហាត់?'))return;
      prog('កំពុងដកចេញ…');
      await deleteDoc(doc(db,'publicFormulas',cur.id)).catch(()=>{});
      BM.cache[BM.k].f=BM.cache[BM.k].f.filter(x=>x.id!=cur.id);
      BM.idx=await rebuildPrIndex(true,BM.cls);endProg();
      paint();toast('បានដករូបមន្តចេញពីឃ្លាំង ✓');return;
    }
  };

  paint();
  try{
    BM.idx=await fetchPrIndex(false,BM.cls);
    if(BM.step=='sub'&&BM.k)await loadSub(BM.k,false);
  }catch(e){}
  if($('#bm-m'))paint();
}

// ---------- LOGGED-IN USER PRACTICE HUB (LAZY SUBJECT LOAD · LESSON FILTER · UNSEEN-FIRST + PROGRESS · HINTS) ----------
let GQS=null,GQTMR=null;
const stopGqTmr=()=>{if(GQTMR){clearInterval(GQTMR);GQTMR=null}};
const gqLockKey=id=>'gq_locks:'+(U?.uid||'guest')+':'+id;
const gqLoadLocks=id=>{try{return JSON.parse(localStorage.getItem(gqLockKey(id))||'{}')||{}}catch(e){return{}}};
const gqSaveLocks=(id,o)=>{try{localStorage.setItem(gqLockKey(id),JSON.stringify(o||{}))}catch(e){}};
function gqClose(){
  stopGqTmr();
  const o=$('#gqv');if(o)o.remove();
  GQS=null;
  try{if(location.search.includes('practice=')||location.search.includes('p=')||location.search.includes('gq='))history.replaceState(null,'',location.pathname+location.hash)}catch(e){}
  $('#auth').classList.toggle('hide',!!U);
  $('#app').classList.toggle('hide',!U);
  if(U&&view=='dash')dash();
}
function gqMineTxt(q,rec){
  if(!rec)return '—';
  if(q.ty=='match')return Array.isArray(rec.mine)?rec.mine.map((p,i)=>(i+1)+'→'+(KL[p]||'—')).join(', '):'—';
  if(q.ty=='fill'||q.ty=='short')return String(rec.mine||'—');
  return (q.options||[])[rec.mine]??'—';
}
function gqMaxLockedRem(){
  if(!GQS)return 0;
  let mx=0;
  for(const r of (GQS.rec||[])){
    if(r&&!r.ok&&r.unlockAt){const left=r.unlockAt-Date.now();if(left>mx)mx=left}
  }
  return Math.max(0,mx);
}
function gqPrintResult(onlyWrong){
  if(!GQS||!GQS.set)return;
  const lockedRem=gqMaxLockedRem();
  if(lockedRem>0)return toast('សូមរង់ចាំ '+fmtCd(lockedRem)+' ទៀតឱ្យដំណោះស្រាយដោះសោអស់សិន ទើបអាចរក្សាទុក PDF មានចម្លើយបាន');
  const set=GQS.set,L=set.qs||[],rec=GQS.rec||[],s=subj(set.k)||['math','គណិតវិទ្យា','Math'];
  const score=rec.filter(r=>r&&r.ok).length,pct=L.length?Math.round(score/L.length*100):0;
  const rows=L.map((q,i)=>({q,i,r:rec[i]})).filter(x=>!onlyWrong||!(x.r&&x.r.ok));
  const itemsHtml=rows.map(({q,i,r})=>{
    const ok=!!(r&&r.ok),mine=gqMineTxt(q,r),ans=qAns(q);
    return `<div style="border:1px solid ${ok?'#86efac':'#fca5a5'};border-left:5px solid ${ok?'#10b981':'#ef4444'};border-radius:10px;padding:10px 14px;margin:10px 0;background:${ok?'#f0fdf4':'#fef2f2'};break-inside:avoid">
      <div style="font-weight:700;color:#0f172a;margin-bottom:4px">សំណួរទី ${i+1}. ${ok?'✓ ត្រឹមត្រូវ':'✗ មិនត្រឹមត្រូវ'}</div>
      <div class="md">${md(String(q.q||'').replace(/\n/g,'  \n'))}</div>
      <p style="margin:5px 0 2px;font-size:13px;color:${ok?'#065f46':'#b91c1c'}"><b>ចម្លើយរបស់អ្នក៖</b> ${esc(fixTex(mine))}</p>
      <div style="margin:4px 0;font-size:13.5px;color:#065f46"><b>✓ ចម្លើយត្រឹមត្រូវ៖</b><div class="md">${md(String(ans||'').replace(/\n/g,'  \n'))}</div></div>
      ${q.why?`<div style="margin-top:6px;padding:6px 10px;border-left:3px solid #2563eb;background:#eff6ff;border-radius:6px;font-size:13px"><b>💡 មូលហេតុ និងការពន្យល់៖</b><div class="md leading-relaxed">${md(q.why)}</div></div>`:''}
    </div>`;
  }).join('')||'<p style="color:#059669;font-weight:700">🎉 ល្អឥតខ្ចោះ! អ្នកឆ្លើយត្រូវទាំងអស់ គ្មានកំហុសទេ!</p>';
  const summary=`<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:12px;background:#eff6ff;border:1.5px solid #93c5fd;margin-bottom:14px">
    <div><div style="font-size:13px;color:#1e40af;font-weight:700">${esc(s[1])} · ${esc(ME.profile?.name||'NGS-HUB')}</div><div style="font-size:12px;color:#475569">${esc(set.t)}</div></div>
    <div style="text-align:right"><div style="font-size:24px;font-weight:800;color:#1d4ed8">${score}/${L.length}</div><div style="font-size:12px;color:#475569">${pct}%</div></div>
  </div>`;
  printDoc((onlyWrong?'កំហុស និងការពន្យល់ · ':'លទ្ធផលលំហាត់ · ')+set.t,summary+itemsHtml);
}
async function openPracticeHub(directSet=null){
  stopGqTmr();
  let o=$('#gqv');if(o)o.remove();
  o=document.createElement('div');o.id='gqv';o.className='ovbg';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML=`<div class="wtop"><img src="logo.png" alt="" class="w-8 h-8 object-contain shrink-0"><div class="min-w-0 flex-1"><b class="block text-sm truncate">NGS-HUB · ហ្វឹកហាត់</b><span class="text-[11px] text-slate-400">កំពុងផ្ទុកមុខវិជ្ជាទាំង ៩…</span></div></div><div class="gwb"><div class="gwi text-center py-16"><p class="text-sm text-slate-400 animate-pulse">កំពុងផ្ទុកហ្វឹកហាត់…</p></div></div>`;
  document.body.appendChild(o);
  $('#auth').classList.add('hide');$('#app').classList.add('hide');

  const initPrCls='ALL';
  GQS={
    direct:!!directSet,step:'hub',cls:initPrCls,idx:getPrIdx(initPrCls),idxErr:'',cache:{},loadingSub:'',subK:directSet?.k||'',subTab:'q',
    lessonIds:[],mixCfg:{},
    multiSel:{},multiAmt:{},multiCats:[],multiBusy:false,
    formItem:null,set:null,baseQs:[],i:0,s:0,done:false,pk:null,mp:[],ok:null,hadWrong:false,unlockAt:0,solOpen:false,shSub:false,shRev:false,hOpen:false,hBusy:false,rec:[],wrongIdxs:[],redoMode:false,redoPos:0,redoFixed:0,filt:'wrong',locks:{},savedScore:false,t0:0
  };

  const loadHubIdx=async(force)=>{
    GQS.idxErr='';
    try{GQS.idx=await fetchPrIndex(!!force,GQS.cls)}
    catch(e){GQS.idxErr=e?.code||e?.message||'error'}
  };
  const ensureSubjData=async(k,force,quiet=false,qOnly=false)=>{
    const hit=GQS.cache[k];
    if(!force&&hit&&!hit.err&&(qOnly||hit.hasF))return hit;
    if(!quiet){GQS.loadingSub=k;paint()}
    try{
      GQS.cache[k]=await fetchSubjectBank(k,GQS.cls,qOnly);
    }catch(e){
      // One automatic retry before giving up; do not permanently poison cache with empty error on quiet loads
      try{
        await new Promise(r=>setTimeout(r,350));
        GQS.cache[k]=await fetchSubjectBank(k,GQS.cls,qOnly);
      }catch(e2){
        const errObj={q:[],f:[],hasF:false,err:e2?.code||e2?.message||'error'};
        if(!quiet)GQS.cache[k]=errObj;
        else return errObj;
      }
    }
    if(!quiet)GQS.loadingSub='';
    return GQS.cache[k];
  };

  const lessonKeyOf=ids=>Array.isArray(ids)&&ids.length?[...ids].sort().join(','):'all';
  const getSubjectPool=(k,lessonIds=[])=>{
    const seen=new Set(),byCat={qcm:[],q:[],ex:[],fill:[],match:[],tf:[]},all=[];
    const pickSet=Array.isArray(lessonIds)&&lessonIds.length?new Set(lessonIds):null;
    const sets=(GQS.cache[k]?.q||[]).filter(x=>!pickSet||pickSet.has(x.id));
    for(const set of sets){
      for(const q of set.qs){
        const h=qHash(q);
        if(!h||seen.has(h))continue;
        seen.add(h);
        const item={...q,k,_h:h};
        all.push(item);
        const cat=qCatOf(q,k);
        if(byCat[cat])byCat[cat].push(item);
      }
    }
    return {byCat,all};
  };
  // Practice amounts automatically default to the MAXIMUM available!
  const initMixCfg=(k,lessonIds=[])=>{
    const {byCat,all}=getSubjectPool(k,lessonIds),sci=SCI.has(k),mk=k+'|'+lessonKeyOf(lessonIds),cur=GQS.mixCfg[mk]||{};
    const next={};
    for(const c of PR_CATS){
      if(!sci&&c.id=='ex')continue;
      const avail=byCat[c.id].length;
      if(avail>0){
        const prev=cur[c.id];
        next[c.id]=prev!==undefined?Math.min(avail,Math.max(0,prev)):avail;
      }
    }
    GQS.mixCfg[mk]=next;
    return {byCat,all,cfg:next,mk};
  };

  // Always auto-shuffle & prioritize unseen questions automatically
  const pickSmart=(pool,cnt,seenSet)=>{
    if(cnt<=0||!pool.length)return [];
    const unseen=[],seen=[];
    for(const q of pool)(seenSet.has(q._h||qHash(q))?seen:unseen).push(q);
    const out=shuf(unseen).slice(0,cnt);
    if(out.length<cnt)out.push(...shuf(seen).slice(0,cnt-out.length));
    return out;
  };

  const shuffleGuestQs=()=>shufFresh(GQS.baseQs).map(shufQ);
  const saveLock=(idx,until)=>{if(!GQS.set)return;GQS.locks[idx]=until;gqSaveLocks(GQS.set.id,GQS.locks)};
  const curQIdx=()=>{const st=GQS;return st.redoMode?(Number.isInteger(st.wrongIdxs?.[st.redoPos])?st.wrongIdxs[st.redoPos]:-1):st.i};
  const curQ=()=>{const idx=curQIdx();return idx>=0?(GQS.set?.qs?.[idx]||null):null};
  const resetRedoState=()=>{GQS.wrongIdxs=[];GQS.redoMode=false;GQS.redoPos=0;GQS.redoFixed=0};
  const resetQState=()=>{GQS.done=false;GQS.pk=null;GQS.mp=[];GQS.ok=null;GQS.fb='';GQS.man=false;GQS.aiBusy=false;GQS.hadWrong=false;GQS.unlockAt=0;GQS.solOpen=false;GQS.fillRev=false;GQS.shSub=false;GQS.shRev=false;GQS.hOpen=false;GQS.hBusy=false};

  // Start or Continue a sheet right at Q(done+1)/total (e.g. 17/50 done -> starts at 18/50, NEVER repeating those 17!)
  const launchSetSession=(item,baseQs,forceRestart=false)=>{
    const k=item.k;
    if(forceRestart)prResetSetProgress(k,item.id);
    const p=prProgGet(k),stObj=p.sets?.[item.id]||null,doneMap=stObj?.done||{};
    const explicitReset=!!stObj?.resetAt,seenSet=seenSetOf(k);
    const doneQs=[],remQs=[];
    for(const qq of baseQs){
      const h=qq._h||qHash(qq);
      const isDone=Object.prototype.hasOwnProperty.call(doneMap,h)||(!explicitReset&&seenSet.has(h));
      if(isDone)doneQs.push(qq);else remQs.push(qq);
    }
    if(!remQs.length){
      prResetSetProgress(k,item.id);
      const qs=item.moeys?baseQs.map(shufQ):shufFresh(baseQs).map(shufQ);
      GQS.baseQs=baseQs;GQS.set={...item,qs};GQS.locks=gqLoadLocks(item.id);
      GQS.step='play';GQS.i=0;GQS.s=0;GQS.rec=[];FX_COMBO=0;GQS.savedScore=false;GQS.confDone=false;GQS.t0=Date.now();resetRedoState();resetQState();
      return {resumed:false,startAt:1};
    }
    const shufRem=item.moeys?remQs.map(shufQ):shufFresh(remQs).map(shufQ);
    const qs=[...doneQs,...shufRem];
    const rec=[];let score=0;
    doneQs.forEach((qq,idx)=>{
      const h=qq._h||qHash(qq);
      const ok=Object.prototype.hasOwnProperty.call(doneMap,h)?doneMap[h]===1:true;
      if(ok)score++;
      rec[idx]={ok,mine:ok?'✓':'✗'};
    });
    GQS.baseQs=baseQs;GQS.set={...item,qs};GQS.locks=gqLoadLocks(item.id);
    GQS.step='play';GQS.i=doneQs.length;GQS.s=score;GQS.rec=rec;FX_COMBO=0;GQS.savedScore=false;GQS.confDone=false;GQS.t0=Date.now();resetRedoState();resetQState();
    return {resumed:doneQs.length>0,startAt:doneQs.length+1};
  };

  // Reconstruct & resume saved Multi-Subject Test across devices (fresh cloud sync + quiz-only load + safe error handling)
  const resumeMultiCloud=async()=>{
    GQS.multiBusy=true;paint();
    try{
      await prCloudSync(true);
      const ms=prMultiLoad();
      if(!ms||!Array.isArray(ms.items)||!ms.items.length){GQS.multiBusy=false;return 'empty'}
      const pairs=ms.items.map(splitMultiItem).filter(([sk,h])=>subj(sk)&&h);
      const subKeys=[...new Set(pairs.map(x=>x[0]))];
      if(!subKeys.length){GQS.multiBusy=false;return 'empty'}
      await Promise.all(subKeys.map(k=>ensureSubjData(k,false,true,true)));
      const mapByKH={};
      for(const k of subKeys){
        const {all}=getSubjectPool(k,[]);
        all.forEach(qq=>{mapByKH[k+':'+(qq._h||qHash(qq))]=qq});
      }
      if(!Object.keys(mapByKH).length){GQS.multiBusy=false;return 'net'}
      const doneMap=ms.done||{};
      const doneQs=[],remQs=[];
      for(const [sk,h] of pairs){
        const mk=sk+':'+h,qq=mapByKH[mk];
        if(!qq)continue;
        if(Object.prototype.hasOwnProperty.call(doneMap,mk))doneQs.push(qq);
        else remQs.push(qq);
      }
      GQS.multiBusy=false;
      if(!doneQs.length&&!remQs.length)return 'net';
      if(!remQs.length){prMultiWrite(null);paint();return 'done'}
      const qs=[...doneQs,...shufFresh(remQs).map(shufQ)];
      const rec=[];let score=0;
      doneQs.forEach((qq,idx)=>{
        const mk=qq.k+':'+(qq._h||qHash(qq)),ok=doneMap[mk]===1;
        if(ok)score++;
        rec[idx]={ok,mine:ok?'✓':'✗'};
      });
      GQS.baseQs=qs.map((qq,idx)=>({...qq,_oi:idx}));
      GQS.set={id:'multi_test',k:subKeys[0],t:ms.t||'តេស្តចម្រុះ',d:today(),qs,isMulti:true};
      GQS.locks=gqLoadLocks('multi_test');
      GQS.step='play';GQS.i=doneQs.length;GQS.s=score;GQS.rec=rec;FX_COMBO=0;GQS.savedScore=false;GQS.confDone=false;GQS.t0=Date.now();resetRedoState();resetQState();
      return 'ok';
    }catch(e){
      GQS.multiBusy=false;return 'net';
    }
  };

  const savePracticeScore=()=>{
    const st=GQS;if(!st||!st.set||st.savedScore)return;
    st.savedScore=true;
    if(st.set.isMulti)prMultiWrite(null);
    else if(st.set.id&&!String(st.set.id).startsWith('mix_'))prResetSetProgress(st.set.k,st.set.id);
    const L=st.set.qs||[],mins=st.t0?Math.max(1,Math.round((Date.now()-st.t0)/60000)):1;
    if(st.set.isMulti){
      const byK={};
      L.forEach((q,i)=>{
        const sk=subj(q.k)?q.k:'';if(!sk)return;
        const o=byK[sk]=byK[sk]||{s:0,n:0};
        o.n++;if(st.rec[i]?.ok)o.s++;
      });
      const keys=Object.keys(byK);
      keys.forEach(sk=>{
        const {s,n}=byK[sk],entry={s,n,d:today(),t:String(st.set.t||'Multi-Subject').slice(0,40)};
        if(U){
          const d=sd(sk);
          d.scores=[...(d.scores||[]),entry].slice(-20);
          d.log=d.log||{};d.log[today()]=(d.log[today()]||0)+Math.max(1,Math.round(mins/Math.max(1,keys.length)));
          save(sk);
        }else gScoreSave(sk,entry);
      });
      if(U)syncPub();
      return;
    }
    const k=st.set.k,n=L.length,entry={s:st.s,n,d:today(),t:String(st.set.t||'Practice').slice(0,40)};
    if(U){
      const d=sd(k);
      d.scores=[...(d.scores||[]),entry].slice(-20);
      d.log=d.log||{};d.log[today()]=(d.log[today()]||0)+mins;
      save(k);syncPub();
    }else{
      gScoreSave(k,entry);
    }
  };

  const startTimer=()=>{
    stopGqTmr();
    GQTMR=setInterval(()=>{
      if(!GQS||!$('#gqv')){stopGqTmr();return}
      const st=GQS;
      if(st.step=='play'){
        const until=st.unlockAt||0,left=Math.max(0,until-Date.now());
        if(left<=0){stopGqTmr();paint();return}
        const txt=fmtCd(left);
        o.querySelectorAll('.sol-cd').forEach(el=>el.textContent=txt);
      }else if(st.step=='done'){
        let any=false,justUnlocked=false;
        o.querySelectorAll('[data-cd-until]').forEach(el=>{
          const left=Math.max(0,(+el.dataset.cdUntil||0)-Date.now());
          if(left<=0)justUnlocked=true;
          else{any=true;el.textContent=fmtCd(left)}
        });
        if(justUnlocked){stopGqTmr();paint();return}
        if(!any)stopGqTmr();
      }else stopGqTmr();
    },500);
  };

  const paint=()=>{
    stopGqTmr();
    const st=GQS,en=uiLang()=='en',adm=canManageCls(st.cls);
    const isPlaying=st.step=='intro'||st.step=='play'||st.step=='done';
    const activeQ=curQ();
    const curSubKey=isPlaying?(st.set?.isMulti?(activeQ?.k||S[0][0]):st.set?.k):st.subK;
    const sj=subj(curSubKey)||S[0];
    let topTitle=en?'NGS-HUB · Practice Room':'NGS-HUB · ហ្វឹកហាត់';
    let topSub=(en?'All Classes · All 9 Subjects':'គ្រប់ថ្នាក់ · មុខវិជ្ជាទាំង ៩');
    let pct=0,backAct='';
    if(st.step=='multi'){
      topTitle=en?'Multi-Subject Custom Test':'តេស្តចម្រុះច្រើនមុខវិជ្ជា';
      topSub=en?'Select subjects to practise together':'ជ្រើសមុខវិជ្ជាច្រើនដើម្បីហាត់ចូលគ្នា';
      backAct='tohub';
    }else if(st.step=='subj'){
      topTitle=en?sj[2]:sj[1];
      topSub=en?'Question Bank · Pick lessons & types':'ឃ្លាំងសំណួរ · ជ្រើសមេរៀន និងប្រភេទ';
      backAct='tohub';
    }else if(st.step=='form'){
      topTitle=st.formItem?.t||(en?'Formulas':'រូបមន្ត');
      topSub=(en?sj[2]:sj[1])+' · '+(en?'Formulas':'រូបមន្ត');
      backAct='tosub';
    }else if(isPlaying&&st.set){
      const L=st.set.qs,qi=curQIdx();
      topTitle=st.set.t;
      pct=st.step=='done'?100:st.step=='play'?(st.redoMode?Math.round(st.redoPos/Math.max(1,st.wrongIdxs.length)*100):Math.round(st.i/L.length*100)):0;
      topSub=st.step=='play'
        ?(st.redoMode
          ?`🔁 ${en?'Redo wrong':'ធ្វើឡើងវិញ'} ${st.redoPos+1}/${st.wrongIdxs.length} · ${en?'Q':'សំណួរទី '}${qi+1}`
          :`${en?'Question':'សំណួរទី'} ${st.i+1}/${L.length} · ${en?'Score':'ពិន្ទុ'} ${st.s}`)
        :st.step=='done'
          ?`${en?'Finished':'បានបញ្ចប់'} · ${st.s}/${L.length}`
          :`${st.set.isMulti?(en?'Multi-Subject':'ចម្រុះមុខវិជ្ជា'):(en?sj[2]:sj[1])} · ${L.length} ${en?'items':'ចំណុច'}`;
      backAct=st.direct?'exit':(st.set.isMulti?'tomulti':'tosub');
    }

    o.innerHTML=`<div class="wtop">
      ${backAct?`<button data-ga="${backAct}" class="wib" title="${en?'Back':'ត្រឡប់'}" aria-label="ត្រឡប់"><i class="fa-solid fa-arrow-left"></i></button>`:'<img src="logo.png" alt="" class="w-8 h-8 object-contain shrink-0">'}
      <div class="min-w-0 flex-1"><b class="block text-sm truncate">${esc(topTitle)}</b><span class="text-[11px] text-slate-400 block truncate">${esc(topSub)}</span></div>
      ${adm&&(st.step=='hub'||st.step=='subj')?`<button data-ga="adm" class="wib" title="គ្រប់គ្រងឃ្លាំងសំណួរ (Admin)" aria-label="Manage Bank"><i class="fa-solid fa-database text-amber-400"></i></button>`:''}
      ${st.step=='hub'||st.step=='subj'?`<button data-ga="ref" class="wib" title="${en?'Refresh':'ផ្ទុកឡើងវិញ'}" aria-label="Refresh"><i class="fa-solid fa-rotate text-sky-400"></i></button>`:''}
      ${st.step=='play'&&st.set?`<button data-ga="restartplay" class="wib" title="${en?'Restart from Question 1':'ចាប់ផ្តើមពីសំណួរទី ១ ឡើងវិញ'}" aria-label="Restart"><i class="fa-solid fa-rotate-left text-amber-400"></i></button>`:''}
      ${st.step=='form'?`<button data-ga="fpdf" class="wib" title="PDF" aria-label="PDF"><i class="fa-solid fa-file-pdf text-amber-400"></i></button>`:''}
      ${isPlaying?`<button data-ga="${st.step=='done'?'pdfk':'pdfb'}" class="wib" title="${st.step=='done'?'រក្សាទុកលំហាត់ + ចម្លើយ (PDF)':'រក្សាទុកលំហាត់ទទេ (PDF)'}" aria-label="PDF"><i class="fa-solid fa-file-pdf text-amber-400"></i></button>`:''}
      <button data-ga="thm" class="wib" title="ពន្លឺ / ងងឹត" aria-label="Theme"><i data-themeicon class="fa-solid ${themeLight(themeMode())?'fa-moon':'fa-sun'}"></i></button>
      ${U?`<button data-ga="exit" class="wib" title="${en?'Back to NGS-HUB':'ត្រឡប់ទៅ NGS-HUB'}" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button>`:`<button data-ga="exit" class="btn btn-sec !min-h-[34px] !py-1 !px-2.5 text-xs whitespace-nowrap" title="${en?'Sign in to full app':'ចូលគណនីពេញលេញ'}"><i class="fa-solid fa-right-to-bracket text-sky-400"></i><span>${en?'Sign in':'ចូលគណនី'}</span></button>`}
    </div>
    ${isPlaying?`<div class="wbar"><i style="width:${pct}%"></i></div>`:''}
    <div id="gqv-b" class="gwb"><div class="gwi" id="gqv-i"></div></div>${window.pcalcFabHTML?.()||''}`;
    const box=o.querySelector('#gqv-i');

    // ---- VIEW 1: HUB (ALL 9 SUBJECTS + MULTI-SUBJECT LAUNCHER + CLOUD RESUME BANNER) ----
    if(st.step=='hub'){
      if(st.idxErr){
        const msg=st.idxErr=='permission-denied'?'⚠ ផ្នែកហ្វឹកហាត់ត្រូវការឱ្យ Admin ដាក់ក្បួន firestore.rules ថ្មី (practiceIndex & publicQuizzes) ក្នុង Firebase Console ជាមុនសិន។':'មិនអាចផ្ទុកផ្នែកហ្វឹកហាត់បានទេ ('+esc(st.idxErr)+')។ សូមពិនិត្យអ៊ីនធឺណិត។';
        box.innerHTML=`<div class="glass p-6 max-w-md mx-auto text-center space-y-3 mt-4"><p class="text-3xl">🔒</p><p class="font-bold text-sm">${msg}</p><button data-ga="ref" class="btn text-xs">ព្យាយាមម្តងទៀត</button></div>`;
        return;
      }
      if(!st.idx){box.innerHTML='<p class="text-sm text-slate-400 text-center py-16 animate-pulse">កំពុងផ្ទុកឃ្លាំងសំណួរ…</p>';return}
      const totI=st.idx.totalItems||0,totS=st.idx.totalSets||0,totF=st.idx.totalForms||0;
      const savedMulti=prMultiLoad();
      const msDoneCnt=savedMulti?Object.keys(savedMulti.done||{}).length:0;
      const msTotCnt=savedMulti?(savedMulti.items||[]).length:0;
      const showMultiRes=!!(savedMulti&&msTotCnt>0&&msDoneCnt<msTotCnt);
      box.innerHTML=`<div class="space-y-4">
        <div class="glass p-4 sm:p-5 bg-gradient-to-r from-blue-600/15 via-indigo-600/10 to-transparent space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${U?'bg-emerald-500/20 text-emerald-300':'bg-sky-500/20 text-sky-300'}">👤 ${U?esc(ME.profile?.name||U.email||'សិស្ស'):(en?'Guest · Saved on this device':'ភ្ញៀវ · រក្សាទុកលើឧបករណ៍នេះ')}</span>
            <span class="text-xs font-semibold text-sky-300">📚 ${totI} ${en?'items':'ចំណុច'} (${totS} ${en?'sets':'ឈុត'})${totF?` · ${totF} 📐`:''}</span>
          </div>
          <h2 class="font-extrabold text-lg sm:text-xl leading-snug">${en?'Choose a subject to practise':'ជ្រើសមុខវិជ្ជាណាមួយដើម្បីចាប់ផ្តើមហ្វឹកហាត់'}</h2>
        </div>
        ${showMultiRes?`<div class="glass p-3.5 border border-emerald-400/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-2.5">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold text-emerald-400">⏸ ${en?'Saved Multi-Subject Test':'តេស្តចម្រុះដែលកំពុងហាត់'}</p>
            <p class="text-xs text-slate-300 mt-0.5 truncate">${esc(savedMulti.t)} · ${en?`Next Q${msDoneCnt+1}/${msTotCnt}`:`បន្តសំណួរទី ${msDoneCnt+1}/${msTotCnt}`}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button data-ga="msres" class="btn text-xs !min-h-[34px] !py-1.5 !px-3" ${st.multiBusy?'disabled':''}><i class="fa-solid ${st.multiBusy?'fa-spinner fa-spin':'fa-play'}"></i>${en?'Continue':'បន្តហាត់'}</button>
            <button data-ga="msdrop" class="btn btn-sec text-xs !min-h-[34px] !py-1.5 !px-2.5 text-red-400" title="${en?'Discard':'បោះបង់'}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>`:''}
        ${totI>0?`<button data-ga="tomulti" class="glass w-full p-3.5 sm:p-4 text-left border border-indigo-400/35 bg-gradient-to-r from-indigo-500/12 via-sky-500/10 to-transparent hover:-translate-y-0.5 transition flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 bg-indigo-500/20 text-indigo-400 border border-indigo-400/35"><i class="fa-solid fa-layer-group text-base"></i></div>
            <div class="min-w-0">
              <p class="font-extrabold text-sm sm:text-base">${en?'Multi-Subject Custom Test':'តេស្តចម្រុះច្រើនមុខវិជ្ជា'}</p>
              <p class="text-xs text-slate-400 mt-0.5">${en?'Pick any subjects together & practise them shuffled':'ជ្រើសមុខវិជ្ជាច្រើនចូលគ្នា ហើយហាត់លំហាត់ចម្រុះដោយស្វ័យប្រវត្តិ'}</p>
            </div>
          </div>
          <i class="fa-solid fa-chevron-right text-sky-400 shrink-0"></i>
        </button>`:''}
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">${S.map(s=>{
          const sb=st.idx.bySubj?.[s[0]]||emptySubjStat(),has=sb.items+sb.forms>0;
          const seenN=seenSetOf(s[0]).size,doneEst=Math.min(sb.items,seenN);
          return `<button data-ga="sub" data-gv="${s[0]}" class="glass p-3.5 text-left hover:-translate-y-0.5 transition group ${has?'':'opacity-70'}">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-2" style="background:${s[4]}26;color:${s[4]};border:1px solid ${s[4]}48"><i class="fa-solid ${s[3]}"></i></div>
            <p class="font-bold text-sm group-hover:text-blue-300 transition truncate">${en?s[2]:s[1]}</p>
            <p class="text-[11px] mt-0.5 ${has?'text-emerald-300 font-semibold':'text-slate-400'}">${sb.items?`${sb.items} ${en?'items':'ចំណុច'} (${sb.sets} ${en?'sets':'ឈុត'})`:(sb.forms?`${sb.forms} ${en?'formulas':'រូបមន្ត'}`:(en?'No sheets yet':'មិនទាន់មាន'))}${sb.items&&sb.forms?` · ${sb.forms} 📐`:''}</p>
            ${sb.items&&doneEst?`<div class="mt-1.5"><div class="h-1 rounded-full bg-slate-700/50 overflow-hidden"><i class="block h-full bg-emerald-400" style="width:${Math.round(doneEst/sb.items*100)}%"></i></div><p class="text-[10px] text-slate-400 mt-0.5">${en?'Practised':'បានហាត់'} ${doneEst}/${sb.items}</p></div>`:''}
          </button>`;
        }).join('')}</div>
      </div>`;
      return;
    }

    // ---- VIEW 1B: MULTI-SUBJECT TEST BUILDER (AUTO-MAX AMOUNT WHEN SELECTED) ----
    if(st.step=='multi'){
      const availS=S.filter(s=>(st.idx?.bySubj?.[s[0]]?.items||0)>0);
      const selKeys=availS.map(s=>s[0]).filter(k=>st.multiSel[k]);
      const allSel=availS.length>0&&selKeys.length===availS.length;
      const totWant=selKeys.reduce((a,k)=>a+Math.max(0,Math.floor(+st.multiAmt[k]||0)),0);
      box.innerHTML=`<div class="space-y-3.5">
        <div class="glass p-4 space-y-3 border border-indigo-400/35">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h3 class="font-extrabold text-base text-sky-300"><i class="fa-solid fa-layer-group mr-1.5"></i>${en?'Multi-Subject Custom Test':'តេស្តចម្រុះច្រើនមុខវិជ្ជា'}</h3>
              <p class="text-xs text-slate-400 mt-0.5">${en?'Tap subjects to select — amounts auto-fill to maximum':'ចុចជ្រើសមុខវិជ្ជា — ចំនួនសំណួរនឹងបំពេញតាមចំនួនអតិបរមាដោយស្វ័យប្រវត្តិ'}</p>
            </div>
            <span id="ms-tot" class="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 whitespace-nowrap">${en?'Total ':'សរុប '}${totWant}</span>
          </div>
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="text-slate-400 font-semibold">${en?`Selected ${selKeys.length}/${availS.length} subjects`:`បានជ្រើស ${selKeys.length}/${availS.length} មុខវិជ្ជា`}</span>
            <button type="button" data-ga="msall" class="text-sky-400 hover:underline font-semibold">${allSel?(en?'Unselect all':'ដកទាំងអស់'):(en?'Select all':'ជ្រើសទាំងអស់')}</button>
          </div>
          <div class="space-y-2">${availS.map(s=>{
            const k=s[0],sb=st.idx.bySubj[k],on=!!st.multiSel[k],amt=+st.multiAmt[k]||0;
            const seenN=seenSetOf(k).size,newEst=Math.max(0,sb.items-Math.min(sb.items,seenN));
            return `<div class="glass-soft p-2.5 sm:p-3 flex items-center justify-between gap-2.5 border ${on?'border-sky-400/55 bg-sky-500/8':'border-transparent'}">
              <button type="button" data-ga="mstog" data-gv="${k}" class="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                <span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-[11px] ${on?'bg-sky-500 text-slate-950 font-bold':'border border-slate-500/60 text-transparent'}">✓</span>
                <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}22;color:${s[4]};border:1px solid ${s[4]}44"><i class="fa-solid ${s[3]} text-xs"></i></span>
                <span class="min-w-0">
                  <span class="block text-sm font-bold truncate">${en?s[2]:s[1]}</span>
                  <span class="block text-[11px] text-slate-400">${en?'avail ':'មាន '}${sb.items}${seenN?` (${en?'new ':'ថ្មី '}${newEst})`:''}</span>
                </span>
              </button>
              ${on?`<div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-ga="msdec" data-gv="${k}" class="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 font-bold text-base flex items-center justify-center" aria-label="ដក">−</button>
                <input data-msx="${k}" type="number" min="0" max="${sb.items}" value="${amt>0?amt:''}" placeholder="0" class="inp text-center font-bold px-1 py-1 text-sm" style="width:3.8rem">
                <button type="button" data-ga="msinc" data-gv="${k}" class="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 font-bold text-base flex items-center justify-center" aria-label="បូក">+</button>
              </div>`:`<button type="button" data-ga="mstog" data-gv="${k}" class="chip text-xs shrink-0">+ ${en?'Add':'ជ្រើស'}</button>`}
            </div>`;
          }).join('')}</div>
          <div class="space-y-1.5 pt-1">
            <p class="text-xs font-semibold text-slate-400">${en?'Question types':'ប្រភេទសំណួរ'}</p>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" data-ga="mscat" data-gv="" class="chip !text-xs !py-1 !px-2.5 ${!st.multiCats.length?'bg-blue-600/30 text-blue-300 border-blue-400/50 font-bold':''}">${en?'All types':'គ្រប់ប្រភេទ'}</button>
              ${PR_CATS.map(c=>{const on=st.multiCats.includes(c.id);return `<button type="button" data-ga="mscat" data-gv="${c.id}" class="chip !text-xs !py-1 !px-2.5 ${on?'bg-blue-600/30 text-blue-300 border-blue-400/50 font-bold':''}">${c.ic} ${en?c.en:c.km}</button>`}).join('')}
            </div>
          </div>
          <button type="button" data-ga="msstart" id="ms-go" class="btn w-full py-2.5" ${totWant<=0||st.multiBusy?'disabled':''}><i class="fa-solid ${st.multiBusy?'fa-spinner fa-spin':'fa-shuffle'}"></i>${st.multiBusy?(en?'Loading questions…':'កំពុងរៀបចំតេស្ត…'):`${en?'Start Multi-Subject Test':'ចាប់ផ្តើមតេស្តចម្រុះ'} (${totWant})`}</button>
        </div>
      </div>`;
      return;
    }

    // ---- VIEW 2: SUBJECT DETAIL (CLOUD PROGRESS + AUTO-MAX CUSTOM MIXER + RESUMABLE SHEETS + FORMULAS) ----
    if(st.step=='subj'){
      const k=st.subK,sci=SCI.has(k);
      if(st.loadingSub==k||!st.cache[k]){
        box.innerHTML=`<div class="text-center py-16 space-y-2"><p class="text-sm text-slate-400 animate-pulse">កំពុងផ្ទុកឃ្លាំងលំហាត់ ${esc(sj[1])}…</p></div>`;
        return;
      }
      if(st.cache[k].err){
        box.innerHTML=`<div class="glass p-6 max-w-md mx-auto text-center space-y-3 mt-4"><p class="text-sm text-amber-300">មិនអាចផ្ទុកលំហាត់បានទេ (${esc(st.cache[k].err)})</p><button data-ga="ref" class="btn text-xs">ព្យាយាមម្តងទៀត</button></div>`;
        return;
      }
      const qList=st.cache[k].q||[],fList=st.cache[k].f||[];
      st.lessonIds=(st.lessonIds||[]).filter(id=>qList.some(x=>x.id==id));
      const {byCat,all,cfg}=initMixCfg(k,st.lessonIds);
      const allFull=getSubjectPool(k,[]).all;
      const seenSet=seenSetOf(k);
      const seenCnt=all.filter(q=>seenSet.has(q._h)).length;
      const progPct=all.length?Math.round(seenCnt/all.length*100):0;
      const availCats=PR_CATS.filter(c=>(sci||c.id!='ex')&&byCat[c.id].length>0);
      const mixTot=availCats.reduce((a,c)=>a+(+cfg[c.id]||0),0);
      const sheetName=sci?(en?'Worksheets':'សន្លឹកលំហាត់'):(en?'Task Sheets':'សន្លឹកកិច្ចការ');
      const emptyMsg=sci?(en?'No exam worksheets approved for this subject yet.':'មិនទាន់មានសន្លឹកលំហាត់ទេ។'):(en?'No task sheets approved for this subject yet.':'មិនទាន់មានសន្លឹកកិច្ចការទេ។');
      if(st.subTab=='f'&&!fList.length)st.subTab='q';

      const progCard=all.length?`<div class="glass-soft p-3.5 space-y-2">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="font-bold text-emerald-300">📊 ${seenCnt}/${all.length} (${progPct}%)</span>
          ${seenCnt?`<button data-ga="rstseen" class="text-[11px] text-amber-300 hover:underline whitespace-nowrap"><i class="fa-solid fa-rotate-left mr-1"></i>${en?'New round':'ចាប់ផ្តើមជុំថ្មី'}</button>`:''}
        </div>
        <div class="h-2 rounded-full bg-slate-700/50 overflow-hidden"><i class="block h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all" style="width:${progPct}%"></i></div>
      </div>`:'';

      const lessonPickerHTML=qList.length>1?`<div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="text-slate-400 font-semibold">${en?'Lessons / Sets':'ជ្រើសមេរៀន / ឈុត'}</span>
          <span class="text-[11px] text-sky-400 font-semibold">${!st.lessonIds.length?(en?`All (${allFull.length})`:`ទាំងអស់ (${allFull.length})`):(en?`${st.lessonIds.length} selected (${all.length})`:`បានជ្រើស ${st.lessonIds.length} (${all.length})`)}</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-ga="lfall" class="chip !text-xs !py-1.5 !px-2.5 ${!st.lessonIds.length?'bg-blue-600/30 text-blue-300 border-blue-400/50 font-bold':''}">📚 ${en?'All lessons':'គ្រប់មេរៀនទាំងអស់'}</button>
          ${qList.map(x=>{
            const on=st.lessonIds.includes(x.id);
            return `<button type="button" data-ga="lftog" data-gv="${x.id}" class="chip !text-xs !py-1.5 !px-2.5 ${on?'bg-blue-600/30 text-blue-300 border-blue-400/50 font-bold':''}">${on?'✓ ':''}${esc(x.t)} (${x.qs.length})</button>`;
          }).join('')}
        </div>
      </div>`:'';

      const mixerHTML=availCats.length?`<div class="glass p-4 space-y-3 border border-sky-400/30">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="font-bold text-sm text-sky-300"><i class="fa-solid fa-sliders mr-1.5"></i>${en?'Custom Practice by Lesson & Type':'ជ្រើសមេរៀន និងចំនួនលំហាត់តាមប្រភេទ'}</h3>
          </div>
          <span id="pr-mtot" class="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 whitespace-nowrap">${en?'Total ':'សរុប '}${mixTot}</span>
        </div>
        ${lessonPickerHTML}
        <div class="space-y-2">${availCats.map(c=>{
          const maxN=byCat[c.id].length,val=+cfg[c.id]||0;
          const uN=byCat[c.id].filter(q=>!seenSet.has(q._h)).length;
          return `<div class="glass-soft p-2.5 flex items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
              <p class="text-sm font-bold">${c.ic} ${en?c.en:c.km} <span class="text-xs font-normal text-slate-400">· ${en?'avail ':'មាន '}${maxN}${seenCnt?` (${en?'new ':'ថ្មី '}${uN})`:''}</span></p>
              <p class="text-[11px] text-slate-400 truncate">${en?c.subEn:c.subKm}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-ga="mdec" data-gv="${c.id}" class="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 font-bold text-base flex items-center justify-center" aria-label="ដក">−</button>
              <input data-pmx="${c.id}" type="number" min="0" max="${maxN}" value="${val>0?val:''}" placeholder="0" class="inp text-center font-bold px-1 py-1 text-sm" style="width:3.8rem">
              <button type="button" data-ga="minc" data-gv="${c.id}" class="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 font-bold text-base flex items-center justify-center" aria-label="បូក">+</button>
            </div>
          </div>`;
        }).join('')}</div>
        <button data-ga="mstart" id="pr-mgo" class="btn w-full py-2.5" ${mixTot<=0?'disabled':''}><i class="fa-solid fa-shuffle"></i>${en?'Start Custom Practice':'ចាប់ផ្តើមហាត់តាមការជ្រើសរើស'} (${mixTot})</button>
      </div>`:'';

      box.innerHTML=`<div class="space-y-3.5">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style="background:${sj[4]}28;color:${sj[4]};border:1px solid ${sj[4]}55"><i class="fa-solid ${sj[3]} text-lg"></i></div>
          <div class="min-w-0">
            <h2 class="font-extrabold text-xl leading-tight truncate">${en?sj[2]:sj[1]}</h2>
            <p class="text-xs text-slate-400">${allFull.length} ${en?'items':'ចំណុច'} · ${qList.length} ${sheetName}${fList.length?` · ${fList.length} ${en?'Formulas':'រូបមន្ត'}`:''}</p>
          </div>
        </div>
        ${fList.length?`<div class="grid grid-cols-2 gap-2">
          <button data-ga="stab" data-gv="q" class="seg ${st.subTab=='q'?'on':''}"><i class="fa-solid ${sci?'fa-file-signature':'fa-clipboard-list'}"></i>${sheetName} (${qList.length})</button>
          <button data-ga="stab" data-gv="f" class="seg ${st.subTab=='f'?'on':''}"><i class="fa-solid fa-compass-drafting"></i>${en?'Formulas':'រូបមន្ត'} (${fList.length})</button>
        </div>`:''}
        ${st.subTab=='f'
          ?`<div class="space-y-2.5">${fList.map(f=>`<div class="glass-soft p-3.5 flex items-center justify-between gap-3">
              <button data-ga="openf" data-gv="${f.id}" class="min-w-0 flex-1 text-left">
                <p class="font-bold text-sm break-words">📐 ${esc(f.t)}</p>
                <p class="text-xs text-slate-400 mt-0.5">${f.items.length} ${en?'formulas':'ផ្នែករូបមន្ត'}${f.d?' · '+esc(f.d):''}</p>
              </button>
              <button data-ga="openf" data-gv="${f.id}" class="btn text-xs whitespace-nowrap"><i class="fa-solid fa-eye"></i>${en?'View':'មើល'}</button>
            </div>`).join('')}</div>`
          :(qList.length
            ?`${progCard}${mixerHTML}
            <div class="space-y-2">
              <p class="text-xs font-bold text-slate-400 px-1 pt-1">📂 ${en?'Or open a full sheet directly':'ឬបើកហាត់តាមឈុតមេរៀនទាំងមូល'} (${qList.length})</p>
              ${qList.map(x=>{
                const ps=prSetStats(k,x.id,x.qs);
                const hasRes=ps.done>0&&ps.done<ps.total;
                const allDone=ps.total>0&&ps.done>=ps.total;
                return `<div class="glass-soft p-3.5 flex items-center justify-between gap-2.5 ${hasRes?'border border-emerald-400/35':''}">
                <button data-ga="openq" data-gv="${x.id}" class="min-w-0 flex-1 text-left">
                  <p class="font-bold text-sm break-words">${esc(x.t)}</p>
                  <p class="text-xs text-sky-300 mt-0.5">${esc(secBadges(x.qs,k))}</p>
                  <p class="text-[11px] text-slate-400 mt-0.5">${x.qs.length} ${en?'items':'ចំណុច'}${ps.done?` · ${en?'Done ':'បានហាត់ '}${ps.done}/${x.qs.length}`:''}${x.d?' · '+esc(x.d):''}</p>
                  ${hasRes?`<p class="text-[11px] font-semibold text-emerald-400 mt-0.5">▶ ${en?`Continue at Q${ps.done+1}/${ps.total}`:`បន្តពីសំណួរទី ${ps.done+1}/${ps.total}`}</p>`:allDone?`<p class="text-[11px] font-semibold text-sky-400 mt-0.5">✓ ${en?'Completed round':'បានហាត់ចប់ជុំហើយ'}</p>`:''}
                </button>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button data-ga="pdfqb" data-gv="${x.id}" class="btn btn-sec px-2.5 text-xs" title="${en?'Download blank PDF':'រក្សាទុកលំហាត់ទទេ (PDF)'}" aria-label="PDF"><i class="fa-solid fa-file-lines text-sky-400"></i></button>
                  <button data-ga="${hasRes?'resq':'openq'}" data-gv="${x.id}" class="btn text-xs whitespace-nowrap"><i class="fa-solid fa-play"></i>${hasRes?(en?'Continue':'បន្តហាត់'):(en?'Start':'ធ្វើ')}</button>
                </div>
              </div>`}).join('')}
            </div>`
            :`<div class="glass-soft p-8 text-center space-y-2"><p class="text-3xl">📭</p><p class="font-bold text-sm text-slate-300">${emptyMsg}</p><p class="text-xs text-slate-400">${en?'Once the Admin approves a worksheet for this subject, it will appear here automatically.':'ពេល Admin អនុម័តលំហាត់ដាក់ចូលមុខវិជ្ជានេះ វានឹងបង្ហាញនៅទីនេះដោយស្វ័យប្រវត្តិ។'}</p></div>`
          )}
      </div>`;
      return;
    }

    // ---- VIEW 2B: FORMULA SHEET READER ----
    if(st.step=='form'&&st.formItem){
      const f=st.formItem;
      box.innerHTML=`<div class="space-y-3" style="--c:${sj[4]}">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="min-w-0">
            <h2 class="font-extrabold text-lg truncate">📐 ${esc(f.t)}</h2>
            <p class="text-xs text-slate-400">${esc(sj[1])} · ${f.items.length} ផ្នែករូបមន្ត</p>
          </div>
          <button data-ga="fpdf" class="btn text-xs"><i class="fa-solid fa-file-pdf"></i>រក្សាទុក PDF</button>
        </div>
        <div class="space-y-3">${f.items.map(({t,b},idx)=>`<div class="glass-soft fcard p-4"><div class="fhead"><div class="flex items-start gap-2.5 min-w-0"><span class="fnum">${String(idx+1).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d])}</span><h4 class="font-bold text-sm fcard-t leading-snug pt-0.5 break-words">${esc(t)}</h4></div></div><div class="md text-sm leading-relaxed">${md(b)}</div></div>`).join('')}</div>
      </div>`;
      rm(box);
      return;
    }

    // ---- VIEW 3: PRACTICE INTRO (CROSS-DEVICE RESUME AT Q(N+1)/TOTAL) ----
    if(st.step=='intro'&&st.set){
      const L=st.baseQs||st.set.qs,ps=prSetStats(st.set.k,st.set.id,L);
      const hasRes=ps.done>0&&ps.done<ps.total;
      box.innerHTML=`<div class="glass p-5 sm:p-6 space-y-4 max-w-lg mx-auto mt-3">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style="background:${sj[4]}26;color:${sj[4]};border:1px solid ${sj[4]}55"><i class="fa-solid ${sj[3]} text-xl"></i></div>
          <div class="min-w-0">
            <span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 mb-1">${U?'✓ រក្សាទុកវឌ្ឍនភាពក្នុងគណនីគ្រប់ឧបករណ៍':'✓ រក្សាទុកវឌ្ឍនភាពលើឧបករណ៍នេះ'}</span>
            <h2 class="font-extrabold text-lg leading-snug break-words">${esc(st.set.t)}</h2>
            <p class="text-xs text-slate-400 mt-0.5">${esc(sj[1])} · ${L.length} ចំណុច · ${esc(secBadges(L,st.set.k))}</p>
          </div>
        </div>
        ${hasRes?`<div class="p-3 rounded-xl bg-emerald-500/12 border border-emerald-400/35 text-xs space-y-1">
          <p class="font-bold text-emerald-400">▶ ${en?`Progress saved: ${ps.done}/${ps.total} done`:`បានហាត់រួច ${ps.done}/${ps.total} សំណួរ`}</p>
          <p class="text-slate-300">${en?`Next question will start at ${ps.done+1}/${ps.total} (no repeated questions)`:`ពេលចុចបន្ត នឹងចាប់ផ្តើមពីសំណួរទី ${ps.done+1}/${ps.total} ដោយមិនចេញសំណួរដដែលវិញទេ`}</p>
        </div>`:''}
        <div class="glass-soft p-3 text-xs text-slate-300 space-y-1">
          <p>🔀 លំដាប់លំហាត់ និងជម្រើស QCM ត្រូវបាន Random ស្វ័យប្រវត្តិរាល់ដង</p>
          <p>💡 មានគន្លឹះ (Hint) ជួយណែនាំរបៀបធ្វើតាមលំហាត់នីមួយៗ</p>
          <p>✅ ធ្វើត្រូវ ឬខុស អាចបន្តទៅសំណួរបន្ទាប់បានភ្លាម · 🔁 ចប់ឈុតនឹងចេញសំណួរដែលខុសឱ្យធ្វើឡើងវិញ (បើនៅតែខុស រង់ចាំ ១ នាទី ៣០ វិនាទី ទើបមើលដំណោះស្រាយបាន)</p>
          <p>☁️ វឌ្ឍនភាពរក្សាទុកក្នុងគណនីស្វ័យប្រវត្តិគ្រប់ឧបករណ៍</p>
        </div>
        ${hasRes
          ?`<button data-ga="resume" class="btn w-full py-3 text-base"><i class="fa-solid fa-play"></i>${en?`Continue (${ps.done+1}/${ps.total})`:`បន្តហាត់ពីសំណួរទី ${ps.done+1}/${ps.total}`}</button>
            <button data-ga="start" class="btn btn-sec w-full text-xs"><i class="fa-solid fa-rotate-left text-amber-400"></i>${en?'Start over (1/'+ps.total+')':'ចាប់ផ្តើមពីសំណួរទី ១ ឡើងវិញ'}</button>`
          :`<button data-ga="start" class="btn w-full py-3 text-base"><i class="fa-solid fa-play"></i>ចាប់ផ្តើមធ្វើលំហាត់ឥឡូវនេះ</button>`}
        <button data-ga="pdfb" class="btn btn-sec w-full text-xs"><i class="fa-solid fa-file-lines text-sky-400"></i>រក្សាទុកសន្លឹកលំហាត់ទទេ (PDF)</button>
      </div>`;
      return;
    }

    // ---- VIEW 4: PRACTICE PLAY (WITH BOTTOM EXERCISE-SPECIFIC HINT CARD) ----
    if(st.step=='play'&&st.set){
      const L=st.set.qs,qi=curQIdx(),q=L[qi];if(!q)return;const ty=q.ty;
      const qSubK=subj(q.k)?q.k:st.set.k,qSj=subj(qSubK)||sj;
      const rem=(!st.ok&&st.redoMode&&st.unlockAt)?Math.max(0,st.unlockAt-Date.now()):0;
      const showSol=!!st.ok||!!st.solOpen;
      let body='',needTimer=false;
      if(ty=='fill'){
        body=`<input id="gqa" class="inp mt-3" placeholder="វាយចម្លើយរបស់អ្នក…" autocomplete="off" ${st.done||st.fillRev||st.aiBusy?'disabled':''} value="${esc(st.pk||'')}">`;
        if(st.aiBusy){
          body+=`<button disabled class="btn w-full mt-2.5 opacity-80"><i class="fa-solid fa-spinner fa-spin"></i>AI កំពុងពិនិត្យអត្ថន័យចម្លើយ…</button>`;
        }else if(st.fillRev&&!st.done){
          body+=`<div class="glass-soft p-3.5 mt-3 space-y-2 border border-emerald-400/40">
            <p class="text-xs font-bold text-emerald-300">✓ ចម្លើយគំរូ៖</p>
            <div class="md text-sm font-semibold">${md(String(q.ans||'').replace(/\n/g,'  \n'))}</div>
            ${q.alt?.length?`<p class="text-[11px] text-slate-400">ចម្លើយផ្សេងទៀត៖ ${esc(q.alt.join(' · '))}</p>`:''}
            ${q.why?`<div class="text-xs text-amber-300 pt-1.5 border-t border-slate-700/40"><p class="font-bold mb-0.5">💡 មូលហេតុ និងការពន្យល់៖</p><div class="md">${md(q.why)}</div></div>`:''}
          </div>
          <p class="text-xs text-slate-400 text-center mt-3 mb-1.5">ប្រៀបធៀបអត្ថន័យចម្លើយរបស់អ្នក (មិនបាច់ដូចអក្សរ ១០០% ទេ ឱ្យតែត្រូវន័យ)៖</p>
          <div class="grid grid-cols-2 gap-2.5">
            <button data-ga="shmk" data-gv="1" class="btn text-xs sm:text-sm" style="background:#059669"><i class="fa-solid fa-check"></i>ចម្លើយខ្ញុំត្រូវដែរ</button>
            <button data-ga="shmk" data-gv="0" class="btn text-xs sm:text-sm" style="background:#dc2626"><i class="fa-solid fa-xmark"></i>ខ្ញុំធ្វើខុស</button>
          </div>`;
        }else if(!st.done){
          body+=`<button data-ga="fill" class="btn w-full mt-2.5"><i class="fa-solid fa-check"></i>ពិនិត្យចម្លើយ</button>`;
        }
      }else if(ty=='match'){
        if(!q.sh||q.sh.length!=q.pairs.length){const n=q.pairs.length;let ord;do{ord=shuf([...Array(n).keys()])}while(n>1&&ord.every((v,j)=>v==j));q.sh=ord}
        if(!Array.isArray(st.mp)||st.mp.length!=q.pairs.length)st.mp=Array(q.pairs.length).fill(null);
        body=`<div class="rounded-xl p-3 mt-3 mb-3 bg-black/10 text-sm space-y-1.5 border border-slate-700/35">${q.sh.map((j,x)=>`<p class="leading-relaxed"><b class="text-sky-400 mr-1">${KL[x]}.</b> ${esc(fixTex(q.pairs[j][1]))}</p>`).join('')}</div>
        <div class="space-y-2 mb-3">${q.pairs.map((p,idx)=>{
          const chosen=st.done&&Array.isArray(st.pk)?st.pk[idx]:st.mp[idx];
          const hasPick=chosen!==null&&chosen!==undefined&&chosen!=='';
          const ok=st.done&&hasPick&&q.sh[+chosen]==idx;
          const rowCls=st.done?(ok?' ok':' bad'):'';
          const pills=q.sh.map((_,x)=>{
            const sel=hasPick&&+chosen===x;
            const pCls=st.done?(sel?(ok?' ok':' bad'):(showSol&&q.sh[x]==idx?' ok':'')):(sel?' on':'');
            return `<button type="button" data-ga="mpick" data-gv="${idx}|${x}" class="mpill${pCls}" ${st.done?'disabled':''}>${KL[x]}</button>`;
          }).join('');
          return `<div class="mrow${rowCls}" data-mr="${idx}"><span class="flex-1 min-w-[140px] text-sm leading-relaxed break-words"><b>${idx+1}.</b> ${esc(fixTex(p[0]))}</span><div class="mpills">${pills}${st.done&&!ok&&showSol?`<span class="text-xs font-bold text-emerald-400 ml-1 whitespace-nowrap">✓ ${KL[q.sh.indexOf(idx)]}</span>`:''}</div></div>`;
        }).join('')}</div><p id="gqm-err" class="hide text-xs font-semibold text-amber-400 mb-2 text-center"></p>`+(st.done?'':'<button type="button" data-ga="match" class="btn w-full">ពិនិត្យចម្លើយ</button>');
      }else if(ty=='short'){
        body=`<textarea id="gqa" rows="3" class="inp mt-3" placeholder="សរសេរចម្លើយរបស់អ្នកនៅទីនេះ…" ${st.shRev||st.done||st.aiBusy?'disabled':''}>${esc(st.pk||'')}</textarea>`;
        if(st.aiBusy){
          body+=`<button disabled class="btn w-full mt-2.5 opacity-80"><i class="fa-solid fa-spinner fa-spin"></i>AI កំពុងពិនិត្យអត្ថន័យចម្លើយ…</button>`;
        }else if(!st.shRev&&!st.done){
          body+=`<button data-ga="shsub" class="btn w-full mt-2.5"><i class="fa-solid fa-paper-plane"></i>ផ្ញើចម្លើយ (Submit)</button>`;
        }else if(st.shRev&&!st.done){
          body+=`<div class="glass-soft p-3.5 mt-3 space-y-2 border border-emerald-400/40">
            <p class="text-xs font-bold text-emerald-300">✓ ដំណោះស្រាយគំរូ៖</p>
            <div class="md text-sm">${md(String(q.ans||'').replace(/\n/g,'  \n'))}</div>
            ${q.why?`<div class="text-xs text-amber-300 pt-1.5 border-t border-slate-700/40"><p class="font-bold mb-0.5">💡 មូលហេតុ និងការពន្យល់៖</p><div class="md">${md(q.why)}</div></div>`:''}
          </div>
          <p class="text-xs text-slate-400 text-center mt-3 mb-1.5">ប្រៀបធៀបអត្ថន័យចម្លើយរបស់អ្នក (មិនបាច់ដូចពាក្យ ១០០% ទេ ឱ្យតែត្រូវន័យ)៖</p>
          <div class="grid grid-cols-2 gap-2.5">
            <button data-ga="shmk" data-gv="1" class="btn" style="background:#059669"><i class="fa-solid fa-check"></i>ខ្ញុំធ្វើត្រូវ</button>
            <button data-ga="shmk" data-gv="0" class="btn" style="background:#dc2626"><i class="fa-solid fa-xmark"></i>ខ្ញុំធ្វើខុស</button>
          </div>`;
        }
      }else{
        const a=+q.answer;
        body=`<div class="space-y-2.5 mt-3">${(q.options||[]).map((op,j)=>{
          const cls=st.done?(showSol&&j==a?' ok':j==st.pk&&!st.ok?' bad':st.ok&&j==a?' ok':''):'';
          return `<button data-ga="pick" data-gv="${j}" class="gqo${cls}" ${st.done?'disabled':''}><span class="ql">${ty=='tf'?(j?'✗':'✓'):'ABCD'[j]}</span><span class="qt">${esc(fixTex(op))}</span></button>`;
        }).join('')}</div>`;
      }

      let fb='';
      if(st.done){
        const wLen=st.wrongIdxs.length;
        const nxLbl=st.redoMode
          ?(st.redoPos+1<wLen?(en?'Next redo question →':'សំណួរធ្វើឡើងវិញបន្ទាប់ →'):(en?'View results & review →':'មើលលទ្ធផល និងកំហុស →'))
          :(st.i+1<L.length?(en?'Next question →':'សំណួរបន្ទាប់ →'):(wLen>0?(en?`🔁 Redo wrong questions (${wLen}) →`:`🔁 ធ្វើឡើងវិញសំណួរដែលខុស (${wLen}) →`):(en?'View results →':'មើលលទ្ធផល និងកំហុស →')));
        if(!showSol){
          if(!st.redoMode){
            fb=`<div class="mt-4 glass-soft p-4 space-y-2.5 border border-red-500/50">
              <p class="font-bold text-base text-red-400">✗ ${en?'Incorrect':'មិនត្រឹមត្រូវ'}</p>
              <p class="text-xs text-amber-200 leading-relaxed">🔁 ${en?'Keep going — this question will pop up again for you to redo after this set finishes.':'បន្តទៅសំណួរបន្ទាប់សិន — សំណួរនេះនឹងចេញឱ្យអ្នកធ្វើឡើងវិញបន្ទាប់ពីចប់ឈុតនេះ។'}</p>
              ${st.fb?`<p class="text-xs text-sky-200 leading-relaxed">${esc(fixTex(st.fb))}</p>`:''}
              ${(ty=='fill'||ty=='short')?`<button data-ga="gqok" class="btn btn-sec w-full text-xs text-emerald-300 border-emerald-400/40"><i class="fa-solid fa-check"></i>ចម្លើយខ្ញុំត្រូវដែរ (ដាក់ពិន្ទុឱ្យខ្ញុំ)</button>`:''}
              <button data-ga="nx" class="btn w-full">${nxLbl}</button>
            </div>`;
          }else{
            const locked=rem>0;
            if(locked)needTimer=true;
            fb=`<div class="mt-4 glass-soft p-4 space-y-2.5 border border-red-500/50">
              <p class="font-bold text-base text-red-400">✗ ${en?'Still incorrect':'នៅតែមិនត្រឹមត្រូវ'}</p>
              ${locked?`<p class="text-sm text-amber-300 font-semibold">⏳ ${en?'Think & try again — you can unlock the solution in ':'សូមគិត និងសាកល្បងធ្វើដោយខ្លួនឯងសិន — អាចបើកមើលចម្លើយ និងដំណោះស្រាយក្នុង '}<b class="sol-cd font-mono">${fmtCd(rem)}</b></p>`:`<p class="text-sm text-emerald-300 font-semibold">🔓 ${en?'1 min 30s elapsed! You can now view the answer and solution.':'គ្រប់ ១ នាទី ៣០ វិនាទីហើយ! អ្នកអាចបើកមើលចម្លើយ និងដំណោះស្រាយបានឥឡូវនេះ។'}</p>`}
              <div class="flex flex-wrap gap-2">
                <button data-ga="tryagain" class="btn btn-sec text-xs flex-1"><i class="fa-solid fa-rotate-right text-sky-400"></i>${en?'Try again':'សាកល្បងឆ្លើយម្តងទៀត'}</button>
                ${locked?`<button disabled class="btn btn-sec text-xs flex-1 opacity-70"><i class="fa-solid fa-lock text-amber-400"></i>${en?'Solution':'មើលដំណោះស្រាយ'} (<span class="sol-cd font-mono">${fmtCd(rem)}</span>)</button>`:`<button data-ga="showsol" class="btn text-xs flex-1"><i class="fa-solid fa-eye"></i>${en?'View solution':'បើកមើលដំណោះស្រាយ'}</button>`}
              </div>
              <button data-ga="nx" class="btn btn-sec w-full">${nxLbl}</button>
            </div>`;
          }
        }else{
          const ans=qAns(q);
          fb=`<div class="mt-4 glass-soft p-4 space-y-2 border ${st.ok?'border-emerald-500/50':'border-red-500/50'}">
            <p class="font-bold text-base ${st.ok?'text-emerald-400':'text-red-400'}">${st.ok?(st.redoMode?(en?'✓ Correct! (Fixed on redo)':'✓ ត្រឹមត្រូវ! (កែត្រូវឡើងវិញ)'):(en?'✓ Correct!':'✓ ត្រឹមត្រូវ!'))+(st.man?' (អ្នកដាក់ពិន្ទុខ្លួនឯង)':''):'✗ មិនត្រឹមត្រូវ'}</p>
            ${st.fb?`<p class="text-sm text-sky-200 leading-relaxed">${esc(fixTex(st.fb))}</p>`:''}
            ${!st.ok||ty=='short'||ty=='fill'?`<div class="text-sm text-emerald-300"><b>✓ ចម្លើយគំរូ៖</b><div class="md mt-1">${md(String(ans||'').replace(/\n/g,'  \n'))}</div></div>`:''}
            ${q.why?`<div class="text-sm text-slate-200 pt-2 border-t border-slate-700/40"><p class="text-xs font-bold text-sky-300 mb-1">💡 មូលហេតុ និងការពន្យល់៖</p><div class="md leading-relaxed">${md(q.why)}</div></div>`:''}
            ${(ty=='fill'||ty=='short')&&!st.ok?`<button data-ga="gqok" class="btn btn-sec w-full text-xs text-emerald-300 border-emerald-400/40"><i class="fa-solid fa-check"></i>ចម្លើយខ្ញុំត្រូវដែរ (ដាក់ពិន្ទុឱ្យខ្ញុំ)</button>`:''}
            <button data-ga="nx" class="btn w-full mt-2">${nxLbl}</button>
          </div>`;
        }
      }
      const catTag={qcm:'QCM',q:'សំណួរ',ex:'លំហាត់',fill:'បំពេញចន្លោះ',match:'ផ្គូផ្គង',tf:'ត្រូវ/ខុស'}[qCatOf(q,qSubK)]||'';
      const subjPill=st.set.isMulti?`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold mr-1.5" style="background:${qSj[4]}22;color:${qSj[4]};border:1px solid ${qSj[4]}44">${esc(en?qSj[2]:qSj[1])}</span>`:'';
      const redoBanner=st.redoMode?`<div class="px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs font-bold text-amber-300 flex items-center justify-between gap-2"><span><i class="fa-solid fa-rotate-right mr-1.5"></i>${en?'Redo Wrong Questions':'ធ្វើឡើងវិញនូវសំណួរដែលខុស'} (${st.redoPos+1}/${st.wrongIdxs.length})</span><span class="opacity-80">${en?'Q':'សំណួរទី '}${qi+1}</span></div>`:'';
      const hintHTML=!showSol&&!st.fillRev&&!st.shRev?hintBoxHTML(q,qSubK,!!st.hOpen,'ga',!!st.hBusy):'';
      box.innerHTML=`<div class="space-y-2">
        ${redoBanner}
        <div class="flex items-center justify-between text-xs text-slate-400"><span class="flex items-center flex-wrap">${subjPill}សំណួរទី ${qi+1}/${L.length}${catTag?' · '+catTag:''}</span><span>ពិន្ទុ ${st.s}</span></div>
        <div class="gqq">${esc(fmtLineBreaks(fixKhVowels(fixTex(q.q))))}</div>
        ${body}${hintHTML}${fb}
      </div>`;
      rm(box);
      const inp=box.querySelector('#gqa');if(inp&&ty=='fill'&&!st.done)inp.onkeydown=ev=>{if(ev.key=='Enter')box.querySelector('[data-ga="fill"]')?.click()};
      if(needTimer)startTimer();
      return;
    }

    // ---- VIEW 5: RESULTS + ACCOUNT SAVED + MISTAKE EXPLANATIONS + PDF ----
    if(st.step=='done'&&st.set){
      savePracticeScore();
      const L=st.set.qs;
      const wrong=L.map((q,i)=>({q,i,r:st.rec[i]})).filter(x=>!(x.r&&x.r.ok));
      const all=L.map((q,i)=>({q,i,r:st.rec[i]}));
      const showList=st.filt=='wrong'&&wrong.length?wrong:all;
      const pctScore=L.length?Math.round(st.s/L.length*100):0;
      const grade=pctScore>=90?'និទ្ទេស A 🌟':pctScore>=80?'និទ្ទេស B 🔥':pctScore>=70?'និទ្ទេស C 💪':pctScore>=60?'និទ្ទេស D':'សូមប្រឹងបន្ថែម 📚';
      let anyLocked=false;
      box.innerHTML=`<div class="space-y-4">
        <div class="glass p-5 text-center space-y-2">
          <span class="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300">${grade}</span>
          <p class="text-5xl font-extrabold text-emerald-400 score-pop"><span data-count="${st.s}">${st.s}</span>/${L.length}</p>
          <p class="text-sm text-slate-300">${pctScore}% · ✓ ត្រូវ ${st.s} · ✗ ខុស ${wrong.length}${st.redoFixed?` · 🔁 កែត្រូវឡើងវិញ ${st.redoFixed}`:''}</p>
          <p class="text-xs text-emerald-300">${U?'☁️ បានរក្សាទុកពិន្ទុ និងវឌ្ឍនភាពចូលគណនីគ្រប់ឧបករណ៍រួចរាល់ ✓':(en?'💾 Progress saved on this device ✓':'💾 បានរក្សាទុកវឌ្ឍនភាពលើឧបករណ៍នេះរួចរាល់ ✓')}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            <button data-ga="pdfres" class="btn text-xs"><i class="fa-solid fa-file-pdf"></i>រក្សាទុកលទ្ធផល + ការពន្យល់ (PDF)</button>
            <button data-ga="pdfk" class="btn btn-sec text-xs"><i class="fa-solid fa-print text-amber-400"></i>រក្សាទុកលំហាត់ + ចម្លើយគំរូ (PDF)</button>
            <button data-ga="pdfb" class="btn btn-sec text-xs"><i class="fa-solid fa-file-lines text-sky-400"></i>រក្សាទុកសន្លឹកលំហាត់ទទេ (PDF)</button>
            <button data-ga="retry" class="btn btn-sec text-xs"><i class="fa-solid fa-rotate-right text-emerald-400"></i>ធ្វើជុំថ្មីម្តងទៀត</button>
          </div>
          <div class="flex flex-wrap justify-center gap-3 pt-1 text-xs">
            ${st.direct
              ?`<button data-ga="exit" class="text-sky-300 hover:underline">← ${en?'Back to My Quiz Sets':'ត្រឡប់ទៅឈុតសំណួររបស់ខ្ញុំ'}</button>`
              :st.set.isMulti
                ?`<button data-ga="tomulti" class="text-emerald-300 hover:underline">← ${en?'New Multi-Subject Test':'បង្កើតតេស្តចម្រុះថ្មី'}</button>
                  <button data-ga="tohub" class="text-sky-300 hover:underline">📚 មុខវិជ្ជាទាំង ៩</button>`
                :`<button data-ga="tosub" class="text-emerald-300 hover:underline">← ជ្រើសលំហាត់ផ្សេងទៀត (${esc(sj[1])})</button>
                  <button data-ga="tohub" class="text-sky-300 hover:underline">📚 មុខវិជ្ជាទាំង ៩</button>`}
          </div>
        </div>
        <div class="flex gap-2">
          <button data-ga="filt" data-gv="wrong" class="chip flex-1 text-center text-xs ${st.filt=='wrong'?'bg-red-500/25 text-red-300 border-red-400/50 font-bold':''}">❌ សំណួរដែលខុស (${wrong.length})</button>
          <button data-ga="filt" data-gv="all" class="chip flex-1 text-center text-xs ${st.filt=='all'?'bg-blue-600/35 text-blue-200 border-blue-400/50 font-bold':''}">📋 សំណួរទាំងអស់ (${L.length})</button>
        </div>
        ${st.filt=='wrong'&&!wrong.length?'<div class="glass-soft p-5 text-center text-emerald-400 font-bold">🎉 អស្ចារ្យណាស់! អ្នកឆ្លើយត្រូវទាំងអស់ គ្មានកំហុសទេ!</div>':''}
        <div class="space-y-3">${showList.map(({q,i,r})=>{
          const ok=!!(r&&r.ok),redone=!!(r&&r.redoneOk),mine=gqMineTxt(q,r),ans=qAns(q);
          const until=!ok&&!redone&&r?.unlockAt?r.unlockAt:0,left=until?Math.max(0,until-Date.now()):0;
          if(left>0)anyLocked=true;
          const qSj=subj(q.k)||sj;
          return `<div class="glass-soft p-4 space-y-2 border-l-4 ${ok?'border-emerald-500':redone?'border-amber-400':'border-red-500'}">
            <div class="flex items-center justify-between text-xs"><span class="font-bold ${ok?'text-emerald-400':redone?'text-amber-300':'text-red-400'}">${ok?'✓ ត្រឹមត្រូវ':redone?'🔁 កែត្រូវពេលធ្វើឡើងវិញ':'✗ មិនត្រឹមត្រូវ'} · សំណួរទី ${i+1}${st.set.isMulti?' · '+esc(en?qSj[2]:qSj[1]):''}</span></div>
            <div class="md text-sm font-semibold">${md(String(q.q||'').replace(/\n/g,'  \n'))}</div>
            <p class="text-xs ${ok?'text-emerald-300':'text-red-300'}"><b>ចម្លើយរបស់អ្នក៖</b> ${esc(fixTex(mine))}</p>
            ${left>0?`<div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-300 font-semibold">🔒 ដំណោះស្រាយ និងចម្លើយត្រឹមត្រូវនឹងបើកក្នុង <b class="font-mono" data-cd-until="${until}">${fmtCd(left)}</b></div>`
            :`<div class="text-xs text-emerald-300"><b>✓ ចម្លើយត្រឹមត្រូវ៖</b><div class="md mt-0.5 text-sm">${md(String(ans||'').replace(/\n/g,'  \n'))}</div></div>
            ${q.why?`<div class="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/25 text-xs"><p class="font-bold text-sky-300 mb-0.5">💡 មូលហេតុ និងការពន្យល់៖</p><div class="md text-slate-200 leading-relaxed">${md(q.why)}</div></div>`:''}`}
          </div>`;
        }).join('')}</div>
      </div>`;
      rm(box);
      if(anyLocked)startTimer();
      animNums(box);if(L.length>0&&pctScore>=70&&!st.confDone){st.confDone=true;burstConfetti()}
    }
  };

  const saveMistakeToAccount=(q,mine)=>{
    if(!U||!GQS?.set)return;
    const k=subj(q?.k)?q.k:GQS.set.k;
    if(!subj(k))return;
    const d=sd(k);
    d.cards=d.cards||[];d.mist=d.mist||[];
    if(!d.mist.some(x=>x.q==q.q)){
      d.cards.push({...cardOf(q),box:1,due:today()});
      d.mist.push({i:Date.now().toString(36)+Math.random().toString(36).slice(2,4),q:q.q,...(q.options?{o:q.options,a:q.answer}:{z:packMistZ(q)}),m:mine,d:today()});
      d.mist=d.mist.slice(-100);
      save(k);
    }
  };

  const recordAns=(ok,mine,fb='',noLock=false)=>{
    const st=GQS,first=!st.hadWrong,qi=curQIdx(),q=st.set?.qs?.[qi];if(!q)return;
    st.done=true;st.pk=mine;st.ok=ok;st.fb=fb||'';st.fillRev=false;st.shRev=false;st.aiBusy=false;
    if(st.redoMode){
      if(ok){
        st.unlockAt=0;st.solOpen=true;
        if(!st.rec[qi]?.redoneOk){st.redoFixed=(st.redoFixed||0)+1;popPlusOne()}
        st.rec[qi]={...(st.rec[qi]||{}),ok:false,redoneOk:true,redoMine:mine,unlockAt:0};
        prRecordProgress(q.k||st.set.k,st.set.id,q,true,!!st.set.isMulti,true);
      }else{
        FX_COMBO=0;if(typeof SFX!='undefined')SFX.play('bad');try{navigator.vibrate?.([20,28,20])}catch(e){}
        st.hadWrong=true;
        const oi=q?._oi??qi;
        let until=0;
        if(noLock){
          st.unlockAt=0;st.solOpen=true;
        }else{
          const existing=st.unlockAt||0;
          until=existing>Date.now()?existing:(Date.now()+SOL_WAIT);
          st.unlockAt=until;st.solOpen=false;saveLock(oi,until);
        }
        st.rec[qi]={...(st.rec[qi]||{}),ok:false,mine,unlockAt:until};
      }
      return;
    }
    prRecordProgress(q.k||st.set.k,st.set.id,q,ok,!!st.set.isMulti);
    if(ok){
      st.unlockAt=0;st.solOpen=true;
      if(first){st.s++;popPlusOne();st.rec[qi]={ok:true,mine}}
    }else{
      FX_COMBO=0;if(typeof SFX!='undefined')SFX.play('bad');try{navigator.vibrate?.([20,28,20])}catch(e){}
      st.hadWrong=true;
      st.unlockAt=0;st.solOpen=false;
      if(first){
        st.rec[qi]={ok:false,mine,unlockAt:0};
        if(qi>=0&&!st.wrongIdxs.includes(qi))st.wrongIdxs.push(qi);
        saveMistakeToAccount(q,mine);
      }
    }
  };

  const updMixUI=()=>{
    const k=GQS.subK,mk=k+'|'+lessonKeyOf(GQS.lessonIds),cfg=GQS.mixCfg[mk]||{};
    const tot=Object.values(cfg).reduce((a,v)=>a+(+v||0),0),en=uiLang()=='en';
    const b=$('#pr-mtot');if(b)b.textContent=(en?'Total ':'សរុប ')+tot;
    const go=$('#pr-mgo');if(go){go.disabled=tot<=0;go.innerHTML=`<i class="fa-solid fa-shuffle"></i>${en?'Start Custom Practice':'ចាប់ផ្តើមហាត់តាមការជ្រើសរើស'} (${tot})`}
  };
  const updMultiUI=()=>{
    const st=GQS,en=uiLang()=='en';
    const tot=Object.keys(st.multiSel).filter(k=>st.multiSel[k]).reduce((a,k)=>a+Math.max(0,Math.floor(+st.multiAmt[k]||0)),0);
    const b=$('#ms-tot');if(b)b.textContent=(en?'Total ':'សរុប ')+tot;
    const go=$('#ms-go');if(go&&!st.multiBusy){go.disabled=tot<=0;go.innerHTML=`<i class="fa-solid fa-shuffle"></i>${en?'Start Multi-Subject Test':'ចាប់ផ្តើមតេស្តចម្រុះ'} (${tot})`}
  };

  o.oninput=e=>{
    const el=e.target;
    if(el?.dataset?.pmx&&GQS.step=='subj'){
      const id=el.dataset.pmx,k=GQS.subK,mk=k+'|'+lessonKeyOf(GQS.lessonIds),maxN=getSubjectPool(k,GQS.lessonIds).byCat[id].length;
      GQS.mixCfg[mk]=GQS.mixCfg[mk]||{};
      const raw=String(el.value||'').trim();
      const nv=raw===''?0:Math.max(0,Math.min(maxN,Math.floor(+raw||0)));
      GQS.mixCfg[mk][id]=nv;
      if(raw!==''&&nv!==+raw)el.value=nv>0?nv:'';
      updMixUI();return;
    }
    if(el?.dataset?.msx&&GQS.step=='multi'){
      const k=el.dataset.msx,maxN=GQS.idx?.bySubj?.[k]?.items||0;
      const raw=String(el.value||'').trim();
      const nv=raw===''?0:Math.max(0,Math.min(maxN,Math.floor(+raw||0)));
      GQS.multiAmt[k]=nv;
      if(raw!==''&&nv!==+raw)el.value=nv>0?nv:'';
      updMultiUI();return;
    }
  };

  o.onclick=async e=>{
    const b=e.target.closest('[data-ga]');if(!b)return;
    const act=b.dataset.ga,v=b.dataset.gv,st=GQS,q=curQ();
    if(act=='exit'){gqClose();return}
    if(act=='thm'){flipTheme();paint();return}
    if(act=='adm'){openBankManager(st.step=='subj'?st.subK:'',st.cls);return}
    if(act=='ref'){
      await prCloudSync(true);
      if(st.step=='hub'){st.idx=null;paint();await loadHubIdx(true);paint()}
      else if(st.step=='subj'){delete st.cache[st.subK];await ensureSubjData(st.subK,true);paint()}
      return;
    }
    if(act=='tohub'){stopGqTmr();st.step='hub';st.set=null;st.formItem=null;paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return}
    if(act=='tosub'){stopGqTmr();st.step='subj';st.set=null;st.formItem=null;paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return}
    if(act=='tomulti'){stopGqTmr();st.step='multi';st.set=null;st.formItem=null;paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return}
    if(act=='sub'){
      st.subK=v;st.subTab='q';st.lessonIds=[];st.step='subj';
      await Promise.all([ensureSubjData(v,false),prCloudSync(false)]);
      if($('#gqv')&&GQS.step=='subj'&&GQS.subK==v){paint();o.querySelector('#gqv-b')?.scrollTo(0,0)}
      return;
    }
    if(act=='stab'){st.subTab=v;paint();return}
    if(act=='lfall'){st.lessonIds=[];delete st.mixCfg[st.subK+'|all'];paint();return}
    if(act=='lftog'){
      const idx=st.lessonIds.indexOf(v);
      if(idx>=0)st.lessonIds.splice(idx,1);else st.lessonIds.push(v);
      delete st.mixCfg[st.subK+'|'+lessonKeyOf(st.lessonIds)];
      paint();return;
    }
    if(act=='rstseen'){
      if(!confirm('ចាប់ផ្តើមជុំថ្មីសម្រាប់ '+subj(st.subK)[1]+'? ប្រព័ន្ធនឹងរាប់ចំនួនពី 0 ឡើងវិញលើគ្រប់ឧបករណ៍។'))return;
      await prResetSubjProgress(st.subK);
      paint();toast('បានចាប់ផ្តើមជុំថ្មី ✓');return;
    }
    if(act=='mstog'){
      st.multiSel[v]=!st.multiSel[v];
      st.multiAmt[v]=st.multiSel[v]?(st.idx?.bySubj?.[v]?.items||0):0;
      paint();return;
    }
    if(act=='msall'){
      const availS=S.filter(s=>(st.idx?.bySubj?.[s[0]]?.items||0)>0);
      const allOn=availS.every(s=>st.multiSel[s[0]]);
      availS.forEach(s=>{
        const k=s[0];
        st.multiSel[k]=!allOn;
        st.multiAmt[k]=!allOn?(st.idx?.bySubj?.[k]?.items||0):0;
      });
      paint();return;
    }
    if(act=='msdec'||act=='msinc'){
      const maxN=st.idx?.bySubj?.[v]?.items||0;
      const nv=Math.max(0,Math.min(maxN,(+st.multiAmt[v]||0)+(act=='msinc'?1:-1)));
      st.multiAmt[v]=nv;
      const inp=o.querySelector(`input[data-msx="${v}"]`);if(inp)inp.value=nv>0?nv:'';
      updMultiUI();return;
    }
    if(act=='mscat'){
      if(!v){st.multiCats=[]}
      else{
        const idx=st.multiCats.indexOf(v);
        if(idx>=0)st.multiCats.splice(idx,1);else st.multiCats.push(v);
      }
      paint();return;
    }
    if(act=='msres'){
      const r=await resumeMultiCloud();
      if(r=='ok'){paint();o.querySelector('#gqv-b')?.scrollTo(0,0)}
      else if(r=='done'){paint();toast(uiLang()=='en'?'Saved test already completed':'តេស្តនេះបានហាត់ចប់ហើយ')}
      else if(r=='net'){paint();toast(uiLang()=='en'?'Could not load questions — please check internet and tap Continue again':'មិនអាចផ្ទុកសំណួរបានទេ — សូមពិនិត្យអ៊ីនធឺណិត ហើយចុចបន្តហាត់ម្តងទៀត')}
      else{paint();toast(uiLang()=='en'?'No saved test found':'មិនមានតេស្តដែលបានរក្សាទុកទេ')}
      return;
    }
    if(act=='msdrop'){prMultiWrite(null);paint();return}
    if(act=='msstart'){
      const picks=S.map(s=>s[0]).filter(k=>st.multiSel[k]&&(+st.multiAmt[k]||0)>0);
      if(!picks.length)return toast(uiLang()=='en'?'Select subjects first':'សូមជ្រើសមុខវិជ្ជាជាមុនសិន');
      st.multiBusy=true;paint();
      try{
        await Promise.all(picks.map(k=>ensureSubjData(k,false,true,true)));
        const catFilter=st.multiCats.length?new Set(st.multiCats):null;
        const combined=[];
        for(const k of picks){
          const want=+st.multiAmt[k]||0,{all}=getSubjectPool(k,[]);
          const pool=catFilter?all.filter(qq=>catFilter.has(qCatOf(qq,k))):all;
          combined.push(...pickSmart(pool,want,seenSetOf(k)));
        }
        st.multiBusy=false;
        if(!combined.length){paint();return toast(uiLang()=='en'?'No matching questions found for selected types':'គ្មានសំណួរតាមប្រភេទដែលបានជ្រើសទេ')}
        const shufQs=shufFresh(combined).map(shufQ);
        st.baseQs=shufQs.map((qq,idx)=>({...qq,_oi:idx}));
        const en=uiLang()=='en';
        const lbls=picks.slice(0,3).map(k=>en?subj(k)[2]:subj(k)[1]).join(' + ')+(picks.length>3?` (+${picks.length-3})`:'');
        const title=(en?'Multi-Subject: ':'តេស្តចម្រុះ៖ ')+lbls;
        st.set={id:'multi_test',k:picks[0],t:title,d:today(),qs:shufQs,isMulti:true};
        st.locks=gqLoadLocks('multi_test');
        st.step='play';st.i=0;st.s=0;st.rec=[];FX_COMBO=0;st.savedScore=false;st.confDone=false;st.t0=Date.now();resetRedoState();resetQState();
        prMultiWrite({id:'multi_test',t:title,items:shufQs.map(qq=>qq.k+':'+(qq._h||qHash(qq))),done:{},ts:Date.now()});
        paint();o.querySelector('#gqv-b')?.scrollTo(0,0);
      }catch(err){
        st.multiBusy=false;paint();toast('មិនអាចផ្ទុកសំណួរបានទេ');
      }
      return;
    }
    if(act=='mdec'||act=='minc'){
      const k=st.subK,mk=k+'|'+lessonKeyOf(st.lessonIds),maxN=getSubjectPool(k,st.lessonIds).byCat[v].length;
      st.mixCfg[mk]=st.mixCfg[mk]||{};
      const nv=Math.max(0,Math.min(maxN,(+st.mixCfg[mk][v]||0)+(act=='minc'?1:-1)));
      st.mixCfg[mk][v]=nv;
      const inp=o.querySelector(`input[data-pmx="${v}"]`);if(inp)inp.value=nv>0?nv:'';
      updMixUI();return;
    }
    if(act=='mstart'){
      const k=st.subK,mk=k+'|'+lessonKeyOf(st.lessonIds),{byCat}=getSubjectPool(k,st.lessonIds),cfg=st.mixCfg[mk]||{},seenSet=seenSetOf(k);
      const picked=[];
      for(const c of PR_CATS){
        const cnt=+cfg[c.id]||0;
        if(cnt>0&&byCat[c.id].length)picked.push(...pickSmart(byCat[c.id],cnt,seenSet));
      }
      if(!picked.length)return toast('សូមបញ្ចូលចំនួនសំណួរយ៉ាងតិច ១ ជាមុនសិន');
      st.baseQs=picked.map((qq,idx)=>({...qq,_oi:idx}));
      const sj=subj(k)||S[0];
      const selObjs=(st.cache[k]?.q||[]).filter(x=>st.lessonIds.includes(x.id));
      const title=selObjs.length===1?selObjs[0].t:selObjs.length>1?(selObjs.slice(0,2).map(x=>x.t).join(' + ')+(selObjs.length>2?` (+${selObjs.length-2})`:'')):('ហាត់ផ្សំ · '+sj[1]);
      const mixId='mix_'+k+'_'+lessonKeyOf(st.lessonIds);
      st.set={id:mixId,k,t:title,d:today(),qs:shuffleGuestQs(),isMix:true,lessonIds:[...st.lessonIds]};
      st.locks=gqLoadLocks(mixId);
      st.step='play';st.i=0;st.s=0;st.rec=[];FX_COMBO=0;st.savedScore=false;st.confDone=false;st.t0=Date.now();resetRedoState();resetQState();
      paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
    if(act=='openf'){
      const item=(st.cache[st.subK]?.f||[]).find(x=>x.id==v);if(!item)return;
      st.formItem=item;st.step='form';paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
    if(act=='fpdf'&&st.formItem){
      const f=st.formItem;printDoc(subj(f.k)[1]+' · '+f.t,formDoc(f.k,f.t,f.items),null,true);return;
    }
    if(act=='pdfqb'){
      const item=(st.cache[st.subK]?.q||[]).find(x=>x.id==v);if(!item)return;
      printDoc(subj(item.k)[1]+' · '+item.t,wsDoc(item,false),null,true);return;
    }
    if(act=='resq'){
      const item=(st.cache[st.subK]?.q||[]).find(x=>x.id==v);if(!item)return;
      const base=item.qs.map((qq,idx)=>({...qq,k:item.k,_oi:idx,_h:qHash(qq)}));
      launchSetSession(item,base,false);
      paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
    if(act=='openq'){
      const item=(st.cache[st.subK]?.q||[]).find(x=>x.id==v);if(!item)return;
      st.baseQs=item.qs.map((qq,idx)=>({...qq,k:item.k,_oi:idx,_h:qHash(qq)}));
      st.set={...item,qs:st.baseQs};
      st.locks=gqLoadLocks(item.id);
      st.step='intro';st.i=0;st.s=0;st.rec=[];FX_COMBO=0;st.savedScore=false;st.confDone=false;st.t0=0;resetRedoState();resetQState();
      paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
    if(act=='resume'&&st.set){
      launchSetSession(st.set,st.baseQs,false);
      paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
    if(act=='restartplay'&&st.set){
      if(!confirm(uiLang()=='en'?'Restart this practice set from Question 1?':'ចាប់ផ្តើមហាត់ឈុតនេះពីសំណួរទី ១ ឡើងវិញឬ?'))return;
      if(st.set.isMulti){
        const shufQs=shufFresh(st.baseQs).map(shufQ);
        st.set.qs=shufQs;st.i=0;st.s=0;st.rec=[];FX_COMBO=0;st.savedScore=false;st.confDone=false;st.t0=Date.now();resetRedoState();resetQState();
        prMultiWrite({id:'multi_test',t:st.set.t,items:shufQs.map(qq=>qq.k+':'+(qq._h||qHash(qq))),done:{},ts:Date.now()});
      }else{
        launchSetSession(st.set,st.baseQs,true);
      }
      paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
    if((act=='hint'||act=='aihint')&&q){
      const qk=subj(q.k)?q.k:st.set.k;
      const runPrH=async()=>{
        if(st.hBusy)return;
        st.hBusy=true;
        const h0=o.querySelector('#ga-hbox');if(h0)h0.outerHTML=hintBoxHTML(q,qk,true,'ga',true);
        const got=await aiMakeHint(qk,q);
        st.hBusy=false;
        if(got&&GQS&&curQ()===q){
          q.hint=got;
          const orig=st.baseQs?.find(x=>x._oi===q._oi);if(orig)orig.hint=got;
        }
        const h1=o.querySelector('#ga-hbox');if(h1){h1.outerHTML=hintBoxHTML(q,qk,!!st.hOpen,'ga',false);rm(o.querySelector('#ga-hbox'))}
      };
      if(act=='hint'){
        st.hOpen=!st.hOpen;
        if(st.hOpen&&(!q.hint||!String(q.hint).trim())&&hasKey()&&!OFFLINE()){await runPrH();return}
        const hb=o.querySelector('#ga-hbox');
        if(hb){hb.outerHTML=hintBoxHTML(q,qk,!!st.hOpen,'ga',!!st.hBusy);rm(o.querySelector('#ga-hbox'))}
      }else{await runPrH()}
      return;
    }
    if(act=='pdfk'&&st.set){const lr=gqMaxLockedRem();if(lr>0)return toast('សូមរង់ចាំ '+fmtCd(lr)+' ទៀតឱ្យដំណោះស្រាយដោះសោអស់សិន');printDoc((st.set.isMulti?'ចម្រុះ':subj(st.set.k)[1])+' · '+st.set.t,wsDoc(st.set,true),null,true);return}
    if(act=='pdfb'&&st.set){printDoc((st.set.isMulti?'ចម្រុះ':subj(st.set.k)[1])+' · '+st.set.t,wsDoc(st.set,false),null,true);return}
    if(act=='pdfres'){gqPrintResult(st.filt=='wrong'&&st.rec.some(r=>!(r&&r.ok)));return}
    if(act=='start'||act=='retry'){
      if(act=='retry'&&st.set?.isMix){
        const k=st.set.k,lids=st.set.lessonIds||[],mk=k+'|'+lessonKeyOf(lids),{byCat}=getSubjectPool(k,lids),cfg=st.mixCfg[mk]||{},seenSet=seenSetOf(k);
        const picked=[];
        for(const c of PR_CATS){const cnt=+cfg[c.id]||0;if(cnt>0&&byCat[c.id].length)picked.push(...pickSmart(byCat[c.id],cnt,seenSet))}
        if(picked.length)st.baseQs=picked.map((qq,idx)=>({...qq,_oi:idx}));
        st.set.qs=shuffleGuestQs();st.step='play';st.i=0;st.s=0;st.rec=[];FX_COMBO=0;st.savedScore=false;st.confDone=false;st.t0=Date.now();resetRedoState();resetQState();
      }else if(act=='retry'&&st.set?.isMulti){
        const picks=S.map(s=>s[0]).filter(k=>st.multiSel[k]&&(+st.multiAmt[k]||0)>0);
        if(picks.length){
          const catFilter=st.multiCats.length?new Set(st.multiCats):null;
          const combined=[];
          for(const k of picks){
            const want=+st.multiAmt[k]||0,{all}=getSubjectPool(k,[]);
            const pool=catFilter?all.filter(qq=>catFilter.has(qCatOf(qq,k))):all;
            combined.push(...pickSmart(pool,want,seenSetOf(k)));
          }
          if(combined.length)st.baseQs=combined.map((qq,idx)=>({...qq,_oi:idx}));
        }
        const shufQs=shuffleGuestQs();
        st.set.qs=shufQs;st.step='play';st.i=0;st.s=0;st.rec=[];FX_COMBO=0;st.savedScore=false;st.confDone=false;st.t0=Date.now();resetRedoState();resetQState();
        prMultiWrite({id:'multi_test',t:st.set.t,items:shufQs.map(qq=>qq.k+':'+(qq._h||qHash(qq))),done:{},ts:Date.now()});
      }else{
        launchSetSession(st.set,st.baseQs,true);
      }
      paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
    if(act=='filt'){st.filt=v;paint();return}
    if(act=='tryagain'&&st.done&&!st.ok){if(q?.ty=='match'&&Array.isArray(st.pk))st.mp=[...st.pk];st.done=false;st.pk=null;st.ok=null;paint();return}
    if(act=='showsol'&&st.done){const left=Math.max(0,(st.unlockAt||0)-Date.now());if(left>0)return toast('សូមរង់ចាំ '+fmtCd(left)+' ទៀត ទើបអាចមើលដំណោះស្រាយបាន');st.solOpen=true;paint();return}
    if(act=='pick'&&!st.done&&q){recordAns(+v==+q.answer,+v);paint();return}
    if(act=='fill'&&!st.done&&!st.fillRev&&!st.aiBusy&&q){
      const val=(o.querySelector('#gqa')?.value||'').trim();if(!val)return toast('សូមវាយចម្លើយសិន');
      st.pk=val;
      if(sameAns(val,[q.ans,...(q.alt||[])])){recordAns(true,val,'',true);paint();return}
      const qk=subj(q.k)?q.k:st.set.k,qi0=curQIdx(),rm0=!!st.redoMode;
      if(hasKey()&&!OFFLINE()){
        st.aiBusy=true;paint();
        let g=null;try{g=await gradeFill(qk,q,val)}catch(e){}
        if(!GQS||!$('#gqv')||GQS.step!='play'||curQIdx()!==qi0||!!GQS.redoMode!==rm0||curQ()!==q)return;
        st.aiBusy=false;
        if(g){recordAns(g.ok,val,g.fb,false);paint();return}
      }
      // Option 2 instant self-check for no-AI / Guest / Offline (0-second wait!)
      st.fillRev=true;paint();return;
    }
    if(act=='mpick'&&!st.done&&q?.ty=='match'){
      const [ri,oi]=String(v||'').split('|').map(Number);
      if(!Number.isInteger(ri)||!Number.isInteger(oi)||ri<0||ri>=q.pairs.length)return;
      if(!Array.isArray(st.mp)||st.mp.length!=q.pairs.length)st.mp=Array(q.pairs.length).fill(null);
      st.mp[ri]=oi;
      const row=o.querySelector(`.mrow[data-mr="${ri}"]`);
      if(row){
        row.classList.remove('miss');
        row.querySelectorAll('.mpill').forEach((p,x)=>p.classList.toggle('on',x===oi));
      }
      if(!st.mp.some(x=>x===null||x===undefined||x===''))o.querySelector('#gqm-err')?.classList.add('hide');
      return;
    }
    if(act=='match'&&!st.done&&q?.ty=='match'){
      if(!Array.isArray(st.mp)||st.mp.length!=q.pairs.length)st.mp=Array(q.pairs.length).fill(null);
      const miss=[];
      st.mp.forEach((x,idx)=>{if(x===null||x===undefined||x===''||Number.isNaN(+x))miss.push(idx)});
      if(miss.length){
        o.querySelectorAll('.mrow').forEach((row,idx)=>row.classList.toggle('miss',miss.includes(idx)));
        const err=o.querySelector('#gqm-err');
        const msg=isEN()?`⚠ Please tap a letter for row ${miss.map(i=>i+1).join(', ')}`:`⚠ សូមចុចជ្រើសអក្សរសម្រាប់ជួរទី ${miss.map(i=>i+1).join(', ')} ជាមុនសិន`;
        if(err){err.textContent=msg;err.classList.remove('hide')}
        o.querySelector(`.mrow[data-mr="${miss[0]}"]`)?.scrollIntoView({block:'center',behavior:'smooth'});
        return toast(msg);
      }
      const m=st.mp.map(Number);recordAns(m.every((p,idx)=>q.sh[p]==idx),m);paint();return;
    }
    if(act=='shsub'&&!st.done&&!st.shRev&&!st.aiBusy&&q){
      const val=(o.querySelector('#gqa')?.value||'').trim();if(!val)return toast('សូមសរសេរចម្លើយរបស់អ្នកសិន');
      st.pk=val;
      if(sameAns(val,[q.ans])){recordAns(true,val,'',true);paint();return}
      const qk=subj(q.k)?q.k:st.set.k,qi0=curQIdx(),rm0=!!st.redoMode;
      if(hasKey()&&!OFFLINE()){
        st.aiBusy=true;paint();
        let g=null;try{g=await gradeShort(qk,q,val)}catch(e){}
        if(!GQS||!$('#gqv')||GQS.step!='play'||curQIdx()!==qi0||!!GQS.redoMode!==rm0||curQ()!==q)return;
        st.aiBusy=false;
        if(g){recordAns(g.ok,val,g.fb,false);paint();return}
      }
      // Option 2 instant self-check for no-AI / Guest / Offline (0-second wait!)
      st.shSub=true;st.shRev=true;paint();return;
    }
    if(act=='shmk'&&!st.done&&q){
      const ok=v=='1';
      st.man=ok;
      recordAns(ok,st.pk||'—','',true);
      paint();return;
    }
    if(act=='gqok'&&st.done&&!st.ok&&q&&(q.ty=='fill'||q.ty=='short')){
      const qk=subj(q.k)?q.k:st.set.k,qi=curQIdx();
      st.ok=true;st.man=true;st.solOpen=true;st.unlockAt=0;
      if(!st.redoMode){
        if(!st.rec[qi]?.ok){st.s++;popPlusOne()}
        st.rec[qi]={ok:true,mine:st.pk||'—',unlockAt:0};
        st.wrongIdxs=st.wrongIdxs.filter(x=>x!==qi);
      }else{
        st.redoFixed=(st.redoFixed||0)+1;
        st.rec[qi]={...(st.rec[qi]||{}),ok:false,redoneOk:true,redoMine:st.pk||'—',unlockAt:0};
      }
      prRecordProgress(qk,st.set.id,q,true,!!st.set.isMulti,true);
      if(U&&subj(qk)){
        const d=sd(qk);
        d.mist=(d.mist||[]).filter(x=>x.q!=q.q);
        const f=cardOf(q).f,ci=(d.cards||[]).map(c=>c.f==f&&!c.g&&c.box==1).lastIndexOf(true);
        if(ci>=0)d.cards.splice(ci,1);
        save(qk);
      }
      paint();return;
    }
    if(act=='nx'){
      resetQState();
      if(!st.redoMode){
        st.i++;
        if(st.i>=st.set.qs.length){
          if(st.wrongIdxs.length>0){
            st.redoMode=true;st.redoPos=0;
            toast(uiLang()=='en'?`🔁 Redoing ${st.wrongIdxs.length} wrong question(s)`:`🔁 ចេញសំណួរដែលខុស ${st.wrongIdxs.length} ឱ្យអ្នកធ្វើឡើងវិញ!`);
          }else{
            st.step='done';st.filt=st.rec.some(r=>!(r&&r.ok))?'wrong':'all';
          }
        }
      }else{
        st.redoPos++;
        if(st.redoPos>=st.wrongIdxs.length){
          st.redoMode=false;
          st.step='done';st.filt=st.rec.some(r=>!(r&&r.ok))?'wrong':'all';
        }
      }
      paint();o.querySelector('#gqv-b')?.scrollTo(0,0);return;
    }
  };

  if(directSet&&Array.isArray(directSet.qs)&&directSet.qs.length){
    await prCloudSync(false);
    const base=directSet.qs.map((qq,idx)=>({...qq,k:directSet.k,_oi:idx,_h:qHash(qq)}));
    const info=launchSetSession(directSet,base,false);
    paint();
    if(info.resumed)toast(uiLang()=='en'?`▶ Continuing from Q${info.startAt}/${base.length}`:`▶ បន្តពីសំណួរទី ${info.startAt}/${base.length}`);
    return;
  }
  await Promise.all([loadHubIdx(false),prCloudSync(true)]);
  if($('#gqv'))paint();
}

// ---------- SCIENTIFIC CALCULATOR (Math · Physics · Chemistry · Biology · Earth Science) ----------
// Safe recursive-descent parser (no eval / new Function) with 2nd shift, ×10ˣ, memory, NORM/SCI/ENG,
// history, science constants, Chemistry pH/pOH, SI unit converter, and Grade 12 Biology DNA/genetics.
(()=>{
  const ICON_SVG='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="3.2" fill="#fff"/><rect x="6.5" y="5" width="11" height="4.2" rx="1.1" fill="#0b57d0"/><circle cx="8" cy="12.2" r="1.15" fill="#0b57d0"/><circle cx="12" cy="12.2" r="1.15" fill="#0b57d0"/><circle cx="16" cy="12.2" r="1.15" fill="#0b57d0"/><circle cx="8" cy="15.4" r="1.15" fill="#0b57d0"/><circle cx="12" cy="15.4" r="1.15" fill="#0b57d0"/><circle cx="16" cy="15.4" r="1.15" fill="#0b57d0"/><circle cx="8" cy="18.6" r="1.15" fill="#0b57d0"/><circle cx="12" cy="18.6" r="1.15" fill="#0b57d0"/><circle cx="16" cy="18.6" r="1.25" fill="#f59e0b"/></svg>';
  const HEADER_SVG='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><rect x="3.5" y="2" width="17" height="20" rx="3" fill="#991b1b" stroke="#f87171" stroke-width="1"/><rect x="6.2" y="4.8" width="11.6" height="4" rx="1" fill="#fee2e2"/><circle cx="8" cy="12" r="1.1" fill="#fecaca"/><circle cx="12" cy="12" r="1.1" fill="#fecaca"/><circle cx="16" cy="12" r="1.1" fill="#fecaca"/><circle cx="8" cy="15.2" r="1.1" fill="#fecaca"/><circle cx="12" cy="15.2" r="1.1" fill="#fecaca"/><circle cx="16" cy="15.2" r="1.1" fill="#fecaca"/><circle cx="8" cy="18.4" r="1.1" fill="#fecaca"/><circle cx="12" cy="18.4" r="1.1" fill="#fecaca"/><circle cx="16" cy="18.4" r="1.15" fill="#f59e0b"/></svg>';

  const PC={
    tab:'calc',expr:'',deg:true,shift:false,fmtMode:'NORM',ans:0,mem:0,justEq:false,
    showHist:false,hist:[],
    cCat:'all',
    phMode:'ph',phVal:'3',
    uCat:'length',uFrom:'cm',uTo:'m',uVal:'100',
    dnaMode:'M',dnaTotal:'2400',dnaSub:'pctA',dnaSubVal:'20'
  };
  try{const h=JSON.parse(localStorage.getItem('ngs-pcalc-hist')||'[]');if(Array.isArray(h))PC.hist=h.slice(0,10)}catch(e){}

  // Exact constants extracted from the user's Google Drive STUDY folder PDFs (phys1/2/3, chem2/3b, bio5).
  // Format: [sym, display(×10ⁿ), calcExpr(no 'e'), unit, nameEN, nameKM, cat]
  const CONSTS=[
    ['g','9.8','9.8','m/s²','Earth gravity','ទំនាញផែនដី','phys'],
    ['R','8.31','8.31','J/mol·K','Ideal gas constant','ថេរសកលនៃឧស្ម័ន','phys'],
    ['kB','1.38 × 10⁻²³','1.38×10^(-23)','J/K','Boltzmann constant','ថេរបុលស្មាន់','phys'],
    ['Nₐ','6.022 × 10²³','6.022×10^(23)','mol⁻¹','Avogadro number','ចំនួនអាវ៉ូកាដ្រូ','phys'],
    ['Vmol','22.4','22.4','L/mol','Molar volume (STP)','មាឌម៉ូល (STP)','phys'],
    ['atm','1.013 × 10⁵','1.013×10^(5)','Pa','1 atm in Pa','1 atm ជា Pa','phys'],
    ['mmHg','760','760','mmHg','1 atm in mmHg/Torr','1 atm ជា mmHg/Torr','phys'],
    ['T₀','273','273','K','0 °C in Kelvin','T(K) = t(°C) + 273','phys'],
    ['c (ទឹក)','4200','4200','J/kg·K','Water specific heat','កម្ដៅម៉ាសទឹក','phys'],
    ['1 hp','750','750','W','1 horsepower (KH)','1 សេះ (1 ch)','phys'],
    ['Kw','1 × 10⁻¹⁴','1×10^(-14)','','Water ion product (25°C)','ផលគុណអ៊ីយ៉ុងទឹក (25°C)','chem'],
    ['pKw','14','14','','pKw at 25°C','pKw នៅ 25°C','chem'],
    ['Vmol','22.4','22.4','L/mol','Molar volume (STP)','មាឌម៉ូល (STP)','chem'],
    ['R','8.31','8.31','J/mol·K','Gas constant','ថេរសកលនៃឧស្ម័ន','chem'],
    ['Nₐ','6.022 × 10²³','6.022×10^(23)','mol⁻¹','Avogadro number','ចំនួនអាវ៉ូកាដ្រូ','chem'],
    ['M(H₂)','2','2','g/mol','Molar mass H₂','ម៉ាសម៉ូល H₂','chem'],
    ['M(He)','4','4','g/mol','Molar mass He','ម៉ាសម៉ូល He','chem'],
    ['M(H₂O)','18','18','g/mol','Molar mass H₂O','ម៉ាសម៉ូល H₂O','chem'],
    ['M(N₂)','28','28','g/mol','Molar mass N₂','ម៉ាសម៉ូល N₂','chem'],
    ['M(O₂)','32','32','g/mol','Molar mass O₂','ម៉ាសម៉ូល O₂','chem'],
    ['M(CO₂)','44','44','g/mol','Molar mass CO₂','ម៉ាសម៉ូល CO₂','chem'],
    ['M(KOH)','56','56','g/mol','Molar mass KOH','ម៉ាសម៉ូល KOH','chem'],
    ['M(Al(OH)₃)','78','78','g/mol','Molar mass Al(OH)₃','ម៉ាសម៉ូល Al(OH)₃','chem'],
    ['M(CaCO₃)','100','100','g/mol','Molar mass CaCO₃','ម៉ាសម៉ូល CaCO₃','chem'],
    ['M(CuCl₂)','135','135','g/mol','Molar mass CuCl₂','ម៉ាសម៉ូល CuCl₂','chem'],
    ['M(BaSO₄)','233','233','g/mol','Molar mass BaSO₄','ម៉ាសម៉ូល BaSO₄','chem'],
    ['M(PbCl₂)','278','278','g/mol','Molar mass PbCl₂','ម៉ាសម៉ូល PbCl₂','chem'],
    ['l_turn','3.4','3.4','nm','DNA helix turn (10 bp)','ប្រវែង ១ រង្វេល ADN','bio'],
    ['l_bp','0.34','0.34','nm','DNA base-pair step','ចម្ងាយគូបាស ADN','bio'],
    ['d_ADN','2','2','nm','DNA diameter','អង្កត់ផ្ចិត ADN','bio'],
    ['M_nucl','300','300','g/mol','Avg nucleotide mass','ម៉ាសមធ្យម ១ នុយក្លេអូទីត','bio'],
    ['M_aa','110','110','g/mol','Avg amino acid mass','ម៉ាសមធ្យមអាស៊ីតអាមីណេ','bio']
  ];

  // Unit converter categories
  const NA=6.02214076e23;
  const UCATS={
    length:{en:'Length',km:'ប្រវែង',def:['cm','m'],u:{nm:['nm',1e-9],'Å':['Å',1e-10],'µm':['µm',1e-6],mm:['mm',1e-3],cm:['cm',1e-2],dm:['dm',0.1],m:['m',1],km:['km',1000]}},
    mass:{en:'Mass',km:'ម៉ាស',def:['g','kg'],u:{u:['u (amu)',1.6605390666e-27],mg:['mg',1e-6],g:['g',1e-3],kg:['kg',1],t:['t',1000]}},
    vol:{en:'Volume',km:'មាឌ',def:['mL','L'],u:{'µL':['µL',1e-6],mL:['mL (cm³)',1e-3],L:['L (dm³)',1],'m³':['m³',1000]}},
    temp:{en:'Temp',km:'សីតុណ្ហភាព',def:['°C','K'],temp:1,u:{'°C':['°C'],K:['K'],'°F':['°F']}},
    press:{en:'Pressure',km:'សម្ពាធ',def:['atm','kPa'],u:{Pa:['Pa',1],kPa:['kPa',1000],MPa:['MPa',1e6],bar:['bar',1e5],atm:['atm',101325],mmHg:['mmHg',133.3223874]}},
    energy:{en:'Energy',km:'ថាមពល',def:['eV','J'],u:{J:['J',1],kJ:['kJ',1000],MJ:['MJ',1e6],cal:['cal',4.184],kcal:['kcal',4184],eV:['eV',1.602176634e-19],kWh:['kWh',3.6e6]}},
    speed:{en:'Speed',km:'ល្បឿន',def:['km/h','m/s'],u:{'cm/s':['cm/s',0.01],'m/s':['m/s',1],'km/h':['km/h',1/3.6]}},
    chem:{en:'Mol/Gas',km:'ម៉ូល/ឧស្ម័ន',def:['mol','L (STP)'],u:{mol:['mol',1],mmol:['mmol',1e-3],part:['particles (Nₐ)',1/NA],'L (STP)':['L (STP 22.4)',1/22.4],'L (NTP)':['L (NTP 24.0)',1/24]}}
  };
  const convVal=(cat,v,f,t)=>{
    if(!Number.isFinite(v))return NaN;
    const c=UCATS[cat];if(!c)return NaN;
    if(c.temp){const k=f==='°C'?v:f==='K'?v-273.15:(v-32)*5/9;return t==='°C'?k:t==='K'?k+273.15:k*9/5+32}
    return v*c.u[f][1]/c.u[t][1];
  };

  // Combinatorics & factorial
  const fact=n=>{
    if(!Number.isFinite(n)||n<0||Math.floor(n)!==n||n>170)return NaN;
    let r=1;for(let i=2;i<=n;i++)r*=i;return r;
  };
  const nCr=(n,r)=>{
    if(!Number.isFinite(n)||!Number.isFinite(r)||r<0||n<0||r>n||Math.floor(n)!==n||Math.floor(r)!==r)return NaN;
    r=Math.min(r,n-r);let res=1;for(let i=1;i<=r;i++)res=res*(n-r+i)/i;return Math.round(res);
  };
  const nPr=(n,r)=>{
    if(!Number.isFinite(n)||!Number.isFinite(r)||r<0||n<0||r>n||Math.floor(n)!==n||Math.floor(r)!==r)return NaN;
    let res=1;for(let i=0;i<r;i++)res*=(n-i);return res;
  };

  function pcalcEval(raw,deg,ans,mem=0){
    const unsup={'⁻':'-','⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'};
    let s=String(raw||'').replace(/10\s*([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,p)=>'10^('+p.replace(/./g,c=>unsup[c]||c)+')').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'pi').replace(/∛/g,'cbrt').replace(/√/g,'sqrt').replace(/\s+/g,'');
    if(!s)return {ok:true,empty:true,val:''};
    const toks=[];let i=0;
    while(i<s.length){
      const ch=s[i];
      if(/[\d.]/.test(ch)){
        let num='';while(i<s.length&&/[\d.]/.test(s[i]))num+=s[i++];
        if(i<s.length&&(s[i]==='E'||(s[i]==='e'&&/[+\-\d]/.test(s[i+1]||'')))){
          num+='e';i++;
          if(i<s.length&&(s[i]==='+'||s[i]==='-'))num+=s[i++];
          while(i<s.length&&/\d/.test(s[i]))num+=s[i++];
        }
        const v=Number(num);if(!Number.isFinite(v))return {ok:false};
        toks.push({t:'num',v});
      }else if(/[a-zA-Z]/.test(ch)){
        let id='';while(i<s.length&&/[a-zA-Z]/.test(s[i]))id+=s[i++];
        const lo=id.toLowerCase();
        if(lo==='pi')toks.push({t:'num',v:Math.PI});
        else if(lo==='e')toks.push({t:'num',v:Math.E});
        else if(lo==='ans')toks.push({t:'num',v:Number(ans)||0});
        else if(lo==='m'||lo==='mr')toks.push({t:'num',v:Number(mem)||0});
        else if(id==='C'||lo==='ncr')toks.push({t:'fn',v:'ncr'});
        else if(id==='P'||lo==='npr')toks.push({t:'fn',v:'npr'});
        else toks.push({t:'fn',v:lo});
      }else if('+-*/^()!%,'.includes(ch)){
        toks.push({t:'op',v:ch});i++;
      }else return {ok:false};
    }
    const out=[];
    for(let j=0;j<toks.length;j++){
      const cur=toks[j],prev=out[out.length-1];
      if(prev){
        const pv=prev.t==='num'||(prev.t==='op'&&(prev.v===')'||prev.v==='!'||prev.v==='%'));
        const cs=cur.t==='num'||cur.t==='fn'||(cur.t==='op'&&cur.v==='(');
        if(pv&&cs)out.push({t:'op',v:'*'});
      }
      out.push(cur);
    }
    let pos=0;const pk=()=>out[pos],nx=()=>out[pos++];
    const tr=x=>deg?x*Math.PI/180:x,fr=x=>deg?x*180/Math.PI:x;
    const fnCall=(fn,a)=>{
      const x=a[0];
      switch(fn){
        case 'sin':return Math.sin(tr(x));
        case 'cos':return Math.cos(tr(x));
        case 'tan':return Math.tan(tr(x));
        case 'asin':return fr(Math.asin(x));
        case 'acos':return fr(Math.acos(x));
        case 'atan':return fr(Math.atan(x));
        case 'sinh':return Math.sinh(x);
        case 'cosh':return Math.cosh(x);
        case 'tanh':return Math.tanh(x);
        case 'asinh':return Math.asinh(x);
        case 'acosh':return Math.acosh(x);
        case 'atanh':return Math.atanh(x);
        case 'log':return Math.log10(x);
        case 'ln':return Math.log(x);
        case 'exp':return Math.exp(x);
        case 'sqrt':return Math.sqrt(x);
        case 'cbrt':return Math.cbrt(x);
        case 'abs':return Math.abs(x);
        case 'ncr':return nCr(a[0],a[1]);
        case 'npr':return nPr(a[0],a[1]);
        default:return NaN;
      }
    };
    function add(){let v=mul();while(pk()?.t==='op'&&(pk().v==='+'||pk().v==='-')){const o=nx().v,r=mul();v=o==='+'?v+r:v-r}return v}
    function mul(){let v=un();while(pk()?.t==='op'&&(pk().v==='*'||pk().v==='/')){const o=nx().v,r=un();v=o==='*'?v*r:v/r}return v}
    function un(){if(pk()?.t==='op'&&pk().v==='+'){nx();return un()}if(pk()?.t==='op'&&pk().v==='-'){nx();return -un()}return pw()}
    function pw(){let v=post();if(pk()?.t==='op'&&pk().v==='^'){nx();const r=un();v=Math.pow(v,r)}return v}
    function post(){let v=pri();while(pk()?.t==='op'&&(pk().v==='!'||pk().v==='%')){const o=nx().v;v=o==='!'?fact(v):v/100}return v}
    function pri(){
      const tk=pk();if(!tk)throw 0;
      if(tk.t==='num'){nx();return tk.v}
      if(tk.t==='fn'){
        const f=nx().v,args=[];
        if(pk()?.t==='op'&&pk().v==='('){
          nx();args.push(add());
          while(pk()?.t==='op'&&pk().v===','){nx();args.push(add())}
          if(pk()?.t==='op'&&pk().v===')')nx();
        }else args.push(un());
        return fnCall(f,args);
      }
      if(tk.t==='op'&&tk.v==='('){nx();const v=add();if(pk()?.t==='op'&&pk().v===')')nx();return v}
      throw 0;
    }
    try{
      const val=add();if(pos<out.length||!Number.isFinite(val))return {ok:false};
      const clean=Math.abs(val)<1e-14?0:(Math.abs(Math.round(val)-val)<1e-12&&Math.abs(val)<1e15?Math.round(val):val);
      return {ok:true,val:clean};
    }catch(e){return {ok:false}}
  }

  const SUP_MAP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  const toSup=n=>String(n).replace(/[-0-9]/g,c=>SUP_MAP[c]||c);
  const expToDisp=s=>String(s).replace(/([0-9.]+)e\+?(-?[0-9]+)/i,(_,m,ex)=>`${m.replace(/\.?0+$/,'')} × 10${toSup(ex)}`);
  const expToExpr=s=>String(s).replace(/([0-9.]+)e\+?(-?[0-9]+)/i,(_,m,ex)=>`${m.replace(/\.?0+$/,'')}×10^(${ex})`);

  const fmt=(v,mode=PC.fmtMode)=>{
    if(v===''||v==null||!Number.isFinite(v))return '';
    if(v===0)return '0';
    const av=Math.abs(v);
    if(mode==='SCI')return expToExpr(v.toExponential(5).replace(/\.?0+e/,'e'));
    if(mode==='ENG'){
      const exp3=Math.floor(Math.log10(av)/3)*3;
      const mant=v/Math.pow(10,exp3);
      const ms=Number(mant.toPrecision(6));
      return exp3===0?String(ms):`${ms}×10^(${exp3})`;
    }
    if(av>=1e10||av<1e-7)return expToExpr(v.toExponential(6).replace(/\.?0+e/,'e'));
    return String(Number(v.toPrecision(10)));
  };
  const fmtPlain=v=>{
    if(!Number.isFinite(v))return '—';
    if(v===0)return '0';
    const av=Math.abs(v);
    if(av>=1e8||av<1e-4)return expToDisp(v.toExponential(3).replace(/\.?0+e/,'e'));
    return String(Number(v.toPrecision(6)));
  };
  const fmtExpr=v=>{
    if(!Number.isFinite(v))return '—';
    if(v===0)return '0';
    const av=Math.abs(v);
    if(av>=1e8||av<1e-4)return expToExpr(v.toExponential(4).replace(/\.?0+e/,'e'));
    return String(Number(v.toPrecision(6)));
  };

  function getKeys(){
    const s=PC.shift;
    return [
      ['deg',PC.deg?'DEG':'RAD','pck-deg'], ['Ans','Ans','pck-fn'], [s?'×10^(':'π',s?'×10ˣ':'π',s?'pck-fn alt':'pck-fn'], ['e','e','pck-fn'], ['DEL','⌫','pck-fn'],
      [s?'sinh(':'sin(',s?'sinh':'sin',s?'pck-fn alt':'pck-fn'], [s?'cosh(':'cos(',s?'cosh':'cos',s?'pck-fn alt':'pck-fn'], [s?'tanh(':'tan(',s?'tanh':'tan',s?'pck-fn alt':'pck-fn'], [s?'10^(':'log(',s?'10ˣ':'log',s?'pck-fn alt':'pck-fn'], [s?'2^(':'ln(',s?'2ˣ':'ln',s?'pck-fn alt':'pck-fn'],
      [s?'asinh(':'asin(',s?'sinh⁻¹':'sin⁻¹',s?'pck-fn alt':'pck-fn'], [s?'acosh(':'acos(',s?'cosh⁻¹':'cos⁻¹',s?'pck-fn alt':'pck-fn'], [s?'atanh(':'atan(',s?'tanh⁻¹':'tan⁻¹',s?'pck-fn alt':'pck-fn'], ['exp(','eˣ','pck-fn'], [s?'ncr':'inv',s?'nCr':'1/x',s?'pck-fn alt':'pck-fn'],
      [s?'^3':'^2',s?'x³':'x²',s?'pck-fn alt':'pck-fn'], ['^','xʸ','pck-fn'], [s?'cbrt(':'sqrt(',s?'∛':'√',s?'pck-fn alt':'pck-fn'], [s?'abs(':'!',s?'|x|':'x!',s?'pck-fn alt':'pck-fn'], [s?',':'%',s?',':'%',s?'pck-fn alt':'pck-fn'],
      ['7','7','pck-num'], ['8','8','pck-num'], ['9','9','pck-num'], ['÷','÷','pck-op'], ['C','C','pck-clr'],
      ['4','4','pck-num'], ['5','5','pck-num'], ['6','6','pck-num'], ['×','×','pck-op'], ['(','(','pck-fn'],
      ['1','1','pck-num'], ['2','2','pck-num'], ['3','3','pck-num'], ['−','−','pck-op'], [')',')','pck-fn'],
      ['0','0','pck-num'], ['.','.','pck-num'], ['+','+','pck-op'], ['=','=','pck-eq']
    ];
  }

  function ensureDlg(){
    let d=document.getElementById('ngs-calc-dlg');
    if(d)return d;
    d=document.createElement('dialog');
    d.id='ngs-calc-dlg';
    d.className='pcalc-dlg';
    d.setAttribute('closedby','any');
    d.setAttribute('aria-labelledby','ngs-calc-title');
    if(!('closedBy' in HTMLDialogElement.prototype)){
      let out=false;
      const isOut=e=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
      d.addEventListener('pointerdown',e=>{out=isOut(e)});
      d.addEventListener('pointerup',e=>{if(out&&isOut(e))d.close()});
    }
    d.addEventListener('close',()=>{d.returnValue=''});
    document.body.appendChild(d);
    return d;
  }

  function calcPH(){
    const raw=String(PC.phVal||'').trim();
    if(!raw)return null;
    const ev=pcalcEval(raw,true,0,0);
    const v=ev.ok&&!ev.empty?ev.val:Number(raw);
    if(!Number.isFinite(v))return null;
    let ph;
    if(PC.phMode==='ph')ph=v;
    else if(PC.phMode==='poh')ph=14-v;
    else if(PC.phMode==='h'){if(v<=0)return null;ph=-Math.log10(v)}
    else{if(v<=0)return null;ph=14+Math.log10(v)}
    const poh=14-ph,h=Math.pow(10,-ph),oh=Math.pow(10,-poh);
    const kind=Math.abs(ph-7)<1e-6?'neutral':ph<7?'acid':'base';
    return {ph,poh,h,oh,kind};
  }

  function calcDNA(){
    const tot=Number(PC.dnaTotal),sv=Number(PC.dnaSubVal);
    if(!Number.isFinite(tot)||tot<=0)return null;
    const M=PC.dnaMode==='M'?tot:tot*2;
    const m=M/2,N=M/2;
    let A=null,G=null;
    if(Number.isFinite(sv)&&sv>0){
      if(PC.dnaSub==='pctA'){if(sv>=50)return {err:'%A ≥ 50%'};A=M*sv/100;G=M*(50-sv)/100}
      else if(PC.dnaSub==='pctG'){if(sv>=50)return {err:'%G ≥ 50%'};G=M*sv/100;A=M*(50-sv)/100}
      else if(PC.dnaSub==='A'){if(sv>=N)return {err:'A ≥ M/2'};A=sv;G=N-sv}
      else if(PC.dnaSub==='G'){if(sv>=N)return {err:'G ≥ M/2'};G=sv;A=N-sv}
    }
    return {
      M,m,N,
      L_A:N*3.4,L_nm:N*0.34,
      turns:M/20,mass:M*300,aa:Math.max(0,Math.floor(m/3)-1),
      A,G,pA:A!=null?A/M*100:null,pG:G!=null?G/M*100:null,
      LH:(A!=null&&G!=null)?(2*A+3*G):null
    };
  }

  function paintPrev(d){
    const pv=d.querySelector('#pcalc-prev'),ml=d.querySelector('#pcalc-ans');
    if(ml)ml.textContent=(PC.mem?`M=${fmt(PC.mem,'NORM')}  `:'')+(PC.ans?`Ans=${fmt(PC.ans)}`:'');
    if(!pv)return;
    if(PC.justEq||!PC.expr){pv.textContent='';return}
    const r=pcalcEval(PC.expr,PC.deg,PC.ans,PC.mem);
    pv.textContent=r.ok&&!r.empty?`= ${fmt(r.val)}`:'';
  }

  function commit(d){
    const inp=d.querySelector('#pcalc-in'),pv=d.querySelector('#pcalc-prev');
    const r=pcalcEval(PC.expr,PC.deg,PC.ans,PC.mem);
    if(!r.ok||r.empty){
      if(pv&&!r.empty)pv.textContent=uiLang()=='en'?'Error':'កំហុស';
      return;
    }
    const resStr=fmt(r.val);
    PC.hist=[{e:PC.expr,r:fmt(r.val,'NORM')},...PC.hist.filter(h=>h.e!==PC.expr)].slice(0,10);
    try{localStorage.setItem('ngs-pcalc-hist',JSON.stringify(PC.hist))}catch(e){}
    PC.ans=r.val;
    PC.expr=resStr;
    PC.justEq=true;
    if(inp)inp.value=PC.expr;
    paintPrev(d);
    const hb=d.querySelector('#pcalc-hist');
    if(hb&&PC.showHist)hb.innerHTML=histInner();
  }

  function histInner(){
    if(!PC.hist.length)return `<span class="text-[11px] text-slate-400">${uiLang()=='en'?'No history yet':'មិនទាន់មានប្រវត្តិ'}</span>`;
    return PC.hist.map(h=>`<button type="button" class="pcalc-hi" data-hi="${esc(h.r)}">${esc(h.e)} = <b>${esc(h.r)}</b></button>`).join('');
  }

  function insertToExpr(val,label){
    if(PC.justEq)PC.expr='';
    PC.justEq=false;
    PC.expr+=val;
    PC.tab='calc';
    if(label&&typeof toast=='function')toast(label);
    const d=ensureDlg();
    renderDlg(d);
  }

  function renderCalcTab(en){
    return `
      <div class="pcalc-disp">
        <div class="pcalc-meta">
          <span id="pcalc-ans" class="truncate">${(PC.mem?`M=${esc(fmt(PC.mem,'NORM'))}  `:'')+(PC.ans?`Ans=${esc(fmt(PC.ans))}`:'')}</span>
          <div class="pcalc-badges shrink-0">
            <button type="button" id="pcalc-copy" class="pcalc-mini-btn" title="${en?'Copy':'ចម្លង'}" aria-label="${en?'Copy result':'ចម្លងលទ្ធផល'}"><i class="fa-solid fa-copy"></i></button>
            <button type="button" id="pcalc-fmt" class="pcalc-mini-btn${PC.fmtMode!=='NORM'?' on':''}" title="${en?'Number format: NORM / SCI / ENG':'ទម្រង់លេខ៖ NORM / SCI / ENG'}">${PC.fmtMode}</button>
            <span id="pcalc-mode" class="font-bold text-amber-400">${PC.deg?'DEG':'RAD'}</span>
          </div>
        </div>
        <input id="pcalc-in" type="text" inputmode="none" autocomplete="off" spellcheck="false" class="pcalc-in" value="${esc(PC.expr)}" placeholder="0" aria-label="${en?'Expression':'កន្សោមគណនា'}">
        <div id="pcalc-prev" class="pcalc-prev"></div>
      </div>
      <div class="pcalc-util">
        <button type="button" data-pu="shift" class="pck-u${PC.shift?' on':''}">2nd</button>
        <button type="button" data-pu="mp" class="pck-u">M+</button>
        <button type="button" data-pu="mm" class="pck-u">M−</button>
        <button type="button" data-pu="mr" class="pck-u">MR</button>
        <button type="button" data-pu="mc" class="pck-u">MC</button>
        <button type="button" data-pu="hist" class="pck-u${PC.showHist?' on':''}" aria-label="${en?'History':'ប្រវត្តិ'}"><i class="fa-solid fa-clock-rotate-left"></i></button>
      </div>
      ${PC.showHist?`<div id="pcalc-hist" class="pcalc-hist">${histInner()}</div>`:''}
      <div class="pcalc-grid">
        ${getKeys().map(([v,lbl,cls])=>`<button type="button" data-pk="${v}" class="pck ${cls}"${v==='DEL'?` aria-label="${en?'Backspace':'លុបមួយតួ'}"`:''}>${lbl}</button>`).join('')}
      </div>`;
  }

  function renderConstTab(en){
    const cats=[['all',en?'All':'ទាំងអស់'],['phys',en?'Physics':'រូបវិទ្យា'],['chem',en?'Chemistry':'គីមី'],['bio',en?'Biology':'ជីវវិទ្យា']];
    const list=PC.cCat==='all'?CONSTS:CONSTS.filter(c=>c[6]===PC.cCat);
    return `<div class="pcalc-panel">
      <div class="pcalc-pills">${cats.map(([k,l])=>`<button type="button" class="pcalc-pill${PC.cCat===k?' on':''}" data-cc="${k}">${l}</button>`).join('')}</div>
      <div class="pcalc-cgrid">
        ${list.map(([sym,disp,expr,unit,ne,nk])=>`<button type="button" class="pcalc-ccard" data-cv="${esc(expr)}" data-cl="${esc(`${sym} = ${disp}${unit?' '+unit:''}`)}">
          <div class="pcalc-ccard-top"><span class="pcalc-ccard-sym">${sym}</span><span class="pcalc-ccard-val">${disp}</span></div>
          <span class="pcalc-ccard-nm">${en?ne:nk}${unit?` · ${unit}`:''}</span>
        </button>`).join('')}
      </div>
      <p class="text-[11px] text-slate-400 text-center">${en?'From your Google Drive STUDY PDFs · tap to insert':'ដកស្រង់ពីឯកសារ Google Drive STUDY · ចុចដើម្បីបញ្ចូល'}</p>
    </div>`;
  }

  function renderPHTab(en){
    const r=calcPH();
    const modes=[['ph','pH'],['poh','pOH'],['h','[H⁺]'],['oh','[OH⁻]']];
    const clsLbl=r?(r.kind==='acid'?(en?'Acidic (25°C)':'អាស៊ីត (25°C)'):r.kind==='base'?(en?'Basic (25°C)':'បាស (25°C)'):(en?'Neutral (25°C)':'ណឺត (25°C)')):'';
    const clsCol=r?(r.kind==='acid'?'text-red-400':r.kind==='base'?'text-sky-400':'text-emerald-400'):'';
    return `<div class="pcalc-panel">
      <div class="pcalc-pills">${modes.map(([k,l])=>`<button type="button" class="pcalc-pill${PC.phMode===k?' on':''}" data-phm="${k}">${l}</button>`).join('')}</div>
      <input id="pcalc-ph-in" type="text" inputmode="decimal" class="pcalc-inp font-mono" value="${esc(PC.phVal)}" placeholder="${PC.phMode==='ph'||PC.phMode==='poh'?'ឧ. 3 ឬ 11.5':'ឧ. 1×10^(-3) ឬ 0.001'}">
      ${r?`<div class="text-center text-xs font-bold ${clsCol}">${clsLbl}</div>
      <div class="pcalc-resgrid">
        <button type="button" class="pcalc-rcard text-left" data-cv="${esc(fmtExpr(r.ph))}" data-cl="pH = ${esc(fmtPlain(r.ph))}"><small>pH</small><b>${fmtPlain(r.ph)}</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${esc(fmtExpr(r.poh))}" data-cl="pOH = ${esc(fmtPlain(r.poh))}"><small>pOH</small><b>${fmtPlain(r.poh)}</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${esc(fmtExpr(r.h))}" data-cl="[H⁺] = ${esc(fmtPlain(r.h))} M"><small>[H⁺] (mol/L)</small><b>${fmtPlain(r.h)}</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${esc(fmtExpr(r.oh))}" data-cl="[OH⁻] = ${esc(fmtPlain(r.oh))} M"><small>[OH⁻] (mol/L)</small><b>${fmtPlain(r.oh)}</b></button>
      </div>
      <p class="text-[11px] text-slate-400 text-center">${en?'Tap any value to send it to Calc':'ចុចលើលទ្ធផលណាមួយ ដើម្បីបញ្ជូនទៅ Calc'}</p>`
      :`<p class="text-xs text-slate-400 text-center py-4">${en?'Enter a valid value (e.g. 3 or 1×10^(-4))':'សូមបញ្ចូលតម្លៃត្រឹមត្រូវ (ឧ. 3 ឬ 1×10^(-4))'}</p>`}
    </div>`;
  }

  function renderUnitTab(en){
    const c=UCATS[PC.uCat]||UCATS.length;
    const uk=Object.keys(c.u);
    if(!uk.includes(PC.uFrom))PC.uFrom=c.def[0];
    if(!uk.includes(PC.uTo))PC.uTo=c.def[1];
    const num=Number(PC.uVal),out=Number.isFinite(num)?convVal(PC.uCat,num,PC.uFrom,PC.uTo):NaN;
    const outStr=fmtPlain(out),outEx=fmtExpr(out);
    return `<div class="pcalc-panel">
      <div class="pcalc-pills">${Object.entries(UCATS).map(([k,v])=>`<button type="button" class="pcalc-pill${PC.uCat===k?' on':''}" data-uc="${k}">${en?v.en:v.km}</button>`).join('')}</div>
      <div class="pcalc-actrow">
        <select id="pcalc-uf" class="pcalc-inp flex-1 text-xs">${uk.map(k=>`<option value="${esc(k)}"${PC.uFrom===k?' selected':''}>${esc(c.u[k][0])}</option>`).join('')}</select>
        <button type="button" id="pcalc-uswap" class="ib shrink-0" aria-label="${en?'Swap':'ប្តូរ'}"><i class="fa-solid fa-right-left text-xs"></i></button>
        <select id="pcalc-ut" class="pcalc-inp flex-1 text-xs">${uk.map(k=>`<option value="${esc(k)}"${PC.uTo===k?' selected':''}>${esc(c.u[k][0])}</option>`).join('')}</select>
      </div>
      <input id="pcalc-uv" type="number" step="any" class="pcalc-inp font-mono text-base" value="${esc(PC.uVal)}" placeholder="0">
      <button type="button" id="pcalc-uout" class="pcalc-rcard text-center" data-cv="${esc(outEx)}" data-cl="${esc(`${PC.uVal} ${PC.uFrom} = ${outStr} ${PC.uTo}`)}">
        <small>${esc(PC.uFrom)} → ${esc(PC.uTo)} (${en?'tap to use in Calc':'ចុចដើម្បីប្រើក្នុង Calc'})</small>
        <b class="text-base text-sky-400">${esc(outStr)}</b>
      </button>
    </div>`;
  }

  function renderDNATab(en){
    const r=calcDNA();
    return `<div class="pcalc-panel">
      <div class="pcalc-actrow">
        <select id="pcalc-dm" class="pcalc-inp w-auto text-xs">
          <option value="M"${PC.dnaMode==='M'?' selected':''}>M (ADN)</option>
          <option value="m"${PC.dnaMode==='m'?' selected':''}>m (ARNm)</option>
        </select>
        <input id="pcalc-dt" type="number" step="any" class="pcalc-inp font-mono flex-1" value="${esc(PC.dnaTotal)}" placeholder="${en?'Total':'ចំនួនសរុប'}">
      </div>
      <div class="pcalc-actrow">
        <select id="pcalc-ds" class="pcalc-inp w-auto text-xs">
          <option value="pctA"${PC.dnaSub==='pctA'?' selected':''}>%A = %T</option>
          <option value="pctG"${PC.dnaSub==='pctG'?' selected':''}>%G = %C</option>
          <option value="A"${PC.dnaSub==='A'?' selected':''}>A = T</option>
          <option value="G"${PC.dnaSub==='G'?' selected':''}>G = C</option>
        </select>
        <input id="pcalc-dv" type="number" step="any" class="pcalc-inp font-mono flex-1" value="${esc(PC.dnaSubVal)}" placeholder="${en?'Optional':'ស្រេចចិត្ត'}">
      </div>
      ${r?.err?`<p class="text-xs text-red-400 text-center py-2">⚠ ${esc(r.err)}</p>`:r?`<div class="pcalc-resgrid">
        <button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.M)}" data-cl="M = ${fmtPlain(r.M)}"><small>M (ADN)</small><b>${fmtPlain(r.M)}</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.m)}" data-cl="m = ${fmtPlain(r.m)}"><small>m (ARNm = M/2)</small><b>${fmtPlain(r.m)}</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.L_A)}" data-cl="L = ${fmtPlain(r.L_A)} Å"><small>L (Å / nm)</small><b>${fmtPlain(r.L_A)} Å (${fmtPlain(r.L_nm)} nm)</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.turns)}" data-cl="C = ${fmtPlain(r.turns)}"><small>${en?'Turns (C)':'ជុំ (C = M/20)'}</small><b>${fmtPlain(r.turns)}</b></button>
        ${r.A!=null?`<button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.A)}" data-cl="A = T = ${fmtPlain(r.A)}"><small>A = T (${fmtPlain(r.pA)}%)</small><b>${fmtPlain(r.A)}</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.G)}" data-cl="G = C = ${fmtPlain(r.G)}"><small>G = C (${fmtPlain(r.pG)}%)</small><b>${fmtPlain(r.G)}</b></button>
        <button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.LH)}" data-cl="LH = ${fmtPlain(r.LH)}"><small>LH = 2A + 3G</small><b>${fmtPlain(r.LH)}</b></button>`:''}
        <button type="button" class="pcalc-rcard text-left" data-cv="${fmtPlain(r.aa)}" data-cl="AA = ${fmtPlain(r.aa)}"><small>${en?'Amino acids':'អាស៊ីតអាមីណេ (m/3−1)'}</small><b>${fmtPlain(r.aa)}</b></button>
      </div>`:''}
    </div>`;
  }

  function renderDlg(d){
    const en=uiLang()=='en';
    const tabs=[
      ['calc',en?'Calc':'គណនា'],
      ['const',en?'Const':'ថេរវិទ្យាសាស្ត្រ'],
      ['ph','pH'],
      ['unit',en?'Units':'ខ្នាត'],
      ['dna','ADN']
    ];
    let body='';
    if(PC.tab==='calc')body=renderCalcTab(en);
    else if(PC.tab==='const')body=renderConstTab(en);
    else if(PC.tab==='ph')body=renderPHTab(en);
    else if(PC.tab==='unit')body=renderUnitTab(en);
    else if(PC.tab==='dna')body=renderDNATab(en);

    d.innerHTML=`
      <div class="pcalc-hd">
        <div class="flex items-center gap-2 min-w-0">
          ${HEADER_SVG}
          <h1 id="ngs-calc-title" class="font-extrabold text-sm leading-tight truncate">${en?'Scientific Calculator':'ម៉ាស៊ីនគិតលេខវិទ្យាសាស្ត្រ'}</h1>
        </div>
        <form method="dialog"><button type="submit" class="ib" aria-label="${en?'Close':'បិទ'}"><i class="fa-solid fa-xmark text-sm"></i></button></form>
      </div>
      <div class="pcalc-tabs" role="tablist">
        ${tabs.map(([k,l])=>`<button type="button" role="tab" aria-selected="${PC.tab===k}" class="pcalc-tab${PC.tab===k?' on':''}" data-ptab="${k}">${l}</button>`).join('')}
      </div>
      <div class="pcalc-body">${body}</div>`;

    d.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{PC.tab=b.dataset.ptab;renderDlg(d)});
    d.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{if(b.dataset.cv&&b.dataset.cv!=='—')insertToExpr(b.dataset.cv,b.dataset.cl)});

    if(PC.tab==='calc'){
      const inp=d.querySelector('#pcalc-in');
      inp.oninput=()=>{PC.expr=inp.value;PC.justEq=false;paintPrev(d)};
      inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit(d)}};
      const cp=d.querySelector('#pcalc-copy');
      if(cp)cp.onclick=()=>{const t=inp.value||String(PC.ans||'');if(t)navigator.clipboard?.writeText(t).then(()=>toast(en?'Copied ✓':'បានចម្លង ✓')).catch(()=>{})};
      const fm=d.querySelector('#pcalc-fmt');
      if(fm)fm.onclick=()=>{
        const order=['NORM','SCI','ENG'];
        PC.fmtMode=order[(order.indexOf(PC.fmtMode)+1)%3];
        if(PC.justEq&&PC.ans)PC.expr=fmt(PC.ans);
        renderDlg(d);
      };
      d.querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>{
        const u=b.dataset.pu;
        if(u==='shift'){PC.shift=!PC.shift;renderDlg(d);return}
        if(u==='hist'){PC.showHist=!PC.showHist;renderDlg(d);return}
        if(u==='mc'){PC.mem=0;toast(en?'Memory cleared':'បានសម្អាតអង្គចងចាំ');paintPrev(d);return}
        if(u==='mr'){if(PC.justEq)PC.expr='';PC.justEq=false;PC.expr+='M';inp.value=PC.expr;paintPrev(d);return}
        if(u==='mp'||u==='mm'){
          const r=PC.expr?pcalcEval(PC.expr,PC.deg,PC.ans,PC.mem):{ok:true,val:PC.ans};
          if(r.ok&&Number.isFinite(r.val)){PC.mem+=u==='mp'?r.val:-r.val;toast(`M = ${fmt(PC.mem,'NORM')}`);paintPrev(d)}
        }
      });
      d.querySelectorAll('[data-hi]').forEach(b=>b.onclick=()=>{PC.expr=b.dataset.hi;PC.justEq=false;inp.value=PC.expr;paintPrev(d)});
      d.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{
        const k=b.dataset.pk;
        if(k==='deg'){PC.deg=!PC.deg;b.textContent=PC.deg?'DEG':'RAD';const ml=d.querySelector('#pcalc-mode');if(ml)ml.textContent=PC.deg?'DEG':'RAD';PC.justEq=false;paintPrev(d);return}
        if(k==='C'){PC.expr='';PC.justEq=false;inp.value='';paintPrev(d);return}
        if(k==='DEL'){PC.expr=PC.expr.slice(0,-1);PC.justEq=false;inp.value=PC.expr;paintPrev(d);return}
        if(k==='='){commit(d);return}
        if(k==='inv'){PC.expr=PC.expr?`1/(${PC.expr})`:'1/(';PC.justEq=false;inp.value=PC.expr;paintPrev(d);return}
        if(k==='ncr'){PC.expr=PC.expr?`C(${PC.expr},`:'C(';PC.justEq=false;inp.value=PC.expr;paintPrev(d);return}
        const isOp=/^[+\-−×÷^!%,E]$/.test(k)||k==='^2'||k==='^3';
        if(PC.justEq&&!isOp&&k!=='('&&k!==')')PC.expr='';
        PC.justEq=false;
        PC.expr+=k;
        inp.value=PC.expr;
        paintPrev(d);
      });
      paintPrev(d);
    }else if(PC.tab==='const'){
      d.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{PC.cCat=b.dataset.cc;renderDlg(d)});
    }else if(PC.tab==='ph'){
      d.querySelectorAll('[data-phm]').forEach(b=>b.onclick=()=>{PC.phMode=b.dataset.phm;renderDlg(d)});
      const pi=d.querySelector('#pcalc-ph-in');
      if(pi){pi.oninput=()=>{PC.phVal=pi.value;const pos=pi.selectionStart;renderDlg(d);const ni=d.querySelector('#pcalc-ph-in');if(ni){ni.focus();try{ni.setSelectionRange(pos,pos)}catch(e){}}}}
    }else if(PC.tab==='unit'){
      d.querySelectorAll('[data-uc]').forEach(b=>b.onclick=()=>{PC.uCat=b.dataset.uc;PC.uFrom=UCATS[PC.uCat].def[0];PC.uTo=UCATS[PC.uCat].def[1];renderDlg(d)});
      const uf=d.querySelector('#pcalc-uf'),ut=d.querySelector('#pcalc-ut'),uv=d.querySelector('#pcalc-uv'),sw=d.querySelector('#pcalc-uswap');
      const updU=()=>{
        const o=d.querySelector('#pcalc-uout');if(!o)return;
        const num=Number(PC.uVal),val=Number.isFinite(num)?convVal(PC.uCat,num,PC.uFrom,PC.uTo):NaN,s=fmtPlain(val);
        o.dataset.cv=fmtExpr(val);o.dataset.cl=`${PC.uVal} ${PC.uFrom} = ${s} ${PC.uTo}`;
        const b=o.querySelector('b'),sm=o.querySelector('small');
        if(b)b.textContent=s;if(sm)sm.textContent=`${PC.uFrom} → ${PC.uTo} (${en?'tap to use in Calc':'ចុចដើម្បីប្រើក្នុង Calc'})`;
      };
      if(uf)uf.onchange=()=>{PC.uFrom=uf.value;updU()};
      if(ut)ut.onchange=()=>{PC.uTo=ut.value;updU()};
      if(uv)uv.oninput=()=>{PC.uVal=uv.value;updU()};
      if(sw)sw.onclick=()=>{const t=PC.uFrom;PC.uFrom=PC.uTo;PC.uTo=t;renderDlg(d)};
    }else if(PC.tab==='dna'){
      const dm=d.querySelector('#pcalc-dm'),dt=d.querySelector('#pcalc-dt'),ds=d.querySelector('#pcalc-ds'),dv=d.querySelector('#pcalc-dv');
      if(dm)dm.onchange=()=>{PC.dnaMode=dm.value;renderDlg(d)};
      if(ds)ds.onchange=()=>{PC.dnaSub=ds.value;renderDlg(d)};
      if(dt)dt.oninput=()=>{PC.dnaTotal=dt.value;const pos=dt.selectionStart;renderDlg(d);const n=d.querySelector('#pcalc-dt');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}};
      if(dv)dv.oninput=()=>{PC.dnaSubVal=dv.value;const pos=dv.selectionStart;renderDlg(d);const n=d.querySelector('#pcalc-dv');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}};
    }
  }

  window.pcalcFabHTML=()=>`<button type="button" data-a="pcalc" class="calc-fab" title="${uiLang()=='en'?'Scientific Calculator':'ម៉ាស៊ីនគិតលេខវិទ្យាសាស្ត្រ'}" aria-label="${uiLang()=='en'?'Open calculator':'បើកម៉ាស៊ីនគិតលេខ'}">${ICON_SVG}</button>`;
  window.openPracCalc=ctx=>{
    const sk=ctx||(typeof view=='string'&&['phys','chem','bio','earth','math'].includes(view)?view:'');
    if(['phys','chem','bio'].includes(sk))PC.cCat=sk;
    else if(['earth','math'].includes(sk))PC.cCat='all';
    const d=ensureDlg();
    renderDlg(d);
    if(!d.open)d.showModal();
  };
  A.pcalc=v=>window.openPracCalc(v);
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest&&e.target.closest('[data-a="pcalc"]');
    if(!b)return;
    e.preventDefault();
    e.stopPropagation();
    window.openPracCalc(b.dataset.v);
  },true);
  window.__pcalcEval=pcalcEval;
  window.__pcalcMeta={CONSTS,convVal,calcPH,calcDNA};
})();


