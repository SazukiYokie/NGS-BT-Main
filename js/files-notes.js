// ---------- FILES ----------
let FT='មេរៀន';
const ftsOf=k=>FTS.filter(t=>t[0]!='រូបមន្ត'||SCI.has(k));
const FTS=[['មេរៀន','មេរៀន'],['កិច្ចការផ្ទះ','កិច្ចការផ្ទះ'],['វិញ្ញាសា','វិញ្ញាសា'],['រូបមន្ត','រូបមន្ត']];
let FREN=null; // the file whose name is being edited
const rrBtn=ls=>ls.some(f=>!f.img)?`<button data-a="rrall" class="btn btn-sec text-xs w-full mb-2"><i class="fa-solid fa-rotate text-amber-300"></i>ឲ្យ AI អានឯកសារក្នុង «${FT}» ឡើងវិញជាថ្មី</button>`:'';
const detectYr=nm=>{const m=String(nm||'').replace(/[០-៩]/g,d=>String('០១២៣៤៥៦៧៨៩'.indexOf(d))).match(/(?:^|[^0-9])(201[4-9]|202[0-6])(?:[^0-9]|$)/);return m?m[1]:''};
const YR_OPTS=['','2026','2025','2024','2023','2022','2021','2020','2019','2018','2017','2016','2015','2014'];
let FYR='';
const fRenRow=f=>`<div class="glass-soft p-3 space-y-2 ring-1 ring-emerald-400/50"><div class="flex items-center gap-2"><i class="fa-solid fa-pen text-emerald-400 w-6 text-center"></i><input id="fnm" class="inp flex-1 min-w-0 text-sm" maxlength="120" value="${esc(f.name)}" aria-label="ឈ្មោះថ្មី"></div><div class="flex flex-wrap items-center gap-2"><select id="ftg" class="inp flex-1 min-w-[110px] text-sm" aria-label="ប្រភេទ">${ftsOf(view).map(([v,l])=>`<option value="${v}" ${v==f.tag?'selected':''}>${l}</option>`).join('')}</select><select id="fyr" class="inp shrink-0 text-sm" style="width:110px" aria-label="ឆ្នាំ">${YR_OPTS.map(y=>`<option value="${y}" ${(f.yr||'')==y?'selected':''}>${y?'📅 '+y:'ឆ្នាំ (គ្មាន)'}</option>`).join('')}</select><button data-a="frens" class="btn text-xs whitespace-nowrap"><i class="fa-solid fa-check"></i>រក្សាទុក</button><button data-a="frenx" class="btn btn-sec text-xs whitespace-nowrap">បោះបង់</button></div></div>`;
A.fren=id=>{FREN=id;files();setTimeout(()=>{const i=$('#fnm');if(i){i.focus();i.select()}},60)};
A.frenx=()=>{FREN=null;files()};
A.frens=async()=>{
  const i=$('#fnm');if(!i)return;const k=view,d=sd(k),f=d.files.find(x=>x.id==FREN);if(!f){FREN=null;return files()}
  let nm=i.value.replace(/\s+/g,' ').trim().slice(0,120);if(!nm)return toast('សូមដាក់ឈ្មោះឯកសារ');
  const ex=/\.[A-Za-z0-9]{2,5}$/.exec(f.name)?.[0];if(ex&&!/\.[A-Za-z0-9]{2,5}$/.test(nm))nm+=ex; // keep the extension: the viewer uses it to know pdf from picture
  const tg=$('#ftg')?.value||f.tag,yr=($('#fyr')?.value||'').trim(),ch=nm!=f.name||tg!=f.tag||yr!=(f.yr||'');
  if(ch){f.name=nm;f.tag=tg;if(yr)f.yr=yr;else delete f.yr;if(f.img&&tg!='កិច្ចការផ្ទះ'){delete f.img;f.n=1;f.pend=true}const kn=d.know?.[f.id];if(kn)kn.n=nm;await save(k)}
  FREN=null;files();if(ch)toast(tg!=FT?'បានរក្សាទុក ✓ — ផ្លាស់ទៅ «'+tg+'»':'បានប្តូរឈ្មោះ ✓')
};
const FT_IC={'មេរៀន':'fa-book-open','កិច្ចការផ្ទះ':'fa-list-check','វិញ្ញាសា':'fa-file-signature','រូបមន្ត':'fa-compass-drafting'};
A.ftag=v=>{if(!ftsOf(view).some(t=>t[0]==v))return;FT=v;FREN=null;FYR='';files()};
A.fyrf=y=>{FYR=FYR==y?'':y;files()};
function files(){
  const tags=ftsOf(view);
  if(!tags.some(t=>t[0]==FT))FT=tags[0][0];
  if(FREN&&!sd(view).files.some(f=>f.id==FREN&&f.tag==FT))FREN=null;
  const d=sd(view),en=isEN(),allTag=d.files.filter(f=>f.tag==FT);
  const yrs=[...new Set(allTag.map(f=>f.yr||detectYr(f.name)).filter(Boolean))].sort((a,b)=>b.localeCompare(a));
  if(FYR&&!yrs.includes(FYR))FYR='';
  const list=FYR?allTag.filter(f=>(f.yr||detectYr(f.name))==FYR):allTag;
  const yrBar=yrs.length?`<div class="flex flex-wrap items-center gap-1.5 mb-2.5"><span class="text-[11px] text-slate-400 font-semibold">📅 ឆ្នាំ៖</span><button data-a="fyrf" data-v="" class="seg !py-1 !px-2 !text-[11px] ${!FYR?'on':''}">ទាំងអស់</button>${yrs.map(y=>`<button data-a="fyrf" data-v="${y}" class="seg !py-1 !px-2 !text-[11px] ${FYR==y?'on':''}">${y}</button>`).join('')}</div>`:'';
  const colsCls=tags.length>=4?'grid-cols-2 sm:grid-cols-4':'grid-cols-3';
  const curLbl=en?(ENTAG[FT]||FT):FT;
  $('#pane').innerHTML=`<div class="ftag-grid ${colsCls}">
    ${tags.map(([v,l])=>{
      const cnt=d.files.filter(f=>f.tag==v).length,on=v==FT;
      const ic=FT_IC[v]||'fa-folder',lbl=en?(ENTAG[v]||l):l;
      return `<button type="button" data-a="ftag" data-v="${v}" class="ftag-btn${on?' on':''}"><span class="ftag-l"><i class="fa-solid ${ic} text-xs shrink-0 ${on?'text-white':'text-sky-400'}"></i><span>${esc(lbl)}</span></span><span class="ftag-cnt">${cnt}</span></button>`;
    }).join('')}
  </div>
  <div class="flex items-center justify-between gap-2 mb-3">
    <p class="text-xs font-semibold text-slate-400 truncate">${esc(curLbl)} · ${allTag.length} ${en?'file(s)':'ឯកសារ'}</p>
    <label class="btn cursor-pointer whitespace-nowrap shrink-0 !py-2 !px-3.5 text-xs" title="ផ្ទុកឡើងឯកសារ .txt ឬ .md សម្រាប់ AI អានភ្លាមៗ"><i class="fa-solid fa-upload"></i>${en?'Upload':'ផ្ទុកឡើង'}<input id="up" type="file" multiple class="hide"></label>
  </div>
  ${yrBar}<div class="space-y-2">${list.map(f=>f.id==FREN?fRenRow(f):`<div class="flex items-center gap-2.5 glass-soft p-3"><i class="fa-solid ${f.n?'fa-file-lines text-blue-400':'fa-image text-purple-400'} text-lg w-6 text-center"></i><div class="min-w-0 flex-1"><p class="text-sm font-medium truncate">${esc(f.name)}</p><p class="text-xs text-slate-400">${(f.yr||detectYr(f.name))?`<span class="text-amber-400 font-semibold">📅 ${esc(f.yr||detectYr(f.name))}</span> · `:""}${f.d}${f.cl>0?' · <span title="មើលបានគ្រប់ឧបករណ៍">☁️</span>':f.cl===-1?' · <span title="ធំជាង 20MB — មានតែលើឧបករណ៍នេះ">📱</span>':''}${f.sh?' · <span class="text-emerald-400" title="បានចែករំលែក">👥</span>':''}${f.from?' · ពី '+esc(f.from):''}${f.img?' · <span class="text-sky-300">📷 រក្សាទុកតែប៉ុណ្ណោះ — AI មិនអាន</span>':f.pend?' · <span class="text-sky-300">⏳ AI នឹងអានពេលប្រើ</span>':f.n?` · AI អានបាន ${f.n} តួអក្សរ${f.lc>=2?` · <span class="text-sky-300 font-semibold">📖 ${f.lc} មេរៀន</span>`:''}`:' · <span class="text-amber-300">AI មិនទាន់អាន</span>'}</p></div><button data-a="fshare" data-v="${f.id}" class="${f.sh?'text-emerald-400 hover:text-emerald-300':'text-slate-400 hover:text-emerald-300'} px-2 py-1 hover:bg-slate-800 rounded-lg" title="${f.sh?'បានចែករំលែក ✓ (ចុចដើម្បីឈប់ចែករំលែក)':'ចែករំលែកឯកសារនេះឱ្យមិត្ត'}" aria-label="ចែករំលែក"><i class="fa-solid fa-share-nodes"></i></button><button data-a="fren" data-v="${f.id}" class="text-emerald-300 px-2 py-1 hover:bg-slate-800 rounded-lg" title="កែឈ្មោះ" aria-label="កែឈ្មោះ"><i class="fa-solid fa-pen"></i></button><button data-a="open" data-v="${f.id}" class="text-blue-300 px-2 py-1 hover:bg-slate-800 rounded-lg" title="បើកមើល"><i class="fa-solid fa-eye"></i></button><button data-a="delf" data-v="${f.id}" class="text-red-400 px-2 py-1 hover:bg-slate-800 rounded-lg" title="លុប"><i class="fa-solid fa-trash"></i></button></div>`).join('')||`<p class="text-sm text-slate-400 py-4 text-center">មិនទាន់មាន ${FT} ទេ។ ផ្ទុកឡើងឯកសារ .txt ឬ .md សម្រាប់ឱ្យ AI អាន។</p>`}</div>${shBox('d')}`;
  shWire();$('#up').onchange=upload;backfillFiles(view);
  const fi=$('#fnm');if(fi)fi.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();A.frens()}else if(e.key=='Escape')A.frenx()};
}

// ---------- MARKDOWN (.md / .txt) EDITOR (#mde: Edit · Preview · Download .md in Preview · Cloud Sync) ----------
let MDE=null;
function mdeClose(force=false){
  if(!MDE)return;
  const en=uiLang()=='en';
  if(!force&&MDE.dirty&&!confirm(en?'You have unsaved changes. Discard and close?':'អ្នកមានការកែប្រែដែលមិនទាន់បានរក្សាទុក។ បោះបង់ ហើយបិទឬ?'))return;
  clearTimeout(MDE.pvT);
  $('#mde')?.remove();
  MDE=null;
}
async function openMdEditor({scope='subj',k,id}){
  const en=uiLang()=='en';
  const f=scope=='vault'?vList(k).find(x=>x.id==id):sd(k).files.find(x=>x.id==id);
  if(!f)return toast(en?'File not found':'រកមិនឃើញឯកសារទេ');
  prog(en?'Loading file…':'កំពុងបើកឯកសារដើម្បីកែសម្រួល…');
  let text='';
  try{
    if(scope=='subj'){
      if(TXT[id]!=null)text=TXT[id];
      else{
        const r=await getDoc(txtRef(k,id)).catch(()=>null);
        if(r&&r.exists())text=r.data().t||'';
      }
      if(!text){
        const b=await getFileBlob(k,f).catch(()=>null);
        if(b)text=await b.text();
      }
    }else{
      const b=await getFileBlob(k,f).catch(()=>null);
      if(b)text=await b.text();
      else{endProg();return toast(en?'Original file is not available on this device':'មិនមានឯកសារដើមនៅលើឧបករណ៍នេះទេ')}
    }
  }catch(e){endProg();return toast(en?'Could not load file':'មិនអាចអានឯកសារបានទេ')}
  endProg();

  if($('#mde'))$('#mde').remove();
  MDE={scope,k,id,f,orig:text,val:text,mode:'edit',dirty:false,findOpen:false,pvT:0,saving:false};
  const el=document.createElement('div');
  el.id='mde';
  el.dataset.mode='edit';
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');

  const tools=[
    ['h1','# H1',en?'Heading 1':'ចំណងជើង ១'],
    ['h2','## H2',en?'Heading 2':'ចំណងជើង ២'],
    ['h3','### H3',en?'Heading 3':'ចំណងជើង ៣'],
    ['b','B',en?'Bold':'អក្សរដិត'],
    ['ul','• List',en?'Bullet list':'ចំណុចរាយ'],
    ['math','$x$',en?'Inline math/chem formula':'រូបមន្តក្នុងជួរ'],
    ['mblk','$$',en?'Display math block':'រូបមន្តដាច់ជួរ'],
    ['tbl','⊞ Table',en?'Insert table':'បញ្ចូលតារាង'],
    ['khv','◌',en?'Khmer dotted circle (\\u25CC)':'រង្វង់ចុចៗសម្រាប់ស្រៈខ្មែរ (◌)'],
    ['lb','↵ Fix lines',en?'Auto-break cramped lines':'ចុះបន្ទាត់ស្វ័យប្រវត្តិ']
  ];

  el.innerHTML=`
    <div class="wtop">
      <button type="button" data-me="close" class="wib" title="${en?'Close':'បិទ'}" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button>
      <div class="min-w-0 flex-1">
        <b class="block text-sm truncate">${esc(f.name)}</b>
        <span id="mde-sub" class="text-[11px] text-slate-400 block truncate"></span>
      </div>
      <div class="inline-flex p-0.5 rounded-xl bg-slate-800/70 border border-slate-700/50 gap-0.5 shrink-0">
        <button type="button" data-me="mode" data-mv="edit" class="seg !border-0 !py-1 !px-2.5 !text-[11px] on">${en?'Edit':'កែ'}</button>
        <button type="button" data-me="mode" data-mv="preview" class="seg !border-0 !py-1 !px-2.5 !text-[11px] !bg-transparent">${en?'Preview':'មើល'}</button>
      </div>
      <button type="button" id="mde-dl" data-me="dl" class="btn btn-sec !min-h-[36px] !py-1.5 !px-2.5 text-xs whitespace-nowrap hide" title="${en?'Download .md':'ទាញយក .md'}"><i class="fa-solid fa-download text-emerald-400"></i><span>.md</span></button>
      <button type="button" id="mde-save" data-me="save" class="btn !min-h-[36px] !py-1.5 !px-3 text-xs shrink-0"><i class="fa-solid fa-floppy-disk"></i><span>${en?'Save':'រក្សាទុក'}</span></button>
    </div>
    <div id="mde-bar" class="mde-bar noscroll">
      ${tools.map(([id2,lbl,tip])=>`<button type="button" data-me="ins" data-mv="${id2}" class="mde-tb" title="${esc(tip)}">${esc(lbl)}</button>`).join('')}
      <button type="button" id="mde-fbtn" data-me="find" class="mde-tb ml-auto" title="${en?'Find & Replace (Ctrl+H)':'ស្វែងរក និងជំនួស (Ctrl+H)'}"><i class="fa-solid fa-magnifying-glass text-[10px]"></i><span>${en?'Find':'ស្វែងរក'}</span></button>
    </div>
    <div id="mde-find" class="mde-find hide">
      <input id="mde-fq" class="inp !py-1.5 !text-xs flex-1 min-w-[130px]" placeholder="${en?'Find text…':'ស្វែងរកពាក្យ…'}" autocomplete="off">
      <span id="mde-fcnt" class="text-[11px] text-slate-400 tabular-nums whitespace-nowrap">0</span>
      <input id="mde-fr" class="inp !py-1.5 !text-xs flex-1 min-w-[130px]" placeholder="${en?'Replace with…':'ជំនួសដោយ…'}" autocomplete="off">
      <button type="button" data-me="rep1" class="btn btn-sec !min-h-[32px] !py-1 !px-2.5 text-xs whitespace-nowrap">${en?'Replace':'ជំនួស ១'}</button>
      <button type="button" data-me="repall" class="btn !min-h-[32px] !py-1 !px-2.5 text-xs whitespace-nowrap">${en?'All':'ទាំងអស់'}</button>
    </div>
    <div class="mde-body">
      <div id="mde-edw" class="mde-ed-wrap">
        <textarea id="mde-ta" class="mde-ta" spellcheck="false" placeholder="${en?'Edit Markdown content here…':'កែសម្រួលខ្លឹមសារ Markdown នៅទីនេះ…'}"></textarea>
      </div>
      <div id="mde-pvw" class="mde-pv-wrap hide">
        <div class="mde-pv-card"><div id="mde-pv" class="md text-sm leading-relaxed break-words"></div></div>
      </div>
    </div>
    <div class="mde-ft">
      <span id="mde-stat" class="tabular-nums truncate"></span>
      <span id="mde-st" class="whitespace-nowrap"></span>
    </div>`;

  document.body.appendChild(el);
  const ta=el.querySelector('#mde-ta'),edw=el.querySelector('#mde-edw'),pvw=el.querySelector('#mde-pvw'),pv=el.querySelector('#mde-pv');
  const bar=el.querySelector('#mde-bar'),fnd=el.querySelector('#mde-find'),dlBtn=el.querySelector('#mde-dl');
  ta.value=text;

  const paintPreview=()=>{
    if(!MDE||MDE.mode!='preview')return;
    pv.innerHTML=MDE.val.trim()?md(MDE.val):`<p class="text-sm text-slate-400 text-center py-8">${en?'Nothing to preview yet':'មិនទាន់មានអត្ថបទសម្រាប់មើលជាមុនទេ'}</p>`;
    rm(pv);
  };
  const updFindCount=()=>{
    const q=el.querySelector('#mde-fq')?.value||'',cnt=el.querySelector('#mde-fcnt');
    if(!cnt)return;
    if(!q){cnt.textContent='0';return}
    let n=0,pos=0;
    while((pos=MDE.val.indexOf(q,pos))!==-1){n++;pos+=q.length}
    cnt.textContent=en?`${n} found`:`${n} កន្លែង`;
  };
  const syncMeta=()=>{
    const v=MDE.val,lines=v?v.split('\n').length:0,les=parseMdLessons(v).length;
    MDE.dirty=v!==MDE.orig;
    const sub=el.querySelector('#mde-sub'),stat=el.querySelector('#mde-stat'),st=el.querySelector('#mde-st');
    if(sub)sub.textContent=(scope=='vault'?(en?'Vault File':'ឃ្លាំងឯកសារ'):(subj(k)?.[en?2:1]||''))+(les>=2?(en?` · 📖 ${les} lessons`:` · 📖 ${les} មេរៀន`):'');
    if(stat)stat.textContent=en?`${v.length.toLocaleString()} chars · ${lines} lines${les>=2?` · 📖 ${les} lessons`:''}`:`${v.length.toLocaleString()} តួអក្សរ · ${lines} បន្ទាត់${les>=2?` · 📖 ${les} មេរៀន`:''}`;
    if(st)st.innerHTML=MDE.dirty?`<span class="mde-dot"></span><span class="text-amber-400 font-semibold">${en?'Unsaved changes':'មានការកែប្រែមិនទាន់រក្សាទុក'}</span>`:`<span class="text-emerald-400 font-semibold">✓ ${en?'Saved':'បានរក្សាទុក'}</span>`;
    if(MDE.findOpen)updFindCount();
  };
  const setMode=mdMode=>{
    MDE.mode=mdMode;
    el.dataset.mode=mdMode;
    const isPv=mdMode=='preview';
    edw.classList.toggle('hide',isPv);
    pvw.classList.toggle('hide',!isPv);
    if(bar)bar.classList.toggle('hide',isPv);
    if(fnd)fnd.classList.toggle('hide',isPv||!MDE.findOpen);
    if(dlBtn)dlBtn.classList.toggle('hide',!isPv);
    el.querySelectorAll('[data-me="mode"]').forEach(b=>{
      const on=b.dataset.mv==mdMode;
      b.classList.toggle('on',on);
      b.classList.toggle('!bg-transparent',!on);
    });
    if(isPv)paintPreview();
    else ta.focus();
  };
  const insertTool=t=>{
    const s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.slice(s,e);
    if(t=='lb'){
      const next=fmtLineBreaks(fixKhVowels(ta.value));
      if(next===ta.value)return toast(en?'Line breaks already look clean ✓':'ការចុះបន្ទាត់ស្អាតរួចហើយ ✓');
      ta.value=next;MDE.val=next;syncMeta();
      return toast(en?'Formatted line breaks ✓':'បានរៀបចំចុះបន្ទាត់ស្អាតរួចរាល់ ✓');
    }
    let rep='',curOff=0;
    if(t=='h1'){rep='# '+(sel||'ចំណងជើង');curOff=rep.length}
    else if(t=='h2'){rep='## '+(sel||'មេរៀន');curOff=rep.length}
    else if(t=='h3'){rep='### '+(sel||'ចំណុចរង');curOff=rep.length}
    else if(t=='b'){rep='**'+(sel||'អក្សរដិត')+'**';curOff=sel?rep.length:rep.length-2}
    else if(t=='ul'){rep=sel?sel.split('\n').map(l=>l.trim()?'- '+l.replace(/^[-*•]\s*/,''):l).join('\n'):'- ';curOff=rep.length}
    else if(t=='math'){rep='$'+(sel||'\\mathrm{H_2O}')+'$';curOff=sel?rep.length:rep.length-1}
    else if(t=='mblk'){rep='\n$$\n'+(sel||'x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}')+'\n$$\n';curOff=sel?rep.length:rep.length-4}
    else if(t=='tbl'){rep='\n| លក្ខណៈ | ទី១ | ទី២ |\n|---|---|---|\n|  |  |  |\n';curOff=rep.length}
    else if(t=='khv'){rep='\u25CC';curOff=1}
    ta.setRangeText(rep,s,e,'end');
    ta.selectionStart=ta.selectionEnd=s+curOff;
    ta.focus();
    MDE.val=ta.value;syncMeta();
  };
  const doSave=async()=>{
    if(!MDE||MDE.saving)return;
    const raw=ta.value.slice(0,200000);
    MDE.saving=true;
    const sBtn=el.querySelector('#mde-save');if(sBtn)sBtn.disabled=true;
    prog(en?'Saving .md file…':'កំពុងរក្សាទុកឯកសារ .md…');
    try{
      const mime=f.name.toLowerCase().endsWith('.md')?'text/markdown;charset=utf-8':'text/plain;charset=utf-8';
      const fileObj=new File([raw],f.name,{type:mime});
      await idbPut(id,fileObj);
      const oldChunks=f.cl>0?f.cl:0;
      if(scope=='subj'){
        TXT[id]=raw;
        await setDoc(txtRef(k,id),{t:raw});
        const ls=parseMdLessons(raw);
        MD_LCACHE[id]={len:raw.length,ls};
        f.n=raw.length;delete f.pend;
        if(ls.length>=2)f.lc=ls.length;else delete f.lc;
        f.ct=mime;
        if(sd(k).know&&sd(k).know[id])delete sd(k).know[id];
        f.cl=0;
        if(!OFFLINE()){
          await cloudCopy(k,f).catch(()=>{});
          const newChunks=f.cl>0?f.cl:0;
          for(let ci=newChunks;ci<oldChunks;ci++)deleteDoc(blobRef(k,id,ci)).catch(()=>{});
          if(f.sh){
            const item={name:f.name,tag:f.tag||'មេរៀន',t:utf8Trim(raw,330000)};
            await shPut('d',k,f.name,[item],f,true).catch(()=>{});
          }
        }
        await save(k);
        if(view==k&&tab=='files')files();
      }else{
        f.sz=fileObj.size;f.ct=mime;f.cl=0;
        if(!OFFLINE()){
          await cloudCopy(k,f).catch(()=>{});
          const newChunks=f.cl>0?f.cl:0;
          for(let ci=newChunks;ci<oldChunks;ci++)deleteDoc(blobRef(k,id,ci)).catch(()=>{});
        }
        await save(k);
        if(view=='vault'&&VSUB==k)vaultView();
      }
      MDE.orig=MDE.val=raw;
      syncMeta();
      if(typeof SFX!='undefined')SFX.play('done');
      toast(en?'Saved .md file ✓':'បានរក្សាទុកឯកសារ .md ✓');
    }catch(err){
      toast((en?'Save failed: ':'រក្សាទុកមិនបាន៖ ')+(err?.code||err?.message||''));
    }finally{
      endProg();
      MDE.saving=false;
      if(sBtn)sBtn.disabled=false;
    }
  };

  ta.oninput=()=>{MDE.val=ta.value;syncMeta()};
  ta.onkeydown=e=>{
    if(e.key=='Tab'){
      e.preventDefault();
      const s=ta.selectionStart,en2=ta.selectionEnd;
      ta.setRangeText('  ',s,en2,'end');
      MDE.val=ta.value;syncMeta();
    }
  };
  el.querySelector('#mde-fq').oninput=updFindCount;

  el.onclick=e=>{
    const b=e.target.closest('[data-me]');if(!b)return;
    const act=b.dataset.me,v=b.dataset.mv;
    if(act=='close'){mdeClose(false);return}
    if(act=='mode'){setMode(v);return}
    if(act=='ins'){insertTool(v);return}
    if(act=='save'){doSave();return}
    if(act=='dl'){
      const dlNm=/\.(md|txt)$/i.test(f.name)?f.name:(f.name+'.md');
      const bl=new Blob([MDE.val],{type:'text/markdown;charset=utf-8'});
      const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=dlNm;a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),4000);
      toast(en?'Downloaded '+dlNm+' ✓':'បានទាញយក '+dlNm+' ✓');
      return;
    }
    if(act=='find'){
      MDE.findOpen=!MDE.findOpen;
      fnd.classList.toggle('hide',!MDE.findOpen);
      el.querySelector('#mde-fbtn').classList.toggle('on',MDE.findOpen);
      if(MDE.findOpen){updFindCount();el.querySelector('#mde-fq')?.focus()}
      return;
    }
    if(act=='rep1'||act=='repall'){
      const q=el.querySelector('#mde-fq')?.value||'',r=el.querySelector('#mde-fr')?.value||'';
      if(!q)return toast(en?'Type text to find first':'សូមវាយពាក្យដែលត្រូវស្វែងរកជាមុនសិន');
      if(act=='repall'){
        if(!MDE.val.includes(q))return toast(en?'No match found':'រកមិនឃើញពាក្យនេះទេ');
        const cnt=MDE.val.split(q).length-1;
        ta.value=MDE.val=MDE.val.split(q).join(r);
        syncMeta();
        toast(en?`Replaced ${cnt} occurrence(s) ✓`:`បានជំនួស ${cnt} កន្លែង ✓`);
      }else{
        const from=ta.selectionEnd||0;
        let idx=MDE.val.indexOf(q,from);
        if(idx===-1)idx=MDE.val.indexOf(q,0);
        if(idx===-1)return toast(en?'No match found':'រកមិនឃើញពាក្យនេះទេ');
        ta.setRangeText(r,idx,idx+q.length,'select');
        ta.focus();
        MDE.val=ta.value;syncMeta();
      }
    }
  };
  el.mdeSave=doSave;
  setMode('edit');
  syncMeta();
}
addEventListener('keydown',e=>{
  if(!MDE)return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()=='s'){e.preventDefault();$('#mde')?.mdeSave?.()}
  else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()=='h'&&MDE.mode=='edit'){e.preventDefault();$('#mde-fbtn')?.click()}
  else if(e.key=='Escape'){e.preventDefault();mdeClose(false)}
});

const sleep=ms=>new Promise(r=>setTimeout(r,ms)),prog=m=>{if(typeof JOBS!='undefined'&&JOBS.some(j=>j.status=='run'))return;toast(m);clearTimeout(toast.t);toast.p=1;toast.t=setTimeout(()=>{$('#toast').classList.add('hide');toast.p=0},30000)},
  endProg=()=>{if(toast.p){toast.p=0;clearTimeout(toast.t);$('#toast').classList.add('hide')}};

// ---------- LIVE BACKGROUND GENERATION POPUP (% + ELAPSED TIME + ✕ STOP/CANCEL · ZERO RE-POP) ----------
let JOBS=[],JOB_MIN=false,JOB_IV=null;
function jobFmtElap(sec,en){
  sec=Math.max(0,Math.floor(sec));
  if(sec<60)return en?`${sec}s`:`${sec} វិនាទី`;
  const m=Math.floor(sec/60),s=sec%60;
  return en?(s?`${m}m ${s}s`:`${m}m`):(s?`${m} នាទី ${s} វិនាទី`:`${m} នាទី`);
}
function jobBeep(){try{navigator.vibrate?.([16,28,22])}catch(e){}if(typeof SFX!='undefined')SFX.play('done')}
function jobCalc(j){
  if(j.status=='done')return {pct:100,elap:(j.tEnd-j.t0)/1000};
  if(j.status=='err')return {pct:j.pct||0,elap:((j.tEnd||Date.now())-j.t0)/1000};
  const elap=Math.max(0,(Date.now()-j.t0)/1000);
  const tot=Math.max(1,j.total||1),dn=Math.min(tot,Math.max(0,j.done||0));
  const realFrac=dn/tot;
  let estTotal=j.estSec||25;
  if(dn>0){
    const obsTotal=Math.max(1,elap)/realFrac;
    const w=Math.min(0.82,0.35+realFrac*0.6);
    estTotal=obsTotal*w+estTotal*(1-w);
  }else if(elap>estTotal*0.75){
    estTotal=elap+Math.max(8,estTotal*0.35);
  }
  const cap=dn>=tot?0.96:Math.min(0.95,(dn+0.88)/tot);
  const timeFrac=Math.min(cap,elap/Math.max(4,estTotal));
  const rawPct=Math.max(realFrac*100,timeFrac*100,j.pct||3);
  const pct=Math.min(95,Math.max(3,Math.round(rawPct)));
  j.pct=pct;
  return {pct,elap};
}
function jobTickEnsure(){
  const hasRun=JOBS.some(j=>j.status=='run');
  if(hasRun&&!JOB_IV)JOB_IV=setInterval(jobUpdateInPlace,1000);
  else if(!hasRun&&JOB_IV){clearInterval(JOB_IV);JOB_IV=null}
}
function jobUpdateInPlace(){
  const dock=$('#jobdock');if(!dock||!JOBS.length){jobTickEnsure();return}
  const en=uiLang()=='en';
  if(JOB_MIN){
    const running=JOBS.filter(j=>j.status=='run');
    const pt=dock.querySelector('[data-jpill-txt]');
    if(running.length&&pt){
      const c=jobCalc(running[0]);
      pt.textContent=c.pct+'% · '+jobFmtElap(c.elap,en);
    }
    return;
  }
  for(const j of JOBS){
    if(j.status!='run')continue;
    const card=dock.querySelector(`[data-jid="${j.id}"]`);
    if(!card){jobRender();return}
    const c=jobCalc(j);
    const pctEl=card.querySelector('[data-jpct]');
    if(pctEl)pctEl.textContent=c.pct+'%';
    const barEl=card.querySelector('[data-jbar]');
    if(barEl)barEl.style.width=c.pct+'%';
    const stEl=card.querySelector('[data-jstep]');
    if(stEl)stEl.textContent=j.step||(en?'AI is working…':'AI កំពុងបង្កើត…');
    const elEl=card.querySelector('[data-jelap]');
    if(elEl)elEl.textContent=(en?'Elapsed ':'ចំណាយពេល ')+jobFmtElap(c.elap,en);
    const cntEl=card.querySelector('[data-jcnt]');
    if(cntEl)cntEl.textContent=j.total>1?`${Math.min(j.done,j.total)}/${j.total}`:'';
  }
}
function jobRender(){
  const dock=$('#jobdock');if(!dock)return;
  if(!JOBS.length){dock.innerHTML='';jobTickEnsure();return}
  const en=uiLang()=='en';
  if(JOB_MIN){
    const running=JOBS.filter(j=>j.status=='run'),doneJ=JOBS.find(j=>j.status=='done');
    if(running.length){
      const j=running[0],c=jobCalc(j);
      dock.innerHTML=`<div class="jpill">
        <button type="button" data-jd="exp" class="inline-flex items-center gap-2">
          <span class="jspin"></span>
          <span data-jpill-txt="1" class="tabular-nums">${c.pct}% · ${esc(jobFmtElap(c.elap,en))}</span>
          ${running.length>1?`<span class="px-1.5 py-0.5 rounded-full text-[10px] bg-sky-500/25 text-sky-300">+${running.length-1}</span>`:''}
          <i class="fa-solid fa-chevron-up text-[10px] opacity-75"></i>
        </button>
        <button type="button" data-jd="stop" data-jv="${j.id}" class="w-5 h-5 rounded-full hover:bg-red-500/20 text-slate-400 hover:text-red-400 flex items-center justify-center ml-0.5" title="${en?'Stop':'បញ្ឈប់'}" aria-label="${en?'Stop':'បញ្ឈប់'}"><i class="fa-solid fa-xmark text-[10px]"></i></button>
      </div>`;
    }else if(doneJ){
      dock.innerHTML=`<button type="button" data-jd="exp" class="jpill done">
        <span>✅ 100% · ${esc(en?'Ready!':'រួចរាល់ហើយ!')}</span>
        <i class="fa-solid fa-chevron-up text-[10px] opacity-75"></i>
      </button>`;
    }else{
      JOB_MIN=false;jobRender();return;
    }
    return;
  }
  dock.innerHTML=JOBS.map(j=>{
    const s=subj(j.k)||S[0],c=jobCalc(j),isRun=j.status=='run',isDone=j.status=='done',isErr=j.status=='err';
    const subNm=en?s[2]:s[1];
    const hdrCol=isDone?'text-emerald-400':isErr?'text-amber-400':'text-sky-300';
    return `<div class="jcard${isDone?' done':isErr?' err':''}" data-jid="${j.id}">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}26;color:${s[4]};border:1px solid ${s[4]}48">
            ${isRun?'<span class="jspin"></span>':isDone?'<i class="fa-solid fa-check text-emerald-400"></i>':isErr?'<i class="fa-solid fa-triangle-exclamation text-amber-400"></i>':`<i class="fa-solid ${s[3]}"></i>`}
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-extrabold truncate">${esc(j.title)} <span class="font-normal text-slate-400">· ${esc(subNm)}</span></p>
            <p data-jstep="1" class="text-[11px] ${hdrCol} font-semibold truncate">${isDone?(en?'✅ Completed 100%! Ready':'✅ បង្កើតរួចរាល់ 100%!'):isErr?esc(j.step||(en?'Could not generate':'មិនអាចបង្កើតបានទេ')):esc(j.step||(en?'AI is working…':'AI កំពុងបង្កើត…'))}</p>
          </div>
        </div>
        <div class="flex items-center gap-0.5 shrink-0">
          <span data-jpct="1" class="text-sm font-extrabold tabular-nums mr-1 ${hdrCol}">${isDone?'100%':c.pct+'%'}</span>
          ${isRun?`<button type="button" data-jd="min" class="w-7 h-7 rounded-lg hover:bg-slate-700/50 text-slate-400 flex items-center justify-center" title="${en?'Minimize':'បង្រួមតូច'}" aria-label="បង្រួម"><i class="fa-solid fa-chevron-down text-xs"></i></button><button type="button" data-jd="stop" data-jv="${j.id}" class="w-7 h-7 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 flex items-center justify-center" title="${en?'Stop generation':'បញ្ឈប់ការបង្កើត'}" aria-label="បញ្ឈប់"><i class="fa-solid fa-xmark text-xs"></i></button>`:`<button type="button" data-jd="cls" data-jv="${j.id}" class="w-7 h-7 rounded-lg hover:bg-slate-700/50 text-slate-400 flex items-center justify-center" title="${en?'Close':'បិទ'}" aria-label="បិទ"><i class="fa-solid fa-xmark text-xs"></i></button>`}
        </div>
      </div>
      <div class="jbar"><i data-jbar="1" style="width:${isDone?100:c.pct}%"></i></div>
      ${isRun?`<div class="flex items-center justify-between text-[11px] text-slate-400">
        <span class="tabular-nums"><i class="fa-regular fa-clock mr-1 text-sky-400"></i><span data-jelap="1">${esc((en?'Elapsed ':'ចំណាយពេល ')+jobFmtElap(c.elap,en))}</span></span>
        <span data-jcnt="1" class="tabular-nums">${j.total>1?`${Math.min(j.done,j.total)}/${j.total}`:''}</span>
      </div>`:isDone?`<div class="flex items-center justify-between gap-2 mt-1.5">
        <span class="text-[11px] text-slate-400 truncate">${esc(j.step||'')}${c.elap>=1?` · ${esc(jobFmtElap(c.elap,en))}`:''}</span>
        ${j.onOpen?`<button type="button" data-jd="open" data-jv="${j.id}" class="btn text-xs py-1.5 px-3 shrink-0" style="min-height:34px;background:linear-gradient(135deg,#059669,#10b981)">${en?'Open now':'បើកមើលឥឡូវ'} <i class="fa-solid fa-arrow-right text-[10px]"></i></button>`:''}
      </div>`:`<div class="flex items-center justify-end mt-1"><button type="button" data-jd="cls" data-jv="${j.id}" class="text-xs text-slate-400 hover:underline">${en?'Dismiss':'បិទ'}</button></div>`}
    </div>`;
  }).join('');
}
function jobStart(opts){
  const ac=new AbortController();
  const j={id:'j_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),k:opts.k||view,title:opts.title||'AI',total:Math.max(1,+opts.total||1),done:0,estSec:Math.max(8,+opts.estSec||25),step:opts.step||'',pct:3,status:'run',cancelled:false,ac,sig:ac.signal,onCancel:opts.onCancel||null,t0:Date.now(),tEnd:0,onOpen:null};
  JOBS=JOBS.filter(x=>x.status=='run'||Date.now()-(x.tEnd||0)<25000).slice(-2);
  JOBS.unshift(j);
  JOB_MIN=false;
  jobRender();jobTickEnsure();
  return j;
}
function jobStep(j,done,step){
  if(!j||j.cancelled||j.status!='run')return;
  if(done!=null)j.done=Math.max(j.done,Math.min(j.total,done));
  if(step)j.step=step;
  jobUpdateInPlace();
}
function jobCancel(id){
  const j=JOBS.find(x=>x.id==id);
  if(!j)return;
  j.cancelled=true;j.status='cancel';j.tEnd=Date.now();
  try{j.ac?.abort()}catch(e){}
  try{j.onCancel?.()}catch(e){}
  JOBS=JOBS.filter(x=>x.id!=id);
  jobRender();jobTickEnsure();
  if(typeof SFX!='undefined')SFX.play('tap');
  toast(uiLang()=='en'?'⏹ Stopped generation':'⏹ បានបញ្ឈប់ការបង្កើត ✓');
}
function jobDone(j,step,onOpen,autoHideMs=0){
  if(!j||j.cancelled)return;
  j.status='done';j.done=j.total;j.pct=100;j.tEnd=Date.now();
  if(step)j.step=step;
  j.onOpen=onOpen||null;
  JOB_MIN=false;
  jobRender();jobTickEnsure();jobBeep();
  if(autoHideMs>0){
    const jid=j.id;
    setTimeout(()=>{if(JOBS.some(x=>x.id==jid&&x.status=='done')){JOBS=JOBS.filter(x=>x.id!=jid);jobRender()}},autoHideMs);
  }
}
function jobFail(j,step){
  if(!j||j.cancelled)return;
  j.status='err';j.tEnd=Date.now();
  j.step=step||'មិនអាចបង្កើតបានទេ';
  JOB_MIN=false;
  jobRender();jobTickEnsure();
}
function jobGoTab(k,tb,after){
  try{if($('#fv'))fvClose()}catch(e){}
  try{if($('#gqv'))gqClose()}catch(e){}
  try{$('#bm-m')?.remove()}catch(e){}
  if(view!=k||tab!=tb){view=k;tab=tb;side(false);nav();render()}
  if(after)setTimeout(after,60);
}
$('#jobdock').onclick=e=>{
  const b=e.target.closest('[data-jd]');if(!b)return;
  const act=b.dataset.jd,id=b.dataset.jv;
  if(act=='min'){JOB_MIN=true;jobRender()}
  else if(act=='exp'){JOB_MIN=false;jobRender()}
  else if(act=='stop'){jobCancel(id)}
  else if(act=='cls'){JOBS=JOBS.filter(x=>x.id!=id);jobRender()}
  else if(act=='open'){
    const j=JOBS.find(x=>x.id==id);
    JOBS=JOBS.filter(x=>x.id!=id);jobRender();
    if(j&&j.onOpen)j.onOpen();
  }
};
const garbled=t=>{if(t.length<30)return false;const w=t.split(/\s+/).length,bad=(t.match(/(^|\s)[\u17B6-\u17D3]/g)||[]).length,odd=(t.match(/[^\u0020-\u007E\u1780-\u17FF\u200B-\u200D\u2000-\u206F\s]/g)||[]).length;return bad/w>.08||odd/t.length>.25};
const khc=t=>(String(t).match(/[\u1780-\u17FF]/g)||[]).length;
const parseRange=(txt,N)=>{const st=new Set;String(txt||'').split(/[,\s]+/).forEach(x=>{const m=x.match(/^(\d+)(?:-(\d+))?$/);if(m){const a=+m[1],b=+(m[2]||m[1]);for(let i=Math.max(1,a);i<=Math.min(N,b);i++)st.add(i)}});return st};
// ---------- READING A PDF WITH THE AI (fast pool + instant cancel) ----------
// All image regions of all pages go through ONE pool of a few workers (no waiting at page boundaries). Every request can be aborted,
// so "បោះបង់" stops at once. When the free AI says "busy", all workers rest a few seconds instead of hammering it.
const abortSleep=(ms,sig)=>new Promise(r=>{if(sig?.aborted)return r();const f=()=>{clearTimeout(t);sig?.removeEventListener('abort',f);r()},t=setTimeout(f,ms);sig?.addEventListener('abort',f,{once:true})});
// waits for a promise (page render, page load, offline OCR) but stops waiting the moment the scan is cancelled — a hung step can then never freeze the scan or the cancel button
const until=(pr,sig)=>new Promise((ok,no)=>{const f=()=>no(new Error('abort'));if(sig.aborted)return f();sig.addEventListener('abort',f,{once:true});Promise.resolve(pr).then(v=>{sig.removeEventListener('abort',f);ok(v)},e=>{sig.removeEventListener('abort',f);no(e)})});
let LASTASK=Date.now(); // when the last AI request finished (answer or error): the scan watchdog counts it as a sign of life
const TILE_PROMPT='This image is one region of a textbook or cheat-sheet page (Khmer, English and maths; the script is Khmer, never Thai, Lao or Chinese). Transcribe EXACTLY all the text you can see, in reading order. Do not summarize, do not skip anything, do not add anything. Keep Khmer words exactly as printed. Write maths in LaTeX inside $...$. Take your time and double-check every word against the image. Output only the transcription.';
const blankAI=t=>{t=(t||'').trim();return t.replace(/\s/g,'').length<8||(!/[ក-៿]/.test(t)&&t.length<90&&/\b(no (visible )?text|not (contain|see)|cannot (see|read)|can't (see|read)|blank|empty (page|region|image))\b/i.test(t))};
// one image region → text.  null = the AI could not read it (busy / error), '' = nothing to read there.
// Waiting for a busy AI happens inside ask() (it knows exactly how long each model must rest), so nobody hammers it.
const halves=async img=>{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=img});const h=Math.ceil(im.height/2),ov=Math.round(im.height*.04),mk=(y,hh)=>{const c=document.createElement('canvas');c.width=im.width;c.height=hh;c.getContext('2d').drawImage(im,0,y,im.width,hh,0,0,im.width,hh);return c.toDataURL('image/jpeg',.85)};return [mk(0,Math.min(im.height,h+ov)),mk(Math.max(0,h-ov),im.height-Math.max(0,h-ov))]};
async function scanTile(img,sig,mt=2600,depth=0,rot=0,note=null){
  const msg=[{role:'user',content:[{type:'text',text:TILE_PROMPT},{type:'image_url',image_url:{url:img}}]}];
  for(let a=0;a<2&&!sig.aborted;a++){
    const r=await ask(msg,false,true,null,sig,{mt,budget:80000,maxWait:60000,rot,patient:true,note,effort:'minimal'}); // only as many tokens as this region needs: Groq counts max_tokens against the per-minute limit
    if(r!==null){
      if(LASTCUT&&depth<2&&!sig.aborted){ // the answer hit the limit = the region holds more text than fits: read its two halves separately so nothing is lost
        try{const [x,y]=await halves(img),p1=await scanTile(x,sig,mt,depth+1,rot,note),p2=await scanTile(y,sig,mt,depth+1,rot,note);if(p1!==null&&p2!==null)return (p1+'\n'+p2).trim()}catch(e){if(e.message=='fatal'||e.message=='quota')throw e}
      }
      return blankAI(r)?'':r;
    }
    if(/មិនទាន់មាន API key|គ្មានអ៊ីនធឺណិត/.test(ERR))throw new Error('fatal'); // no AI key / no internet: waiting will not help
    if(ASKLONG>60000)throw new Error('quota'); // the free allowance is used up for a while
    await abortSleep(2500*(a+1),sig);
  }
  return sig.aborted?'':null;
}
async function tilesOf(s){
  const {g,base,land,rows,cols}=s,sc=Math.min(3.2,Math.max(1.6,(land?2600:1900)/base.width)),vp=g.getViewport({scale:sc}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
  await g.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
  const tw=c.width/cols,th=c.height/rows,ov=Math.round(th*.06),tiles=[];
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const y=Math.max(0,r*th-ov),h=Math.min(c.height-y,th+ov*(r?2:1)),t=document.createElement('canvas');t.width=Math.round(tw);t.height=Math.round(h);t.getContext('2d').drawImage(c,k*tw,y,tw,h,0,0,t.width,t.height);tiles.push(t.toDataURL('image/jpeg',.82))}
  return tiles;
}
// Reads every page in `need` and does not give up: pages the AI could not read are tried again (a few rounds, with a rest in between)
// so the student does not have to press 🔄 again and again. Returns the pages that are still unread.
async function scanPages(p,need,T,P,SK,sig,st,upd){
  st.cap=3;st.max=4;st.parts={};let active=0,streak=0,capT=0;
  const pool=async list=>{
    const PG={},Q=[],bad=[];
    for(const n of list){
      if(sig.aborted)return bad;
      let g;try{g=await until(p.getPage(n),sig)}catch(e){return bad}
      st.beat=Date.now();const base=g.getViewport({scale:1}),land=base.width>base.height,dense=(T[n]||'').length>1500,rows=dense?3:2,cols=land&&dense?2:1; // the free vision models need a page cut into regions
      PG[n]={g,base,land,rows,cols,outs:[],left:rows*cols,tiles:null,mt:(T[n]||'').length>=60?Math.min(5000,Math.max(1500,Math.ceil((T[n].length/(rows*cols))*2.4)+400)):4000}; // ≈ tokens this region needs (Khmer is token-hungry); no text layer to judge by → roomy
      for(let i=0;i<rows*cols;i++)Q.push({n,i});
    }
    st.total=Q.length;st.tiles=0;upd();
    const finish=async n=>{
      const s=PG[n],okOuts=s.outs.filter(x=>x!=null&&String(x).trim()),out=okOuts.map(x=>String(x).trim()).join('\n'),missing=s.outs.some(x=>x==null)||s.outs.length<s.rows*s.cols;
      if(missing){if(out)st.parts[n]='--- ទំព័រ '+n+' ---\n'+out+((T[n]||'').length>=30?'\n[អត្ថបទដើមក្នុង PDF]\n'+T[n]:'');bad.push(n)} // some part of the page is unread: try this page again later
      else{
        let o=out;if(!o)o=(T[n]||'').length>=30?T[n]:''; // a blank-looking page: keep the PDF's own text, if any
        else if((T[n]||'').length>=30&&khc(o)<khc(T[n])/1.4*.5)o+='\n[អត្ថបទដើមក្នុង PDF]\n'+T[n];
        P[n]='--- ទំព័រ '+n+' ---\n'+o;delete st.parts[n];st.pages++;
        try{localStorage.setItem(SK,JSON.stringify(P))}catch(e){}
      }
      PG[n]=null;upd();
    };
    let qi=0;
    const worker=async wi=>{
      for(;;){
        while(active>=st.cap&&!sig.aborted&&!st.stop)await abortSleep(300,sig);
        if(sig.aborted||st.stop)return;
        const t=Q[qi++];if(!t)return;
        const s=PG[t.n],r0=RLN;active++;
        try{s.tiles=s.tiles||tilesOf(s);const tiles=await until(s.tiles,sig);st.beat=Date.now();if(sig.aborted)return;const ad=st.maxCT?Math.max(1200,Math.min(4000,Math.round(st.maxCT*1.5)+150)):2400,mtT=Math.min(s.mt,ad),v=await scanTile(tiles[t.i],sig,mtT,0,wi,(w,ms,ct)=>{const k=String(w).split(' · ')[0],b=st.by[k]||(st.by[k]={n:0,ms:0});b.n++;b.ms+=ms;if(ct)st.maxCT=Math.max(st.maxCT,ct<0?mtT:ct)});s.outs[t.i]=v;if(v!==null)st.lastOk=Date.now();else if(!sig.aborted){st.fails++;if(ERR&&!/បានបោះបង់/.test(ERR))st.err=ERR}}
        catch(e){s.outs[t.i]=null;if(e.message=='fatal'||e.message=='quota'){st.stop=1;st.why=e.message}}
        finally{active--}
        if(sig.aborted||st.stop)return;
        // adapt to the AI: fewer at once when it says "busy", more again when it is happy
        if(RLN>r0){if(Date.now()-capT>4000){st.cap=Math.max(1,st.cap-1);capT=Date.now()}streak=0}else if(++streak>=6){st.cap=Math.min(st.max,st.cap+1);streak=0}
        st.tiles++;st.beat=Date.now();upd();
        if(--s.left==0)await finish(t.n);
      }
    };
    await Promise.all(Array.from({length:Math.min(4,Q.length)},(_,i)=>worker(i+1)));
    return bad;
  };
  let todo=need.slice();
  for(let pass=0;pass<4&&todo.length&&!sig.aborted&&!st.stop;pass++){
    if(pass){st.pass=pass;upd();await abortSleep(3000*pass,sig);if(sig.aborted)break}
    todo=await pool(todo);
  }
  if(sig.aborted&&!st.why)return [];
  if(st.why!='stall')for(const n of need.filter(n=>P[n]==null)){ // last resort for a page with no text at all: the offline reader (weak for Khmer, but better than nothing)
    if(sig.aborted)break;
    if((T[n]||'').length<30&&!st.parts[n]){try{const g=await until(p.getPage(n),sig),base=g.getViewport({scale:1}),tl=await until(tilesOf({g,base,land:base.width>base.height,rows:1,cols:1}),sig),o=(await until(ocr(tl[0]),sig)).trim();if(o){P[n]='--- ទំព័រ '+n+' ---\n'+o;st.pages++}}catch(e){}}
  }
  return need.filter(n=>P[n]==null);
}
let FRESH=false,RRALL=false; // FRESH: read a file again from the very first page (ignore the saved scan progress) · RRALL: re-reading many files in a row (no page-range questions)
let SCANRES=null,SCANST=null; // set by readPdf: was the last scan cut short (cancelled / AI busy)?
async function readPdf(p){
  SCANRES=null;SCANST=null;const N=Math.min(p.numPages,600),T=[],P={},SK='scan4:'+(p.fingerprints?.[0]||'')+':'+p.numPages;
  if(FRESH){try{localStorage.removeItem(SK)}catch(e){}}else try{Object.assign(P,JSON.parse(localStorage.getItem(SK)||'{}'))}catch(e){}
  for(let i=1;i<=N;i++)T[i]=(await(await p.getPage(i)).getTextContent()).items.map(y=>y.str).join(' ').trim();
  const lack=[];for(let i=1;i<=N;i++)if(T[i].length<30||garbled(T[i]))lack.push(i);
  let need;
  if(N<=20)need=[...new Set([...lack,...Array.from({length:N},(_,i)=>i+1).filter(i=>khc(T[i])>=15)])];
  else{
    const ans=RRALL?'':prompt('PDF នេះមាន '+N+' ទំព័រ ('+lack.length+' ទំព័រគ្មានអត្ថបទ ឬអត្ថបទខូច)។\n\nវាយ៖\n• ទទេ = ស្កេនតែទំព័រដែលអត្ថបទខូច/គ្មាន (លឿន)\n• លេខទំព័រ ឧ. 1-10 ឬ 3,5,8-12 = ស្កេនតែទំព័រទាំងនោះដោយ AI (ត្រឹមត្រូវ)\n• all = ស្កេនទាំងអស់ (យឺត ~'+Math.ceil(N*20/60)+' នាទី)','');
    if(ans===null)need=lack;else if(/^\s*all\s*$/i.test(ans))need=Array.from({length:N},(_,i)=>i+1);else if(ans.trim())need=[...parseRange(ans,N)];else need=lack;
  }
  need=need.filter(n=>P[n]==null).sort((a,b)=>a-b);
  let cancelled=false,failed=[];
  if(need.length){
    let wl=null;const getWL=()=>{try{navigator.wakeLock?.request('screen').then(x=>{wl=x}).catch(()=>{})}catch(e){}},onVis=()=>{if(document.visibilityState=='visible')getWL()};getWL();document.addEventListener('visibilitychange',onVis); // the phone may not sleep while reading; the lock is asked for again when the app comes back to the front
    const ctl=new AbortController(),sig=ctl.signal,st={tiles:0,total:0,pages:0,fails:0,err:'',lastOk:Date.now(),beat:Date.now(),by:{},rl0:RLN,maxCT:0},t0=Date.now();SCANST=st;
    const bar=document.createElement('div');bar.style.cssText='position:fixed;left:12px;right:12px;bottom:84px;z-index:90;background:#0f172af2;border:1px solid #334155;border-radius:16px;padding:10px 14px;display:flex;gap:10px;align-items:center;font-size:13px;color:#e2e8f0';
    bar.innerHTML='<span class="scant" style="flex:1"></span><button class="scanc" style="color:#f87171;font-weight:700;padding:10px 14px;margin:-8px -8px -8px 0;touch-action:manipulation">បោះបង់</button>';document.body.appendChild(bar);
    const txt=bar.querySelector('.scant'),upd=()=>{
      if(sig.aborted)return;
      const s=Math.round((Date.now()-t0)/1000),eta=st.tiles>=2&&st.total>st.tiles?Math.round((Date.now()-t0)/st.tiles*(st.total-st.tiles)/1000):0;
      txt.textContent='AI កំពុងអាន · ទំព័រ '+st.pages+'/'+need.length+' · '+st.tiles+'/'+(st.total||'…')+' ផ្នែក · '+s+' វិ'+(eta?' · នៅសល់ ~'+eta+' វិ':'')+(st.pass?' · ↻ ព្យាយាមម្តងទៀត '+st.pass:'')+(ASKW>0?' · ⏳ AI រវល់ កំពុងរង់ចាំ':'')+(st.fails&&Date.now()-st.lastOk>60000?' · ⚠ AI មិនឆ្លើយ '+Math.round((Date.now()-st.lastOk)/1000)+' វិ':'')+(Object.keys(st.by).length?' · '+Object.entries(st.by).map(([k,v])=>k+' ✓'+v.n+' ~'+Math.round(v.ms/v.n/1000)+'វិ').join(' · '):'')+(RLN>st.rl0?' · 🚦'+(RLN-st.rl0)+(RLK?' '+RLK:''):'')};
    // watchdog: when the free AI has not given ONE answer for a few minutes it is down or out of allowance: stop and say why instead of waiting for hours
    // (a) answers keep failing and not one has worked for 4 minutes, or (b) NOTHING at all happened for 5 minutes (a step that hangs without an error): stop and say so
    const STALL=window.__STALL||240000,HANG=window.__HANG||300000,watch=()=>{if(sig.aborted||st.why)return;const now=Date.now(),alive=Math.max(st.lastOk,st.beat,LASTASK);if((st.fails&&now-st.lastOk>STALL)||now-alive>HANG){st.why='stall';st.stallMs=(st.fails&&now-st.lastOk>STALL)?now-st.lastOk:now-alive;ctl.abort()}};
    const stop=()=>{if(sig.aborted)return;ctl.abort();txt.textContent='កំពុងបោះបង់…';bar.querySelector('.scanc').disabled=true};
    bar.querySelector('.scanc').onclick=stop;upd();let lt=Date.now();const iv=setInterval(()=>{const n=Date.now();if(n-lt>20000){st.lastOk=st.beat=n;st.slept=(st.slept||0)+1} // the phone was asleep / the tab frozen: sleeping time does not count as a stall
      lt=n;upd();watch()},1000);
    // hard backstop: after a cancel or a stall the scan ends within seconds even if some inner step never answers
    const hung=new Promise(r=>sig.addEventListener('abort',()=>setTimeout(()=>r('hung'),4000),{once:true}));
    try{const res=await Promise.race([scanPages(p,need,T,P,SK,sig,st,upd),hung]);failed=res=='hung'?need.filter(n=>P[n]==null):res}finally{clearInterval(iv);document.removeEventListener('visibilitychange',onVis);try{wl&&wl.release()}catch(e){}bar.remove()}
    cancelled=sig.aborted&&!st.why;
    const done=need.length-failed.length,m=cancelled?'បានបោះបង់ — ទំព័រដែលអានរួចត្រូវបានរក្សា។ ចុច 🔄 លើឯកសារ ដើម្បីបន្តអាន':failed.length?(st.why=='stall'?'⚠ ឈប់អាន ព្រោះ AI/ទូរស័ព្ទមិនមានចម្លើយអស់ '+Math.round((st.stallMs||STALL)/6000)/10+' នាទី — អានរួច '+done+'/'+need.length+' ទំព័រ (រក្សាទុកហើយ)។ '+(st.err?'មូលហេតុ៖ '+String(st.err).slice(0,160):''):st.why=='quota'?'⏳ AI ឥតគិតថ្លៃអស់កូតា'+(RLK?' ('+RLK+')':'')+'សម្រាប់ពេលនេះ — អានរួច '+done+'/'+need.length+' ទំព័រ (រក្សាទុកហើយ)។ ':'⚠ AI អានមិនបាន '+failed.length+' ទំព័រ ទោះព្យាយាមច្រើនដង — ')+(st.why=='stall'?'':(ERR?String(ERR).slice(0,110):'AI រវល់'))+' · ចុច 🔄 លើឯកសារ ដើម្បីអានទំព័រដែលនៅសល់ (វាអានបន្តពីកន្លែងដដែល)':'';
    if(m)toastL(m,10000)
  }
  SCANRES={partial:cancelled||failed.length>0,cancelled};
  if(!cancelled&&!failed.length)try{localStorage.removeItem(SK)}catch(e){}
  let out='';for(let i=1;i<=N;i++)out+=(P[i]!=null?P[i]:SCANST?.parts?.[i]??'--- ទំព័រ '+i+' ---\n'+T[i])+'\n';
  return out;
}
let TJ=null;
async function ocr(src){
  try{
    if(!window.Tesseract){await (TJ=TJ||new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)}))}
    return ((await Tesseract.recognize(src,'khm+eng')).data.text||'').trim();
  }catch(e){return ''}
}
async function extract(f){
  const n=f.name.toLowerCase();
  if(n.endsWith('.pdf')){const pdfLib=await ensurePdfJs();return await readPdf(await pdfLib.getDocument({data:await f.arrayBuffer()}).promise)}
  if(n.endsWith('.docx')){const mm=await ensureMammoth();return (await mm.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}
  if(/\.(txt|md|json)$/.test(n))return f.text();
  if(f.type.startsWith('image/'))return await ask([{role:'user',content:[{type:'text',text:'Extract all the text in this image exactly as written (Khmer and English; Khmer script is never Thai, Lao or Chinese). Write maths in plain text. Return only the text.'},{type:'image_url',image_url:{url:await shrink(f,1500,.84,true)}}]}],false,true,null,undefined,{effort:'minimal'})||await ocr(await shrink(f,1800,.85,true))||'';
  return '';
}
async function saveDoc(k,f,t,tag='មេរៀន'){
  try{const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5),d=sd(k);await idbPut(id,f);await setDoc(txtRef(k,id),{t:t.slice(0,200000)});d.files.push({id,name:f.name,tag,d:today(),n:t.length});await save(k);syncFile(k,id);if(view==k&&tab=='files')pane();return id}catch(e){return ''}
}
// ---------- FILE COPIES IN THE CLOUD (a file can be previewed and read on every device) ----------
// Originals up to 20 MB are stored (in 700 KB chunks) in the student's own private Firestore area; photos are compressed first.
// Bigger files stay on the uploading device only.
const BLOBMAX=20*1024*1024,CHUNK=700000,SYNCING={},BF={};
const blobRef=(k,id,n)=>doc(db,'users',U.uid,'subjects',k,'blobs',id+'_'+n);
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(b)});
const unb64=(s,type,name)=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new File([u],name||'file',{type})};
const unb64Parts=(parts,type,name)=>{
  if(parts.every((p,idx)=>idx===parts.length-1||p.length%4===0)){
    const arrs=parts.map(p=>{const bin=atob(p),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u});
    return new File(arrs,name||'file',{type});
  }
  return unb64(parts.join(''),type,name);
};
async function cloudCopy(k,f){
  if(f.cl>0||OFFLINE())return f.cl||0;
  let b=await idbGet(f.id);if(!b)return 0;
  if(/^image\//.test(b.type||'')&&(b.size>900000||!/jpe?g/.test(b.type))){try{b=await (await fetch(await shrink(b,1800,.86))).blob()}catch(e){}}
  if(b.size>BLOBMAX){f.cl=-1;return 0}
  const s=await b64(b),n=Math.max(1,Math.ceil(s.length/CHUNK));
  let done=0;
  try{
    for(let i=0;i<n;i+=4){
      const batch=[];
      for(let j=i;j<Math.min(n,i+4);j++)batch.push(fsSetDoc(blobRef(k,f.id,j),{d:s.slice(j*CHUNK,(j+1)*CHUNK)}));
      await Promise.all(batch);
      done=Math.min(n,i+4);
      if(n>3)prog('☁️ កំពុងផ្ទុកឡើង Cloud ('+done+'/'+n+')…');
    }
  }finally{if(n>3)endProg()}
  f.cl=n;f.ct=b.type||f.ct||'';return n;
}
function syncFile(k,id){
  const f=sd(k).files.find(x=>x.id==id);if(!f||f.cl>0||SYNCING[id])return Promise.resolve();
  SYNCING[id]=1;
  return cloudCopy(k,f).then(()=>{if(f.cl)return save(k)}).catch(()=>{}).finally(()=>{delete SYNCING[id]});
}
async function backfillFiles(k){ // files uploaded before this feature (or previously >20MB): copy them up if local copy fits in 20MB
  if(BF[k]||OFFLINE())return;BF[k]=1;let ch=false;
  for(const f of [...sd(k).files]){if(!(f.cl>0)){const prev=f.cl;await syncFile(k,f.id);if(f.cl!==prev)ch=true;await sleep(200)}}
  if(ch&&view==k&&tab=='files')files();
}
async function getFileBlob(k,f){
  const l=await idbGet(f.id);if(l)return l;
  if(!(f.cl>0))return null;
  try{
    const parts=[];
    for(let i=0;i<f.cl;i+=6){
      const ps=await Promise.all(Array.from({length:Math.min(6,f.cl-i)},(_,j)=>getDoc(blobRef(k,f.id,i+j))));
      if(ps.some(x=>!x.exists()))return null;
      ps.forEach(x=>parts.push(x.data().d));
      if(f.cl>6)prog('☁️ កំពុងទាញឯកសារ ('+Math.min(f.cl,i+6)+'/'+f.cl+')…');
    }
    if(f.cl>6)endProg();
    const b=unb64Parts(parts,f.ct||'application/octet-stream',f.name);
    idbPut(f.id,b).catch(()=>{});return b;
  }catch(e){if(f.cl>6)endProg();return null}
}
// ---------- IN-APP FILE VIEWER ----------
let FVT=0,FVB=null,FVU=[],FVPDF=null,FV_EDIT=null;
function fvPdfClear(){
  const p=FVPDF;FVPDF=null;
  if(!p)return;
  try{p.io?.disconnect()}catch(e){}
  if(p.vvHandler&&window.visualViewport){try{window.visualViewport.removeEventListener('resize',p.vvHandler)}catch(e){}}
  clearTimeout(p.vvTimer);
  for(const s of (p.slots||[])){try{s.task?.cancel()}catch(e){}}
  try{p.pdf?.destroy()}catch(e){}
}
function fvClose(){fvPdfClear();FVSEL='';FVBD=0;FVID='';FV_EDIT=null;FVT++;FVU.forEach(u=>URL.revokeObjectURL(u));FVU=[];FVB=null;$('#fv')?.remove()}
let FVZ=1,FVR=0;
// picture stage: the photo fills the whole screen (object-fit:contain); ↻ turns it (a wide photo is turned by itself on a tall phone), tap = zoom
function fvLay(){
  const st=$('#fvo'),w=$('#fvz'),im=$('#fvi');if(!st||!w||!im)return;
  const W=st.clientWidth,H=st.clientHeight,odd=FVR%2;if(!W||!H)return;
  w.style.width=W*FVZ+'px';w.style.height=H*FVZ+'px';
  if(odd){im.style.width=H*FVZ+'px';im.style.height=W*FVZ+'px';im.style.left='50%';im.style.top='50%';im.style.transform='translate(-50%,-50%) rotate('+FVR*90+'deg)'}
  else{im.style.width='100%';im.style.height='100%';im.style.left='0';im.style.top='0';im.style.transform='rotate('+FVR*90+'deg)'}
  im.style.cursor=FVZ>1?'zoom-out':'zoom-in';const z=$('#fvzb i');if(z)z.className='fa-solid '+(FVZ>1?'fa-magnifying-glass-minus':'fa-magnifying-glass-plus');
  if(FVZ>1){st.scrollLeft=(st.scrollWidth-W)/2;st.scrollTop=(st.scrollHeight-H)/2}
}
function fvImg(){ // the viewer has just been filled with a picture: lay it out; a wide picture on a tall screen is turned to use the whole height
  FVZ=1;FVR=0;const im=$('#fvi'),st=$('#fvo');if(!im||!st)return;
  const go=()=>{if(im.naturalWidth&&st.clientHeight>st.clientWidth*1.3&&im.naturalWidth/im.naturalHeight>=1.3)FVR=1;fvLay()};
  if(im.complete)go();else{im.onload=go;fvLay()}
}
let _fvResT=0;
addEventListener('resize',()=>{clearTimeout(_fvResT);_fvResT=setTimeout(()=>{if($('#fvi'))fvLay();if(FVPDF)fvPdfResize()},140)},{passive:true});
function fvOpen(title,h,dl,opt={}){
  if(!opt.pdf)fvPdfClear();
  FV_EDIT=typeof opt.onEdit=='function'?opt.onEdit:null;
  let o=$('#fv');
  if(!o){o=document.createElement('div');o.id='fv';o.className='fixed inset-0 z-50 ovbg';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);o.addEventListener('pointerdown',e=>{if(e.target.closest('#fvsel'))FVBD=1});o.addEventListener('mousedown',e=>{if(e.target.closest('#fvsel'))e.preventDefault()});
    o.onclick=e=>{const sa=e.target.closest('[data-fs]');if(sa){fvAct(sa.dataset.fs);return}const a=e.target.closest('[data-fv]');if(!a)return;const t=a.dataset.fv;if(t=='tx')fvTx(a);else if(t=='x')fvClose();else if(t=='pd')A.hpdel(a.dataset.v);else if(t=='zm'){FVZ=FVZ>1?1:2.6;fvLay()}else if(t=='rot'){FVR=(FVR+1)%4;fvLay()}else if(t=='pzm-'){fvPdfStep(-1)}else if(t=='pzm+'){fvPdfStep(1)}else if(t=='pzm0'){fvPdfZoom(1)}else if(t=='editmd'&&FV_EDIT){const _fn=FV_EDIT;fvClose();_fn()}else if(t=='dl'&&FVB){const l=document.createElement('a');l.href=URL.createObjectURL(FVB);l.download=FVB.name||'file';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),4000)}}}
  const pdfCtrls=opt.pdf?'<button data-fv="pzm-" class="ib" title="បង្រួម" aria-label="បង្រួម"><i class="fa-solid fa-magnifying-glass-minus"></i></button><button data-fv="pzm0" id="fvz-lbl" class="fvzl" title="១០០% ពេញអេក្រង់">100%</button><button data-fv="pzm+" class="ib" title="ពង្រីកឱ្យច្បាស់" aria-label="ពង្រីក"><i class="fa-solid fa-magnifying-glass-plus"></i></button>':'';
  o.innerHTML=`<div class="fvh ovbg"><div class="flex items-center gap-1 px-2.5 py-2"><b class="text-sm truncate flex-1 px-1">${esc(title)}</b>${pdfCtrls}${opt.img?'<button data-fv="rot" class="ib" title="បង្វិលរូប" aria-label="បង្វិលរូប"><i class="fa-solid fa-rotate-right"></i></button><button data-fv="zm" id="fvzb" class="ib" title="ពង្រីក" aria-label="ពង្រីក"><i class="fa-solid fa-magnifying-glass-plus"></i></button>':''}${opt.onEdit?`<button data-fv="editmd" class="btn btn-sec !min-h-[34px] !py-1 !px-2.5 text-xs whitespace-nowrap" title="${uiLang()=='en'?'Edit .md':'កែសម្រួល .md'}"><i class="fa-solid fa-pen-to-square text-sky-400"></i><span>${uiLang()=='en'?'Edit':'កែ'}</span></button>`:''}${dl?`<button data-fv="dl" class="${opt.mdDl?'btn btn-sec !min-h-[34px] !py-1 !px-2.5 text-xs whitespace-nowrap':'ib'}" title="${opt.mdDl?(uiLang()=='en'?'Download .md':'ទាញយក .md'):'ទាញយក'}" aria-label="ទាញយក"><i class="fa-solid fa-download${opt.mdDl?' text-emerald-400':''}"></i>${opt.mdDl?`<span>.md</span>`:''}</button>`:''}<button data-fv="x" class="btn btn-sec px-3 py-1.5" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button></div></div><div id="fvb" class="fvb${opt.img?' fvimg':opt.pdf?' fvpdf':''}">${h}</div>${opt.dock?`<div class="fvd ovbg">${opt.dock}</div>`:''}${opt.noSel?'':FVBAR}`;
}
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#fv'))fvClose()});
// ---------- SELECT TEXT IN THE FILE VIEWER → ask the AI / make cards / keep as a note / similar exercises ----------
let FVSEL='',FVBD=0,FVID='',FVK='';
const FVBAR=`<div id="fvsel" class="hide" style="position:fixed;left:8px;right:8px;bottom:14px;z-index:60;display:flex;justify-content:center;pointer-events:none"><div class="glass rounded-2xl shadow-xl flex flex-wrap items-center justify-center gap-1.5 p-2" style="pointer-events:auto;max-width:100%"><span class="text-[11px] text-slate-400 px-1">✂️ <b class="fvn"></b></span><button data-fs="ask" class="chip">💬 សួរ AI</button><button data-fs="card" class="chip">🃏 ប័ណ្ណ</button><button data-fs="note" class="chip">📝 កំណត់ត្រា</button><button data-fs="sim" class="chip">🔁 លំហាត់ស្រដៀង</button></div></div>`;
const SELHINT='<p class="text-[11px] text-slate-400 mb-2">ជ្រើសអត្ថបទ (សង្កត់ឱ្យជាប់ ហើយអូស) ដើម្បីសួរ AI ធ្វើប័ណ្ណ ទុកក្នុងកំណត់ត្រា ឬធ្វើលំហាត់ស្រដៀងគ្នា</p>';
const fvTg=f=>f.n>0?`<button data-fv="tx" class="chip whitespace-nowrap">📝 <span>មើលជាអត្ថបទ (ជ្រើសបាន)</span></button><span class="hint">ជ្រើសអត្ថបទ ដើម្បីសួរ AI ធ្វើប័ណ្ណ ឬទុកក្នុងកំណត់ត្រា</span>`:'';
const fvTxt=t=>String(t).slice(0,80000).split(/(--- ទំព័រ \d+ ---)/).map(p=>/^--- ទំព័រ \d+ ---$/.test(p)?`<span class="block text-[11px] text-slate-500 mt-3 mb-1 select-none">${esc(p.replace(/-/g,'').trim())}</span>`:esc(p)).join('');
async function fvTx(btn){
  const o=$('#fvo'),t=$('#fvt');if(!o||!t)return;const show=t.classList.contains('hide'),id=FVID,k=FVK;
  if(show&&!t.dataset.l){
    t.dataset.l='1';t.innerHTML='<p class="text-sm text-slate-400 py-8 text-center animate-pulse">កំពុងផ្ទុកអត្ថបទ…</p>';
    let x=TXT[id];if(x==null){try{const r=await getDoc(txtRef(k,id));x=TXT[id]=r.exists()?r.data().t:''}catch(e){x=''}}
    if(FVID!==id||!$('#fvt'))return;
    t.innerHTML=x?SELHINT+`<div class="glass-soft p-4 text-sm leading-relaxed whitespace-pre-wrap break-words">${fvTxt(x)}</div>`:'<p class="text-sm text-slate-400 py-10 text-center">គ្មានអត្ថបទសម្រាប់បង្ហាញ</p>';
  }
  o.classList.toggle('hide',show);t.classList.toggle('hide',!show);
  const sp=btn.querySelector('span');if(sp)sp.textContent=show?'មើលឯកសារដើម':'មើលជាអត្ថបទ (ជ្រើសបាន)';
}
function fvSelBar(){
  const bar=$('#fvsel');if(!bar)return;const s=getSelection(),raw=s&&!s.isCollapsed?s.toString():'',n=s&&s.anchorNode,el=n&&(n.nodeType==1?n:n.parentElement),inside=!!(el&&$('#fvb')?.contains(el));
  if(raw.replace(/\s+/g,' ').trim().length>=4&&inside){FVSEL=raw.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,2500);bar.querySelector('.fvn').textContent=FVSEL.length+' តួ';bar.classList.remove('hide')}
  else if(!FVBD)bar.classList.add('hide');
}
document.addEventListener('selectionchange',()=>{if(!$('#fv'))return;clearTimeout(fvSelBar.t);fvSelBar.t=setTimeout(fvSelBar,160)});
function fvAct(a){
  const t=FVSEL.trim(),k=FVK||view;FVBD=0;if(!t)return;const ttl='✂️ '+t.replace(/\s+/g,' ').slice(0,32);
  try{getSelection()?.removeAllRanges()}catch(e){}
  if(a=='note'){const d=sd(k);d.nl=d.nl||[];d.nl.push({id:Date.now().toString(36),t:ttl,b:t,d:today(),ts:Date.now(),pin:0});save(k);$('#fvsel')?.classList.add('hide');toast('📝 បានទុកក្នុងកំណត់ត្រា ✓');return}
  fvClose();
  if(a=='ask'){tab='ai';render();const ci=$('#ci');if(ci){ci.value=TT('សូមពន្យល់អត្ថបទនេះឱ្យងាយយល់ ហើយលើកឧទាហរណ៍៖ «'+t.slice(0,1500)+'»','Please explain this text simply and give an example: "'+t.slice(0,1500)+'"');A.send()}}
  else if(a=='card')txt2cards(k,t,ttl,Math.max(2,Math.min(8,Math.round(t.length/220))));
  else if(a=='sim')mkSim(k,t,ttl.slice(2));
}

const PDF_ZSTEPS=[0.75,1,1.25,1.5,2,2.5,3,3.5];
function fvPdfTargetPx(p){
  const dpr=Math.min(window.devicePixelRatio||1,3);
  const vv=Math.max(1,Math.min(window.visualViewport?.scale||1,3));
  const dispW=Math.round(p.baseW*p.zoom);
  return Math.min(3400,Math.max(1440,Math.round(dispW*dpr*vv)));
}
function fvPdfTrimMem(p){
  const rendered=p.slots.filter(s=>s.renderedW>0&&!s.vis&&!s.rendering);
  if(rendered.length<=14)return;
  const visIdx=p.slots.findIndex(s=>s.vis);
  const ref=visIdx>=0?visIdx:0;
  rendered.sort((a,b)=>Math.abs(b.num-1-ref)-Math.abs(a.num-1-ref));
  while(rendered.length>12){
    const s=rendered.shift(),cv=s.el.querySelector('canvas');
    if(cv){cv.width=0;cv.height=0;cv.remove()}
    s.renderedW=0;
  }
}
function fvPdfPump(p){
  if(!FVPDF||FVPDF!==p||FVT!==p.tk)return;
  while(p.active<2&&p.queue.length){
    const slot=p.queue.shift();
    slot.queued=false;
    if(!slot.vis&&slot.num>2)continue;
    const wantPx=fvPdfTargetPx(p);
    if(slot.renderedW>=wantPx*0.9&&slot.renderedW<=wantPx*1.35)continue;
    p.active++;
    slot.rendering=true;
    (async()=>{
      try{
        const pg=await p.pdf.getPage(slot.num);
        if(!FVPDF||FVPDF!==p||FVT!==p.tk)return;
        const v0=pg.getViewport({scale:1});
        slot.ratio=v0.height/v0.width;
        const dispW=Math.round(p.baseW*p.zoom);
        slot.el.style.width=dispW+'px';
        slot.el.style.height=Math.round(dispW*slot.ratio)+'px';
        let reqPx=fvPdfTargetPx(p);
        // Keep total pixel area within safe mobile GPU limits (~13.5M px)
        const maxAreaW=Math.floor(Math.sqrt(13500000/Math.max(0.4,slot.ratio)));
        reqPx=Math.min(reqPx,maxAreaW);
        const vp=pg.getViewport({scale:reqPx/v0.width});
        const cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.floor(vp.width));
        cv.height=Math.max(1,Math.floor(vp.height));
        const task=pg.render({canvasContext:cv.getContext('2d',{alpha:false}),viewport:vp});
        slot.task=task;
        await task.promise;
        if(!FVPDF||FVPDF!==p||FVT!==p.tk){cv.width=0;cv.height=0;return}
        const oldCv=slot.el.querySelector('canvas');
        if(oldCv){oldCv.width=0;oldCv.height=0;oldCv.replaceWith(cv)}
        else slot.el.insertBefore(cv,slot.el.firstChild);
        slot.el.querySelector('.fvp-ld')?.remove();
        slot.renderedW=cv.width;
        fvPdfTrimMem(p);
      }catch(e){
        // ignore cancellation errors during fast zoom/scroll
      }finally{
        slot.task=null;slot.rendering=false;
        p.active=Math.max(0,p.active-1);
        if(FVPDF===p&&FVT===p.tk){
          if(slot.vis&&slot.renderedW<fvPdfTargetPx(p)*0.88&&!slot.queued){slot.queued=true;p.queue.push(slot)}
          fvPdfPump(p);
        }
      }
    })();
  }
}
function fvPdfQueueVis(p){
  if(!p||FVPDF!==p)return;
  const wantPx=fvPdfTargetPx(p);
  for(const s of p.slots){
    if(s.vis&&!s.queued&&(s.renderedW<wantPx*0.9||s.renderedW>wantPx*1.35)){
      s.queued=true;p.queue.push(s);
    }
  }
  fvPdfPump(p);
}
function fvPdfZoom(nextZ,cxRatio=0.5){
  const p=FVPDF;if(!p)return;
  const z=Math.max(0.75,Math.min(3.5,Math.round(nextZ*100)/100));
  if(Math.abs(z-p.zoom)<0.01)return;
  const sc=$('#fvb'),oldZ=p.zoom;
  const prevTop=sc?sc.scrollTop:0,prevLeft=sc?sc.scrollLeft:0,vh=sc?sc.clientHeight:0,vw=sc?sc.clientWidth:0;
  const relY=sc?(prevTop+vh/2)/Math.max(1,sc.scrollHeight):0;
  const relX=sc&&sc.scrollWidth>vw?(prevLeft+vw*cxRatio)/Math.max(1,sc.scrollWidth):cxRatio;
  p.zoom=z;
  const dispW=Math.round(p.baseW*z);
  for(const s of p.slots){
    s.el.style.width=dispW+'px';
    s.el.style.height=Math.round(dispW*s.ratio)+'px';
  }
  const lb=$('#fvz-lbl');if(lb)lb.textContent=Math.round(z*100)+'%';
  if(sc){
    sc.scrollTop=Math.max(0,Math.round(relY*sc.scrollHeight-vh/2));
    sc.scrollLeft=z>1?Math.max(0,Math.round(relX*sc.scrollWidth-vw*cxRatio)):0;
  }
  clearTimeout(p.vvTimer);
  p.vvTimer=setTimeout(()=>fvPdfQueueVis(p),120);
}
function fvPdfStep(dir){
  const p=FVPDF;if(!p)return;
  const cur=p.zoom;
  if(dir>0){const nx=PDF_ZSTEPS.find(v=>v>cur+0.02)||PDF_ZSTEPS[PDF_ZSTEPS.length-1];fvPdfZoom(nx)}
  else{const pv=[...PDF_ZSTEPS].reverse().find(v=>v<cur-0.02)||PDF_ZSTEPS[0];fvPdfZoom(pv)}
}
function fvPdfResize(){
  const p=FVPDF,sc=$('#fvb');if(!p||!sc)return;
  const nb=Math.max(260,Math.min((sc.clientWidth||window.innerWidth)-22,920));
  if(Math.abs(nb-p.baseW)<10)return;
  p.baseW=nb;
  const dispW=Math.round(p.baseW*p.zoom);
  for(const s of p.slots){s.el.style.width=dispW+'px';s.el.style.height=Math.round(dispW*s.ratio)+'px'}
  clearTimeout(p.vvTimer);
  p.vvTimer=setTimeout(()=>fvPdfQueueVis(p),180);
}
async function fvPdf(b,box,tk){
  fvPdfClear();
  const pdfLib=await ensurePdfJs();
  const pdf=await pdfLib.getDocument({data:await b.arrayBuffer()}).promise;
  if(FVT!==tk){try{pdf.destroy()}catch(e){}return}
  const N=pdf.numPages,maxN=Math.min(N,120),sc=$('#fvb');
  const baseW=Math.max(260,Math.min((sc?.clientWidth||window.innerWidth)-22,920));
  const pg1=await pdf.getPage(1);
  if(FVT!==tk){try{pdf.destroy()}catch(e){}return}
  const v1=pg1.getViewport({scale:1}),defRatio=v1.height/v1.width;
  const p=FVPDF={tk,pdf,box,baseW,zoom:1,slots:[],queue:[],active:0,io:null,vvHandler:null,vvTimer:0,lastTap:0};
  const frag=document.createDocumentFragment();
  for(let i=1;i<=maxN;i++){
    const el=document.createElement('div');
    el.className='fvp-pg';
    el.style.width=baseW+'px';
    el.style.height=Math.round(baseW*defRatio)+'px';
    el.dataset.pn=String(i);
    el.innerHTML=`<div class="fvp-ld">ទំព័រ ${i} / ${N}…</div><span class="fvp-num">${i} / ${N}</span>`;
    frag.appendChild(el);
    p.slots.push({num:i,el,ratio:defRatio,renderedW:0,rendering:false,task:null,vis:i<=2,queued:false});
  }
  box.innerHTML='';
  box.appendChild(frag);
  if(N>120)box.insertAdjacentHTML('beforeend','<p class="text-xs text-slate-400 text-center py-2">បង្ហាញ ១២០ ទំព័រដំបូង (សរុប '+N+' ទំព័រ)</p>');
  // Double-tap any PDF page to toggle crisp 200% zoom
  box.addEventListener('pointerup',ev=>{
    if(!FVPDF||FVPDF!==p||ev.button>0)return;
    const now=Date.now();
    if(now-p.lastTap<320){
      p.lastTap=0;
      const r=sc?sc.getBoundingClientRect():{left:0,width:window.innerWidth};
      const cx=Math.max(0.1,Math.min(0.9,(ev.clientX-r.left)/Math.max(1,r.width)));
      fvPdfZoom(p.zoom>1.15?1:2,cx);
    }else p.lastTap=now;
  },{passive:true});
  // Lazy render pages near viewport with crisp HiDPI resolution
  if('IntersectionObserver' in window){
    p.io=new IntersectionObserver(entries=>{
      if(!FVPDF||FVPDF!==p)return;
      for(const en of entries){
        const idx=(+en.target.dataset.pn||1)-1,slot=p.slots[idx];
        if(!slot)continue;
        slot.vis=en.isIntersecting;
        if(slot.vis&&!slot.queued&&slot.renderedW<fvPdfTargetPx(p)*0.9){
          slot.queued=true;p.queue.push(slot);
        }
      }
      fvPdfPump(p);
    },{root:sc||null,rootMargin:'700px 0px'});
    p.slots.forEach(s=>p.io.observe(s.el));
  }
  // Automatically sharpen PDF pages after native two-finger pinch-zoom on mobile!
  if(window.visualViewport){
    let lastVV=window.visualViewport.scale||1;
    p.vvHandler=()=>{
      if(!FVPDF||FVPDF!==p)return;
      const curVV=window.visualViewport.scale||1;
      if(Math.abs(curVV-lastVV)<0.12)return;
      lastVV=curVV;
      clearTimeout(p.vvTimer);
      p.vvTimer=setTimeout(()=>fvPdfQueueVis(p),240);
    };
    window.visualViewport.addEventListener('resize',p.vvHandler,{passive:true});
  }
  // Immediately render first 2 pages in crisp HD
  fvPdfQueueVis(p);
}
A.open=async id=>{
  const k=view,f=sd(k).files.find(x=>x.id==id);if(!f)return;
  FVID=id;FVK=k;const tk=++FVT;fvOpen(f.name,'<p class="text-sm text-slate-400 py-12 text-center animate-pulse">កំពុងបើក…</p>',false);
  const b=await getFileBlob(k,f);if(tk!==FVT)return;FVB=b||null;
  const type=(b&&b.type)||f.ct||'',nm=f.name.toLowerCase(),isPdf=/pdf/.test(type)||nm.endsWith('.pdf'),isImg=/^image\//.test(type)||/\.(jpe?g|png|webp|gif)$/.test(nm);
  if(b&&isImg){const u=URL.createObjectURL(b);FVU.push(u);fvOpen(f.name,`<div id="fvo"><div id="fvz"><img id="fvi" data-fv="zm" src="${u}" alt=""></div></div><div id="fvt" class="hide"></div>`,true,{img:true,dock:fvTg(f)});fvImg();return}
  if(b&&isPdf){
    fvOpen(f.name,'<div id="fvo"><div id="fvp"></div><p id="fvs" class="text-xs text-slate-400 text-center py-2 animate-pulse">កំពុងបង្ហាញទំព័រ PDF…</p></div><div id="fvt" class="hide"></div>',true,{pdf:true,dock:fvTg(f)});
    try{await fvPdf(b,$('#fvp'),tk);$('#fvs')?.remove()}catch(e){if(tk===FVT&&$('#fvb'))$('#fvb').innerHTML='<p class="text-sm text-amber-300 py-8 text-center">មិនអាចបង្ហាញ PDF នេះបានទេ។ សូមទាញយកដើម្បីបើកក្នុងកម្មវិធីផ្សេង។</p>'}
    return;
  }
  let t='';const r=await getDoc(txtRef(k,id)).catch(()=>null);if(r&&r.exists())t=r.data().t||'';
  if(!t&&b){try{t=(await extract(b)).trim()}catch(e){}}
  if(tk!==FVT)return;
  const isMd=nm.endsWith('.md'),canEditMd=/\.(md|txt)$/i.test(f.name)||(!f.img&&!!t);
  if(canEditMd&&t&&!FVB){
    const dlNm=/\.(md|txt)$/i.test(f.name)?f.name:(f.name+'.md');
    FVB=new File([t],dlNm,{type:isMd?'text/markdown;charset=utf-8':'text/plain;charset=utf-8'});
  }
  const warn=(b||canEditMd)?'':`<div class="rounded-xl p-3 text-xs bg-amber-500/10 border border-amber-500/30 text-amber-300 mb-3">${f.cl===-1?'ឯកសារនេះធំជាង 20MB ដូច្នេះរក្សាទុកតែលើឧបករណ៍ដែលបានផ្ទុកឡើង។':'ឯកសារដើមមិនទាន់មាននៅលើឧបករណ៍នេះ។'} នេះជាអត្ថបទដែល AI បានអាន។</div>`;
  const bodyHtml=t?(SELHINT+(isMd?`<div class="glass-soft p-4 sm:p-5 text-sm leading-relaxed md break-words max-w-3xl mx-auto">${md(t.slice(0,120000))}</div>`:`<div class="glass-soft p-4 text-sm leading-relaxed whitespace-pre-wrap break-words max-w-3xl mx-auto">${esc(t.slice(0,120000))}</div>`)):'<p class="text-sm text-slate-400 py-10 text-center">គ្មានអត្ថបទសម្រាប់បង្ហាញ — AI មិនទាន់អានឯកសារនេះទេ។</p>';
  fvOpen(f.name,warn+bodyHtml,!!FVB,canEditMd?{onEdit:()=>openMdEditor({scope:'subj',k,id}),mdDl:isMd}:{});
  if(isMd&&t&&$('#fvb'))rm($('#fvb'));
};
async function upload(e){
  const k=view,d=sd(k),tag=FT||'មេរៀន',ids=[];let n=0,skip=0;
  for(const f of e.target.files){try{
    if(!/\.(txt|md)$/i.test(f.name)){skip++;continue}
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    const t=(await f.text()).trim().slice(0,200000);
    await idbPut(id,f);if(t)await setDoc(txtRef(k,id),{t});TXT[id]=t;
    const _lc=parseMdLessons(t).length,_yr=detectYr(f.name);d.files.push({id,name:f.name,tag,d:today(),n:t.length,...(_lc>=2?{lc:_lc}:{}),...(_yr?{yr:_yr}:{})});ids.push(id);n++;
  }catch(x){toast('មិនអាចផ្ទុក '+f.name)}}
  if(n){await save(k);(async()=>{for(const id of ids)await syncFile(k,id);if(view==k&&tab=='files')files()})();if(view==k&&tab=='files')pane()}
  if(skip&&!n)toastL('AI អានតែឯកសារ .txt និង .md ប៉ុណ្ណោះ — សូមផ្ទុក PDF ឬរូបភាពក្នុងម៉ឺនុយ «ឯកសារ» នៅរបារខាងឆ្វេង',6000);
  else if(skip&&n)toastL('បានផ្ទុកឡើង '+n+' ឯកសារ ✓ (រំលង '+skip+' ឯកសារមិនមែន .txt/.md — សូមទុកក្នុងម៉ឺនុយ «ឯកសារ»)',6000);
  else if(n)toast('បានផ្ទុកឡើង '+n+' ឯកសារ ✓ — អានភ្លាមរួចរាល់ ⚡');
  e.target.value='';
}
const PENDP={},rd=f=>f.n||f.pend;
async function readPending(k,only){
  const d=sd(k),todo=d.files.filter(f=>f.pend&&(!only||f.id==only));let ch=false;
  for(const f of todo){
    const b=await getFileBlob(k,f);
    if(!b){toast('ឯកសារ «'+f.name+'» ត្រូវអានលើឧបករណ៍ដែលបានផ្ទុកឡើង');continue}
    if(!PENDP[f.id])PENDP[f.id]=(async()=>{prog('AI កំពុងអានឯកសារ៖ '+f.name+'…');let t='';let part=false;try{SCANRES=null;t=(await extract(b)).trim().slice(0,200000);part=!!SCANRES?.partial}catch(e){}f.pend=false;f.part=part;if(t){await setDoc(txtRef(k,f.id),{t});f.n=t.length;delete TXT[f.id]}else f.n=0;ch=true})();
    await PENDP[f.id];delete PENDP[f.id];
  }
  endProg();if(ch){await save(k);if(view==k&&tab=='files')files()}
}
// one file → read it with the AI again. fresh = the file was already read completely: start again from page 1 (the saved scan progress is dropped).
async function rereadOne(k,f,fresh){
  delete TXT[f.id];const b=await getFileBlob(k,f);if(!b)return 'nofile';
  SCANRES=null;FRESH=!!fresh;let t='';try{t=(await extract(b)).trim().slice(0,200000)}finally{FRESH=false}
  const part=!!SCANRES?.partial,cx=!!SCANRES?.cancelled;
  if(!t)return cx?'cancel':'fail';
  if(fresh&&part&&f.n&&t.length<f.n*.6)return cx?'cancel':'keep'; // a cut-short new reading never replaces a good old one
  await setDoc(txtRef(k,f.id),{t});f.n=t.length;f.pend=false;f.part=part;await save(k);
  return cx?'cancel':part?'part':'ok';
}
A.reread=async id=>{
  const k=view,f=sd(k).files.find(x=>x.id==id);if(!f||f.img)return;
  const fresh=!!f.n&&!f.pend&&!f.part;
  if(fresh&&!confirm('ឲ្យ AI អានឯកសារ «'+f.name+'» ម្តងទៀតជាថ្មី? (ប្រើកូតា API key របស់អ្នក)'))return;
  toast('កំពុងអានម្តងទៀត…');const r=await rereadOne(k,f,fresh);files();
  const m={ok:'AI អានបានហើយ ✓',keep:'ការអានថ្មីមិនពេញ — រក្សាអត្ថបទចាស់ទុក (ចុច 🔄 ម្តងទៀតពេលក្រោយ)',nofile:'សូមផ្ទុកឯកសារនេះឡើងម្តងទៀត',fail:'AI នៅតែអានមិនបាន សូមពិនិត្យរូបភាពឱ្យច្បាស់ ឬពិនិត្យ API key ក្នុង «ប្រវត្តិរូប»'}[r];if(m)toast(m);
};
A.rrall=async()=>{
  const k=view,ls=sd(k).files.filter(f=>f.tag==FT&&!f.img);
  if(!ls.length)return toast('មិនមានឯកសារសម្រាប់ឲ្យ AI អានទេ');
  if(!hasKey())return toast(NOKEY);
  if(!confirm('ឲ្យ AI អានឯកសារ '+ls.length+' ក្នុង «'+FT+'» ឡើងវិញជាថ្មី?\n\n• ប្រើកូតា API key របស់អ្នក ហើយអាចយូរ (ចុច «បោះបង់» បានគ្រប់ពេល)\n• បើការអានថ្មីមិនពេញ អត្ថបទចាស់ត្រូវរក្សាទុក\n• PDF ធំ៖ អានតែទំព័រដែលគ្មានអត្ថបទ ឬអត្ថបទខូច'))return;
  RRALL=true;const res={ok:0,part:0,keep:0,fail:0,nofile:0};let i=0,stopped=false;
  try{for(const f of ls){i++;prog('🔄 អានឡើងវិញ '+i+'/'+ls.length+' — '+f.name+'…');const r=await rereadOne(k,f,!!f.n&&!f.pend&&!f.part);if(r=='cancel'){stopped=true;break}res[r]++}}finally{RRALL=false;endProg()}
  files();toastL((stopped?'⏹ បានបោះបង់ — ':'')+'🔄 ✓ '+res.ok+' ឯកសារអានបាន'+(res.part+res.keep?' · ⚠ '+(res.part+res.keep)+' មិនពេញ (ចុច 🔄 លើឯកសារ)':'')+(res.fail+res.nofile?' · ✗ '+(res.fail+res.nofile)+' មិនបាន':''),9000);
};
A.delf=async id=>{delete TXT[id];if(!confirm('លុបឯកសារនេះឬ?'))return;const k=view,old=sd(k).files.find(f=>f.id==id);if(old?.sh)deleteDoc(doc(db,'sharedSets',old.sh)).catch(()=>{});for(let i=0;i<(old?.cl>0?old.cl:0);i++)deleteDoc(blobRef(k,id,i)).catch(()=>{});sd(k).files=sd(k).files.filter(f=>f.id!=id);idbDel(id);deleteDoc(txtRef(k,id)).catch(()=>{});await save(k);pane()};
const utf8Trim=(str,maxB)=>{const enc=new TextEncoder();if(enc.encode(str).length<=maxB)return str;let lo=0,hi=str.length;while(lo<hi){const mid=(lo+hi+1)>>1;if(enc.encode(str.slice(0,mid)).length<=maxB)lo=mid;else hi=mid-1}return str.slice(0,lo)};
A.fshare=async id=>{
  if(needNet())return;
  const k=view,d=sd(k),f=d.files.find(x=>x.id==id);if(!f)return;
  if(f.sh){
    if(!confirm('ឈប់ចែករំលែកឯកសារ «'+f.name+'» ក្នុងថ្នាក់ឬ?'))return;
    deleteDoc(doc(db,'sharedSets',f.sh)).catch(()=>{});delete f.sh;
    await save(k);if(view==k&&tab=='files')files();toast('បានឈប់ចែករំលែក ✓');return;
  }
  prog('📤 កំពុងរៀបចំឯកសារដើម្បីចែករំលែក…');
  try{
    let t=TXT[id]||'',img='';
    const b=await getFileBlob(k,f).catch(()=>null);
    const isImg=!!f.img||/^image\//.test((b&&b.type)||f.ct||'')||/\.(jpe?g|png|webp|gif)$/i.test(f.name);
    if(!isImg){
      if(!t){try{const r=await getDoc(txtRef(k,id));if(r.exists())t=TXT[id]=r.data().t||''}catch(e){}}
      if(!t&&b){
        if(/\.(txt|md|json)$/i.test(f.name))t=(await b.text()).trim();
        else if(f.name.toLowerCase().endsWith('.docx'))t=(await (await ensureMammoth()).extractRawText({arrayBuffer:await b.arrayBuffer()})).value.trim();
        else if(f.pend){await readPending(k,id);t=TXT[id]||'';if(!t){try{const r=await getDoc(txtRef(k,id));if(r.exists())t=TXT[id]=r.data().t||''}catch(e){}}}
      }
    }
    if(isImg&&b){
      img=await shrink(b,1100,.72)||'';
      if(img.length>320000)img=await shrink(b,850,.62)||'';
      if(img.length>350000)img=await shrink(b,680,.55)||'';
    }
    if(!t&&!img){
      if(b&&/^image\//.test(b.type||'')){img=await shrink(b,900,.68)||''}
    }
    endProg();
    if(!t&&!img)return toast('ឯកសារនេះមិនទាន់មានអត្ថបទ ឬរូបភាពសម្រាប់ចែករំលែកទេ — ចុច 🔄 ដើម្បីអានជាមុន');
    const item={name:f.name,tag:f.tag||'មេរៀន'};
    if(t)item.t=utf8Trim(t,330000);
    if(img&&(!t||new TextEncoder().encode(JSON.stringify([{...item,img}])).length<380000))item.img=img;
    if(await shPut('d',k,f.name,[item],f)){await save(k);if(view==k&&tab=='files')files()}
  }catch(e){endProg();toast('ចែករំលែកមិនបាន៖ '+(e.message||''))}
};

// ---------- NOTES ----------
let NV=true,STRICT=false,STY=0,ATT=null,HINT=false,HFULL=0,NMD=false;
const hmode=()=>HINT&&!HFULL;
// hint ladder: the tutor gives one small hint at a time and keeps the final answer until the student asks for it
const HINTRULE=k=>' HINT MODE (the student wants to solve it himself): do NOT give the final answer or the full solution. Reply with ONLY ONE small hint, labelled "💡 '+(k=='eng'?'Hint':'ជំនួយ')+' N" (N = the hints already given for this exercise plus one). Hint 1: give a direct quiz clue — the exact rule/formula to apply and the first step to find (never tell the student to check back the lesson). Later hints: the next single step, still leaving the last step and the final result to the student. For an exercise with parts, hint only the part the student is working on (the first part at the start). Keep it under 70 words and end with one short question or a word of encouragement. If the student sends his own attempt, say what is right, what is wrong, then give the next hint. Give the full solution only when the student explicitly asks for the full answer.';
const STYS=[['ធម្មតា',''],['ខ្លី',' Keep the answer very short: the final answer plus at most 3 steps.'],['លម្អិត',' Give a detailed explanation with every step and one worked example.']];
let NEDIT=null;
function nlist(){
  const k=view,d=sd(k);
  if(d.notes&&d.notes.trim()&&!(d.nl&&d.nl.length)){d.nl=[{id:'old',t:'កំណត់ត្រាចាស់',b:d.notes,d:today(),ts:1,pin:0}];d.notes='';save(k)}
  // AI answers saved earlier in a subject that has no formulas tab were stuck in the hidden formulas list: move them into notes.
  if(!SCI.has(k)){const st=(d.forms||[]).filter(x=>String(x.t||'').startsWith('💬 '));if(st.length){d.nl=d.nl||[];st.forEach((x,j)=>d.nl.push({id:'m'+Date.now().toString(36)+j,t:x.t,b:x.b,md:1,d:today(),ts:Date.now()+j,pin:0}));d.forms=d.forms.filter(x=>!st.includes(x));save(k)}}
  const nl=(d.nl||[]).slice().sort((a,b)=>(b.pin||0)-(a.pin||0)||(b.ts||0)-(a.ts||0));
  $('#pane').innerHTML=`<div class="space-y-2 mb-4"><input id="nt" class="inp" placeholder="ចំណងជើង">${SCI.has(k)?symRow():''}<textarea id="nb" class="inp" rows="5" placeholder="សរសេរកំណត់ត្រារបស់អ្នកនៅទីនេះ…"></textarea><div class="flex gap-2"><button data-a="nsave" class="btn flex-1"><i class="fa-solid fa-paper-plane"></i>ចុះផ្សាយ</button><button data-a="nclr" class="btn btn-sec">សម្អាត</button>${nl.length?'<button data-a="nprint" class="btn btn-sec" title="បោះពុម្ព / PDF"><i class="fa-solid fa-print"></i></button>':''}</div></div>${vsPanel(k)}<p class="text-xs text-slate-400 mb-2">កំណត់ត្រារបស់ខ្ញុំ ${nl.length}</p>`+(nl.length?nl.map(n=>`<div class="glass-soft p-3.5 mb-2.5"><div class="flex items-start justify-between gap-2"><p class="font-semibold text-sm">${n.pin?'📌 ':''}${esc(n.t||'កំណត់ត្រា')}</p><span class="text-[10px] text-slate-500 whitespace-nowrap">${n.d||''}</span></div>${n.md?`<div class="md text-sm text-slate-200 mt-1.5 break-words">${md(n.b||'')}</div>`:`<p class="text-sm text-slate-200 mt-1.5 whitespace-pre-wrap break-words">${esc(n.b||'')}</p>`}<div class="flex flex-wrap gap-3 text-xs mt-2.5"><button data-a="nedit" data-v="${n.id}" class="text-blue-300 hover:underline">កែសម្រួល</button><button data-a="npin" data-v="${n.id}" class="text-amber-300 hover:underline">${n.pin?'ដកខ្ទាស់':'ខ្ទាស់'}</button><button data-a="ncopy" data-v="${n.id}" class="text-slate-300 hover:underline">ចម្លង</button><button data-a="nshare" data-v="${n.id}" class="text-sky-300 hover:underline">ចែករំលែក</button><button data-a="ndel" data-v="${n.id}" class="text-red-400 hover:underline">លុប</button></div></div>`).join(''):'');rm($('#pane'));vsMountSrc(k);
}
// photos of handwritten (or printed) notes -> the picture model copies the text -> the text model tidies it into Markdown notes with formulas; the student checks it in the editor before saving
async function nPhoto(fs){
  const k=view;if(needNet())return;
  const imgs=[];for(const f of fs.slice(0,4)){const u=await shrink(f,1600,.85);if(u)imgs.push({u})}
  if(!imgs.length)return toast('មិនអាចអានរូបបានទេ');
  if(fs.length>4)toast('ប្រើបានអតិបរមា 4 រូបម្តង — ប្រើ 4 រូបដំបូង');
  const txs=await readPhotos(imgs),raw=txs.filter(Boolean).join('\n\n').trim();
  if(raw.length<15){endProg();return toastL('មិនអាចអានអត្ថបទពីរូបបានទេ'+(PHERR?' ('+String(PHERR).slice(0,80)+')':'')+' — សូមថតឱ្យច្បាស់ ហើយព្យាយាមម្តងទៀត')}
  prog('✍️ AI កំពុងរៀបចំកំណត់ត្រាឱ្យស្អាត…');
  const r=await ask([{role:'system',content:sys(k)+" You tidy a student's handwritten or printed notes into clean study notes in Markdown. Keep EVERYTHING the student wrote, in the same order; do NOT add facts, explanations or examples and do NOT translate or summarise. Fix only obvious reading mistakes (spelling, subscripts, symbols). Use ## headings for the student's own titles, - bullets for lists and **bold** for key terms the student underlined or stressed. "+(SCI.has(k)?MATHF+' ':'')+"Reply with a first line 'TITLE: <a short title of 2 to 8 words>' and then the notes. Write only Khmer, English, digits and symbols: never Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script."},{role:'user',content:'Tidy these notes:\n"""'+raw.slice(0,12000)+'"""'}],false,false,t=>t.trim().length>20,undefined,{mt:4200});
  endProg();
  let title='',body=raw,md=false;
  if(r){const m=r.match(/^\s*TITLE\s*[:：]\s*(.+)$/im);title=m?ux(m[1]).slice(0,80):'';body=fixTex(noTH(r.replace(/^\s*TITLE\s*[:：].*\n?/im,'').trim()));md=body.length>10;if(!md)body=raw}
  if(view!=k||tab!='notes'||!$('#nb'))return toast('✅ រួចរាល់ — បើកផ្ទាំង «កំណត់ត្រា» ហើយសាកម្តងទៀត');
  NEDIT=null;NMD=md;$('#nt').value=title||'📷 កំណត់ត្រាពីរូបថត '+today();$('#nb').value=body;$('#nb').rows=14;$('#nb').scrollIntoView({block:'center',behavior:'smooth'});
  toastL('✅ AI វាយរួចហើយ — សូមពិនិត្យ និងកែបាន រួចចុច «ចុះផ្សាយ» ដើម្បីរក្សាទុក'+(md?'':' (រក្សាអត្ថបទដើម ព្រោះរៀបចំមិនបាន)'));
}
A.nsave=async()=>{const k=view,t=$('#nt').value.trim(),b=$('#nb').value.trim();if(!b&&!t)return toast('សូមសរសេរអ្វីមួយសិន');const d=sd(k);d.nl=d.nl||[];if(NEDIT){const n=d.nl.find(x=>x.id==NEDIT);if(n){n.t=t;n.b=b;n.d=today()}NEDIT=null}else d.nl.push({id:Date.now().toString(36),t,b,...(NMD?{md:1}:{}),d:today(),ts:Date.now(),pin:0});NMD=false;await save(k);toast('បានចុះផ្សាយ ✓');nlist()};
A.nedit=id=>{const n=(sd(view).nl||[]).find(x=>x.id==id);if(!n)return;NEDIT=id;$('#nt').value=n.t||'';$('#nb').value=n.b||'';$('#nb').focus();window.scrollTo({top:0,behavior:'smooth'});toast('កំពុងកែសម្រួល — ចុច «ចុះផ្សាយ» ដើម្បីរក្សាទុក')};
A.npin=async id=>{const n=(sd(view).nl||[]).find(x=>x.id==id);if(n){n.pin=n.pin?0:1;await save(view);nlist()}};
A.ncopy=id=>{const n=(sd(view).nl||[]).find(x=>x.id==id);if(n)navigator.clipboard?.writeText((n.t?n.t+'\n':'')+(n.b||'')).then(()=>toast('បានចម្លង ✓'))};
A.ndel=async id=>{if(!confirm('លុបកំណត់ត្រានេះឬ?'))return;const d=sd(view);d.nl=(d.nl||[]).filter(x=>x.id!=id);await save(view);nlist()};
A.nclr=()=>{$('#nt').value='';$('#nb').value='';NEDIT=null;NMD=false};
A.nprint=()=>printDoc(subj(view)[1]+' · កំណត់ត្រា',(sd(view).nl||[]).map(n=>'<h3>'+esc(String(n.t||'កំណត់ត្រា').replace(/^💬\s*/,''))+'</h3>'+(n.md?'<div class="md">'+md(n.b||'')+'</div>':'<p style="white-space:pre-wrap">'+esc(n.b||'')+'</p>')).join(''));
// ---------- WEAK-TOPIC REPORT: the AI reads the mistakes and quiz results of one subject and says which lessons to revise ----------
function parseWk(t){
  const out={sum:'',items:[]};
  String(t||'').replace(/```[a-z]*/gi,'').split(/^\s*-{3,}\s*$/m).forEach(b=>{
    const g=re=>((b.match(re)||[])[1]||'').trim();
    const sum=g(/SUMMARY\s*[:：]\s*([\s\S]*?)(?=\n\s*TOPIC\s*[:：]|$)/i);if(sum&&!wrongLang(sum))out.sum=ux(sum);
    const tp=g(/TOPIC\s*[:：]\s*(.*)/i);
    if(tp){const n=+g(/COUNT\s*[:：]\s*(\d+)/i)||0,w=g(/WHY\s*[:：]\s*([\s\S]*?)(?=\n\s*REVISE\s*[:：]|$)/i),r=g(/REVISE\s*[:：]\s*([\s\S]*)/i);if(r&&!wrongLang(tp+w+r))out.items.push({t:ux(tp).slice(0,60),n,w:ux(w),r:ux(r)})}
  });
  return out;
}
const quizAvg=a=>a.length?Math.round(a.reduce((x,y)=>x+y.s/Math.max(1,y.n),0)/a.length*100):null;
function wkPanel(k){
  const d=sd(k),w=d.wk,m=d.mist||[],sc=(d.scores||[]).slice(-10),av=quizAvg(sc);
  if(!m.length&&!sc.length)return '';
  const stat=`<p class="text-xs text-slate-400 mb-2">${av!=null?`ពិន្ទុតេស្តមធ្យម <b class="text-slate-200">${av}%</b> (${sc.length} ដងចុងក្រោយ) · `:''}កំហុសសរុប <b class="text-slate-200">${m.length}</b></p>`;
  const go=`<button data-a="wkrun" class="btn btn-sec w-full mb-3"><i class="fa-solid fa-chart-line"></i>${w?'វិភាគចំណុចខ្សោយម្តងទៀត (AI)':'📊 របាយការណ៍ចំណុចខ្សោយ (AI វិភាគ)'}</button>`;
  if(!w)return stat+go;
  return `<div class="glass-soft p-3.5 mb-3"><div class="flex items-center justify-between gap-2"><p class="font-bold text-sm">📊 របាយការណ៍ចំណុចខ្សោយ <span class="text-xs font-normal text-slate-400">· ${esc(w.d||'')}</span></p><button data-a="wksv" class="text-xs text-blue-300 hover:underline whitespace-nowrap">💾 រក្សាទុកក្នុងកំណត់ត្រា</button></div>${stat}${w.sum?`<div class="text-sm md mb-1">${md(w.sum)}</div>`:''}${(w.items||[]).map((x,i)=>`<div class="mt-2.5 p-2.5 rounded-xl bg-black/10"><div class="flex items-start justify-between gap-2"><p class="font-semibold text-sm text-blue-300 break-words min-w-0">${i+1}. ${esc(x.t)}${x.n?` <span class="text-xs font-normal text-slate-400">· ខុស ${x.n}</span>`:''}</p><button data-a="wkq" data-v="${i}" class="text-xs text-emerald-300 hover:underline whitespace-nowrap shrink-0">🔁 ហាត់ប្រធានបទនេះ</button></div>${x.w?`<div class="text-xs text-red-300 mt-1 md">✗ ${md(x.w)}</div>`:''}<div class="text-xs text-slate-300 mt-1 md">📖 ${md(x.r)}</div></div>`).join('')}</div>${go}`;
}
A.wkrun=async(_,b)=>{
  const k=view,d=sd(k),m=(d.mist||[]).slice(-60),sc=(d.scores||[]).slice(-12);
  if(!m.length&&!sc.length)return toast('មិនទាន់មានទិន្នន័យ — ធ្វើសំណួរមួយចំនួនសិន');if(needNet())return;
  if(b)b.disabled=true;prog('📊 AI កំពុងវិភាគកំហុសរបស់អ្នក…');
  const bt={};sc.forEach(x=>{if(x.t){const o=bt[x.t]=bt[x.t]||{s:0,n:0};o.s+=x.s;o.n+=x.n}});
  const ql=sc.map(x=>(x.t?x.t+': ':'')+x.s+'/'+x.n+' ('+x.d+')').join('; '),
    ml=m.map((x,i)=>(i+1)+'. '+(x.tp?'['+x.tp+'] ':'')+String(x.q).replace(/\s+/g,' ').slice(0,200)+' → correct: '+String(mistOk(x)).replace(/\s+/g,' ').slice(0,100)).join('\n');
  const r=await ask([{role:'system',content:'You are a caring Grade 12 '+subj(k)[2]+' coach (Cambodia, BacII). Read the student\'s quiz results and mistakes and find the WEAK TOPICS: the textbook lessons the student should revise. Group the mistakes by topic (a short topic name of 2-5 words, the textbook lesson or chapter) and put the weakest first. Output ONLY blocks separated by a line containing only ---. The first block is:\nSUMMARY: <2-3 sentences: the overall level and the biggest problem>\nThen 2 to 6 blocks, each:\nTOPIC: <topic name>\nCOUNT: <how many of the listed mistakes belong to this topic>\nWHY: <what exactly the student gets wrong, one sentence>\nREVISE: <what to revise: the exact rule, formula, definition or lesson, one or two sentences>\nReplace each <…> with real text — never write the < > symbols. '+(k=='eng'?'Write in English.':KH_PURE)+' For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script. '+(SCI.has(k)?MATHF:'')},{role:'user',content:'QUIZ RESULTS (newest last): '+(ql||'none')+'\n\nMISTAKES ('+m.length+'):\n'+(ml||'none')}],false,false,t=>{const p=parseWk(t);return p.items.length>0||!m.length},undefined,{mt:3000});
  endProg();if(b)b.disabled=false;
  const p=r?parseWk(r):null;
  if(!p||(!p.items.length&&m.length))return toast('AI វិភាគមិនបាន៖ '+(ERR||'សូមព្យាយាមម្តងទៀត'));
  d.wk={d:today(),n:m.length,sum:p.sum,items:p.items.slice(0,6)};await save(k);if(view==k&&tab=='mist')mist();
};
A.wkq=i=>{const it=(sd(view).wk?.items||[])[+i];if(!it)return;QOPT[view]={t:it.t,n:'10',l:'medium',ty:'mix'};tab='quiz';render();A.mk(null,null,{t:it.t,n:10,l:'medium',ty:'mix',src:'all'})};
A.wksv=async()=>{const d=sd(view),w=d.wk;if(!w)return;d.nl=d.nl||[];d.nl.push({id:Date.now().toString(36),t:'📊 ចំណុចខ្សោយ '+w.d,b:(w.sum?w.sum+'\n\n':'')+(w.items||[]).map((x,i)=>`**${i+1}. ${x.t}**${x.n?' (ខុស '+x.n+')':''}\n- ✗ ${x.w}\n- 📖 ${x.r}`).join('\n\n'),md:1,d:today(),ts:Date.now(),pin:0});await save(view);toast('បានរក្សាទុកក្នុងកំណត់ត្រា ✓')};
function mist(){
  const k=view,m=(sd(k).mist||[]).slice().reverse(),anyTp=m.some(x=>x.tp),NG='មិនទាន់ដាក់ក្រុម';
  const card=x=>`<div class="glass-soft p-3.5 mb-2.5"><p class="text-sm font-medium mb-2">${esc(x.q)}</p><div class="text-xs space-y-1 mb-2">${mistMine(x)!==''?`<p class="text-red-300">✗ ចម្លើយរបស់ខ្ញុំ៖ ${esc(mistMine(x))}</p>`:''}<p class="text-emerald-300">✓ ចម្លើយត្រឹមត្រូវ៖ ${esc(mistOk(x))}</p></div><div class="flex gap-3 text-xs"><button data-a="mask" data-v="${x.i}" class="text-blue-300 hover:underline"><i class="fa-solid fa-wand-magic-sparkles mr-1"></i>ពន្យល់ពីហេតុផល</button><button data-a="msim2" data-v="${x.i}" class="text-emerald-300 hover:underline">🔁 លំហាត់ស្រដៀង</button><button data-a="mdel" data-v="${x.i}" class="text-slate-400 hover:text-red-400">លុប</button></div></div>`;
  let body;
  if(!m.length)body='<p class="text-sm text-slate-400 text-center py-8">មិនទាន់មានកំហុសទេ 🎉 ធ្វើសំណួរ ហើយចម្លើយខុសនឹងមកទីនេះដោយស្វ័យប្រវត្តិ។</p>';
  else if(anyTp){const gr={};m.forEach(x=>{const g=x.tp||NG;(gr[g]=gr[g]||[]).push(x)});body=Object.entries(gr).sort((a,b)=>b[1].length-a[1].length).map(([g,a])=>`<div class="flex items-center justify-between mt-3 mb-1.5"><p class="text-sm font-bold text-blue-300">🗂 ${esc(g)} <span class="text-xs text-slate-400">· ${a.length}</span></p>${g!=NG?`<button data-a="mtopic" data-v="${encodeURIComponent(g)}" class="text-xs text-emerald-300 hover:underline">🔁 ធ្វើប្រធានបទនេះ</button>`:''}</div>`+a.map(card).join('')).join('')}
  else body=m.map(card).join('');
  $('#pane').innerHTML=`${k=='eng'?wmHTML():''}<div class="mb-2.5"><h3 class="font-bold text-sm">📒 កំហុសរបស់ខ្ញុំ (${subj(k)[1]})</h3><p class="text-xs text-slate-400">សំណួរដែលឆ្លើយខុស មកទីនេះដោយស្វ័យប្រវត្តិ</p></div>${wkPanel(k)}${m.length?`<div class="flex flex-wrap gap-3 mb-3 text-xs"><button data-a="mclassify" class="text-sky-300 hover:underline">🗂 ចាត់ក្រុមតាមប្រធានបទ (AI)</button><button data-a="mretry" class="text-emerald-300 hover:underline">🔁 ធ្វើទាំងអស់ឡើងវិញ</button><button data-a="mclr" class="text-red-400 hover:underline">សម្អាត</button></div>`:''}${body}`;
  rm($('#pane'));
}
A.mtopic=v=>{const g=decodeURIComponent(v),m=(sd(view).mist||[]).filter(x=>x.tp==g);if(!m.length)return;tab='quiz';render();setQ({k:view,retry:true,qs:shuf(m).slice(0,30).map(x=>mistQ(x,view)),i:0,s:0});showQ()};
A.mclassify=async(_,b)=>{
  const k=view,d=sd(k),m=d.mist||[],todo=m.filter(x=>!x.tp);if(!todo.length)return toast('បានចាត់ក្រុមរួចហើយ ✓');
  if(b)b.disabled=true;let ok=0;
  for(let a=0;a<todo.length;a+=15){const part=todo.slice(a,a+15),known=[...new Set(m.map(x=>x.tp).filter(Boolean))].join(' | ');
    prog('កំពុងចាត់ក្រុម '+Math.min(a+15,todo.length)+'/'+todo.length+'…');
    const r=await ask([{role:'system',content:'You classify exam questions of the subject '+subj(k)[2]+' by topic. For each numbered question output ONE line "N: <topic>" where the topic is a short Khmer name (2-4 words, the textbook chapter or topic). Reuse these existing topics when they fit: '+(known||'(none)')+'. Output only the lines.'},{role:'user',content:part.map((x,i)=>(i+1)+'. '+String(x.q).slice(0,200)).join('\n')}]);
    if(r)r.split('\n').forEach(l=>{const mm=l.match(/^\s*(\d+)\s*[:.)\-]\s*(.+)$/);if(mm&&part[+mm[1]-1]){part[+mm[1]-1].tp=mm[2].replace(/[*#`"]/g,'').trim().slice(0,40);ok++}})}
  await save(k);if(b)b.disabled=false;toast(ok?'បានចាត់ក្រុម '+ok+' សំណួរ ✓':'AI មិនអាចចាត់ក្រុមបាន៖ '+(ERR||''));if(view==k&&tab=='mist')mist();
};
A.mretry=()=>{const m=sd(view).mist||[];if(!m.length)return toast('មិនទាន់មានកំហុស');tab='quiz';render();setQ({k:view,retry:true,qs:shuf(m).slice(0,30).map(x=>mistQ(x,view)),i:0,s:0});showQ()};
A.mdel=id=>{sd(view).mist=(sd(view).mist||[]).filter(y=>y.i!=id);save(view);mist()};
A.mclr=()=>{if(confirm('សម្អាតកំហុសទាំងអស់ឬ?')){sd(view).mist=[];save(view);mist()}};
A.mask=id=>{const x=(sd(view).mist||[]).find(y=>y.i==id);if(!x)return;tab='ai';render();const ci=$('#ci');if(ci){ci.value='ខ្ញុំឆ្លើយខុសសំណួរនេះ សូមពន្យល់ហេតុអ្វីចម្លើយត្រឹមត្រូវ និងរបៀបគិត៖ '+x.q+' | ចម្លើយត្រឹមត្រូវ៖ '+mistOk(x);A.send()}};
function notes(){
  const k=view,has=!!sd(k).notes.trim(),v=NV&&has;
  $('#pane').innerHTML=`<div class="flex gap-2 mb-2.5 items-center">
    <input id="cht" class="inp flex-1 min-w-0" placeholder="ប្រធានបទ (ឧ. ចំនួនកុំផ្លិច, ទែម៉ូឌីណាមិច…)">
    <button data-a="cheat" class="btn whitespace-nowrap shrink-0"><i class="fa-solid fa-wand-magic-sparkles"></i>បង្កើតសង្ខេប</button>
  </div>
  ${v?`<div id="nv" class="md text-sm glass-soft p-3.5 min-h-[14rem] max-h-[56vh] overflow-y-auto">${md(sd(k).notes)}</div>`:`<textarea id="nt" rows="14" class="inp leading-relaxed" placeholder="សរសេរកំណត់ត្រារបស់អ្នកនៅទីនេះ…">${esc(sd(k).notes)}</textarea>`}
  <div class="flex justify-between items-center mt-2 gap-2">
    <p id="ns" class="text-xs text-slate-500">រក្សាទុកដោយស្វ័យប្រវត្តិ</p>
    <div class="flex gap-3 text-xs">${has?`<button data-a="nview" class="text-blue-300 hover:underline">${v?'✏️ កែសម្រួល':'👁 មើលស្អាត'}</button>`:''}<button data-a="prn" class="text-blue-300 hover:underline"><i class="fa-solid fa-print mr-1"></i>PDF</button><button data-a="cpnotes" class="text-blue-300 hover:underline"><i class="fa-solid fa-copy mr-1"></i>ចម្លង</button>${has?`<button data-a="clrnotes" class="text-red-400 hover:underline"><i class="fa-solid fa-trash mr-1"></i>សម្អាត</button>`:''}</div>
  </div>`;
  if(v)rm($('#nv'));
  else $('#nt').oninput=e=>{sd(k).notes=e.target.value;clearTimeout(notes.t);$('#ns').textContent='កំពុងរក្សាទុក…';notes.t=setTimeout(async()=>{await save(k);const n=$('#ns');if(n)n.textContent='បានរក្សាទុក ✓'},700)};
}
A.nview=()=>{NV=!NV;notes()};
A.clrnotes=()=>{if(confirm('សម្អាតកំណត់ត្រាទាំងអស់ឬ?')){sd(view).notes='';save(view);notes()}};
A.cpnotes=()=>{navigator.clipboard?.writeText(sd(view).notes||'').then(()=>toast('បានចម្លងកំណត់ត្រា ✓'))};

// ---------- FORMULAS ----------
const fL=k=>{const d=sd(k);if(!d.forms)d.forms=[];return d.forms};
let FEDIT=null;const FSTAR_ONLY={};
const fMeta=(k,sel)=>{const d=sd(k);return (d.fn||{})[sel]||null};
const fName=(k,sel)=>{
  if(!sel)return isEN()?'No lesson yet':'មិនទាន់មានមេរៀន';
  const m=fMeta(k,sel);if(m&&m.t)return m.t;
  const f=sd(k).files.find(x=>x.id==sel);return f?f.name:'មេរៀន';
};
const fItems=(k,sel)=>sel?fL(k).filter(x=>(x.src||'')==sel).map(({t,b})=>({t,b})):[];
function form(){
  const k=view,en=isEN(),sel=fsel(k),d=sd(k),m=sel?fMeta(k,sel):null;
  const allIndexed=fL(k).map((x,i)=>[x,i]).filter(([x])=>!!x.src);
  const starList=allIndexed.filter(([x])=>!!x.star);
  if(FSTAR_ONLY[k]&&!starList.length)FSTAR_ONLY[k]=false;
  const starMode=!!FSTAR_ONLY[k];
  const list=starMode?starList:(sel?allIndexed.filter(([x])=>(x.src||'')==sel):[]);
  const title=starMode?(en?'Starred Formulas':'រូបមន្តសំខាន់ (★)'):fName(k,sel);
  $('#pane').innerHTML=`<div class="space-y-3">
    <div class="flex gap-2">
      <select id="fs" class="inp flex-1 min-w-0">${fOpts(k,sel)}</select>
      <button data-a="fnewL" class="btn btn-sec px-3 text-xs whitespace-nowrap" title="បង្កើតមេរៀនរូបមន្តថ្មី"><i class="fa-solid fa-folder-plus text-emerald-400"></i></button>
      ${sel?'<button data-a="frenL" class="btn btn-sec px-3 text-xs whitespace-nowrap" title="ប្តូរឈ្មោះមេរៀននេះ"><i class="fa-solid fa-pen text-sky-400"></i></button>':''}
    </div>
    <div id="fm-lp" class="hide"></div>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="min-w-0">
        <h3 class="font-bold text-sm truncate">${starMode?'⭐':'📐'} ${esc(title)}</h3>
        <p class="text-xs text-slate-400">${list.length} ផ្នែក${!starMode&&m?.from?' · ពី '+esc(m.from):''}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        ${starList.length?`<button data-a="fstarf" class="btn btn-sec px-3 text-xs${starMode?' !border-amber-400/60 !text-amber-400':''}" title="${en?'Show starred formulas':'បង្ហាញតែរូបមន្តសំខាន់'}"><i class="fa-solid fa-star text-amber-400"></i>${starList.length}</button>`:''}
        <button data-a="aiForm" class="btn text-xs"${sel?'':' disabled'}><i class="fa-solid fa-wand-magic-sparkles"></i>${en?'Extract from file':'ទាញពីឯកសារ'}</button>
        ${sel?`<div class="fmore-wrap">
          <button type="button" id="fmore-btn" class="btn btn-sec px-3 text-xs" aria-haspopup="menu" aria-expanded="false" aria-label="${en?'More actions':'ជម្រើសបន្ថែម'}" title="${en?'More actions':'ជម្រើសបន្ថែម'}"><i class="fa-solid fa-ellipsis"></i></button>
          <div id="fmore-menu" class="fmore-menu hide" role="menu">
            ${canManageCls(activeCls())?`<button type="button" role="menuitem" data-a="fap" class="fmore-it"><i class="fa-solid fa-circle-check w-4 text-center ${m?.pub?'text-emerald-400':'text-slate-400'}"></i><span>${m?.pub?(en?'Approved for Practice ✓':'បានអនុម័តក្នុងហ្វឹកហាត់ ✓'):(en?'Approve for Practice':'អនុម័តដាក់ហ្វឹកហាត់')}</span></button>`:''}
            <button type="button" role="menuitem" data-a="fsh" class="fmore-it"><i class="fa-solid fa-share-nodes w-4 text-center ${m?.sh?'text-emerald-400':'text-slate-400'}"></i><span>${m?.sh?(en?'Shared with class ✓':'បានចែករំលែកក្នុងថ្នាក់ ✓'):(en?'Share with class':'ចែករំលែកឱ្យមិត្ត')}</span></button>
            <button type="button" role="menuitem" data-a="prf" class="fmore-it"><i class="fa-solid fa-print w-4 text-center text-sky-400"></i><span>${en?'Print / Save PDF':'បោះពុម្ព / រក្សាទុក PDF'}</span></button>
            <div class="fmore-sep"></div>
            <button type="button" role="menuitem" data-a="clrForm" class="fmore-it danger"><i class="fa-solid fa-trash w-4 text-center"></i><span>${en?'Clear lesson formulas':'សម្អាតរូបមន្តក្នុងមេរៀននេះ'}</span></button>
          </div>
        </div>`:''}
      </div>
    </div>
    <div class="space-y-3">${list.map(([item,i],idx)=>FEDIT===i
      ?`<div class="glass-soft p-3.5 space-y-2 border border-sky-400/50">
          <p class="text-xs font-bold text-sky-300"><i class="fa-solid fa-pen mr-1"></i>កែរូបមន្ត</p>
          <input id="fe-t" class="inp text-xs font-semibold" maxlength="120" value="${esc(item.t)}">
          <textarea id="fe-b" rows="5" class="inp text-xs font-mono">${esc(item.b)}</textarea>
          <div class="grid grid-cols-2 gap-2"><button data-a="fcancel" class="btn btn-sec text-xs">បោះបង់</button><button data-a="fsave" data-v="${i}" class="btn text-xs"><i class="fa-solid fa-floppy-disk"></i>រក្សាទុក</button></div>
        </div>`
      :`<div class="glass-soft fcard p-4"><div class="fhead"><div class="flex items-start gap-2.5 min-w-0"><span class="fnum">${String(idx+1).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d])}</span><div class="min-w-0"><h4 class="font-bold text-sm fcard-t leading-snug pt-0.5 break-words">${esc(item.t)}</h4>${starMode&&item.src?`<span class="inline-block text-[10px] font-semibold text-slate-400 mt-0.5 truncate max-w-full">📄 ${esc(fName(k,item.src))}</span>`:''}</div></div><div class="flex items-center gap-1 shrink-0"><button data-a="fstar" data-v="${i}" class="fcard-act${item.star?' star-on':''}" title="${item.star?(en?'Unstar':'ដកផ្កាយ'):(en?'Star formula':'ដាក់ផ្កាយសំខាន់')}" aria-label="${en?'Star formula':'ដាក់ផ្កាយ'}"><i class="${item.star?'fa-solid':'fa-regular'} fa-star"></i></button><button data-a="askForm" data-v="${esc(item.t)}" class="fcard-act" title="${en?'Ask AI Tutor':'សួរលំហាត់'}"><i class="fa-solid fa-wand-magic-sparkles"></i><span>${en?'Ask':'សួរ'}</span></button><button data-a="fedit" data-v="${i}" class="fcard-act" title="${en?'Edit formula':'កែរូបមន្ត'}" aria-label="${en?'Edit':'កែ'}"><i class="fa-solid fa-pen"></i></button><button data-a="delForm" data-v="${i}" class="fcard-act danger" title="${en?'Delete':'លុប'}" aria-label="${en?'Delete':'លុប'}"><i class="fa-solid fa-xmark"></i></button></div></div><div class="md text-sm leading-relaxed">${md(item.b)}</div></div>`
    ).join('')||(sel?'<p class="text-sm text-slate-400 py-3">គ្មានរូបមន្តក្នុងមេរៀននេះទេ។ ចុច «ទាញពីឯកសារ» ដើម្បីបង្កើតរូបមន្ត។</p>':'<p class="text-sm text-slate-400 py-3">មិនទាន់មានមេរៀនរូបមន្តទេ។ សូមផ្ទុកឯកសារឡើង ឬចុច <i class="fa-solid fa-folder-plus text-emerald-400"></i> ដើម្បីបង្កើតមេរៀនថ្មី។</p>')}</div>
    ${shBox('f')}
  </div>`;
  const fmBtn=$('#fmore-btn'),fmMenu=$('#fmore-menu');
  if(form._doc){document.removeEventListener('click',form._doc);form._doc=null}
  if(fmBtn&&fmMenu){
    const closeFm=()=>{fmMenu.classList.add('hide');fmBtn.setAttribute('aria-expanded','false')};
    fmBtn.onclick=e=>{e.stopPropagation();const open=fmMenu.classList.toggle('hide');fmBtn.setAttribute('aria-expanded',String(!open))};
    fmMenu.onclick=()=>closeFm();
    const onDoc=e=>{if(!document.body.contains(fmMenu)){document.removeEventListener('click',onDoc);if(form._doc===onDoc)form._doc=null;return}if(!fmMenu.contains(e.target)&&e.target!==fmBtn)closeFm()};
    form._doc=onDoc;
    document.addEventListener('click',onDoc);
  }
  $('#fs').onchange=e=>{FSTAR_ONLY[k]=false;FMSUB[k]=null;FMLES[k]=null;FMAO=true;A.fsel(e.target.value)};
  if(!starMode&&sel&&d.files.some(f=>f.id==sel)){const _ao=!!FMAO;FMAO=false;renderLessonPicker(k,sel,$('#fm-lp'),FMSUB[k],(s,ls)=>{FMSUB[k]=s;FMLES[k]=ls},_ao)}else FMAO=false;
  shWire();rm($('#pane'));
}
const fSyncShare=async(k,sel)=>{const m=fMeta(k,sel||'_gen');const it=fItems(k,sel);if(m?.sh&&it.length)await shPut('f',k,fName(k,sel),it,m,true);if(m?.pub&&canManageCls(activeCls())&&it.length)await pubGuestFormula(k,sel,true)};
A.fstar=async i=>{const k=view,it=fL(k)[+i];if(!it)return;it.star=it.star?0:1;await save(k);form()};
A.fstarf=()=>{FSTAR_ONLY[view]=!FSTAR_ONLY[view];FEDIT=null;form()};
A.fedit=i=>{FEDIT=+i;form();setTimeout(()=>$('#fe-t')?.focus(),50)};
A.fcancel=()=>{FEDIT=null;form()};
A.fsave=async i=>{
  const k=view,idx=+i,item=fL(k)[idx];if(!item)return;
  const t=($('#fe-t')?.value||'').trim(),b=($('#fe-b')?.value||'').trim();
  if(!t||!b)return toast('សូមបញ្ចូលទាំងចំណងជើង និងរូបមន្ត');
  item.t=t;item.b=b;item.auto=false;FEDIT=null;
  await save(k);await fSyncShare(k,item.src||'');form();toast('បានកែរូបមន្ត ✓');
};
A.fnewL=async()=>{
  const k=view,n=dname(prompt('ឈ្មោះមេរៀនរូបមន្តថ្មី (ឧ. មេរៀនទី២៖ ល្បឿនប្រតិកម្ម)'));if(!n)return;
  const d=sd(k),id='fl_'+NID();d.fn={...(d.fn||{}),[id]:{t:n}};FSEL[k]=id;FEDIT=null;
  await save(k);form();toast('បានបង្កើតមេរៀន «'+n+'» ✓');
};
A.frenL=async()=>{
  const k=view,sel=fsel(k);if(!sel)return toast('មិនអាចប្តូរឈ្មោះផ្នែក «ទូទៅ» បានទេ');
  const d=sd(k),n=dname(prompt('ឈ្មោះថ្មីនៃមេរៀនរូបមន្ត',fName(k,sel)));if(!n)return;
  d.fn=d.fn||{};const cur=d.fn[sel]=d.fn[sel]||{};cur.t=n;
  await save(k);if(cur.sh)await shPut('f',k,n,fItems(k,sel),cur,true);if(cur.pub&&canManageCls(activeCls()))await pubGuestFormula(k,sel,true);
  form();toast('បានប្តូរឈ្មោះមេរៀន ✓');
};
A.fsh=async()=>{
  const k=view,sel=fsel(k),items=fItems(k,sel);
  const d=sd(k);d.fn=d.fn||{};const key=sel||'_gen';
  const cur=d.fn[key]=d.fn[key]||{t:fName(k,sel)};
  if(cur.sh){
    if(!confirm('ឈប់ចែករំលែកមេរៀនរូបមន្ត «'+fName(k,sel)+'» ក្នុងថ្នាក់ឬ?'))return;
    deleteDoc(doc(db,'sharedSets',cur.sh)).catch(()=>{});delete cur.sh;
    await save(k);form();toast('បានឈប់ចែករំលែក ✓');return;
  }
  if(!items.length)return toast('មេរៀននេះមិនទាន់មានរូបមន្តសម្រាប់ចែករំលែកទេ');
  if(!cur.t)cur.t=fName(k,sel);
  if(await shPut('f',k,cur.t,items,cur)){await save(k);form()}
};
A.delForm=async i=>{const k=view,sel=fL(k)[+i]?.src||'';fL(k).splice(+i,1);if(FEDIT===+i)FEDIT=null;await save(k);await fSyncShare(k,sel);form()};
A.clrForm=async()=>{
  const k=view,sel=fsel(k),nm=fName(k,sel);
  if(!confirm('លុបរូបមន្តទាំងអស់ក្នុង «'+nm+'» ឬ?'))return;
  const d=sd(k);d.forms=fL(k).filter(x=>(x.src||'')!=sel);
  const mKey=sel||'_gen';
  if(d.fn?.[mKey]){if(d.fn[mKey].sh)deleteDoc(doc(db,'sharedSets',d.fn[mKey].sh)).catch(()=>{});if(d.fn[mKey].pub&&canManageCls(activeCls())){deleteDoc(doc(db,'publicFormulas',d.fn[mKey].pub)).then(()=>rebuildPrIndex(true)).catch(()=>{})}if(sel&&!d.files.some(f=>f.id==sel)){delete d.fn[sel];FSEL[k]=''}else{delete d.fn[mKey].sh;delete d.fn[mKey].pub}}
  FEDIT=null;await save(k);form();
};
A.askForm=topic=>{tab='ai';render();const i=$('#ci');if(i){i.value=`សូមពន្យល់ និងដាក់លំហាត់គំរូ ១ ព្រមទាំងដំណោះស្រាយលម្អិតអំពី៖ ${topic}`;A.send()}};
const AFR={},AFT={},FSEL={};
const isFormDoc=f=>rd(f)&&!f.img&&!/\.(jpe?g|png|webp|gif|bmp)$/i.test(String(f.name||''));
const fsel=k=>{
  const d=sd(k);
  const valid=new Set([...d.files.filter(isFormDoc).map(f=>f.id),...Object.keys(d.fn||{}).filter(x=>x!='_gen'),...fL(k).map(x=>x.src||'').filter(Boolean)]);
  if(FSEL[k]&&valid.has(FSEL[k]))return FSEL[k];
  return d.files.filter(f=>f.n&&isFormDoc(f)).slice(-1)[0]?.id||d.files.filter(isFormDoc).slice(-1)[0]?.id||Object.keys(d.fn||{}).filter(x=>x!='_gen').slice(-1)[0]||fL(k).find(x=>x.src)?.src||'';
};
const fOpts=(k,sel)=>{
  const d=sd(k),seen=new Set(['']),cnt=s=>fL(k).filter(x=>(x.src||'')==s).length;
  let out='';
  for(const f of d.files.filter(isFormDoc)){seen.add(f.id);out+=`<option value="${f.id}" ${f.id==sel?'selected':''}>📄 ${esc(fName(k,f.id))} · ${cnt(f.id)}</option>`}
  const extra=[...new Set([...Object.keys(d.fn||{}).filter(x=>x!='_gen'),...fL(k).map(x=>x.src||'')])].filter(x=>x&&!seen.has(x));
  for(const id of extra){const m=fMeta(k,id);out+=`<option value="${id}" ${id==sel?'selected':''}>${m?.from?'👥 ':'📚 '}${esc(fName(k,id))} · ${cnt(id)}</option>`}
  if(!out)out=`<option value="" selected>${isEN()?'No formula lessons yet':'មិនទាន់មានមេរៀនរូបមន្តទេ'}</option>`;
  return out;
};
A.fsel=v=>{FSEL[view]=v;FEDIT=null;form()};
function autoForm(k){const sel=fsel(k),key=k+sel;if(!sel||!sd(k).files.some(f=>f.id==sel)||fL(k).some(x=>x.src==sel)||AFR[key]||AFT[key]>Date.now()-6e5)return;AFR[key]=1;AFT[key]=Date.now();A.aiForm(null,null,true)}
const FORM_GUIDE={
  math:'For Mathematics: group core definitions, theorems, identities, limit/derivative/integral rules, differential equation forms, complex number forms, and domain conditions into clean topic cards. Always write vertical fractions using \\frac{a}{b}. Never repeat the same rule or list trivial algebraic rearrangements.',
  phys:'For Physics: extract ONLY the core physical laws, canonical primary formulas, key constants/SI units, and special process conditions (isothermal, isobaric, isochoric, adiabatic, Carnot, RLC, waves) from the lesson. Combine equivalent forms on ONE display line (e.g. $$e_c = \\frac{W}{Q_h} = 1 - \\frac{Q_c}{Q_h} = 1 - \\frac{T_c}{T_h}$$). STRICTLY FORBIDDEN: (1) Do NOT write trivial algebraic rearrangements solving for every variable (never split $PV=nRT$ into 10 lines for $P,V,T,n,m,M$ or split $P_1V_1=P_2V_2$ into 4 lines for $P_1,P_2,V_1,V_2$); (2) Do NOT include step-by-step derivation algebra; (3) Do NOT extract one-off formulas used only inside a worked example (ឧទាហរណ៍) and NEVER change the lesson\'s meaning of a symbol (e.g. keep $Q_h=mL$ as fuel combustion heat if that is what the lesson states).',
  chem:'For Chemistry: group core stoichiometry, mole, concentration, kinetics, equilibrium, pH/pOH/Ka/Kb, titration, redox/EMF, and organic formulas cleanly with exact conditions and units. Never repeat the same formula or list trivial algebraic rearrangements.',
  bio:'For Biology (Cambodia Grade 12 MoEYS BacII): STRICT "វាចា" BEFORE FORMULA RULE (CRITICAL) — BEFORE EVERY SINGLE FORMULA, ALWAYS write the official Khmer biological justification/reasoning clause (វាចា) starting with «ដោយ...» or «តាមគោលការណ៍...» right above the $$...$$ equation! Example: «ដោយ $\\mathrm{ARNm}$ ចម្លងចេញពីច្រវាក់ម្ខាងរបស់សែន គេបាន៖\n$$m = \\frac{M_{\\text{សែន}}}{2}$$». NEVER omit the វាចា and NEVER list bare formulas without their វាចា first. Preserve all teacher វាចា from uploaded files accurately, use M for total nucleotides and LH for hydrogen bonds (LH = 2A + 3G), and avoid duplicate cards.'
};
async function getFullFileTxt(k,fid){
  if(String(fid||'').includes('::')){
    const [base,sub]=String(fid).split('::');
    const ls=await getFileLessons(k,base),joined=joinPickedLessons(ls,sub);
    if(joined)return joined.text;
    fid=base;
  }
  await readPending(k,fid);
  let t=TXT[fid];
  if(t==null){try{const r=await getDoc(txtRef(k,fid));t=TXT[fid]=r.exists()?(r.data().t||''):''}catch(e){t=''}}
  return String(t||'').trim();
}
function splitLessonParts(text,maxLen=48000){
  text=String(text||'').trim();
  if(!text)return [];
  if(text.length<=maxLen+6000)return [text];
  const parts=[];let i=0;
  while(i<text.length&&parts.length<3){
    let end=Math.min(text.length,i+maxLen);
    if(end<text.length){
      const win=text.slice(i+Math.floor(maxLen*0.65),end);
      let cut=-1;
      for(const re of [/\n(?=#{1,3}\s|--- ទំព័រ \d+ ---)/g,/\n\n+/g,/\n/g]){
        let m,last=-1;while((m=re.exec(win)))last=m.index;
        if(last>=0){cut=i+Math.floor(maxLen*0.65)+last;break}
      }
      if(cut>i+1000)end=cut;
    }
    const seg=text.slice(i,end).trim();
    if(seg)parts.push(seg);
    i=end;
  }
  return parts;
}
function parseForms(r,k,sel){
  const clean=noTH(String(r||'')).replace(/^```[a-z]*\s*/i,'').replace(/```\s*$/,'').trim();
  if(!clean)return [];
  // Support BOTH flat `## Card` AND nested `## Lesson -> ### Card` without ever losing Lesson 1!
  const lines=clean.split(/\r?\n/);
  const hasH2=lines.some(l=>/^\s*##\s+/.test(l)),hasH3=lines.some(l=>/^\s*###\s+/.test(l));
  const rawCards=[];
  let curT=null,curB=[],inCode=false;
  const isWrapperH2=t=>/^(?:ជំពូក|មេរៀន|ផ្នែកទី|chapter|lesson|part)\b/i.test(t.replace(/^[#*\s]+/,'').trim());
  for(const ln of lines){
    if(/^\s*```/.test(ln)){inCode=!inCode;if(curT!==null)curB.push(ln);continue}
    if(!inCode){
      const m2=ln.match(/^\s*##\s+(.+?)\s*$/);
      const m3=ln.match(/^\s*###\s+(.+?)\s*$/);
      if(m2&&(!hasH3||!isWrapperH2(m2[1]))){
        if(curT!==null){const body=curB.join('\n').trim();if(body)rawCards.push([curT,body])}
        curT=m2[1].trim();curB=[];continue;
      }
      if(m2&&hasH3&&isWrapperH2(m2[1])){
        if(curT!==null){const body=curB.join('\n').trim();if(body)rawCards.push([curT,body]);curT=null;curB=[]}
        continue;
      }
      if(m3&&(!hasH2||curT===null||hasH3)){
        if(curT!==null){const body=curB.join('\n').trim();if(body)rawCards.push([curT,body])}
        curT=m3[1].trim();curB=[];continue;
      }
      if(/^\s*#\s+/.test(ln)&&curT===null)continue;
    }
    if(curT!==null)curB.push(ln);
  }
  if(curT!==null){const body=curB.join('\n').trim();if(body)rawCards.push([curT,body])}
  const isBannedTitle=t=>/^(?:ឧទាហរណ៍|លំហាត់គំរូ|លំហាត់ប្រឡង|ចំណាំផ្ទៀងផ្ទាត់|កំហុសវាយអក្សរ|example\s*\d)/i.test(t);
  return rawCards.map(([rawT,rawB])=>{
    const cleanedT=rawT.replace(/^[#*\s]+|[*]+$/g,'').trim();
    const t=noTH(stripEnParen(cleanedT.replace(/^[០-៩0-9]{1,2}\s*[.)៖:\-–—]+\s*/,'').trim(),k)).trim();
    const b=fixTex(noTH(stripEnParen(rawB.replace(/^\s*\[Diagram Labels:[^\]]*\]\s*$/gim,'').trim(),k))).trim();
    return {t,b,auto:true,src:sel};
  }).filter(x=>x.t&&x.b&&!isBannedTitle(x.t));
}
// Formula-aware semantic deduplicator (only removes TRUE duplicates, never drops distinct cards that happen to mention K or x!)
function formEqSigs(body){
  const out=new Set();
  const ms=String(body||'').match(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g)||[];
  for(const raw of ms){
    const inner=raw.replace(/^\$+|\$+$/g,'').toLowerCase()
      .replace(/\\(?:displaystyle|mathrm|text|mathbf|left|right|,|;|!|quad|qquad|cdot|times)/g,'')
      .replace(/[|{}()\s]/g,'')
      .replace(/\\delta/g,'d');
    if(!inner.includes('='))continue;
    for(const seg of inner.split(/\\iff|\\rightarrow|\\Rightarrow|\\Leftrightarrow|,|;/)){
      const sides=seg.split('=').map(x=>x.trim()).filter(Boolean);
      if(sides.length<2)continue;
      for(let a=0;a<sides.length;a++){
        for(let b=a+1;b<sides.length;b++){
          const pair=[sides[a],sides[b]].sort().join('=');
          if(pair.length>=5)out.add(pair);
        }
      }
    }
  }
  return out;
}
function formTitleTokens(t){
  return new Set(String(t||'').toLowerCase().replace(/^[០-៩0-9.)\-\s]+/,'').replace(/[^\u1780-\u17FFa-z0-9]+/g,' ').trim().split(/\s+/).filter(w=>w.length>=2));
}
function isDupFormula(cand,existingList){
  const normT=s=>String(s||'').toLowerCase().replace(/^[០-៩0-9.)\-\s]+/,'').replace(/[\s:៖\-–—().,]+/g,'');
  const nt=normT(cand.t);
  if(!nt)return true;
  const cToks=formTitleTokens(cand.t),cEqs=formEqSigs(cand.b);
  for(const ex of existingList){
    if(normT(ex.t)===nt)return true;
    const eToks=ex._toks||formTitleTokens(ex.t);
    let jac=0;
    if(cToks.size>=2&&eToks.size>=2){
      let inter=0;for(const w of cToks)if(eToks.has(w))inter++;
      jac=inter/(cToks.size+eToks.size-inter);
      if(jac>=0.72)return true;
    }
    const eEqs=ex._eqs||formEqSigs(ex.b);
    if(cEqs.size>=2&&eEqs.size>=2){
      let eqMatch=0;for(const eq of cEqs)if(eEqs.has(eq))eqMatch++;
      if(eqMatch/cEqs.size>=0.75&&jac>=0.25)return true;
    }
  }
  return false;
}
// Direct 1-to-1 Verbatim Formula Importer ONLY for pure structured .md formula cheat-sheets (NEVER for full lessons/books with worked examples!)
function parseDirectFormulaMd(text,k,sel){
  const lines=noTH(String(text||'')).replace(/\r\n/g,'\n').split('\n');
  const rawSecs=[];
  let curT=null,curB=[],inCode=false;
  for(const ln of lines){
    if(/^\s*```/.test(ln)){
      inCode=!inCode;
      if(curT!==null)curB.push(ln);
      continue;
    }
    if(!inCode){
      const m=ln.match(/^\s*(#{2,3})\s+(.+?)\s*$/);
      if(m){
        if(curT!==null){
          const body=curB.join('\n').trim();
          if(body)rawSecs.push([curT,body]);
        }
        curT=m[2].trim();
        curB=[];
        continue;
      }
      if(/^\s*#\s+/.test(ln)&&curT===null)continue;
    }
    if(curT!==null)curB.push(ln);
  }
  if(curT!==null){
    const body=curB.join('\n').trim();
    if(body)rawSecs.push([curT,body]);
  }
  const out=[];
  rawSecs.forEach(([rawT,rawB],idx)=>{
    let t=rawT.replace(/^[#*\s]+|[*]+$/g,'').trim();
    t=t.replace(/^[០-៩0-9]{1,2}\s*[.)៖:\-–—]+\s*/,'').trim()||t;
    let b=rawB.replace(/^\s*\[Diagram Labels:\s*([^\]]+)\]\s*$/gim,'> 🧬 $1').trim();
    if(idx===rawSecs.length-1){
      b=b.replace(/\n+រៀបរៀង[^\n]*(?:\n[^\n]{0,40})?\s*$/,'').trim();
    }
    // Split standalone trailing symbol table (| និមិត្តសញ្ញា | ...) into its own clean card
    const tm=b.match(/\n\n+(\|\s*និមិត្តសញ្ញា\s*\|[\s\S]+)$/);
    if(tm&&b.slice(0,tm.index).trim().length>30){
      out.push({t,b:fixTex(b.slice(0,tm.index).trim()),auto:true,src:sel});
      out.push({t:'តារាងនិមិត្តសញ្ញា និងខ្នាត',b:fixTex(tm[1].trim()),auto:true,src:sel});
    }else{
      out.push({t,b:fixTex(b),auto:true,src:sel});
    }
  });
  return out.filter(x=>x.t&&x.b);
}
function isDirectFormulaDoc(text,fileObj){
  const s=String(text||'');
  // Any file containing worked examples / exercise prompts / full solutions is a LESSON/STUDY BOOK, NOT a direct formula sheet!
  const exCnt=(s.match(/ឧទាហរណ៍\s*[០-៩0-9]|ឧទាហរណ៍(?:គំរូ|ទី|ពិសោធន៍)|ប្រធាន(?:\s*[កខគឃ]|[៖:])|ដំណោះស្រាយ|លំហាត់(?:គំរូ|ប្រឡង|\s*[០-៩0-9])|សៀវភៅសង្ខេប/g)||[]).length;
  if(exCnt>=2)return false;
  const secs=parseDirectFormulaMd(s,'bio','');
  if(secs.length<3)return false;
  const avgLen=s.length/Math.max(1,secs.length);
  if(avgLen>950)return false;
  if(fileObj?.tag==='រូបមន្ត')return exCnt===0;
  const h1=(s.match(/^\s*#\s+(.+)$/m)||[])[1]||'';
  if(/(?:រូបមន្ត|formula|cheat\s*sheet)/i.test((fileObj?.name||'')+' '+h1)&&exCnt===0)return true;
  const mathSecs=secs.filter(x=>x.b.includes('$')).length;
  const numHeads=(s.match(/^\s*#{2,3}\s+[០-៩0-9]{1,2}[.)៖:\-]/gm)||[]).length;
  return exCnt===0&&numHeads>=4&&(mathSecs/secs.length)>=0.65&&avgLen<=650;
}
A.aiForm=async(_,b,auto)=>{
  const k=view,sel=fsel(k),key=k+sel,fileObj=sd(k).files.find(f=>f.id==sel),isFile=!!fileObj;
  if(b)b.disabled=true;
  const _fmSrc=(isFile&&FMSUB[k]!=null)?(sel+'::'+FMSUB[k]):sel,_fmLbl=FMLES[k]?.title||'';
  const rawTxt=isFile?await getFullFileTxt(k,_fmSrc):'';
  const hasF=!!rawTxt;
  if(isFile&&!hasF){if(b)b.disabled=false;AFR[key]=0;return auto?0:toast('AI មិនអាចអានអត្ថបទពីឯកសារនេះបានទេ')}
  // 1-to-1 Verbatim Direct Import ONLY when file is genuinely a pure .md formula sheet (zero worked examples!)
  if(isFile&&hasF&&isDirectFormulaDoc(rawTxt,fileObj)){
    const directItems=parseDirectFormulaMd(rawTxt,k,sel);
    if(directItems.length>=3){
      const d=sd(k);d.forms=[...fL(k).filter(x=>!(x.auto&&(x.src||'')==sel)),...directItems];
      await save(k);
      if(b)b.disabled=false;AFR[key]=0;
      if(view==k&&tab=='form')form();
      if(!auto)toast('✅ បាននាំចូលរូបមន្តដើម ១០០% ដោយផ្ទាល់ ('+directItems.length+' ផ្នែក · រក្សាវាចាដើមទាំងស្រុង) ✓');
      return;
    }
  }
  if(needNet()){if(b)b.disabled=false;AFR[key]=0;return}
  // Clean stray non-Khmer OCR glyphs & diagram labels before sending to AI
  const cleanSrc=hasF?noTH(rawTxt).replace(/\[Diagram Labels:[^\]]*\]/gi,'').trim():'';
  // Split multi-lesson study books cleanly by detected lessons (or ~14,000-char segments) so EVERY lesson gets complete formula coverage!
  let parts=[''];
  if(hasF){
    const detectedLs=(FMSUB[k]==null)?parseMdLessons(cleanSrc):[];
    if(detectedLs.length>=2&&detectedLs.length<=6){
      parts=detectedLs.map(ls=>ls.text.slice(0,18000));
    }else if(cleanSrc.length>14500){
      parts=partitionSrcText(cleanSrc,Math.min(5,Math.ceil(cleanSrc.length/13000)),15000);
    }else{
      parts=[cleanSrc];
    }
  }
  const guide=FORM_GUIDE[k]||'Group core laws, primary formulas, constants, SI units, and special conditions cleanly without repetition or trivial rearrangements.';
  const sysPrompt=sys(k)+' Output clean Markdown ONLY (no intro, no closing chatter, no code fences). '+MATHF+' '+guide+' '+
    (hasF
      ?'COMPLETE PURE-FORMULA CHEAT SHEET MODE (STRICT): Read THIS ENTIRE lesson excerpt from start to finish and extract EVERY essential formula, mathematical/chemical expression, law, transformation rule, condition, calculation method (e.g. ICE table steps, small-K approximation, % dissociation), constant, and SI unit into clean "## <ចំណងជើងជាភាសាខ្មែរ>" cards (typically 5 to 9 crisp cards per lesson — NEVER skip the first half or any core equation!). STRICTLY FORBIDDEN — NEVER INCLUDE: (1) Worked examples (ឧទាហរណ៍ ១, ២, ៣…), exercise prompts (ប្រធាន), or numerical solutions (ដំណោះស្រាយ); (2) Textbook narrative paragraphs, experiments, diagram labels, or errata notes (ចំណាំផ្ទៀងផ្ទាត់ / កំហុសវាយអក្សរ); (3) Trivial variable rearrangements solving for every letter; (4) Raw HTML tags like <br>. Keep every card concise, formula-first, and exam-ready! '
      :'COMPLETE PURE-FORMULA CHEAT SHEET MODE: Compile a clean, exam-ready Grade 12 BacII formula sheet with 6 to 10 distinct "## <ចំណងជើងជាភាសាខ្មែរ>" cards covering all core formulas, constants, units, and key conditions — zero worked exercises, zero duplicates, and zero raw HTML tags. ')+
    (k=='bio'?'FORMAT FOR EACH BIOLOGY CARD (STRICT BACII វាចា FORMAT):\n## <ចំណងជើងផ្នែកជាភាសាខ្មែរ (កុំដាក់លេខ ១. ២. ពីមុខ)>\nBEFORE EVERY formula, write its Khmer វាចា line first (starting with «ដោយ...» or «តាមគោលការណ៍...» then «គេបាន៖»), followed immediately by the display LaTeX formula $$...$$! Example:\n• ដោយ $\\mathrm{ARNm}$ ចម្លងចេញពីច្រវាក់ម្ខាងរបស់សែន គេបាន៖\n$$m = \\frac{M_{\\text{សែន}}}{2}$$\nCOPY EVERY teacher វាចា VERBATIM word-for-word from the uploaded file without trimming or rewording any clause. ':'FORMAT FOR EACH FORMULA CARD:\n## <ចំណងជើងផ្នែកជាភាសាខ្មែរ (កុំដាក់លេខ ១. ២. ពីមុខ)>\nPut the canonical formula(s) / rule(s) on display LaTeX lines $$...$$ (or a clean compact comparison table when comparing 3+ cases like $K \\gg 1, K \\ll 1, K \\approx 1$), followed by 2–4 ultra-concise Khmer bullets for symbol meanings, SI units, and key conditions (use upright $\\mathrm{(s)}, \\mathrm{(l)}, \\mathrm{(g)}, \\mathrm{(aq)}$ for chemical states). ')+KH_PURE;
  const allAdd=[],metaList=[];
  const pushItems=items=>{
    for(const it of items){
      if(isDupFormula(it,metaList))continue;
      allAdd.push(it);
      metaList.push({...it,_toks:formTitleTokens(it.t),_eqs:formEqSigs(it.b)});
    }
  };
  const job=jobStart({k,title:'📐 ទាញរូបមន្ត'+(_fmLbl?' · '+_fmLbl.slice(0,22):sel?' · '+fName(k,sel).slice(0,20):''),total:Math.max(1,parts.length),estSec:Math.max(20,parts.length*26),step:'🧠 AI កំពុងស្រង់រូបមន្តសំខាន់ៗ…',onCancel:()=>{AFR[key]=0;if(b)b.disabled=false}});
  try{
    for(let pi=0;pi<parts.length;pi++){
      if(job.cancelled)break;
      jobStep(job,pi,'🧠 AI កំពុងស្រង់រូបមន្តសំខាន់ៗ…'+(parts.length>1?' (ផ្នែក '+(pi+1)+'/'+parts.length+')':''));
      const already=allAdd.length?'\nផ្នែករូបមន្តដែលបានស្រង់រួចហើយ (ហាមសរសេរស្ទួនដាច់ខាត)៖ '+allAdd.map(x=>x.t).join(' · '):'';
      const userMsg=hasF
        ?`សូមស្រង់យកតែ «រូបមន្តគោល ច្បាប់ លក្ខខណ្ឌ វិធីគណនាគោល ថេរ និងខ្នាតសំខាន់ៗ» ឱ្យបានគ្រប់ជ្រុងជ្រោយពីដើមដល់ចប់នៃឯកសារ ${subj(k)[1]} ខាងក្រោម${parts.length>1?` (ផ្នែកទី ${pi+1}/${parts.length} — ស្រង់ឱ្យគ្រប់រូបមន្តថ្មីទាំងអស់ក្នុងផ្នែកនេះ)`:''}។ ហាមដាក់ឧទាហរណ៍លំហាត់ ប្រធានលំហាត់ ដំណោះស្រាយលេខ ឬអត្ថបទពិពណ៌នាវែងៗចូលជាដាច់ខាត៖${already}\n"""${parts[pi]}"""`
        :`សូមសង្ខេបរូបមន្តគោលសំខាន់ៗទាំងអស់សម្រាប់មុខវិជ្ជា ${subj(k)[1]}${sel&&!isFile?' អំពីប្រធានបទ៖ '+fName(k,sel):''} ជា ៦ ទៅ ១០ ផ្នែកស្អាតៗតាមកម្មវិធីថ្នាក់ទី១២ បាក់ឌុប (យកតែរូបមន្ត ច្បាប់ លក្ខខណ្ឌ និងខ្នាតសំខាន់ៗ — គ្មានឧទាហរណ៍លំហាត់)។`;
      const msgs=[{role:'system',content:sysPrompt},{role:'user',content:userMsg}];
      const r=await ask(msgs,false,false,t=>parseForms(t,k,sel).length>0,job.sig,{effort:'high',deep:1,mt:7500,budget:240000});
      if(r){
        pushItems(parseForms(r,k,sel));
      }
    }
  }finally{
    endProg();
    if(b)b.disabled=false;
    AFR[key]=0;
  }
  if(job.cancelled)return;
  if(!allAdd.length){jobFail(job,'មិនអាចស្រង់រូបមន្តបានទេ '+(ERR||''));return}
  const d=sd(k);d.forms=[...fL(k).filter(x=>!(x.auto&&(x.src||'')==sel)),...allAdd];
  await save(k);
  if(view==k&&tab=='form')form();
  jobDone(job,allAdd.length+' ផ្នែករូបមន្ត',()=>jobGoTab(k,'form',()=>{FSEL[k]=sel;form()}));
};

// ---------- HOMEWORK ----------
const rh=()=>view=='allhw'?allhw():pane();
const dl=h=>{if(!h.due)return null;const en=isEN(),n=Math.round((new Date(h.due+'T00:00')-new Date(today()+'T00:00'))/864e5);return n<0?[en?'Overdue':'ហួសកំណត់','#ef4444']:n==0?[en?'Due today':'ផុតកំណត់ថ្ងៃនេះ','#f59e0b']:[en?(n==1?'1 day left':n+' days left'):('នៅសល់ '+n+' ថ្ងៃ'),n<=2?'#f59e0b':'#3b82f6']};
const WD=['អាទិត្យ','ច័ន្ទ','អង្គារ','ពុធ','ព្រហស្បតិ៍','សុក្រ','សៅរ៍'],MO=['មករា','កុម្ភៈ','មីនា','មេសា','ឧសភា','មិថុនា','កក្កដា','សីហា','កញ្ញា','តុលា','វិច្ឆិកា','ធ្នូ'];
const WDE=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MOE=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const kd=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return s||'';const d=new Date(+m[1],+m[2]-1,+m[3]);if(isEN())return WDE[d.getDay()]+', '+MOE[+m[2]-1]+' '+(+m[3])+(+m[1]!=+today().slice(0,4)?', '+m[1]:'');return 'ថ្ងៃ'+WD[d.getDay()]+' ទី '+(+m[3])+' ខែ'+MO[+m[2]-1]+(+m[1]!=+today().slice(0,4)?' '+m[1]:'')};
const hwRow=(h,k)=>{
  const s=subj(k),v=k+'|'+h.id,b=dl(h),n=(h.pics||[]).length;if(HSH)return hwSelRow(h,k,s,v,b);
  return `<div class="flex items-center gap-0.5 p-3 rounded-xl glass-soft mb-2"><div data-a="hwe" data-v="${v}" class="min-w-0 flex-1 cursor-pointer pr-1"><p class="text-sm font-medium">${tb(h)}${esc(htitle(h))}</p><p class="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1"><span><i class="fa-solid ${s[3]}" style="color:${s[4]}"></i> ${s[1]}${h.due?' · ប្រគល់ '+kd(h.due):''}${h.fr?' · 👥 ពី '+esc(h.fr):''}</span>${b?`<span class="text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap" style="background:${b[1]}28;color:${b[1]}">${b[0]}</span>`:''}</p></div>${n?`<button data-a="hwv" data-v="${v}|0" class="text-sky-300 px-2 py-1 whitespace-nowrap" title="មើលរូបភាព" aria-label="មើលរូបភាព"><i class="fa-solid fa-eye"></i><span class="text-[11px] ml-1">${n}</span></button>`:''}<button data-a="hwe" data-v="${v}" class="text-amber-300 px-2 py-1" title="កែកិច្ចការ" aria-label="កែកិច្ចការ"><i class="fa-solid fa-pen"></i></button><button data-a="hask" data-v="${v}" class="text-blue-300 px-2 py-1" title="សួរ AI" aria-label="សួរ AI"><i class="fa-solid fa-wand-magic-sparkles"></i></button><button data-a="dh" data-v="${v}" class="text-red-400 px-2 py-1" title="លុប" aria-label="លុប"><i class="fa-solid fa-xmark"></i></button></div>`;
};
function hwGroups(items){
  const so=(a,b)=>(a[0].due||'9').localeCompare(b[0].due||'9')||nextCls(a[1])-nextCls(b[1]);
  return items.slice().sort(so).map(([h,k])=>hwRow(h,k)).join('')||'<p class="text-sm text-slate-400 py-3 text-center">មិនទាន់មានកិច្ចការទេ 🎉</p>';
}
const HC=[['សន្លឹកកិច្ចការ','#a78bfa'],['កិច្ចការផ្ទះ','#38bdf8'],['ប្រឡង','#f87171'],['Quiz','#fbbf24'],['ឆែកសៀវភៅ','#34d399']];const HSEL=new Set([1]);
const htitle=h=>{const t=(h.t||'').trim();return /^(សន្លឹកកិច្ចការ|កិច្ចការផ្ទះ|ប្រឡង|Quiz|ឆែកសៀវភៅ)(\s*\+\s*(សន្លឹកកិច្ចការ|កិច្ចការផ្ទះ|ប្រឡង|Quiz|ឆែកសៀវភៅ))*$/.test(t)?'':t};
const htyi=h=>{let a=Array.isArray(h.ty)?h.ty:h.ty!=null?[h.ty]:[];if(!a.length&&h.ty==null){const i=HC.findIndex(c=>(h.t||'').includes(c[0]));if(i>=0)a=[i]}return a.filter(i=>HC[i])};
const hty=h=>htyi(h).map(i=>HC[i]);
const tb=h=>hty(h).map(c=>`<span class="text-[10px] px-1.5 py-0.5 rounded-full mr-1.5 align-middle whitespace-nowrap inline-block mb-0.5" style="color:${c[1]};background:${c[1]}22">${c[0]}</span>`).join('');
const pills=()=>HC.map((c,i)=>`<button data-a="hty" data-v="${i}" class="hpill" style="color:${c[1]};border-color:${HSEL.has(i)?c[1]:c[1]+'44'};background:${HSEL.has(i)?c[1]+'33':'transparent'}">${HSEL.has(i)?'✓ ':''}${c[0]}</button>`).join('');
// ---------- SHARE HOMEWORK: pick some / all tasks → send them as text, or save a PDF (with the photos) for a friend who cannot open the app ----------
let HSH=null; // {sel:Set('k|id'), pics:bool, v:view} while the share/select mode is on
document.head.insertAdjacentHTML('beforeend','<style>#hshb{position:fixed;left:12px;right:12px;z-index:40;bottom:calc(72px + env(safe-area-inset-bottom))}@media(min-width:768px){#hshb{left:auto;right:24px;width:430px;bottom:20px}}.hsel-on{box-shadow:inset 0 0 0 1.5px #60a5fa;background:rgba(59,130,246,.13)}</style>');
const hKey=(h,k)=>k+'|'+h.id;
const hAll=()=>view=='allhw'?S.flatMap(s=>sd(s[0]).hw.map(h=>[h,s[0]])):subj(view)?sd(view).hw.map(h=>[h,view]):[];
const hOrder=(a,b)=>(a[0].due||'9').localeCompare(b[0].due||'9')||nextCls(a[1])-nextCls(b[1]);
const hSel=()=>HSH?hAll().filter(([h,k])=>HSH.sel.has(hKey(h,k))).sort(hOrder):[];
const hTitle=h=>htitle(h)||hty(h).map(c=>c[0]).join(' + ')||'កិច្ចការ';
const hshOff=()=>{HSH=null;$('#hshb')?.remove()};
const hshChk=()=>{if(HSH&&!((view=='allhw'||(subj(view)&&tab=='hw'))&&HSH.v==view))hshOff()}; // leaving the list (or the subject) ends the select mode
const hshBtn=()=>hAll().length?`<button data-a="hsh" class="chip whitespace-nowrap${HSH?' !border-blue-400 !bg-blue-500/25 font-bold':''}">${HSH?'✕ បិទការជ្រើស':'📤 ចែករំលែក / PDF'}</button>`:'';
function hwSelRow(h,k,s,v,b){
  const on=HSH.sel.has(v);
  return `<label class="flex items-center gap-2.5 p-3 rounded-xl glass-soft mb-2 cursor-pointer${on?' hsel-on':''}"><input type="checkbox" data-a="hsel" data-v="${v}" ${on?'checked':''} class="w-5 h-5 accent-blue-500 flex-shrink-0 cursor-pointer"><div class="min-w-0 flex-1"><p class="text-sm font-medium">${tb(h)}${esc(htitle(h))}</p><p class="text-xs text-slate-400"><i class="fa-solid ${s[3]}" style="color:${s[4]}"></i> ${s[1]}${h.due?' · ប្រគល់ '+kd(h.due):''}${(h.pics||[]).length?' · 📷 '+h.pics.length:''}</p></div>${b?`<span class="text-[11px] px-2.5 py-0.5 rounded-full font-medium whitespace-nowrap" style="background:${b[1]}28;color:${b[1]}">${b[0]}</span>`:''}</label>`;
}
function hshBar(){
  let b=$('#hshb');if(!HSH){b?.remove();return}
  const all=hAll(),n=hSel().length,pc=all.some(([h])=>(h.pics||[]).length);
  if(!b){
    b=document.createElement('div');b.id='hshb';document.body.appendChild(b);
    b.onclick=e=>{const x=e.target.closest('[data-h]');if(x)hshAct(x.dataset.h)};
  }
  b.innerHTML=`<div class="glass rounded-2xl shadow-xl p-3 space-y-2"><div class="flex items-center justify-between gap-2 flex-wrap"><p class="text-sm font-bold">📤 ជ្រើសបាន <span id="hshn">${n}</span>/${all.length}</p><div class="flex gap-1.5 flex-wrap"><button data-h="all" class="chip">ទាំងអស់</button><button data-h="none" class="chip">សម្អាត</button></div></div>${pc?`<button data-h="pics" class="chip${HSH.pics?' !border-emerald-400 !bg-emerald-500/20':''}">${HSH.pics?'✓ ':''}🖼 ដាក់រូបថតជាមួយ</button>`:''}<div class="flex gap-2"><button data-h="share" class="btn flex-1">👥 ចែករំលែកក្នុងថ្នាក់</button><button data-h="pdf" class="btn btn-sec flex-1">📄 រក្សាទុក PDF</button></div></div>`;
}
function hshPaint(){
  document.querySelectorAll('input[data-a="hsel"]').forEach(i=>{const on=!!HSH&&HSH.sel.has(i.dataset.v);i.checked=on;i.closest('label')?.classList.toggle('hsel-on',on)});
  const e=$('#hshn');if(e)e.textContent=hSel().length;
}
A.hsh=()=>{if(HSH){hshOff();return rh()}HSH={sel:new Set(),pics:true,v:view};rh()};
A.hsel=v=>{if(!HSH)return;HSH.sel.has(v)?HSH.sel.delete(v):HSH.sel.add(v);hshPaint()};
const hTop=()=>'កិច្ចការផ្ទះ'+(CLS()?' · '+CLS():'');
async function hPdf(it){
  const w=window.open('','_blank');if(!w)return toast('សូមអនុញ្ញាតឱ្យបើកទំព័រថ្មី រួចចុចម្តងទៀត');
  try{w.document.write('<!doctype html><meta charset="utf-8"><title>PDF</title><body style="font-family:system-ui,sans-serif;padding:28px;color:#555">កំពុងរៀបចំ PDF…</body>')}catch(e){}
  const want=!HSH||HSH.pics!==false,tot=want?it.reduce((n,[h])=>n+(h.pics||[]).length,0):0,imgs={},AR={};let done=0,miss=0;
  for(const [h,k] of it){
    if(!want)break;const L=[];
    for(const p of h.pics||[]){
      if(tot)prog('📄 កំពុងរៀបចំរូបសម្រាប់ PDF '+(++done)+'/'+tot+'…');
      const b=await getFileBlob(k,p).catch(()=>null),u=b?await shrink(b,1400,.74):null;if(u){L.push(u);AR[u]=await new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth/(i.naturalHeight||1)||1);i.onerror=()=>r(1);i.src=u})}else miss++;
    }
    imgs[hKey(h,k)]=L;
  }
  endProg();
  const T0=today(),dk=c=>`color:#1e293b;color:color-mix(in srgb,${c} 45%,#000)`,bg=c=>`background:${c}1f;border-color:${c}`;
  const fig=(u,i,n)=>`<figure><img src="${u}" alt=""><figcaption>រូបទី ${i+1}/${n}</figcaption></figure>`;
  let n0=0;const NUM={};
  // list card = the task itself (text only, a 📷 badge when it has photos); photo plate = one photo with a one-line label, placed after the list so pages stay full
  const cardOf=([h,k])=>{
    const key=hKey(h,k),s=subj(k),L=imgs[key]||[],ty=hty(h),ti=htitle(h),n=(h.pics||[]).length,id=NUM[key]=++n0;
    const badge=L.length?`<span class="pc">📷 ${L.length}</span>`:n&&!want?`<span class="pc">📷 ${n}</span>`:'';
    return `<section class="cd${ti.length>34?' w':''}" style="--c:${s[4]}"><div class="k1"><div class="ch"><span class="bx">${id}</span><div class="cb"><div class="tp"><b class="sj" style="${dk(s[4])}">${esc(s[1])}</b>${ty.map(c=>`<span class="ty" style="${bg(c[1])};${dk(c[1])}">${esc(c[0])}</span>`).join('')}${badge}</div>${ti?`<div class="tt">${esc(ti)}</div>`:ty.length?'':'<div class="tt">កិច្ចការ</div>'}</div></div></div></section>`;
  };
  const plates=([h,k])=>{
    const key=hKey(h,k),s=subj(k),L=imgs[key]||[],ty=hty(h),ti=htitle(h);
    return L.map((u,i)=>({h:AR[u]>=1.12,t:`<figure class="pl ${AR[u]>=1.12?'ph':'pf'}" style="--c:${s[4]}"><div class="pt"><span class="bx">${NUM[key]}</span><b class="sj" style="${dk(s[4])}">${esc(s[1])}</b>${ty.map(c=>`<span class="ty" style="${bg(c[1])};${dk(c[1])}">${esc(c[0])}</span>`).join('')}${ti?`<span class="pn">${esc(ti)}</span>`:''}<span class="pc">${h.due?esc(kd(h.due))+' · ':''}រូបទី ${i+1}/${L.length}</span></div><img src="${u}" alt=""></figure>`}));
  };
  const hRuns=(l,fn)=>'<div class="g2">'+l.map(x=>fn(x)).join('')+'</div>';
  // grouped like the app: overdue / today / by date / no date
  const gr=[];
  it.forEach(x=>{const dd=x[0].due||'',g=gr.find(y=>y.k==dd);g?g.l.push(x):gr.push({k:dd,l:[x],d:dl(x[0])})});
  const head=(txt,col,n,tag)=>`<h2 class="gh"><i style="background:${col}"></i><span>${txt}</span>${tag?`<em style="color:${col};border-color:${col}">${tag}</em>`:''}<u></u><small>${n} កិច្ចការ</small></h2>`;
  const body=gr.map(g=>head(g.k?esc(kd(g.k)):'មិនកំណត់ថ្ងៃប្រគល់',g.d?g.d[1]:'#64748b',g.l.length,g.d?esc(g.d[0]):'')+hRuns(g.l,cardOf)).join('');
  const np=Object.values(imgs).reduce((n,L)=>n+L.length,0); // photos really embedded (missing ones are not counted)
  const pit=it.filter(x=>(imgs[hKey(x[0],x[1])]||[]).length),pbody=pit.length?`<h2 class="gh"><i style="background:#0ea5e9"></i><span>📷 រូបភាពភ្ជាប់</span><u></u><small>${np} រូប</small></h2>`+(()=>{const all=pit.flatMap(plates);return all.filter(x=>x.h).concat(all.filter(x=>!x.h)).map(x=>x.t).join('')})():''; // wide photos first (two per page), tall ones then get a page each
  const css=`<style>@font-face{font-family:NGSnum;src:local(Roboto),local("Helvetica Neue"),local(Arial),local("Liberation Sans");unicode-range:U+0030-0039}@page{size:A4 portrait;margin:15mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;padding:0;max-width:none;width:auto}body{font-family:NGSnum,"Kantumruy Pro","Noto Sans Khmer",system-ui,sans-serif;background:#fff;color:#0f172a;line-height:1.68;font-size:14px;overflow-wrap:break-word}
@media screen{body{max-width:820px;margin:0 auto;padding:0 14px 24px}}
.tb{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;justify-content:space-between;background:#0f172acc;backdrop-filter:blur(6px);margin:0 -14px 14px;padding:10px 14px}.tb span{color:#cbd5e1;font-size:12px}.tb button{font:inherit;font-size:13px;font-weight:600;border:0;border-radius:99px;padding:6px 16px;background:#3b82f6;color:#fff}.tb button+button{background:#334155}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:0 8px;break-inside:auto}.g2 .cd{break-inside:avoid;page-break-inside:avoid;margin-bottom:6px;padding:7px 10px 7px 15px;border-radius:10px}.g2 .cd::before{width:6px}.g2 .cd.w{grid-column:1/-1}.g2 .bx{width:22px;height:22px;font-size:12px}.g2 .ch{gap:8px}.g2 .sj{font-size:13.5px}.g2 .ty{font-size:11px;padding:0 7px}.g2 .pc{font-size:11.5px}.g2 .tt{font-size:14px;line-height:1.5}@media screen and (max-width:820px){.g2{grid-template-columns:1fr}}
@media print{html,body{margin:0!important;padding:0!important;max-width:none!important;background:#fff!important}.tb,.ft,.no-print{display:none!important}.g2{grid-template-columns:1fr 1fr!important}.gh{break-after:avoid!important;page-break-after:avoid!important}p,li{orphans:3;widows:3}}
.bn{background:linear-gradient(135deg,#1e3a8a,#2563eb 60%,#0ea5e9);color:#fff;border-radius:14px;padding:12px 18px;margin:0 0 2px;break-inside:avoid}
.bn .br{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;letter-spacing:.04em;opacity:.9}
.bn h1{margin:0;font-size:25px;line-height:1.4;color:#fff;font-weight:800}.bn p{margin:0;font-size:14px;opacity:.95}
.st{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}.st span{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.2);border-radius:99px;padding:1px 12px;font-size:13px;font-weight:600}
.gh{display:flex;align-items:center;gap:9px;margin:14px 0 7px;font-size:16px;font-weight:800;color:#0f172a;break-after:avoid}.gh i{width:12px;height:12px;border-radius:50%;flex:none}.gh em{font-style:normal;font-size:12px;font-weight:700;border:1.5px solid;border-radius:99px;padding:0 10px;white-space:nowrap}.gh u{flex:1;height:1px;background:#e2e8f0;text-decoration:none;min-width:8px}.gh small{font-weight:500;font-size:12px;color:#64748b;white-space:nowrap}
.cd{position:relative;border:1px solid #e2e8f0;border-radius:12px;padding:9px 14px 9px 20px;margin:0 0 7px;background:#fff;width:100%;overflow:hidden}.cd::before{content:"";position:absolute;left:0;top:0;bottom:0;width:7px;background:var(--c)}.k1{break-inside:avoid}
.ch{display:flex;gap:12px;align-items:flex-start}.bx{flex:none;width:26px;height:26px;border:2px solid var(--c);background:#fff;background:color-mix(in srgb,var(--c) 16%,#fff);border-radius:50%;margin-top:1px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#0f172a;line-height:1}
.cb{min-width:0;flex:1}.tp{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center}.sj{font-weight:800;font-size:15px}.ty{font-size:12.5px;font-weight:600;padding:0 10px;border:1.5px solid;border-radius:99px}.pc{margin-left:auto;font-size:12.5px;font-weight:600;color:#475569}
.tt{font-size:17px;font-weight:700;margin:2px 0 0;line-height:1.6;overflow-wrap:anywhere}
.pl{margin:0 0 9px;border:1px solid #e2e8f0;border-left:6px solid var(--c);border-radius:12px;padding:7px 10px 9px 12px;background:#fff;break-inside:avoid;text-align:center}.pt{display:flex;flex-wrap:wrap;gap:3px 7px;align-items:center;margin:0 0 7px;text-align:left}.pn{flex:1 1 90px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600;color:#334155}.pt .pc{margin-left:auto;flex:none;white-space:nowrap;font-size:12px}.pt .bx{margin:0}figure{margin:0 0 8px}figure img{display:block;margin:0 auto;max-width:100%;max-height:16cm;width:auto;height:auto;border:1px solid #cbd5e1;border-radius:8px}.pl.ph img{max-height:9cm}.pl.pf img{max-height:19.2cm}figcaption{font-size:11px;color:#94a3b8;margin-top:3px}
.ft{margin-top:20px;padding-top:9px;border-top:1px solid #e2e8f0;text-align:center;font-size:12px;color:#94a3b8;break-inside:avoid}</style>`;
  const tbar=`<div class="tb"><span>ជ្រើស «រក្សាទុកជា PDF» ក្នុងផ្ទាំងបោះពុម្ព</span><div><button onclick="print()">📄 PDF</button> <button onclick="closeTab()">✕ បិទ</button></div></div>`;
  const bn=`<div class="bn"><div class="br"><span>📚 NGS-HUB</span><span>${esc(kd(T0))}</span></div><h1>កិច្ចការផ្ទះ</h1><p>${CLS()?'ថ្នាក់ '+esc(CLS()):'សន្លឹកកិច្ចការ'}</p><div class="st"><span>${it.length} កិច្ចការ</span>${np&&want?`<span>📷 ${np} រូប</span>`:''}</div></div>`;
  printDoc(hTop(),css+tbar+'<div class="pz">'+bn+body+pbody+`<div class="ft">📚 NGS-HUB · ${esc(location.origin+location.pathname)}</div></div>`,w,true);
  if(miss)toastL('⚠ រូប '+miss+' សន្លឹកមិនទាន់មាននៅលើឧបករណ៍នេះ ដូច្នេះមិនដាក់ក្នុង PDF');
}
function hshAct(a){
  if(!HSH)return;
  if(a=='all'){hAll().forEach(([h,k])=>HSH.sel.add(hKey(h,k)));hshPaint();return}
  if(a=='none'){HSH.sel.clear();hshPaint();return}
  if(a=='pics'){HSH.pics=!HSH.pics;hshBar();return}
  const it=hSel();if(!it.length)return toast('សូមជ្រើសកិច្ចការយ៉ាងហោចណាស់មួយសិន');
  if(a=='share')hShare(it);
  else if(a=='pdf')hPdf(it);
}
// ---------- PHOTOS ON HOMEWORK ----------
// a photo = {id, ct, cl (cloud chunks), th (small preview uploaded)} inside the task; the image bytes live in IndexedDB (this device) and in Firestore blobs (other devices), like Files
const MAXPICS=6,HWP=[],PSKIP={};
const jpegOf=(f,mx,q)=>new Promise(r=>{const i=new Image(),u=URL.createObjectURL(f),t=setTimeout(()=>{URL.revokeObjectURL(u);r(null)},12000);
  i.onload=()=>{clearTimeout(t);try{const k=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>r(b),'image/jpeg',q)}catch(e){r(null)}};
  i.onerror=()=>{clearTimeout(t);URL.revokeObjectURL(u);r(null)};i.src=u});
async function mkPic(f){const full=await jpegOf(f,1600,.82);if(!full)return null;const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);await idbPut(id,full);return {id,ct:'image/jpeg'}}
async function picCopy(k,p){if(OFFLINE()||SYNCING[p.id]||PSKIP[p.id])return;SYNCING[p.id]=1;try{if(!p.cl)await cloudCopy(k,p);if(!p.cl)PSKIP[p.id]=1}catch(e){}finally{delete SYNCING[p.id]}}
async function syncPics(k){if(OFFLINE())return;let ch=false;for(const h of [...sd(k).hw])for(const p of h.pics||[]){if(!PSKIP[p.id]&&!p.cl){const c=p.cl;await picCopy(k,p);if(p.cl!==c)ch=true}}if(ch)await save(k)}
function dropPics(k,ps){for(const p of ps||[]){if(!p)continue;idbDel(p.id).catch(()=>{});idbDel(p.id+'t').catch(()=>{});for(let i=0;i<(p.cl>0?p.cl:0);i++)deleteDoc(blobRef(k,p.id,i)).catch(()=>{});if(p.th)deleteDoc(blobRef(k,p.id,'t')).catch(()=>{})}}
const hpPics=()=>HWP.length?`<button data-a="hpv" class="chip text-sky-300"><i class="fa-solid fa-eye"></i> មើលរូបភាព ${HWP.length}</button><button data-a="hprm" data-v="*" class="chip text-red-300">✕ ដកចេញ</button>`:'';
const hpBox=()=>`<div class="flex items-center gap-2 flex-wrap"><button data-a="hpick" class="btn btn-sec px-3 py-2 text-sm"><i class="fa-solid fa-camera"></i> បន្ថែមរូបភាព</button><span id="hpp" class="flex items-center gap-2 flex-wrap">${hpPics()}</span></div>`;
function pickPics(cb){let i=$('#hpf');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.id='hpf';i.className='hide';document.body.appendChild(i)}i.onchange=()=>{const fs=[...i.files];i.value='';if(fs.length)cb(fs)};i.click()}
async function takePics(fs,room){const out=[];let bad=0;for(const f of fs.slice(0,Math.max(0,room))){const p=await mkPic(f).catch(()=>null);p?out.push(p):bad++}if(fs.length>room)toast('ដាក់រូបបានអតិបរមា '+MAXPICS+' សន្លឹកក្នុងមួយកិច្ចការ');if(bad)toast('មិនអាចអានរូប '+bad+' សន្លឹកបានទេ');return out}
A.hpick=()=>pickPics(async fs=>{const ps=await takePics(fs,MAXPICS-HWP.length);HWP.push(...ps);const e=$('#hpp');if(e)e.innerHTML=hpPics()});
A.hprm=id=>{if(id=='*'){dropPics('',HWP.splice(0))}else{const i=HWP.findIndex(p=>p.id==id);if(i<0)return;dropPics('',[HWP[i]]);HWP.splice(i,1)}const e=$('#hpp');if(e)e.innerHTML=hpPics()};
async function showPics(k,hid,ps,ttl,i0){
  const tk=++FVT,bl=ps.map(p=>getFileBlob(k,p));
  fvOpen(ttl+' · '+ps.length+' រូប',ps.map((p,i)=>`<div class="mb-5" id="hv${i}" style="scroll-margin-top:64px"><div class="flex items-center gap-1 mb-1.5 text-xs text-slate-400"><span class="flex-1">រូបទី ${i+1}/${ps.length}</span><span class="dl"></span><button data-fv="pd" data-v="${k}|${hid}|${p.id}" class="text-red-400 px-2 py-1" title="លុបរូបនេះ"><i class="fa-solid fa-trash"></i></button></div><div class="hvb rounded-xl bg-slate-800/50 min-h-[10rem] flex items-center justify-center text-sm text-slate-400 animate-pulse">កំពុងបើក…</div></div>`).join(''),false);
  for(let i=0;i<ps.length;i++){
    const b=await bl[i].catch(()=>null);if(tk!==FVT)return;const box=$('#hv'+i);if(!box)continue;
    const ar=box.querySelector('.hvb');
    if(b){const u=URL.createObjectURL(b);FVU.push(u);ar.className='hvb';ar.innerHTML=`<img src="${u}" alt="" class="w-full rounded-xl">`;box.querySelector('.dl').innerHTML=`<a href="${u}" download="រូបកិច្ចការ-${i+1}.jpg" class="text-blue-300 px-2 py-1" title="ទាញយក"><i class="fa-solid fa-download"></i></a>`}
    else{ar.classList.remove('animate-pulse');ar.textContent='រូបនេះមិនទាន់មាននៅលើឧបករណ៍នេះទេ (មិនទាន់ផ្ទុកឡើងពីឧបករណ៍ដើម)'}
    if(i==i0&&i>0)box.scrollIntoView({block:'start'});
  }
}
A.hwv=v=>{const [k,hid,i0]=v.split('|'),h=sd(k).hw.find(x=>x.id==hid);if(h?.pics?.length)showPics(k,hid,h.pics,htitle(h)||hty(h).map(c=>c[0]).join(' + ')||'កិច្ចការ',+i0||0)};
A.hpv=()=>{if(HWP.length)showPics('P','-',HWP,'រូបភាពកិច្ចការថ្មី',0)};
A.hpdel=v=>{const [k,hid,pid]=v.split('|');if(k=='P'){if(!confirm('លុបរូបនេះឬ?'))return;const j=HWP.findIndex(p=>p.id==pid);if(j>=0)dropPics('',HWP.splice(j,1));const e=$('#hpp');if(e)e.innerHTML=hpPics();fvClose();return}const h=sd(k).hw.find(x=>x.id==hid);if(!h||!confirm('លុបរូបនេះឬ?'))return;const p=(h.pics||[]).find(x=>x.id==pid);h.pics=(h.pics||[]).filter(x=>x.id!=pid);if(!h.pics.length)delete h.pics;dropPics(k,[p]);save(k);fvClose();rh()};
const hwForm=sel=>`<div class="space-y-2 mb-3">${sel?`<select id="hs" class="inp">${S.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('')}</select>`:''}<div id="hp" class="flex flex-wrap gap-1.5">${pills()}</div><input id="ht" class="inp" placeholder="ប្រធានបទ (មិនបាច់វាយក៏បាន)…">${hpBox()}<label class="block text-xs text-slate-400">ថ្ងៃកំណត់ប្រគល់<input id="hd" type="date" class="inp mt-1"></label><button data-a="addhw" class="btn w-full"><i class="fa-solid fa-plus"></i>បន្ថែមកិច្ចការ</button></div>`;
A.hty=v=>{v=+v;HSEL.has(v)?HSEL.delete(v):HSEL.add(v);$('#hp').innerHTML=pills()};
function hw(){
  const k=view,l=sd(k).hw;
  $('#pane').innerHTML=hsBox()+(HSH?'':hwForm(false))+(l.length?`<div class="flex items-center justify-between gap-2 mb-2"><p class="text-xs text-slate-400">${l.length} កិច្ចការ</p>${hshBtn()}</div>`:'')+hwGroups(l.map(h=>[h,k]))+(HSH?'<div style="height:190px"></div>':'');
  const hi=$('#ht');if(hi)hi.onkeydown=e=>{if(e.key=='Enter')A.addhw()};hshBar();
  syncPics(k);hsLoad();
}
// ---------- SHARE HOMEWORK WITH THE CLASS, INSIDE THE APP (photos travel with it) ----------
// sharedHw/{id}: one share = a small list of tasks (JSON, photos referenced by id) · sharedHwPics/{id}: one photo (small JPEG data URL). Rules: firestore.rules
const HSC={l:[],ts:0,err:''}; // shares of my class loaded from Firestore
const HSLS=(k,f)=>{try{const o=JSON.parse(localStorage.getItem(k+(U?.uid||''))||'{}');if(f){f(o);localStorage.setItem(k+(U?.uid||''),JSON.stringify(o))}return o}catch(e){return{}}};
const hsDate=ts=>{const d=new Date(ts||Date.now()),p=n=>String(n).padStart(2,'0');return kd(d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()))};
async function hShare(it){
  if(needNet())return;if(!it.length)return;
  if(it.length>40)return toast('ជ្រើសបានអតិបរមា ៤០ កិច្ចការក្នុងមួយដង');
  const want=HSH.pics!==false,sid=NID(),items=[],pids=[],tot=want?it.reduce((n,[h])=>n+(h.pics||[]).length,0):0;let done=0,miss=0;
  try{
    for(const [h,k] of it){
      const row={k,t:htitle(h).slice(0,200),ty:htyi(h),due:h.due||'',p:[]};
      if(want)for(const p of h.pics||[]){
        prog('📤 កំពុងផ្ញើរូប '+(++done)+'/'+tot+'…');
        const b=await getFileBlob(k,p).catch(()=>null),u=b?await shrink(b,1100,.7):null;
        if(!u||u.length>700000){miss++;continue}
        const pid=sid+'_'+pids.length;await withTimeout(fsSetDoc(doc(db,'sharedHwPics',pid),{uid:U.uid,d:u}),30000);pids.push(pid);row.p.push(pid);
      }
      items.push(row);
    }
    prog('📤 កំពុងផ្ញើបញ្ជី…');
    await withTimeout(fsSetDoc(doc(db,'sharedHw',sid),{uid:U.uid,by:dname(ME.profile&&ME.profile.name)||'មិត្តក្នុងថ្នាក់',cls:activeCls(),n:items.length,np:pids.length,t:hTop().slice(0,80),j:JSON.stringify(items),ts:Date.now()}),15000);
  }catch(e){
    endProg();pids.forEach(id=>deleteDoc(doc(db,'sharedHwPics',id)).catch(()=>{}));
    return toastL(e&&e.code=='permission-denied'?'⚠ ចែករំលែកក្នុងថ្នាក់មិនទាន់បាន ព្រោះ Admin មិនទាន់ដាក់ក្បួន Firestore ថ្មី (firestore.rules → sharedHw) — ឥឡូវអាចប្រើ «📄 រក្សាទុក PDF» ជំនួស':'ចែករំលែកមិនបាន ('+String((e&&(e.code||e.message))||'').slice(0,40)+') សូមព្យាយាមម្តងទៀត');
  }
  endProg();HSC.ts=0;hshOff();rh();
  toastL('✅ បានចែករំលែកឱ្យមិត្តក្នុងថ្នាក់ '+items.length+' កិច្ចការ'+(pids.length?' · 📷 '+pids.length+' រូប':'')+' — គេឃើញក្នុង «👥 កិច្ចការពីមិត្តក្នុងថ្នាក់»'+(miss?' (រូប '+miss+' មិនទាន់មាននៅលើឧបករណ៍នេះ ដូច្នេះមិនបានផ្ញើ)':''));
}
const hsBox=()=>HSH?'':`<details id="hsd" class="mb-3 glass-soft p-3"${HSC.open?' open':''}><summary data-a="hsopen" class="cursor-pointer text-sm font-semibold">👥 កិច្ចការពីមិត្តក្នុងថ្នាក់ <span id="hsn" class="text-xs text-slate-400"></span></summary><div id="hsl" class="space-y-2.5 mt-2.5"><p class="text-xs text-slate-400">កំពុងផ្ទុក…</p></div></details>`;
const hsRowH=r=>({t:String(r.t||''),ty:(Array.isArray(r.ty)?r.ty:[]).filter(i=>HC[i])});
function hsPaint(){
  const z=$('#hsl');if(!z)return;const fk=view=='allhw'?'':view,me=U?.uid,sv=HSLS('hs_saved_');
  if(HSC.err){z.innerHTML='<p class="text-xs text-amber-300">'+(HSC.err=='perm'?'⚠ មុខងារនេះត្រូវការឲ្យ Admin ដាក់ក្បួន Firestore ថ្មី (firestore.rules → sharedHw)។':'មិនអាចផ្ទុកបានទេ សូមព្យាយាមម្តងទៀត។')+'</p>';$('#hsn').textContent='';return}
  const cards=[];let tasks=0,fresh=0;const seen=+HSLS('hs_seen_').t||0;
  for(const x of HSC.l){
    if(x.uid==me)continue;
    let L;try{L=JSON.parse(x.j)}catch(e){continue}if(!Array.isArray(L))continue;
    const rows=L.map((r,i)=>[r,i]).filter(([r])=>r&&subj(r.k)&&(!fk||r.k==fk));if(!rows.length)continue;
    tasks+=rows.length;if(x.uid!=me&&(x.ts||0)>seen)fresh++;
    const mine=x.uid==me,todo=rows.filter(([,i])=>!sv[x.id+'_'+i]).length;
    cards.push(`<div class="rounded-xl p-3 bg-black/10"><div class="flex items-center justify-between gap-2 mb-1"><p class="text-sm font-bold min-w-0 break-words">👤 ${esc(x.by||'មិត្តក្នុងថ្នាក់')}${mine?' <span class="text-[11px] font-normal text-slate-400">· របស់ខ្ញុំ</span>':''}${x.uid!=me&&(x.ts||0)>seen?' <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 align-middle">ថ្មី</span>':''}</p><span class="text-[11px] text-slate-400 whitespace-nowrap">${esc(hsDate(x.ts))}</span></div>`
      +rows.map(([r,i])=>{const s=subj(r.k),h=hsRowH(r),np=Array.isArray(r.p)?r.p.length:0,dn=sv[x.id+'_'+i];
        return `<div class="flex items-center gap-1 py-1.5 border-t border-white/5"><div class="min-w-0 flex-1"><p class="text-sm font-medium">${tb(h)}${esc(htitle(h))}</p><p class="text-xs text-slate-400"><i class="fa-solid ${s[3]}" style="color:${s[4]}"></i> ${s[1]}${/^\d{4}-\d\d-\d\d$/.test(r.due||'')?' · ប្រគល់ '+kd(r.due):''}</p></div>${np?`<button data-a="hsv" data-v="${x.id}|${i}" class="text-sky-300 px-2 py-1 whitespace-nowrap" title="មើលរូបភាព" aria-label="មើលរូបភាព"><i class="fa-solid fa-eye"></i><span class="text-[11px] ml-1">${np}</span></button>`:''}<button data-a="hssave" data-v="${x.id}|${i}" class="${dn?'text-emerald-400':'text-blue-300'} px-2 py-1" title="${dn?'បានរក្សាទុករួច — ចុចដើម្បីរក្សាទុកម្តងទៀត':'រក្សាទុកក្នុងកិច្ចការរបស់ខ្ញុំ'}" aria-label="រក្សាទុកក្នុងកិច្ចការរបស់ខ្ញុំ"><i class="fa-solid ${dn?'fa-circle-check':'fa-download'}"></i></button></div>`}).join('')
      +`<div class="flex flex-wrap gap-2 mt-2">${todo>1?`<button data-a="hsall" data-v="${x.id}" class="chip">💾 រក្សាទុកទាំងអស់ (${todo})</button>`:''}${mine?`<button data-a="hsdel" data-v="${x.id}" class="chip !text-red-400">🗑 ឈប់ចែករំលែក</button>`:''}</div></div>`);
  }
  z.innerHTML=cards.join('');
  $('#hsn').textContent=tasks?'('+tasks+')':'';
  const d=$('#hsd');if(fresh&&d&&!d.open){d.open=HSC.open=true;HSLS('hs_seen_',o=>{o.t=Date.now()})}
}
async function hsLoad(force){
  if(!$('#hsl'))return;
  if(OFFLINE()){HSC.err='net';return hsPaint()}
  if(force||!HSC.ts||Date.now()-HSC.ts>60000){
    try{
      const _hc=activeCls();
      const r=await withTimeout(fsGetDocs(query(collection(db,'sharedHw'),where('cls','==',_hc),limit(60))));
      const L=[];r.forEach(d=>{const x=d.data();if(x&&normCls(x.cls)==_hc)L.push({id:d.id,...x})});L.sort((a,b)=>(b.ts||0)-(a.ts||0));HSC.l=L;HSC.ts=Date.now();HSC.err='';
    }catch(e){HSC.err=e&&e.code=='permission-denied'?'perm':'net';HSC.ts=0}
  }
  hsPaint();
}
A.hsopen=()=>{HSC.open=!$('#hsd')?.open;if(!HSC.open)return;HSLS('hs_seen_',o=>{o.t=Date.now()});hsLoad(true)}; // the box stays open (or closed) when the page redraws
const hsGet=v=>{const [id,i]=String(v).split('|'),x=HSC.l.find(y=>y.id==id);return x?[x,i==null?null:+i]:[null,null]};
async function hsTake(x,idx){
  if(needNet())return;let L;try{L=JSON.parse(x.j)}catch(e){return toast('ទិន្នន័យនេះខូច')}
  const rows=idx.map(i=>L[i]).filter(r=>r&&subj(r.k));if(!rows.length)return;
  const tot=rows.reduce((n,r)=>n+(Array.isArray(r.p)?r.p.length:0),0),ks=new Set();let done=0,miss=0,np=0;
  for(const [j,r] of rows.entries()){
    const pics=[];
    for(const pid of Array.isArray(r.p)?r.p.slice(0,MAXPICS):[]){
      prog('💾 កំពុងទាញរូប '+(++done)+'/'+tot+'…');
      try{const d=await withTimeout(getDoc(doc(db,'sharedHwPics',String(pid))),20000),u=d.exists()?d.data().d:'';
        if(typeof u!='string'||!/^data:image\/jpeg;base64,/.test(u)){miss++;continue}
        const pc=await mkPic(await (await fetch(u)).blob());pc?(pics.push(pc),np++):miss++}catch(e){miss++}
    }
    sd(r.k).hw.push({id:NID(),t:String(r.t||'').slice(0,200),ty:(Array.isArray(r.ty)?r.ty:[]).filter(i=>HC[i]),due:/^\d{4}-\d\d-\d\d$/.test(r.due||'')?r.due:'',fr:dname(x.by),...(pics.length?{pics}:{})});
    ks.add(r.k);
  }
  endProg();for(const k of ks){await save(k);syncPics(k)}
  HSLS('hs_saved_',o=>idx.forEach(i=>{o[x.id+'_'+i]=1}));
  rh();toastL('💾 បានរក្សាទុក '+rows.length+' កិច្ចការ'+(np?' · 📷 '+np+' រូប':'')+' ក្នុងកិច្ចការរបស់អ្នក ✓'+(miss?' (រូប '+miss+' ទាញមិនបាន)':''));
}
A.hssave=v=>{const [x,i]=hsGet(v);if(!x||i==null)return;if(HSLS('hs_saved_')[x.id+'_'+i]&&!confirm('បានរក្សាទុកកិច្ចការនេះរួចហើយ។ រក្សាទុកម្តងទៀត?'))return;hsTake(x,[i])};
A.hsall=v=>{const [x]=hsGet(v);if(!x)return;let L;try{L=JSON.parse(x.j)}catch(e){return}const fk=view=='allhw'?'':view,sv=HSLS('hs_saved_');hsTake(x,L.map((r,i)=>[r,i]).filter(([r,i])=>r&&subj(r.k)&&(!fk||r.k==fk)&&!sv[x.id+'_'+i]).map(([,i])=>i))};
A.hsdel=async v=>{
  const [x]=hsGet(v);if(!x||x.uid!=U.uid||!confirm('ឈប់ចែករំលែកកិច្ចការនេះឱ្យមិត្តក្នុងថ្នាក់? (មិនលុបកិច្ចការក្នុងបញ្ជីរបស់អ្នកទេ)'))return;
  let L=[];try{L=JSON.parse(x.j)}catch(e){}
  try{await withTimeout(deleteDoc(doc(db,'sharedHw',x.id)));L.forEach(r=>(Array.isArray(r.p)?r.p:[]).forEach(id=>deleteDoc(doc(db,'sharedHwPics',String(id))).catch(()=>{})));HSC.l=HSC.l.filter(y=>y.id!=x.id);hsPaint();toast('បានឈប់ចែករំលែក ✓')}
  catch(e){toast('លុបមិនបាន សូមព្យាយាមម្តងទៀត')}
};
A.hsv=async v=>{
  const [x,i]=hsGet(v);if(!x||i==null)return;let L;try{L=JSON.parse(x.j)}catch(e){return}const r=L[i];if(!r||!Array.isArray(r.p)||!r.p.length)return;
  const tk=++FVT,ps=r.p;
  fvOpen((htitle(hsRowH(r))||hty(hsRowH(r)).map(c=>c[0]).join(' + ')||'កិច្ចការ')+' · '+ps.length+' រូប · ពី '+(x.by||''),ps.map((_,j)=>`<div class="mb-5" id="hv${j}"><div class="text-xs text-slate-400 mb-1.5">រូបទី ${j+1}/${ps.length}</div><div class="hvb rounded-xl bg-slate-800/50 min-h-[10rem] flex items-center justify-center text-sm text-slate-400 animate-pulse">កំពុងបើក…</div></div>`).join(''),false);
  await Promise.all(ps.map(async(pid,j)=>{
    let u='';try{const d=await withTimeout(getDoc(doc(db,'sharedHwPics',String(pid))),20000);u=d.exists()?d.data().d:''}catch(e){}
    if(tk!==FVT)return;const ar=$('#hv'+j+' .hvb');if(!ar)return;
    if(typeof u=='string'&&/^data:image\/jpeg;base64,/.test(u)){ar.className='hvb';ar.innerHTML=`<img src="${u}" alt="" class="w-full rounded-xl">`}
    else{ar.classList.remove('animate-pulse');ar.textContent='រូបនេះមិនមានទៀតទេ (អ្នកចែករំលែកបានលុប)'}
  }));
};
function allhw(){
  $('#ttl').textContent='កិច្ចការទាំងអស់';const it=[];S.forEach(s=>sd(s[0]).hw.forEach(h=>it.push([h,s[0]])));
  $('#main').innerHTML=`<div class="max-w-3xl mx-auto"><div class="flex items-start justify-between gap-2 mb-3"><div><h2 class="font-extrabold text-xl mb-1">កិច្ចការទាំងអស់</h2></div>${hshBtn()}</div>${hsBox()}<div class="glass p-4 md:p-5">${HSH?'':hwForm(true)}${hwGroups(it)}${HSH?'<div style="height:190px"></div>':''}</div></div>`;
  hshBar();S.forEach(s=>syncPics(s[0]));hsLoad();
}
A.addhw=()=>{const sl=[...HSEL].sort(),t=$('#ht').value.trim(),k=$('#hs')?.value||view;if(!t&&!sl.length&&!HWP.length)return toast('សូមជ្រើសប្រភេទ វាយប្រធានបទ ឬដាក់រូបសិន');const pics=HWP.splice(0);sd(k).hw.push({id:Date.now().toString(36),t,ty:sl,due:$('#hd').value,...(pics.length?{pics}:{})});save(k);rh();if(pics.length)syncPics(k)};
const delHw=(k,id)=>{dropPics(k,sd(k).hw.find(x=>x.id==id)?.pics);sd(k).hw=sd(k).hw.filter(x=>x.id!=id);save(k);rh()};
A.dh=v=>{if(!confirm('លុបកិច្ចការនេះឬ?'))return;const [k,id]=v.includes('|')?v.split('|'):[view,v];delHw(k,id)};
A.hask=async v=>{
  const [k,id]=v.split('|'),h=sd(k).hw.find(x=>x.id==id);if(!h)return;
  go(k);tab='ai';render();AIK=k;IMGS=[];ATT=null;
  const ttl=htitle(h)||hty(h).map(c=>c[0]).join(' + ')||'កិច្ចការ',ps=(h.pics||[]).slice(0,MAXIMG);DRAFT[ck(k)]='កិច្ចការផ្ទះ៖ '+ttl+' — ';
  if(ps.length)toast('កំពុងរៀបចំរូប '+ps.length+' សន្លឹក…');
  for(const p of ps){const b=await getFileBlob(k,p).catch(()=>null);if(!b)continue;const u=await shrink(b,1280),t=await shrink(b,360,.65);if(u&&t)IMGS.push({u,t,s:0})}
  if(view==k&&tab=='ai'){ai();const i=$('#ci');if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}
  toast(!ps.length?'កិច្ចការនេះគ្មានរូបភាពទេ — វាយអ្វីដែលចង់សួរ គ្រូ AI':(h.pics||[]).length>MAXIMG?'ភ្ជាប់បាន '+IMGS.length+' រូបដំបូង (AI អានបានអតិបរមា '+MAXIMG+' រូបក្នុងមួយសារ) — វាយអ្វីដែលចង់ឲ្យ AI ធ្វើ':IMGS.length<ps.length?'ភ្ជាប់បានតែ '+IMGS.length+'/'+ps.length+' រូប (ខ្លះមិនទាន់មាននៅលើឧបករណ៍នេះ)':'បានភ្ជាប់រូប '+IMGS.length+' សន្លឹក — វាយអ្វីដែលចង់ឲ្យ AI ធ្វើ រួចចុចផ្ញើ');
};

// ---------- EDIT A HOMEWORK TASK: subject, type, topic, due date and photos (changes are applied only when you press save) ----------
let HED=null; // {k,id,ty:Set(index),pics:[],add:[new photos not saved yet],rm:[old photos to delete on save],th:{id:dataURL}}
const edClose=()=>{$('#hed')?.remove();HED=null};
const edCancel=()=>{if(!HED)return;dropPics('',HED.add);edClose()};
addEventListener('keydown',e=>{if(e.key=='Escape'&&HED&&!$('#fv'))edCancel()});
const edTy=()=>HC.map((c,i)=>`<button type="button" data-e="ty" data-v="${i}" class="hpill" style="color:${c[1]};border-color:${HED.ty.has(i)?c[1]:c[1]+'44'};background:${HED.ty.has(i)?c[1]+'33':'transparent'}">${HED.ty.has(i)?'✓ ':''}${c[0]}</button>`).join('');
const edPics=()=>HED.pics.length?`<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${HED.pics.map(p=>`<div class="relative rounded-xl overflow-hidden bg-slate-800/60" style="aspect-ratio:4/3"><img data-th="${p.id}" alt="" class="w-full h-full object-cover" src="${HED.th[p.id]||'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}"><div class="absolute top-1 right-1 flex gap-1"><button type="button" data-e="rep" data-v="${p.id}" class="chip !px-2 !py-1" title="ដូររូបនេះ" aria-label="ដូររូបនេះ">🔄</button><button type="button" data-e="rm" data-v="${p.id}" class="chip !px-2 !py-1 !text-red-300" title="ដកចេញ" aria-label="ដកចេញ">✕</button></div></div>`).join('')}</div>`:'<p class="text-xs text-slate-400">មិនទាន់មានរូបភាពទេ</p>';
function edShowPics(){const E=HED;if(!E)return;$('#he-p').innerHTML=edPics();$('#he-n').textContent=E.pics.length+'/'+MAXPICS;edThumbs()}
async function edThumbs(){
  const E=HED;if(!E)return;
  for(const p of [...E.pics]){
    if(E.th[p.id]!==undefined)continue;E.th[p.id]='';
    const b=await getFileBlob(E.k,p).catch(()=>null),u=b?await shrink(b,360,.7):null;if(HED!==E)return;
    const i=document.querySelector(`#hed img[data-th="${p.id}"]`);
    if(u){E.th[p.id]=u;if(i)i.src=u}else if(i)i.outerHTML='<span class="absolute inset-0 flex items-center justify-center text-[11px] text-slate-400 text-center px-2">រូបនេះមិនទាន់មាននៅលើឧបករណ៍នេះទេ</span>';
  }
}
A.hwe=v=>{
  const [k,id]=v.split('|'),h=sd(k).hw.find(x=>x.id==id);if(!h||$('#hed'))return;
  HED={k,id,ty:new Set(htyi(h)),pics:[...(h.pics||[])],add:[],rm:[],th:{}};
  const o=document.createElement('div');o.id='hed';o.className='fixed inset-0 z-50 overflow-y-auto ovbg';document.body.appendChild(o);
  o.onclick=e=>{const a=e.target.closest('[data-e]');if(a)edAct(a.dataset.e,a.dataset.v)};
  o.innerHTML=`<div class="max-w-lg mx-auto px-4 py-4"><div class="glass p-4 space-y-3"><div class="flex items-center gap-2"><b class="flex-1">✏️ កែកិច្ចការ</b><button data-e="cancel" class="btn btn-sec px-3 py-1.5" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button></div>
  <label class="block text-xs text-slate-400">មុខវិជ្ជា<select id="he-s" class="inp mt-1">${S.map(s=>`<option value="${s[0]}"${s[0]==k?' selected':''}>${s[1]}</option>`).join('')}</select></label>
  <div><p class="text-xs text-slate-400 mb-1">ប្រភេទ</p><div id="he-ty" class="flex flex-wrap gap-1.5">${edTy()}</div></div>
  <label class="block text-xs text-slate-400">ប្រធានបទ<input id="he-t" class="inp mt-1" maxlength="300" placeholder="ប្រធានបទ (មិនបាច់វាយក៏បាន)…" value="${esc(htitle(h))}"></label>
  <div><label class="block text-xs text-slate-400">ថ្ងៃកំណត់ប្រគល់<input id="he-d" type="date" class="inp mt-1" value="${esc(h.due||'')}"></label><div class="flex flex-wrap gap-1.5 mt-1.5"><button data-e="due" data-v="1" class="chip">ស្អែក</button><button data-e="due" data-v="3" class="chip">+៣ ថ្ងៃ</button><button data-e="due" data-v="7" class="chip">+១ សប្តាហ៍</button><button data-e="due" data-v="" class="chip">ដកថ្ងៃចេញ</button></div></div>
  <div><div class="flex items-center justify-between mb-1.5"><p class="text-xs text-slate-400">រូបភាព <span id="he-n"></span></p><button data-e="add" class="chip">📷 បន្ថែមរូប</button></div><div id="he-p"></div></div>
  <div class="flex gap-2 pt-1"><button data-e="save" class="btn flex-1">💾 រក្សាទុក</button><button data-e="cancel" class="btn btn-sec">បោះបង់</button></div>
  <button data-e="del" class="text-xs text-red-300 w-full text-center py-1.5">🗑 លុបកិច្ចការនេះ</button></div></div>`;
  edShowPics();
};
const edGone=(E,p)=>{const j=E.add.findIndex(x=>x.id==p.id);if(j>=0){E.add.splice(j,1);dropPics('',[p])}else E.rm.push(p)}; // a photo added in this editor is erased at once; an old one only when you save
function edAct(a,v){
  const E=HED;if(!E||E.busy)return;
  if(a=='cancel')return edCancel();
  if(a=='save')return edSave();
  if(a=='ty'){v=+v;E.ty.has(v)?E.ty.delete(v):E.ty.add(v);$('#he-ty').innerHTML=edTy();return}
  if(a=='due'){let s='';if(v){const d=new Date(today()+'T00:00'),p=n=>String(n).padStart(2,'0');d.setDate(d.getDate()+ +v);s=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}$('#he-d').value=s;return}
  if(a=='add'){const room=MAXPICS-E.pics.length;if(room<=0)return toast('រូបពេញ '+MAXPICS+' សន្លឹកហើយ');pickPics(async fs=>{const ps=await takePics(fs,room);if(HED!==E||!ps.length)return;E.pics.push(...ps);E.add.push(...ps);edShowPics()});return}
  if(a=='rm'){const i=E.pics.findIndex(p=>p.id==v);if(i<0)return;edGone(E,E.pics.splice(i,1)[0]);edShowPics();return}
  if(a=='rep'){pickPics(async fs=>{const ps=await takePics(fs.slice(0,1),1);if(HED!==E||!ps.length)return;const i=E.pics.findIndex(p=>p.id==v);if(i<0){dropPics('',ps);return}const old=E.pics[i];E.pics[i]=ps[0];E.add.push(ps[0]);edGone(E,old);edShowPics()});return}
  if(a=='del'){if(!confirm('លុបកិច្ចការនេះឬ?'))return;dropPics('',E.add);edClose();delHw(E.k,E.id);return}
}
async function edSave(){
  const E=HED,h=sd(E.k).hw.find(x=>x.id==E.id);if(!h){edClose();return}
  const t=$('#he-t').value.trim(),due=$('#he-d').value,nk=$('#he-s').value,ty=[...E.ty].sort((a,b)=>a-b);
  if(!t&&!ty.length&&!E.pics.length)return toast('សូមដាក់ប្រភេទ ប្រធានបទ ឬរូបយ៉ាងហោចណាស់មួយ');
  E.busy=1;let pics=E.pics;const old=[];
  if(nk!=E.k){ // another subject: photos already in the cloud are copied under the new subject (they are stored per subject)
    const out=[],made=[];let bad=0;
    for(const p of pics){
      if(!(p.cl>0)){out.push(p);continue} // only on this device so far: the same photo simply syncs under the new subject
      const b=await getFileBlob(E.k,p).catch(()=>null),q=b?await mkPic(b).catch(()=>null):null;
      if(!q){bad++;break}out.push(q);made.push(q);old.push(p);
    }
    if(bad){E.busy=0;dropPics('',made);return toast('មិនអាចប្តូរមុខវិជ្ជាបានទេ ព្រោះរូបខ្លះមិនទាន់មាននៅលើឧបករណ៍នេះ')}
    pics=out;
  }
  h.t=t;h.ty=ty;h.due=due;delete h.done;if(pics.length)h.pics=pics;else delete h.pics;
  if(nk!=E.k){sd(E.k).hw=sd(E.k).hw.filter(x=>x!==h);sd(nk).hw.push(h);await save(E.k)}
  await save(nk);dropPics(E.k,[...E.rm,...old]);
  const moved=nk!=E.k;edClose();rh();syncPics(nk);toast(moved?'បានផ្លាស់ទៅ '+subj(nk)[1]+' ✓':'បានកែកិច្ចការ ✓');
}

