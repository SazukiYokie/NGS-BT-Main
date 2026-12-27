function md(t){
  const M=[],C=[],V=[];
  const isVarBlk=(lang,b)=>/^(?:variation|var|vartable)$/i.test(lang)||(/^\s*x\s*[:：=][^\n]*\|/m.test(b)&&/^\s*(?:f['’]?|y['’]?)\s*[:：=][^\n]*\|/m.test(b));
  const isGrBlk=(lang,b)=>/^(?:graph|plot|funcgraph)$/i.test(lang)||((!lang||/^(?:json|js|javascript|text|txt)$/i.test(lang))&&/"fn"\s*:/.test(b));
  // 1) Extract fenced variation/graph/code blocks BEFORE fixTex so backslashes (\) & JSON are NEVER corrupted!
  t=String(t??'').replace(/^[ \t]*```[ \t]*([a-zA-Z0-9_-]*)[ \t]*\r?\n([\s\S]*?)\r?\n?[ \t]*```[ \t]*$/gm,(m,lang,body)=>{
    if(isVarBlk(lang,body)){const h=renderVarTableHTML(body);if(h){V.push(h);return '\n\nVQX'+(V.length-1)+'XQV\n\n'}}
    if(isGrBlk(lang,body)){const h=renderGraphSVG(body);if(h){V.push(h);return '\n\nVQX'+(V.length-1)+'XQV\n\n'}}
    C.push(m);return 'CQX'+(C.length-1)+'XQC';
  });
  // Also catch inline fenced blocks (without newline before ```)
  t=t.replace(/```[ \t]*([a-zA-Z0-9_-]*)\s*\r?\n([\s\S]*?)```/g,(m,lang,body)=>{
    if(isVarBlk(lang,body)){const h=renderVarTableHTML(body);if(h){V.push(h);return '\n\nVQX'+(V.length-1)+'XQV\n\n'}}
    if(isGrBlk(lang,body)){const h=renderGraphSVG(body);if(h){V.push(h);return '\n\nVQX'+(V.length-1)+'XQV\n\n'}}
    C.push(m);return 'CQX'+(C.length-1)+'XQC';
  });
  // Fallback: catch un-fenced standalone variation tables or {"fn":...} JSON lines!
  t=t.replace(/^[ \t]*(x\s*[:：=][^\n]*\|[^\n]*\r?\n[ \t]*f['’]\s*[:：=][^\n]*\|[^\n]*(?:\r?\n[ \t]*f\s*[:：=][^\n]*\|[^\n]*)?)[ \t]*$/gm,(m,body)=>{
    const h=renderVarTableHTML(body);if(!h)return m;
    V.push(h);return '\n\nVQX'+(V.length-1)+'XQV\n\n';
  });
  t=t.replace(/^[ \t]*`?(\{[^{}\n]*"fn"\s*:[^\n`]+\})`?[ \t]*$/gm,(m,body)=>{
    const h=renderGraphSVG(body);if(!h)return m;
    V.push(h);return '\n\nVQX'+(V.length-1)+'XQV\n\n';
  });
  // Protect inline code before fixTex
  t=t.replace(/`[^`\n]+`/g,m=>{C.push(m);return 'CQX'+(C.length-1)+'XQC'});
  t=fixTex(t).replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/g,m=>{M.push(m);return 'MQX'+(M.length-1)+'XQM'});
  t=fmtLineBreaks(fixKhVowels(t)).replace(/CQX(\d+)XQC/g,(_,i)=>C[i]);
  return marked.parse(t.replace(/<br\s*\/?>/gi,'BRX_NL_XRB').replace(/</g,'&lt;'),{breaks:true})
    .replace(/BRX_NL_XRB/g,'<br>')
    .replace(/(?:<p>)?VQX(\d+)XQV(?:<\/p>)?/g,(_,i)=>V[i])
    .replace(/MQX(\d+)XQM/g,(_,i)=>esc(M[i]));
}

// KaTeX settings shared by the app and the print window: all four delimiters the AI uses ($$ \[ \( $) + a few commands the bundled KaTeX 0.16.9 does not know
const KOPT={delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false},{left:'$',right:'$',display:false}],throwOnError:false,macros:{'\\cdotp':'\\mathpunct{\\cdot}','\\textdegree':'^{\\circ}','\\textcelsius':'^{\\circ}\\mathrm{C}','\\upmu':'\\mu','\\micro':'\\mu','\\ohm':'\\Omega','\\angstrom':'\\mathrm{\\mathring{A}}'}};
// last safety net: a formula KaTeX still cannot read is shown as calm plain text (H₂O → ZnCl₂(aq)), never as red source code
const subSup=(x,up)=>{const A=up?'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾⁼':'₀₁₂₃₄₅₆₇₈₉₊₋₍₎₌',B='0123456789+-()=';return [...x].every(c=>B.includes(c))?[...x].map(c=>A[B.indexOf(c)]).join(''):(up?'^':'_')+x};
function plainTex(t){
  return String(t).replace(/\\[,;!]/g,' ').replace(/\\q?quad\b/g,' ').replace(/\\(?:displaystyle|mathrm|mathbf|mathit|textbf|textrm|text|rm|left|right|boldsymbol)\b/g,'')
    .replace(/\\(?:rightleftharpoons|rightleftarrows|leftrightharpoons)\b/g,'⇌').replace(/\\(?:rightarrow|longrightarrow|to)\b/g,'→').replace(/\\leftrightarrow\b/g,'↔').replace(/\\cdotp?\b/g,'·').replace(/\\times\b/g,'×').replace(/\\circ\b/g,'°').replace(/\\Delta\b/g,'Δ').replace(/\\approx\b/g,'≈').replace(/\\leq?\b/g,'≤').replace(/\\geq?\b/g,'≥').replace(/\\pm\b/g,'±').replace(/\\infty\b/g,'∞')
    .replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'($1)/($2)').replace(/\\sqrt\s*\{([^{}]*)\}/g,'√($1)')
    .replace(/_\{?\((s|l|g|aq)\)\}?/g,'($1)')
    .replace(/_\{([^{}]*)\}|_([A-Za-z0-9+\-])/g,(m,a,b)=>subSup(a??b,0)).replace(/\^\{([^{}]*)\}|\^([A-Za-z0-9+\-])/g,(m,a,b)=>subSup(a??b,1))
    .replace(/\\[a-zA-Z]+/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim();
}
const rm=el=>{
  try{renderMathInElement(el,{...KOPT,throwOnError:true,errorCallback:()=>{},macros:{...KOPT.macros}})}catch(e){} // a formula KaTeX refuses stays as text (with its $ marks) instead of turning red
  // Fix KaTeX splitting Khmer vowels/coeng into separate spans (e.g. គ◌ូ, ស◌េស -> គូ, សេស)
  try{
    const khRe=/[\u1780-\u17FF]/;
    el.querySelectorAll('.katex-html').forEach(khRoot=>{
      khRoot.querySelectorAll('.mord.text').forEach(tx=>{
        if(khRe.test(tx.textContent)&&!tx.querySelector('.mfrac,.msupsub,.msubsup,.sqrt,.mtable')){
          tx.textContent=tx.textContent;
          tx.classList.add('khtex');
        }
      });
      khRoot.querySelectorAll('span').forEach(par=>{
        if(par.classList.contains('khtex')||!par.children.length)return;
        const kids=[...par.children];
        let run=[];
        const flush=()=>{
          if(run.length&&run.some(x=>khRe.test(x.textContent))){
            const sp=document.createElement('span');
            sp.className='mord khtex';
            sp.textContent=run.map(x=>x.textContent).join('');
            par.insertBefore(sp,run[0]);
            run.forEach(x=>x.remove());
          }
          run=[];
        };
        for(const ch of kids){
          const isLeaf=ch.tagName=='SPAN'&&!ch.children.length&&!ch.classList.contains('khtex');
          const txt=ch.textContent||'';
          if(isLeaf&&(khRe.test(txt)||(run.length&&/^[\s\u00A0\u200B-\u200D.,;:!?()។៕]+$/.test(txt)))){
            run.push(ch);
          }else flush();
        }
        flush();
      });
    });
  }catch(e){}
  try{
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest('.katex,script,style,textarea')&&/\$|\\\(|\\\[/.test(n.nodeValue)?1:2}),L=[];
    while(w.nextNode())L.push(w.currentNode);
    L.forEach(n=>{n.nodeValue=n.nodeValue.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g,(m,a,b,c,d)=>plainTex(a||b||c||d||''))});
  }catch(e){}
  try{el.querySelectorAll('.katex-error').forEach(x=>{const sp=document.createElement('span');sp.textContent=plainTex(x.textContent);x.replaceWith(sp)})}catch(e){}
};

let LASTI=-1;
const bub=(m,i)=>m.role=='user'
  ?`<div class="mbub-u ml-10 rounded-2xl rounded-br-sm p-3.5 text-sm leading-relaxed bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow">${m.imgs?.length?`<div class="flex flex-wrap gap-1.5 mb-2">${m.imgs.map((t,j)=>`<button data-a="cimg" data-v="${i}|${j}" class="block rounded-xl overflow-hidden border border-white/25" aria-label="មើលរូបធំ"><img src="${t}" alt="" class="block ${m.imgs.length==1?'h-40':'h-24'} w-auto max-w-[12rem] object-cover"></button>`).join('')}</div>`:m.ni?`<p class="text-xs opacity-80 mb-1">📷 ${m.ni} រូប</p>`:''}${esc(m.content)}</div>`
  :`<div class="mbub-a mr-3 rounded-2xl rounded-bl-sm p-3.5 text-sm leading-relaxed glass-soft">
      <div class="md">${md(cleanAI(m.content))}</div>
      ${m.tx?`<details class="mt-2 text-xs text-slate-400"><summary class="cursor-pointer">📖 អត្ថបទដែល AI អានពីរូប (បើអានខុស សូមថតម្តងទៀតឱ្យច្បាស់)</summary><pre class="whitespace-pre-wrap break-words mt-1 font-sans text-slate-300">${esc(m.tx)}</pre></details>`:''}
      <div class="flex flex-wrap items-center gap-3 mt-2 pt-2 border-t border-slate-700/40 text-xs text-slate-400">
        <button data-a="cpmsg" data-v="${i}" class="hover:text-white flex items-center gap-1"><i class="fa-solid fa-copy"></i>ចម្លង</button>
        <button data-a="shmsg" data-v="${i}" class="hover:text-sky-300 flex items-center gap-1"><i class="fa-solid fa-share-nodes"></i>ចែករំលែក</button>
        <button data-a="viewmsg" data-v="${i}" class="hover:text-sky-300 flex items-center gap-1"><i class="fa-solid fa-eye"></i>បើកមើល</button>
        <span class="ml-auto text-[11px] text-slate-500">${m.by?esc(String(m.by).replace(/\s*·\s*✓ពិនិត្យ[^$]*/,'')):''}</span>
      </div>
      ${String(m.content).startsWith('⚠')?'':`<div class="flex flex-wrap items-center gap-1.5 mt-2 text-xs"><span class="text-slate-500">${TT('ធ្វើជា៖','Turn into:')}</span>${view=='math'?'':`<button data-a="m2c" data-v="${i}" class="chip">🃏 ${TT('ប័ណ្ណ','Cards')}</button>`}<button data-a="m2q" data-v="${i}" class="chip">❓ ${TT('សំណួរ','Quiz')}</button><button data-a="msimp" data-v="${i}" class="chip">💡 ${TT('ពន្យល់ឱ្យងាយជាងនេះ','Explain simpler')}</button><button data-a="msim" data-v="${i}" class="chip">🔁 ${TT('លំហាត់ស្រដៀង','Similar problems')}</button></div>`}
      ${HINT&&i==LASTI&&!String(m.content).startsWith('⚠')?`<div class="flex flex-wrap items-center gap-1.5 mt-2 text-xs"><button data-a="hmore" class="chip text-amber-300 border-amber-500/40">💡 ${TT('ជំនួយបន្ថែម','More hint')}</button><button data-a="hfull" class="chip text-emerald-300 border-emerald-500/40">✅ ${TT('ចម្លើយពេញ','Full answer')}</button></div>`:''}
    </div>`;

let AI_FORCE_BOT=true,AI_PLUS=false;
const AISRCH={open:false,q:'',hits:[],cur:-1};
let _jbotRaf=0;
const updAiJbot=()=>{
  if(_jbotRaf)return;
  _jbotRaf=requestAnimationFrame(()=>{
    _jbotRaf=0;
    const el=$('#cl'),jb=$('#ai-jbot');if(!el||!jb)return;
    const dist=el.scrollHeight-el.scrollTop-el.clientHeight;
    jb.classList.toggle('hide',dist<110);
  });
};
const aiEmptyHTML=k=>{
  const s=subj(k)||S[0],en=isEN();
  return `<div class="ai-empty space-y-3">
    <div class="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow" style="background:${s[4]}22;color:${s[4]};border:1px solid ${s[4]}48"><i class="fa-solid ${s[3]} text-xl"></i></div>
    <h3 class="font-extrabold text-base">${en?s[2]+' AI Tutor':'គ្រូ AI · '+s[1]}</h3>
  </div>`;
};
const clearAiHighlights=()=>{
  const root=$('#cl');if(!root)return;
  root.querySelectorAll('.ai-mhit').forEach(x=>x.classList.remove('ai-mhit'));
  root.querySelectorAll('mark.ai-hl').forEach(mk=>{
    const p=mk.parentNode;if(!p)return;
    p.replaceChild(document.createTextNode(mk.textContent||''),mk);
    p.normalize();
  });
};
const updAiSearchUI=()=>{
  const cnt=$('#ai-scnt'),prev=$('#ai-sprev'),next=$('#ai-snext');
  const n=AISRCH.hits.length;
  if(cnt)cnt.textContent=AISRCH.q.trim()?(n?`${AISRCH.cur+1}/${n}`:'0'):'';
  if(prev)prev.disabled=n<=1;
  if(next)next.disabled=n<=1;
};
const jumpAiMatch=idx=>{
  const n=AISRCH.hits.length;if(!n)return;
  AISRCH.cur=((idx%n)+n)%n;
  $('#cl')?.querySelectorAll('.ai-mhit').forEach(x=>x.classList.remove('ai-mhit'));
  $('#cl')?.querySelectorAll('mark.ai-hl.on').forEach(x=>x.classList.remove('on'));
  const hit=AISRCH.hits[AISRCH.cur];
  if(hit){
    if(hit.mark)hit.mark.classList.add('on');
    else if(hit.bub)hit.bub.classList.add('ai-mhit');
    (hit.mark||hit.bub)?.scrollIntoView({behavior:'smooth',block:'center'});
  }
  updAiSearchUI();
};
const applyAiSearch=(jumpFirst=true)=>{
  clearAiHighlights();
  AISRCH.hits=[];AISRCH.cur=-1;
  const q=String(AISRCH.q||'').trim();
  const root=$('#cl');
  if(!q||!root){updAiSearchUI();return}
  const ql=q.toLowerCase();
  const escRe=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const re=new RegExp(escRe,'gi');
  const bubs=[...root.querySelectorAll('.mbub-u,.mbub-a')];
  const cc=ck(view),msgs=chat[cc]||[];
  bubs.forEach((b,bi)=>{
    let bubMarks=0;
    const tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT,{
      acceptNode(nd){
        if(!nd.nodeValue||!nd.nodeValue.trim())return NodeFilter.FILTER_REJECT;
        const el=nd.parentElement;
        if(!el||el.closest('.katex,button,script,style,mark,svg'))return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes=[];let nd;
    while((nd=tw.nextNode()))if(nd.nodeValue.toLowerCase().includes(ql))nodes.push(nd);
    for(const tn of nodes){
      const txt=tn.nodeValue;re.lastIndex=0;
      let last=0,m;const frag=document.createDocumentFragment();
      while((m=re.exec(txt))){
        if(m.index>last)frag.appendChild(document.createTextNode(txt.slice(last,m.index)));
        const mk=document.createElement('mark');mk.className='ai-hl';mk.textContent=m[0];
        frag.appendChild(mk);
        AISRCH.hits.push({mark:mk,bub:b});
        bubMarks++;
        last=m.index+m[0].length;
        if(m[0].length===0)break;
      }
      if(last<txt.length)frag.appendChild(document.createTextNode(txt.slice(last)));
      tn.parentNode?.replaceChild(frag,tn);
    }
    // Fallback if match only exists inside rendered KaTeX/raw message text
    if(!bubMarks&&msgs[bi]&&String(msgs[bi].content||'').toLowerCase().includes(ql)){
      AISRCH.hits.push({mark:null,bub:b});
    }
  });
  if(AISRCH.hits.length&&jumpFirst)jumpAiMatch(0);
  else updAiSearchUI();
};
const draw=(el,c,wait)=>{
  if(!el)return;
  const wasEmpty=!el.querySelector('.mbub-u,.mbub-a');
  const nearBot=AI_FORCE_BOT||wasEmpty||(el.scrollHeight-el.scrollTop-el.clientHeight<150);
  LASTI=c.length-1;
  const inner=c.length||wait
    ?c.map(bub).join('')+(wait?'<div class="mbub-a inline-flex items-center gap-1.5 glass-soft px-3.5 py-2 text-xs text-blue-300 self-start"><i class="fa-solid fa-wand-magic-sparkles"></i><span>គ្រូ AI កំពុងគិត និងសរសេរចម្លើយ</span><span class="tdots"><i></i><i></i><i></i></span></div>':'')
    :aiEmptyHTML(view);
  el.innerHTML=`<div class="ai-in">${inner}</div>`;
  el.querySelectorAll('.mbub-a .md').forEach(mEl=>polishAivSheet(mEl));
  rm(el);
  $('#ai-clrbtn')?.classList.toggle('hide',!c.length);
  $('#ai-sopen')?.classList.toggle('hide',!c.length);
  if(AISRCH.open&&AISRCH.q.trim())applyAiSearch(false);
  else if(nearBot){
    const lastA=!wait?el.querySelector('.mbub-a:last-of-type'):null;
    if(lastA&&lastA.offsetHeight>el.clientHeight*0.65){
      el.scrollTop=Math.max(0,lastA.offsetTop-14);
    }else{
      el.scrollTop=el.scrollHeight;
    }
    AI_FORCE_BOT=false;
  }
  requestAnimationFrame(updAiJbot);
};
const shrink=(f,mx=1280,q=.82,enh=false)=>new Promise(r=>{const i=new Image(),u=URL.createObjectURL(f),t=setTimeout(()=>{URL.revokeObjectURL(u);r(null)},15000);i.onload=()=>{clearTimeout(t);const k=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);if(enh){try{x.filter='contrast(1.12) brightness(1.03) saturate(1.05)'}catch(e){}}x.drawImage(i,0,0,c.width,c.height);try{x.filter='none'}catch(e){}URL.revokeObjectURL(u);r(c.toDataURL('image/jpeg',q))};i.onerror=()=>{clearTimeout(t);URL.revokeObjectURL(u);r(null)};i.src=u});

const CH=[
  ['សង្ខេបមេរៀន','សូមសង្ខេបមេរៀននេះជា ៨ ចំណុចច្បាស់ៗ ព្រមទាំងរូបមន្តសំខាន់ៗ។'],
  ['ពន្យល់ងាយៗ','សូមពន្យល់មេរៀននេះមួយជំហានម្តងៗ ឱ្យងាយយល់បំផុត ព្រមទាំងឧទាហរណ៍ជាក់ស្តែង។'],
  ['បង្កើតសន្លឹករូបមន្ត','សូមបង្កើតសន្លឹករូបមន្ត និងចំណុចគន្លឹះសង្ខេប សម្រាប់ត្រៀមប្រឡងបាក់ឌុប។'],
  ['លំហាត់គំរូ + ចម្លើយ','សូមផ្តល់លំហាត់គំរូបាក់ឌុប ២ ព្រមទាំងចម្លើយលម្អិតមួយជំហានម្តងៗ។'],
  ['សួរខ្ញុំ ៥ សំណួរ','សូមសួរខ្ញុំ ៥ សំណួរខ្លីៗ ម្តងមួយ លើមេរៀននេះតាមស្តង់ដារបាក់ឌុប ហើយកែចម្លើយរបស់ខ្ញុំរាល់ពេល។'],
];
const CHE=[
  ['Summarize lesson','Please summarize this lesson in 8 clear points, with the key grammar rules and vocabulary.'],
  ['Explain simply','Please explain this lesson step by step in the simplest English, with practical examples.'],
  ['Cheat sheet','Please make a short cheat sheet of the key rules and vocabulary for the BacII exam.'],
  ['Practice + answers','Please give me 2 BacII-style practice exercises with full answers and explanations.'],
  ['Quiz me (5 questions)','Please ask me 5 short questions on this lesson, one at a time, and correct my answer each time.']
],CHN=[
  ['សង្ខេបមេរៀន','សូមសង្ខេបមេរៀននេះជា ៨ ចំណុចច្បាស់ៗ ព្រមទាំងពាក្យគន្លឹះ និងចំណុចសំខាន់ៗ។'],
  CH[1],
  ['បង្កើតសន្លឹកចំណាំ','សូមបង្កើតសន្លឹកចំណាំ និងចំណុចគន្លឹះសង្ខេប សម្រាប់ត្រៀមប្រឡងបាក់ឌុប។'],
  ['សំណួរគំរូ + ចម្លើយ','សូមផ្តល់សំណួរគំរូបាក់ឌុប ២ ព្រមទាំងចម្លើយលម្អិត។'],
  CH[4]
],CHM=[['សិក្សាអនុគមន៍ + ក្រាប','សូមសិក្សាអនុគមន៍ និងសង់ក្រាបពេញលេញតាមទម្រង់បាក់ឌុប ដោយភ្ជាប់តារាងអថេរភាព (```variation) និងក្រាប (```graph ព្រមទាំងអាស៊ីមតូត និងបន្ទាត់ប៉ះ)។'],...CH],chs=()=>view=='eng'?CHE:view=='math'?CHM:SCI.has(view)?CH:CHN;
const CHP={},DRAFT={},PEND={},AITH={};let AIK=''; // unsent text, pending flags & active thread id per subject
let AIAO=false,FMAO=false;const SRC={},AISUB={},CDSUB={},CDLES={},FMSUB={},FMLES={},KTSUB={},srcOf=k=>SRC[k]||'all',aiSrcOf=k=>srcOf(k),FM=k=>{const v=srcOf(k);return !!v&&v!='all'};
const aiChatKey=v=>{
  const s=String(v||'all');
  if(!s||s=='all')return '';
  const ids=[...new Set(s.split('|').map(x=>splitSrcVal(x)[0]).filter(Boolean))];
  if(!ids.length)return '';
  if(ids.length===1)return ids[0];
  let h=2166136261;const str=ids.slice().sort().join(',');
  for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}
  return 'm_'+(h>>>0).toString(36);
};
const aiThreads=k=>{const d=sd(k);if(!Array.isArray(d.chats))d.chats=[];return d.chats};
const aiActiveTid=k=>{
  if(AITH[k]!==undefined)return AITH[k];
  const list=aiThreads(k);
  if(list.length)return (AITH[k]=list[0].id);
  return '';
};
const ck=k=>{
  const tid=aiActiveTid(k);
  if(tid)return k+'|'+tid;
  const id=aiChatKey(srcOf(k));
  return id?k+'|'+id:k;
};
const cdoc=c=>{const q=c.split('|');return q[1]?'_chat_'+q[1]:'_chat'};
const touchChatThread=(c,arr)=>{
  const parts=String(c||'').split('|'),k=parts[0],tid=parts[1]||'';
  if(!subj(k)||!Array.isArray(arr)||!arr.length)return;
  const d=sd(k),list=aiThreads(k);
  const firstU=arr.find(m=>m.role=='user')?.content||arr[0]?.content||'';
  const autoT=String(firstU).replace(/^📎 [^·]+ · /,'').replace(/\s+/g,' ').trim().slice(0,44)||'ការជជែក';
  let it=list.find(x=>x.id===tid);
  if(!it){
    it={id:tid,t:autoT,ts:Date.now(),n:arr.length,d:today()};
    list.unshift(it);
  }else{
    if(!it.customT&&autoT)it.t=autoT;
    it.ts=Date.now();it.n=arr.length;it.d=today();
    list.sort((a,b)=>(+b.ts||0)-(+a.ts||0));
  }
  // Keep max 10 saved threads per subject to stay ultra-light on Firestore
  while(list.length>10){
    const old=list.pop();
    if(old&&old.id){
      const oldC=k+'|'+old.id;
      delete chat[oldC];
      deleteDoc(txtRef(k,cdoc(oldC))).catch(()=>{});
    }
  }
  save(k);
  const bdg=$('#ai-th-cnt');
  if(bdg){bdg.textContent=list.length;bdg.classList.toggle('hide',list.length<=1)}
};
const loadChat=c=>chat[c]?Promise.resolve():(CHP[c]=CHP[c]||getDoc(txtRef(c.split('|')[0],cdoc(c))).then(r=>{
  if(!chat[c]){let parsed=[];if(r.exists()){try{const v=JSON.parse(r.data().t||'[]');if(Array.isArray(v))parsed=v}catch(e){}}chat[c]=parsed}
  // Auto-index an existing legacy chat into the threads list if it has messages
  const parts=String(c||'').split('|'),k=parts[0],tid=parts[1]||'';
  if(chat[c].length&&subj(k)&&!aiThreads(k).some(x=>x.id===tid))touchChatThread(c,chat[c]);
}).catch(()=>{if(!chat[c])chat[c]=[]}).finally(()=>{delete CHP[c]}));
const chatJSON=c=>{let bud=350000;return JSON.stringify([...(c||[]).slice(-40)].reverse().map(x=>{if(!x.imgs)return x;const z=x.imgs.reduce((a,b)=>a+b.length,0);if(z<=bud){bud-=z;return x}const {imgs,...r}=x;return {...r,ni:imgs.length}}).reverse())};
const saveChat=c=>{
  const arr=chat[c]||[];
  if(arr.length)touchChatThread(c,arr);
  return setDoc(txtRef(c.split('|')[0],cdoc(c)),{t:chatJSON(arr)}).catch(()=>{});
};
async function updMem(k){}
const digest=k=>{const d=sd(k).know||{},v=srcOf(k);if(v==='')return'';const fl=sd(k).files,ids=(v=='all'?Object.keys(d):(d[v]?[v]:[])).filter(i=>fl.some(f=>f.id==i));return ids.length?"\n\n[Your own study digest of the student's files — use it to know what each file covers]\n"+ids.map(i=>'• '+d[i].n+': '+d[i].s).join('\n').slice(0,2200):''};
async function learnFile(k,f){
  const ctx=await getRel(k,'',5500,'',f.id);if(ctx.trim().length<40)return false;
  const r=await ask([{role:'system',content:sys(k)+" Write a study digest in Khmer, max 140 words: the file's main topics, key formulas/definitions, and the typical exam question types. Plain text, no markdown headings."},{role:'user',content:'ឯកសារ៖ '+f.name+'\n"""'+ctx+'"""'}],false,false,null,undefined,{effort:'low',deep:0,mt:900});
  if(!r)return false;const d=sd(k);(d.know=d.know||{})[f.id]={n:f.name,s:r.replace(/\s+/g,' ').slice(0,700)};await save(k);return true;
}
const LRN={};
async function learnAll(k,max,quiet){
  const d=sd(k),all=d.files.filter(f=>f.n);
  if(!all.length){if(!quiet)toast('មិនទាន់មានឯកសារក្នុងមុខវិជ្ជានេះ — សូមផ្ទុកឯកសារឡើងក្នុងផ្ទាំង «ឯកសារ» ជាមុន');return 0}
  const todo=all.filter(f=>!(d.know||{})[f.id]).slice(0,max||99);
  if(!todo.length){if(!quiet)toast('AI បានរៀនឯកសារទាំងអស់រួចហើយ ✓ ('+all.length+' ឯកសារ)');return 0}
  let n=0;const bad=[];
  for(let i=0;i<todo.length;i++){if(!quiet)prog('AI កំពុងរៀនឯកសារ '+(i+1)+'/'+todo.length+'៖ '+todo[i].name);if(await learnFile(k,todo[i]))n++;else bad.push(todo[i].name);await sleep(800)}
  if(!quiet)toast(n?'AI បានរៀនឯកសារ '+n+' ✓'+(bad.length?' · មិនបាន៖ '+bad.join(', '):''):'AI មិនទាន់អាចរៀនបាន៖ '+(ERR||'អត្ថបទឯកសារទទេ ឬអានមិនបាន'));
  if(!quiet&&view==k&&tab=='ai')ai();return n;
}
function autoLearn(k){const d=sd(k);if(LRN[k]||!d.files.some(f=>f.n&&!f.pend&&!(d.know||{})[f.id])||LRN['t'+k]>Date.now()-6e5)return;LRN[k]=1;LRN['t'+k]=Date.now();learnAll(k,2,true).finally(()=>{LRN[k]=0})}
const autoGrowCi=el=>{
  if(!el)return;
  el.style.height='auto';
  el.style.height=Math.min(120,Math.max(38,el.scrollHeight))+'px';
};
function ai(){
  const k=view,s=subj(k)||S[0],en=isEN(),cc=ck(k),c=chat[cc]||[],thCnt=aiThreads(k).length;
  if(AIK!==k){IMGS=[];ATT=null;AIK=k;AI_PLUS=false;AISRCH.open=false;AISRCH.q='';AISRCH.hits=[];AISRCH.cur=-1}
  document.body.classList.add('ai-fs');
  AI_FORCE_BOT=true;
  const styEn={ធម្មតា:'Normal',ខ្លី:'Short',លម្អិត:'Detailed'};
  const styLbl=en?(styEn[STYS[STY][0]]||STYS[STY][0]):STYS[STY][0];
  $('#main').innerHTML=`<div class="ai-shell" data-subj="${s[0]}" style="--c:${s[4]}">
    <div class="ai-top">
      <div class="ai-top-in">
        <button type="button" data-a="aiback" class="wib" title="${en?'Back':'ត្រឡប់'}" aria-label="ត្រឡប់"><i class="fa-solid fa-arrow-left"></i></button>
        <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}26;color:${s[4]};border:1px solid ${s[4]}48"><i class="fa-solid ${s[3]} text-xs"></i></div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 min-w-0">
            <b class="text-sm font-extrabold truncate">${esc(en?s[2]:s[1])}</b>
            <span class="text-[11px] font-semibold text-blue-400 shrink-0">· ${en?'AI Tutor':'គ្រូ AI'}</span>
          </div>
          <div id="aist-mini" class="flex items-center gap-1.5 text-[10.5px] text-slate-400 leading-tight mt-0.5">${aiMiniHTML()}</div>
        </div>
        ${SCI.has(k)
          ?`<button type="button" id="ai-form-btn" data-a="aiform" class="wib" title="${en?'Formulas':'រូបមន្ត'}" aria-label="${en?'Formulas':'រូបមន្ត'}"><i class="fa-solid fa-compass-drafting text-xs" style="color:${s[4]}"></i></button>`
          :`<button type="button" id="ai-form-btn" data-a="aiterms" class="wib" title="${esc(en?(k=='eng'?'Vocabulary':'Key terms'):ktm(k).n)}" aria-label="${esc(en?(k=='eng'?'Vocabulary':'Key terms'):ktm(k).n)}"><i class="fa-solid fa-key text-xs" style="color:${s[4]}"></i></button>`}
        <button type="button" data-a="aith" class="wib relative" title="${en?'Chat threads':'ប្រវត្តិជជែក'}" aria-label="ប្រវត្តិជជែក"><i class="fa-solid fa-comments text-xs"></i><span id="ai-th-cnt" class="ai-th-badge${thCnt<=1?' hide':''}">${thCnt}</span></button>
        <button type="button" id="ai-sopen" data-a="aisrch" class="wib${AISRCH.open?' !border-blue-500/60 !text-blue-400':''}${c.length?'':' hide'}" title="${en?'Search in chat':'ស្វែងរកក្នុងជជែក'}" aria-label="ស្វែងរក"><i class="fa-solid fa-magnifying-glass text-xs"></i></button>
        <button type="button" id="ai-clrbtn" data-a="clrai" class="wib${c.length?'':' hide'}" title="${en?'Clear chat':'សម្អាតការសន្ទនា'}" aria-label="សម្អាតការសន្ទនា"><i class="fa-solid fa-broom text-xs"></i></button>
      </div>
    </div>
    <div class="ai-srcbar">
      <div class="ai-srcbar-in">
        <div id="ai-helper-banner" class="${keyBanner()?'mb-1.5':'hide'}">${keyBanner()}</div>
        <div class="ai-srcrow">
          <div id="ai-src" class="flex-1 min-w-0"></div>
          <button type="button" data-a="sty" class="ai-stychip" title="${en?'Switch answer length (Normal · Short · Detailed)':'ប្តូរទម្រង់ចម្លើយ (ធម្មតា · ខ្លី · លម្អិត)'}">✍️ <span>${esc(styLbl)}</span></button>
        </div>
        <div id="ai-lp" class="hide mt-1.5"></div>
        <div id="ai-sbar" class="${AISRCH.open?'':'hide '}ai-sbar">
          <i class="fa-solid fa-magnifying-glass text-xs text-slate-400 pl-1"></i>
          <input id="ai-sq" type="search" value="${esc(AISRCH.q)}" placeholder="${en?'Search in this chat…':'ស្វែងរកក្នុងការជជែកនេះ…'}" autocomplete="off">
          <span id="ai-scnt" class="ai-scnt"></span>
          <button type="button" id="ai-sprev" data-a="aisnav" data-v="-1" class="ai-sbtn" title="${en?'Previous match':'លទ្ធផលមុន'}" disabled><i class="fa-solid fa-chevron-up text-[11px]"></i></button>
          <button type="button" id="ai-snext" data-a="aisnav" data-v="1" class="ai-sbtn" title="${en?'Next match':'លទ្ធផលបន្ទាប់'}" disabled><i class="fa-solid fa-chevron-down text-[11px]"></i></button>
          <button type="button" data-a="aisclr" class="ai-sbtn" title="${en?'Close search':'បិទ'}"><i class="fa-solid fa-xmark text-xs"></i></button>
        </div>
      </div>
    </div>
    <div class="ai-stage">
      <div id="cl" class="ai-msgs"></div>
      <button type="button" id="ai-jbot" data-a="aijbot" class="ai-jbot hide" title="${en?'Scroll to bottom':'ចុះទៅក្រោមបំផុត'}" aria-label="ចុះទៅក្រោម"><i class="fa-solid fa-arrow-down text-xs"></i></button>
    </div>
    <div class="ai-comp">
      <div class="ai-comp-in">
        <div id="ckw" class="mb-2"></div>
        ${SCI.has(k)?symRow('hide mb-2" id="symr'):''}
        <p id="pa" class="hide text-xs text-emerald-300 mb-1.5">📎 <span id="pan"></span> · <button type="button" data-a="rmat" class="underline">ដកចេញ</button></p>
        <div id="pc" class="hide mb-1.5"></div>
        <div id="ai-plus-menu" class="${AI_PLUS?'':'hide '}ai-pmenu">
          <label class="ai-pmenu-it"><i class="fa-solid fa-camera text-sky-400"></i><span>${en?'Photo':'ថតរូបលំហាត់'}</span><input id="ph" type="file" accept="image/*" multiple class="hide"></label>
          <label class="ai-pmenu-it"><i class="fa-solid fa-paperclip text-emerald-400"></i><span>${en?'File':'ភ្ជាប់ឯកសារ'}</span><input id="at" type="file" accept="image/*,.pdf,.docx,.txt,.md" multiple class="hide"></label>
          <button type="button" data-a="mic" class="ai-pmenu-it"><i class="fa-solid fa-microphone text-purple-400"></i><span>${en?'Voice':'និយាយសួរ'}</span></button>
          ${SCI.has(k)?`<button type="button" data-a="symt" class="ai-pmenu-it"><i class="fa-solid fa-square-root-variable text-amber-400"></i><span>${en?'Symbols':'និមិត្តសញ្ញា'}</span></button>`:''}
        </div>
        <div class="ai-bar">
          <button type="button" id="ai-plus-btn" data-a="aiplus" class="ai-plus-btn${AI_PLUS?' on':''}" title="${en?'Attach photo, file or voice':'ភ្ជាប់រូបភាព ឯកសារ ឬសំឡេង'}" aria-label="បន្ថែម"><i class="fa-solid fa-plus text-sm"></i></button>
          <textarea id="ci" rows="1" class="ai-ta" placeholder="${en?'Ask a question or exercise…':'វាយសំណួរ ឬលំហាត់…'}"></textarea>
          <button type="button" data-a="send" class="ai-send-btn" title="ផ្ញើ" aria-label="ផ្ញើ"><i class="fa-solid fa-paper-plane text-xs"></i></button>
        </div>
      </div>
    </div>
  </div>`;
  const cl=$('#cl');
  if(cl)cl.onscroll=updAiJbot;
  if(c.length)draw(cl,c,!!PEND[cc]&&Date.now()-PEND[cc]<3e5);
  else{
    draw(cl,[],false);
    if(!chat[cc])loadChat(cc).then(()=>{if(view==k&&tab=='ai'&&ck(k)===cc)ai()});
  }
  mountMultiSrcPicker(k,$('#ai-src'),$('#ai-lp'),srcOf(k),v=>{
    const prevCk=ck(k);SRC[k]=v;
    // Only reload chat when using legacy non-thread mode and key changed
    if(!AITH[k]&&ck(k)!==prevCk)ai();
  });autoLearn(k);
  ckUI();
  const sq=$('#ai-sq');
  if(sq){
    let sqT=0;
    sq.oninput=()=>{AISRCH.q=sq.value;clearTimeout(sqT);sqT=setTimeout(()=>applyAiSearch(true),110)};
    sq.onkeydown=e=>{
      if(e.key=='Enter'){e.preventDefault();clearTimeout(sqT);applyAiSearch(false);if(AISRCH.hits.length)jumpAiMatch(AISRCH.cur+(e.shiftKey?-1:1))}
      else if(e.key=='Escape'){e.preventDefault();clearTimeout(sqT);A.aisclr()}
    };
  }
  const ci=$('#ci');
  if(ci){
    ci.value=DRAFT[cc]||'';
    autoGrowCi(ci);
    ci.oninput=()=>{DRAFT[cc]=ci.value;autoGrowCi(ci)};
    ci.onkeydown=e=>{
      if(e.key=='Enter'&&!e.shiftKey&&!(window.matchMedia('(pointer: coarse)').matches&&window.innerWidth<768)){
        e.preventDefault();A.send();
      }
    };
  }
  pcUI();if(ATT){$('#pa').classList.remove('hide');$('#pan').textContent=ATT.name}
  $('#ph').onchange=async e=>{const fs=[...e.target.files];e.target.value='';AI_PLUS=false;$('#ai-plus-menu')?.classList.add('hide');$('#ai-plus-btn')?.classList.remove('on');if(fs.length)await addImgs(fs)};
  $('#at').onchange=async e=>{const fs=[...e.target.files];e.target.value='';AI_PLUS=false;$('#ai-plus-menu')?.classList.add('hide');$('#ai-plus-btn')?.classList.remove('on');if(!fs.length)return;const im=fs.filter(x=>x.type.startsWith('image/')),f=fs.find(x=>!x.type.startsWith('image/'));if(im.length)await addImgs(im);if(!f)return;toast('កំពុងអាន '+f.name+'…');const t=(await extract(f)).trim();if(t.length<10)return toast('មិនអាចអានឯកសារនេះបានទេ');ATT={name:f.name,t:t.slice(0,12000)};$('#pan').textContent=f.name;$('#pa').classList.remove('hide');const id=await saveDoc(view,f,t);if(id){prog('AI កំពុងសិក្សាឯកសារនេះឱ្យយល់…');await learnFile(view,{id,name:f.name})}toast('AI បានសិក្សាឯកសារនេះរួច ✓ — សួរសំណួរបាន')};
}
A.aiback=()=>{AI_PLUS=false;AISRCH.open=false;AISRCH.q='';tab=(PREV_TAB&&PREV_TAB!=='ai')?PREV_TAB:'files';render()};
A.aithm=()=>{flipTheme()};
A.aiplus=()=>{AI_PLUS=!AI_PLUS;$('#ai-plus-menu')?.classList.toggle('hide',!AI_PLUS);$('#ai-plus-btn')?.classList.toggle('on',AI_PLUS)};
A.aijbot=()=>{const el=$('#cl');if(el){el.scrollTo({top:el.scrollHeight,behavior:'smooth'});setTimeout(updAiJbot,320)}};
A.rmat=()=>{ATT=null;$('#pa').classList.add('hide')};
A.aisrch=()=>{
  AISRCH.open=!AISRCH.open;
  $('#ai-sbar')?.classList.toggle('hide',!AISRCH.open);
  $('#ai-sopen')?.classList.toggle('!border-blue-500/60',AISRCH.open);
  $('#ai-sopen')?.classList.toggle('!text-blue-400',AISRCH.open);
  if(AISRCH.open){
    const sq=$('#ai-sq');if(sq){sq.focus();sq.select()}
    if(AISRCH.q.trim())applyAiSearch(true);
  }else{
    clearAiHighlights();AISRCH.hits=[];AISRCH.cur=-1;updAiSearchUI();
  }
};
A.aisnav=d=>{if(AISRCH.hits.length)jumpAiMatch(AISRCH.cur+(+d||1))};
A.aisclr=()=>{
  AISRCH.open=false;AISRCH.q='';AISRCH.hits=[];AISRCH.cur=-1;
  const sq=$('#ai-sq');if(sq)sq.value='';
  $('#ai-sbar')?.classList.add('hide');
  $('#ai-sopen')?.classList.remove('!border-blue-500/60','!text-blue-400');
  clearAiHighlights();updAiSearchUI();
};
let _supDispTr;
function canTransitionDisplay(){
  if(_supDispTr!==undefined)return _supDispTr;
  if(!window.CSS?.supports?.('transition-behavior','allow-discrete')||!document.body)return false;
  const p=document.createElement('div');
  p.style.cssText='transition:display 1s allow-discrete !important;display:block;';
  document.body.appendChild(p);
  getComputedStyle(p).display;
  p.style.display='none';
  _supDispTr=getComputedStyle(p).display==='block';
  p.remove();
  return _supDispTr;
}
const supportsTopLayerExit=()=>!!(window.CSS?.supports?.('overlay','auto')&&canTransitionDisplay());
async function closeAiSheet(dlg){
  if(!dlg||!dlg.open||dlg.hasAttribute('data-closing'))return;
  if(!supportsTopLayerExit()){
    dlg.setAttribute('data-closing','');
    const anims=dlg.getAnimations?dlg.getAnimations({subtree:true}):[];
    if(anims.length){
      await Promise.race([Promise.allSettled(anims.map(a=>a.finished)),new Promise(r=>setTimeout(r,320))]);
    }
    if(!dlg.hasAttribute('data-closing'))return;
    dlg.removeAttribute('data-closing');
  }
  if(dlg.open)dlg.close();
}
function wireAiSheet(dlg){
  dlg.addEventListener('cancel',e=>{if(!supportsTopLayerExit()){e.preventDefault();closeAiSheet(dlg)}});
  if(!('closedBy' in HTMLDialogElement.prototype)){
    const outside=e=>{const r=dlg.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
    let pressedOutside=false;
    dlg.addEventListener('pointerdown',e=>{pressedOutside=outside(e)});
    dlg.addEventListener('pointerup',e=>{if(pressedOutside&&outside(e))closeAiSheet(dlg)});
  }
  const sheet=dlg.querySelector('.aif-sheet');
  if(!sheet)return;
  let sx=0,sy=0,dy=0,st=0,tracking=false,dragging=false,fromBody=false;
  sheet.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||window.innerWidth>640)return;
    const t=e.target;
    if(t.closest('.aif-pills,input,textarea,select'))return;
    const inHandle=!!t.closest('.aif-grab-wrap,.aif-hdr');
    const body=sheet.querySelector('.aif-body');
    const inTopBody=!inHandle&&!!body&&body.contains(t)&&body.scrollTop<=1;
    if(!inHandle&&!inTopBody)return;
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;dy=0;st=Date.now();
    tracking=true;dragging=false;fromBody=inTopBody;
  },{passive:true});
  sheet.addEventListener('touchmove',e=>{
    if(!tracking||e.touches.length!==1)return;
    const curX=e.touches[0].clientX,curY=e.touches[0].clientY;
    const diffX=curX-sx,diffY=curY-sy;
    if(!dragging){
      if(diffY<8||Math.abs(diffX)>Math.abs(diffY)){if(Math.abs(diffX)>10||diffY<-8)tracking=false;return}
      if(fromBody){const body=sheet.querySelector('.aif-body');if(body&&body.scrollTop>1){tracking=false;return}}
      dragging=true;
      sheet.style.transition='none';
    }
    dy=Math.max(0,diffY);
    sheet.style.transform=`translate3d(0,${dy}px,0)`;
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  const finishDrag=()=>{
    if(!tracking)return;
    tracking=false;
    if(!dragging)return;
    dragging=false;
    const dt=Math.max(1,Date.now()-st),vel=dy/dt;
    if(dy>95||(dy>36&&vel>0.5)){
      sheet.style.transition='transform .18s ease-out';
      sheet.style.transform='translate3d(0,105%,0)';
      setTimeout(()=>{if(dlg.open)dlg.close()},165);
    }else{
      sheet.style.transition='transform .22s var(--ease)';
      sheet.style.transform='translate3d(0,0,0)';
      setTimeout(()=>{sheet.style.transition='';sheet.style.transform=''},230);
    }
  };
  sheet.addEventListener('touchend',finishDrag,{passive:true});
  sheet.addEventListener('touchcancel',finishDrag,{passive:true});
}
function aiInsertRef(k,label,kind){
  const ci=$('#ci'),en=isEN();
  if(!ci||!label)return;
  const cur=ci.value;
  const quote=en?`"${label}"`:`«${label}»`;
  if(cur.trim()){
    ci.value=cur+(/[\s\n]$/.test(cur)?'':' ')+quote+' ';
  }else{
    ci.value=kind==='term'
      ?(en?`About ${quote}: `:`អំពី ${quote}៖ `)
      :(en?`Using formula ${quote}: `:`ប្រើរូបមន្ត ${quote}៖ `);
  }
  DRAFT[ck(k)]=ci.value;
  autoGrowCi(ci);
  ci.focus();
  try{ci.setSelectionRange(ci.value.length,ci.value.length)}catch(e){}
  toast(en?'Inserted into chat ✓':'បានដាក់ចូលប្រអប់សំណួរ ✓');
}
A.aith=()=>{
  const k=view,s=subj(k)||S[0],en=isEN();
  let m=$('#aith-m');if(m){if(m.open)m.close();m.remove()}
  m=document.createElement('dialog');
  m.id='aith-m';
  m.className='ai-sheet-dlg ai-sheet-sm';
  m.setAttribute('closedby','any');
  m.setAttribute('aria-labelledby','aith-title');
  m.innerHTML=`<div class="aif-sheet" style="--c:${s[4]}">
    <div class="aif-grab-wrap" aria-hidden="true"><div class="aif-grab"></div></div>
    <div class="aif-hdr">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}22;color:${s[4]};border:1px solid ${s[4]}48"><i class="fa-solid fa-comments text-xs"></i></div>
        <div class="min-w-0">
          <h1 id="aith-title" class="font-extrabold text-sm truncate">${en?'Chat Threads':'ប្រវត្តិជជែក'} · ${esc(en?s[2]:s[1])}</h1>
          <p id="aith-sub" class="text-[11px] text-slate-400 truncate"></p>
        </div>
      </div>
      <button type="button" data-th="close" class="wib !w-8 !h-8 shrink-0" aria-label="${en?'Close':'បិទ'}"><i class="fa-solid fa-xmark text-xs"></i></button>
    </div>
    <div class="aif-ctrl">
      <button type="button" data-th="new" class="btn w-full text-xs py-2.5"><i class="fa-solid fa-plus"></i>${en?'New Chat':'ចាប់ផ្តើមការជជែកថ្មី'}</button>
    </div>
    <div id="aith-list" class="aif-body"></div>
  </div>`;
  const paintTh=()=>{
    const list=aiThreads(k),curTid=aiActiveTid(k);
    const sub=m.querySelector('#aith-sub');
    if(sub)sub.textContent=en?`${list.length}/10 saved threads`:`រក្សាទុក ${list.length}/10 ការជជែក`;
    const box=m.querySelector('#aith-list');if(!box)return;
    box.innerHTML=list.length
      ?list.map(x=>{
        const on=x.id===curTid;
        return `<div class="ai-th-row${on?' on':''}">
          <button type="button" data-th="pick" data-tv="${esc(x.id)}" class="min-w-0 flex-1 text-left">
            <p class="text-sm font-bold truncate">${on?'● ':''}${esc(x.t||(en?'Chat':'ការជជែក'))}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">${x.n||0} ${en?'messages':'សារ'}${x.d?' · '+esc(x.d):''}</p>
          </button>
          <button type="button" data-th="ren" data-tv="${esc(x.id)}" class="ib !w-8 !h-8 text-xs text-sky-400" title="${en?'Rename':'ប្តូរឈ្មោះ'}"><i class="fa-solid fa-pen"></i></button>
          <button type="button" data-th="del" data-tv="${esc(x.id)}" class="ib !w-8 !h-8 text-xs text-red-400" title="${en?'Delete':'លុប'}"><i class="fa-solid fa-trash"></i></button>
        </div>`;
      }).join('')
      :`<p class="text-xs text-slate-400 text-center py-6">${en?'No saved threads yet — start chatting!':'មិនទាន់មានប្រវត្តិជជែកទេ — ចាប់ផ្តើមសួរសំណួរឥឡូវនេះ!'}</p>`;
  };
  m.addEventListener('click',async e=>{
    const b=e.target.closest('[data-th]');if(!b)return;
    const act=b.dataset.th,tv=b.dataset.tv??'';
    if(act=='close'){closeAiSheet(m);return}
    if(act=='new'){
      const nid='t_'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);
      AITH[k]=nid;
      chat[k+'|'+nid]=[];
      AISRCH.open=false;AISRCH.q='';AISRCH.hits=[];AISRCH.cur=-1;
      m.close();ai();$('#ci')?.focus();
      return;
    }
    if(act=='pick'){
      AITH[k]=tv;
      AISRCH.open=false;AISRCH.q='';AISRCH.hits=[];AISRCH.cur=-1;
      m.close();ai();return;
    }
    if(act=='ren'){
      const list=aiThreads(k),it=list.find(x=>x.id===tv);if(!it)return;
      const nv=prompt(en?'Rename chat thread:':'ប្តូរឈ្មោះការជជែក៖',it.t||'');
      if(nv&&nv.trim()){it.t=nv.trim().slice(0,60);it.customT=1;await save(k);paintTh()}
      return;
    }
    if(act=='del'){
      if(!confirm(en?'Delete this chat thread?':'លុបការជជែកនេះឬ?'))return;
      const d=sd(k);d.chats=aiThreads(k).filter(x=>x.id!==tv);
      const delC=tv?k+'|'+tv:k;
      delete chat[delC];delete DRAFT[delC];
      deleteDoc(txtRef(k,cdoc(delC))).catch(()=>{});
      if(aiActiveTid(k)===tv){
        AITH[k]=d.chats[0]?d.chats[0].id:'t_'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);
        if(!d.chats[0])chat[k+'|'+AITH[k]]=[];
      }
      await save(k);
      if(view==k&&tab=='ai')ai();
      paintTh();
      return;
    }
  });
  m.addEventListener('close',()=>m.remove());
  document.body.appendChild(m);
  wireAiSheet(m);
  paintTh();
  m.showModal();
};
A.aiform=()=>{
  const k=view,s=subj(k)||S[0],en=isEN();
  if(!SCI.has(k))return;
  let m=$('#aiform-m');if(m){if(m.open)m.close();m.remove()}
  const d=sd(k);
  const getAll=()=>fL(k).filter(x=>!!x.src);
  const buildSheets=()=>{
    const allForms=getAll();
    const cntOf=id=>id==='__all__'?allForms.length:id==='__star__'?allForms.filter(x=>!!x.star).length:allForms.filter(x=>(x.src||'')==id).length;
    const out=[],seen=new Set(['']);
    for(const f of (d.files||[]).filter(isFormDoc)){
      seen.add(f.id);
      out.push({id:f.id,label:fName(k,f.id),ic:'📄',n:cntOf(f.id)});
    }
    const extra=[...new Set([...Object.keys(d.fn||{}).filter(x=>x!='_gen'),...allForms.map(x=>x.src||'')])].filter(x=>x&&!seen.has(x));
    for(const id of extra){
      const mt=fMeta(k,id);
      out.push({id,label:fName(k,id),ic:mt?.from?'👥':'📚',n:cntOf(id)});
    }
    const nonEmpty=out.filter(sh=>sh.n>0);
    const starN=cntOf('__star__');
    if(starN>0)out.unshift({id:'__star__',label:en?'Starred':'សំខាន់',ic:'⭐',n:starN});
    if(nonEmpty.length>1)out.unshift({id:'__all__',label:en?'All':'ទាំងអស់',ic:'✨',n:allForms.length});
    return {sheets:out,nonEmpty,allForms,cntOf};
  };
  let st=buildSheets();
  let sel=fsel(k);
  if((!sel||st.cntOf(sel)===0)&&st.nonEmpty.length>0){
    sel=st.nonEmpty.length>1?'__all__':st.nonEmpty[0].id;
  }
  let q='';
  m=document.createElement('dialog');
  m.id='aiform-m';
  m.className='ai-sheet-dlg';
  m.setAttribute('closedby','any');
  m.setAttribute('aria-labelledby','aiform-title');
  m.innerHTML=`<div class="aif-sheet" style="--c:${s[4]}">
    <div class="aif-grab-wrap" aria-hidden="true"><div class="aif-grab"></div></div>
    <div class="aif-hdr">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}22;color:${s[4]};border:1px solid ${s[4]}48"><i class="fa-solid fa-compass-drafting text-xs"></i></div>
        <div class="min-w-0">
          <h1 id="aiform-title" class="font-extrabold text-sm truncate">${en?'Formulas':'រូបមន្ត'} · ${esc(en?s[2]:s[1])}</h1>
          <p id="aif-cnt" class="text-[11px] text-slate-400 truncate"></p>
        </div>
      </div>
      <button type="button" data-fm="close" class="wib !w-8 !h-8 shrink-0" aria-label="${en?'Close':'បិទ'}"><i class="fa-solid fa-xmark text-xs"></i></button>
    </div>
    <div class="aif-ctrl">
      <div id="aif-pills" class="aif-pills${st.sheets.length?'':' hide'}" role="tablist" aria-label="${en?'Formula sheets':'មេរៀនរូបមន្ត'}"></div>
      <div class="relative">
        <i class="fa-solid fa-magnifying-glass text-[11px] text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
        <input id="aif-q" type="search" class="inp w-full !py-2 !pl-8 !pr-8 !text-xs" placeholder="${en?'Search formulas…':'ស្វែងរករូបមន្ត…'}" autocomplete="off">
        <button type="button" id="aif-qclr" data-fm="qclr" class="hide absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-200" aria-label="${en?'Clear search':'សម្អាត'}"><i class="fa-solid fa-xmark text-[11px]"></i></button>
      </div>
    </div>
    <div id="aif-list" class="aif-body"></div>
    <div class="aif-ftr text-xs">
      <button type="button" data-fm="openTab" class="text-blue-400 hover:underline font-semibold inline-flex items-center gap-1.5"><i class="fa-solid fa-arrow-up-right-from-square text-[11px]"></i>${en?'Manage in Formulas tab':'បើកផ្ទាំងរូបមន្តពេញលេញ'}</button>
      <button type="button" data-fm="close" class="btn btn-sec !py-1.5 !px-3.5 text-xs">${en?'Close':'បិទ'}</button>
    </div>
  </div>`;
  let curItems=[];
  const paintPills=(scrollOn=true)=>{
    st=buildSheets();
    if(sel==='__star__'&&!st.sheets.some(sh=>sh.id==='__star__')){
      sel=st.nonEmpty.length>1?'__all__':(st.nonEmpty[0]?.id||fsel(k));
    }
    const box=m.querySelector('#aif-pills');if(!box)return;
    box.classList.toggle('hide',!st.sheets.length);
    box.innerHTML=st.sheets.map(sh=>{
      const on=sh.id===sel;
      return `<button type="button" role="tab" aria-selected="${on?'true':'false'}" data-fm="sheet" data-fv="${esc(sh.id)}" class="aif-pill${on?' on':''}"><span>${sh.ic}</span><span class="truncate">${esc(sh.label)}</span><span class="aif-pcnt">${sh.n}</span></button>`;
    }).join('');
    if(scrollOn)box.querySelector('.aif-pill.on')?.scrollIntoView({inline:'nearest',block:'nearest'});
  };
  const paintList=()=>{
    const base=sel==='__all__'?st.allForms:sel==='__star__'?st.allForms.filter(x=>!!x.star):(sel?st.allForms.filter(x=>(x.src||'')==sel):[]);
    const term=q.trim().toLowerCase();
    const list=term?base.filter(x=>((x.t||'')+' '+(x.b||'')).toLowerCase().includes(term)):base;
    curItems=list;
    const shObj=st.sheets.find(sh=>sh.id===sel);
    const sheetName=shObj?shObj.label:fName(k,sel);
    const cntEl=m.querySelector('#aif-cnt');
    if(cntEl){
      cntEl.textContent=term
        ?(en?`${list.length}/${base.length} matches · ${sheetName}`:`រកឃើញ ${list.length}/${base.length} · ${sheetName}`)
        :(en?`${base.length} ${base.length===1?'formula':'formulas'} · ${sheetName}`:`${base.length} ផ្នែក · ${sheetName}`);
    }
    const qClr=m.querySelector('#aif-qclr');
    if(qClr)qClr.classList.toggle('hide',!q.length);
    const listEl=m.querySelector('#aif-list');
    if(!listEl)return;
    if(!list.length){
      listEl.innerHTML=base.length
        ?`<div class="text-center py-10 space-y-2"><p class="text-2xl">🔍</p><p class="text-xs text-slate-400">${en?'No matching formulas found.':'រកមិនឃើញរូបមន្តដែលត្រូវគ្នាទេ។'}</p></div>`
        :`<div class="text-center py-10 space-y-3">
            <div class="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center" style="background:${s[4]}1e;color:${s[4]};border:1px solid ${s[4]}40"><i class="fa-solid fa-compass-drafting text-base"></i></div>
            <p class="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">${en?'No formulas in this lesson yet. Open the Formulas tab to extract them from your file.':'គ្មានរូបមន្តក្នុងមេរៀននេះទេ។ បើកផ្ទាំងរូបមន្តដើម្បីទាញរូបមន្តពីឯកសាររបស់អ្នក។'}</p>
            <button type="button" data-fm="openTab" class="btn text-xs"><i class="fa-solid fa-wand-magic-sparkles"></i>${en?'Extract in Formulas tab':'បើកផ្ទាំងរូបមន្ត'}</button>
          </div>`;
      return;
    }
    listEl.innerHTML=list.map((x,idx)=>{
      const num=en?String(idx+1):String(idx+1).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
      const srcTag=((sel==='__all__'||sel==='__star__')&&x.src)?`<span class="inline-block text-[10px] font-semibold text-slate-400 mt-0.5 truncate max-w-full">📄 ${esc(fName(k,x.src))}</span>`:'';
      return `<div class="glass-soft fcard p-3.5">
        <div class="fhead">
          <div class="flex items-start gap-2 min-w-0">
            <span class="fnum">${num}</span>
            <div class="min-w-0">
              <h2 class="font-bold text-sm fcard-t leading-snug pt-0.5 break-words">${esc(x.t)}</h2>
              ${srcTag}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-fm="star" data-fi="${idx}" class="aif-act${x.star?' star-on':''}" title="${x.star?(en?'Unstar':'ដកផ្កាយ'):(en?'Star favorite':'ដាក់ផ្កាយសំខាន់')}" aria-label="${en?'Star formula':'ដាក់ផ្កាយ'}"><i class="${x.star?'fa-solid':'fa-regular'} fa-star"></i></button>
            <button type="button" data-fm="use" data-fi="${idx}" class="aif-act" title="${en?'Insert into chat box':'ដាក់ចូលប្រអប់សំណួរ'}"><i class="fa-solid fa-plus text-[10px]"></i><span>${en?'Use':'ប្រើ'}</span></button>
            <button type="button" data-fm="ask" data-fi="${idx}" class="aif-act" title="${en?'Ask AI Tutor about this formula':'សួរគ្រូ AI អំពីរូបមន្តនេះ'}"><i class="fa-solid fa-wand-magic-sparkles"></i><span>${en?'Ask':'សួរ'}</span></button>
          </div>
        </div>
        <div class="md text-sm leading-relaxed">${md(x.b)}</div>
      </div>`;
    }).join('');
    rm(listEl);
  };
  const qEl=m.querySelector('#aif-q');
  if(qEl){
    let qT=0;
    qEl.oninput=e=>{q=e.target.value;clearTimeout(qT);qT=setTimeout(paintList,110)};
    qEl.onkeydown=e=>{if(e.key==='Escape'&&qEl.value){e.preventDefault();e.stopPropagation();clearTimeout(qT);q='';qEl.value='';paintList()}};
  }
  m.addEventListener('click',async e=>{
    const b=e.target.closest('[data-fm]');if(!b)return;
    const act=b.dataset.fm;
    if(act=='close'){closeAiSheet(m);return}
    if(act=='qclr'){q='';if(qEl){qEl.value='';qEl.focus()}paintList();return}
    if(act=='sheet'){
      sel=b.dataset.fv??'';
      if(sel!=='__all__'&&sel!=='__star__')FSEL[k]=sel;
      paintPills();paintList();
      m.querySelector('#aif-list')?.scrollTo({top:0,behavior:'smooth'});
      return;
    }
    if(act=='star'){
      const it=curItems[+b.dataset.fi];if(!it)return;
      it.star=it.star?0:1;
      await save(k);
      paintPills(false);
      if(sel==='__star__')paintList();
      else{
        b.classList.toggle('star-on',!!it.star);
        const ic=b.querySelector('i');
        if(ic){ic.classList.toggle('fa-solid',!!it.star);ic.classList.toggle('fa-regular',!it.star);if(it.star){ic.classList.remove('star-pop');void ic.offsetWidth;ic.classList.add('star-pop')}}
      }
      return;
    }
    if(act=='openTab'){
      m.close();AI_PLUS=false;AISRCH.open=false;AISRCH.q='';
      if(sel==='__star__')FSTAR_ONLY[k]=true;
      else{FSTAR_ONLY[k]=false;if(sel!=='__all__')FSEL[k]=sel}
      tab='form';render();return;
    }
    if(act=='use'){
      const it=curItems[+b.dataset.fi];if(!it)return;
      m.close();
      aiInsertRef(k,it.t,'form');
      return;
    }
    if(act=='ask'){
      const it=curItems[+b.dataset.fi];if(!it)return;
      m.close();
      const ci=$('#ci');
      if(ci&&it.t){
        ci.value=en?`Please explain this formula and give 1 worked example: ${it.t}`:`សូមពន្យល់ និងដាក់លំហាត់គំរូ ១ ព្រមទាំងដំណោះស្រាយលម្អិតអំពី៖ ${it.t}`;
        DRAFT[ck(k)]=ci.value;autoGrowCi(ci);A.send();
      }
      return;
    }
  });
  const btn=$('#ai-form-btn');
  if(btn)btn.classList.add('on');
  m.addEventListener('close',()=>{btn?.classList.remove('on');m.remove()});
  document.body.appendChild(m);
  wireAiSheet(m);
  paintPills();
  paintList();
  m.showModal();
};
A.aiterms=()=>{
  const k=view,s=subj(k)||S[0],en=isEN()||k=='eng',M=ktm(k);
  if(SCI.has(k))return;
  let m=$('#aiterms-m');if(m){if(m.open)m.close();m.remove()}
  const titleLbl=en?(k=='eng'?'Vocabulary':'Key Terms'):M.n;
  let filt='all',q='';
  m=document.createElement('dialog');
  m.id='aiterms-m';
  m.className='ai-sheet-dlg';
  m.setAttribute('closedby','any');
  m.setAttribute('aria-labelledby','aiterms-title');
  m.innerHTML=`<div class="aif-sheet" style="--c:${s[4]}">
    <div class="aif-grab-wrap" aria-hidden="true"><div class="aif-grab"></div></div>
    <div class="aif-hdr">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${s[4]}22;color:${s[4]};border:1px solid ${s[4]}48"><i class="fa-solid fa-key text-xs"></i></div>
        <div class="min-w-0">
          <h1 id="aiterms-title" class="font-extrabold text-sm truncate">${esc(titleLbl)} · ${esc(en?s[2]:s[1])}</h1>
          <p id="ait-cnt" class="text-[11px] text-slate-400 truncate"></p>
        </div>
      </div>
      <button type="button" data-tm="close" class="wib !w-8 !h-8 shrink-0" aria-label="${en?'Close':'បិទ'}"><i class="fa-solid fa-xmark text-xs"></i></button>
    </div>
    <div class="aif-ctrl">
      <div id="ait-pills" class="aif-pills" role="tablist" aria-label="${en?'Filter terms':'ច្រោះពាក្យគន្លឹះ'}"></div>
      <div class="relative">
        <i class="fa-solid fa-magnifying-glass text-[11px] text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
        <input id="ait-q" type="search" class="inp w-full !py-2 !pl-8 !pr-8 !text-xs" placeholder="${en?'Search key terms…':'ស្វែងរកពាក្យគន្លឹះ…'}" autocomplete="off">
        <button type="button" id="ait-qclr" data-tm="qclr" class="hide absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-200" aria-label="${en?'Clear search':'សម្អាត'}"><i class="fa-solid fa-xmark text-[11px]"></i></button>
      </div>
    </div>
    <div id="ait-list" class="aif-body"></div>
    <div class="aif-ftr text-xs">
      <button type="button" data-tm="openTab" class="text-blue-400 hover:underline font-semibold inline-flex items-center gap-1.5"><i class="fa-solid fa-arrow-up-right-from-square text-[11px]"></i>${en?`Manage in ${titleLbl} tab`:`បើកផ្ទាំង${M.n}ពេញលេញ`}</button>
      <button type="button" data-tm="close" class="btn btn-sec !py-1.5 !px-3.5 text-xs">${en?'Close':'បិទ'}</button>
    </div>
  </div>`;
  let curItems=[];
  const paintPills=()=>{
    const L=ktList(k),knownN=L.filter(x=>x.k).length,newN=L.length-knownN;
    const pills=[
      {id:'all',ic:'✨',label:en?'All':'ទាំងអស់',n:L.length},
      {id:'new',ic:'⬜',label:en?'Not yet':'មិនទាន់ចាំ',n:newN},
      {id:'known',ic:'✅',label:en?'Learned':'ចាំហើយ',n:knownN}
    ];
    const box=m.querySelector('#ait-pills');if(!box)return;
    box.innerHTML=pills.map(p=>{
      const on=p.id===filt;
      return `<button type="button" role="tab" aria-selected="${on?'true':'false'}" data-tm="filt" data-tv="${p.id}" class="aif-pill${on?' on':''}"><span>${p.ic}</span><span>${esc(p.label)}</span><span class="aif-pcnt">${p.n}</span></button>`;
    }).join('');
  };
  const paintList=()=>{
    const L=ktList(k);
    const base=(filt==='all'?L:filt==='new'?L.filter(x=>!x.k):L.filter(x=>!!x.k)).slice().reverse();
    const term=q.trim().toLowerCase();
    const list=term?base.filter(x=>((x.w||'')+' '+(x.m||'')).toLowerCase().includes(term)):base;
    curItems=list;
    const knownN=L.filter(x=>x.k).length;
    const cntEl=m.querySelector('#ait-cnt');
    if(cntEl){
      cntEl.textContent=term
        ?(en?`${list.length}/${base.length} matches`:`រកឃើញ ${list.length}/${base.length}`)
        :(en?`${L.length} items · ${knownN} learned`:`សរុប ${L.length} · ចាំហើយ ${knownN}`);
    }
    const qClr=m.querySelector('#ait-qclr');
    if(qClr)qClr.classList.toggle('hide',!q.length);
    const listEl=m.querySelector('#ait-list');if(!listEl)return;
    if(!list.length){
      listEl.innerHTML=L.length
        ?`<div class="text-center py-10 space-y-2"><p class="text-2xl">🔍</p><p class="text-xs text-slate-400">${en?'No matching items found.':'រកមិនឃើញទេ។'}</p></div>`
        :`<div class="text-center py-10 space-y-3">
            <div class="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center" style="background:${s[4]}1e;color:${s[4]};border:1px solid ${s[4]}40"><i class="fa-solid fa-key text-base"></i></div>
            <p class="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">${en?`No ${titleLbl.toLowerCase()} yet. Open the ${titleLbl} tab to add them or pull them from your files with AI.`:`មិនទាន់មាន${M.n}ទេ។ បើកផ្ទាំង${M.n}ដើម្បីបន្ថែម ឬឱ្យ AI ស្រង់ពីឯកសាររបស់អ្នក។`}</p>
            <button type="button" data-tm="openTab" class="btn text-xs"><i class="fa-solid fa-wand-magic-sparkles"></i>${en?`Open ${titleLbl} tab`:`បើកផ្ទាំង${M.n}`}</button>
          </div>`;
      return;
    }
    listEl.innerHTML=list.slice(0,250).map((x,idx)=>`<div class="glass-soft fcard p-3.5">
      <div class="fhead">
        <div class="flex items-start gap-2 min-w-0">
          <button type="button" data-tm="known" data-ti="${idx}" class="shrink-0 text-base leading-none mt-0.5" title="${en?'Toggle learned':'ចាំហើយ / មិនទាន់ចាំ'}" aria-label="${en?'Toggle learned':'ចាំហើយ'}">${x.k?'✅':'⬜'}</button>
          <h2 class="font-bold text-sm fcard-t leading-snug break-words min-w-0">${esc(x.w)}</h2>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-tm="use" data-ti="${idx}" class="aif-act" title="${en?'Insert into chat box':'ដាក់ចូលប្រអប់សំណួរ'}"><i class="fa-solid fa-plus text-[10px]"></i><span>${en?'Use':'ប្រើ'}</span></button>
          <button type="button" data-tm="ask" data-ti="${idx}" class="aif-act" title="${en?'Ask AI Tutor to explain':'សួរគ្រូ AI ឱ្យពន្យល់'}"><i class="fa-solid fa-wand-magic-sparkles"></i><span>${en?'Ask':'សួរ'}</span></button>
        </div>
      </div>
      <p class="text-sm leading-relaxed whitespace-pre-wrap break-words opacity-90">${esc(x.m)}</p>
    </div>`).join('');
  };
  const qEl=m.querySelector('#ait-q');
  if(qEl){
    let qT=0;
    qEl.oninput=e=>{q=e.target.value;clearTimeout(qT);qT=setTimeout(paintList,110)};
    qEl.onkeydown=e=>{if(e.key==='Escape'&&qEl.value){e.preventDefault();e.stopPropagation();clearTimeout(qT);q='';qEl.value='';paintList()}};
  }
  m.addEventListener('click',async e=>{
    const b=e.target.closest('[data-tm]');if(!b)return;
    const act=b.dataset.tm;
    if(act=='close'){closeAiSheet(m);return}
    if(act=='qclr'){q='';if(qEl){qEl.value='';qEl.focus()}paintList();return}
    if(act=='filt'){filt=b.dataset.tv||'all';paintPills();paintList();m.querySelector('#ait-list')?.scrollTo({top:0,behavior:'smooth'});return}
    if(act=='openTab'){m.close();AI_PLUS=false;AISRCH.open=false;AISRCH.q='';tab='terms';render();return}
    if(act=='known'){
      const it=curItems[+b.dataset.ti];if(!it)return;
      it.k=it.k?0:1;
      await save(k);
      paintPills();paintList();
      return;
    }
    if(act=='use'){
      const it=curItems[+b.dataset.ti];if(!it)return;
      m.close();
      aiInsertRef(k,it.w,'term');
      return;
    }
    if(act=='ask'){
      const it=curItems[+b.dataset.ti];if(!it)return;
      m.close();
      const ci=$('#ci');
      if(ci&&it.w){
        ci.value=en?`Please explain "${it.w}" clearly with a short example.`:`សូមពន្យល់ «${it.w}» ឱ្យបានច្បាស់លាស់ ព្រមទាំងលើកឧទាហរណ៍ខ្លីមួយ។`;
        DRAFT[ck(k)]=ci.value;autoGrowCi(ci);A.send();
      }
      return;
    }
  });
  const btn=$('#ai-form-btn');
  if(btn)btn.classList.add('on');
  m.addEventListener('close',()=>{btn?.classList.remove('on');m.remove()});
  document.body.appendChild(m);
  wireAiSheet(m);
  paintPills();
  paintList();
  m.showModal();
};
A.hint=()=>{HINT=!HINT;toast(HINT?'🪜 គ្រូ AI នឹងផ្តល់ជំនួយម្តងបន្តិចៗ — ចុច «ចម្លើយពេញ» ពេលចង់បានដំណោះស្រាយ':'បិទជំនួយបន្តិចម្តងៗ — គ្រូ AI នឹងឆ្លើយពេញលេញ');ai()};
A.hmore=()=>{$('#ci').value=TT('សូមជំនួយបន្ថែមមួយកម្រិតទៀត','One more hint, please');A.send()};
A.hfull=async()=>{HFULL=1;$('#ci').value=TT('ចម្លើយពេញ — សូមបង្ហាញដំណោះស្រាយពេញលេញនៃលំហាត់ខាងលើ។','Full answer: please show the complete solution of the exercise above.');try{await A.send()}finally{HFULL=0}};

A.sty=()=>{
  STY=(STY+1)%STYS.length;
  const en=isEN(),styEn={ធម្មតា:'Normal',ខ្លី:'Short',លម្អិត:'Detailed'};
  const lbl=en?(styEn[STYS[STY][0]]||STYS[STY][0]):STYS[STY][0];
  const sp=document.querySelector('.ai-stychip span');if(sp)sp.textContent=lbl;
  toast((en?'Answer: ':'ចម្លើយ៖ ')+lbl);
};
A.strict=()=>{STRICT=!STRICT;toast(STRICT?'AI នឹងឆ្លើយតាមតែឯកសារ និងរូបថតរបស់អ្នក':'AI ប្រើឯកសារជាមុន ហើយបំពេញដោយចំណេះដឹងរបស់វា');ai()};
A.memv=()=>{const d=sd(view),m=(d.mem||'')+((d.recent||[]).length?'\n\nសំណួរថ្មីៗ៖\n• '+d.recent.slice(-5).join('\n• '):'');if(!m.trim())return toast('AI មិនទាន់ចងចាំអ្វីទេ — សួរសំណួរមួយសិន');if(confirm('AI '+subj(view)[1]+' ចងចាំ៖\n\n'+m+'\n\nលុបការចងចាំនេះ?')){d.mem='';d.recent=[];save(view);toast('បានលុបការចងចាំ ✓')}};
A.clrai=()=>{
  const k=view,c=ck(k),tid=aiActiveTid(k);
  chat[c]=[];
  const d=sd(k);if(Array.isArray(d.chats))d.chats=d.chats.filter(x=>x.id!==tid);
  saveChat(c);save(k);
  AISRCH.open=false;AISRCH.q='';AISRCH.hits=[];AISRCH.cur=-1;
  ai();
};
function pcUI(){const e=$('#pc');if(!e)return;if(!IMGS.length){e.classList.add('hide');e.innerHTML='';return}e.classList.remove('hide');e.innerHTML=`<div class="flex flex-wrap items-center gap-2">${IMGS.map((x,i)=>`<div class="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-600/60"><img src="${x.t}" alt="" class="w-full h-full object-cover"><button data-a="rmph" data-v="${i}" class="absolute top-0 right-0 w-5 h-5 text-[11px] leading-none bg-black/70 text-white rounded-bl-md" aria-label="ដកចេញ">✕</button></div>`).join('')}<span class="text-xs text-emerald-300">📷 ${IMGS.length}/${MAXIMG}</span></div>`}
async function addImgs(fs){const room=MAXIMG-IMGS.length;if(fs.length>room)toast('ដាក់រូបបានអតិបរមា '+MAXIMG+' សន្លឹកក្នុងមួយសារ');let bad=0;for(const f of fs.slice(0,Math.max(0,room))){const u=await shrink(f,1400,.84,true),t=u&&await shrink(f,360,.65);if(u&&t)IMGS.push({u,t,s:0});else bad++}if(bad)toast('មិនអាចអានរូប '+bad+' សន្លឹកបានទេ');pcUI()}
A.rmph=i=>{IMGS.splice(+i,1);pcUI()};
A.cimg=v=>{const [i,j]=v.split('|'),m=(chat[ck(view)]||[])[+i];if(!m?.imgs?.length)return;const L=MEMIMG[m.mid]||m.imgs;fvOpen('រូបភាពក្នុងសារ · '+L.length+' រូប',L.map((u,n)=>`<div class="mb-5" id="ci${n}" style="scroll-margin-top:64px"><div class="flex items-center gap-1 mb-1.5 text-xs text-slate-400"><span class="flex-1">រូបទី ${n+1}/${L.length}</span><a href="${u}" download="រូបភាព-${n+1}.jpg" class="text-blue-300 px-2 py-1" title="ទាញយក"><i class="fa-solid fa-download"></i></a></div><img src="${u}" alt="" class="w-full rounded-xl bg-slate-800/50"></div>`).join(''),false);if(+j>0)$('#ci'+j)?.scrollIntoView({block:'start'})};
A.cpmsg=i=>{const t=cleanAI(chat[ck(view)]?.[i]?.content||'');navigator.clipboard?.writeText(t).then(()=>toast('បានចម្លងចម្លើយ ✓'))};
A.pdfmsg=i=>{const t=MSGT(i);if(!t)return;printDoc(subj(view)[1]+' · '+msgTitle(t).replace(/^💬\s*/,''),'<div class="md">'+md(t)+'</div>')};
function aivPrintNow(docTitle){
  const prevTitle=document.title;
  document.title=docTitle||'NGS-HUB';
  document.body.classList.add('aiv-print');
  let cleaned=false;
  const cleanup=()=>{
    if(cleaned)return;
    cleaned=true;
    document.body.classList.remove('aiv-print');
    document.title=prevTitle;
    window.removeEventListener('afterprint',cleanup);
  };
  window.addEventListener('afterprint',cleanup);
  setTimeout(()=>{
    try{window.print()}catch(e){cleanup()}
    // Fallback for mobile browsers that do not fire afterprint reliably
    setTimeout(cleanup,1500);
  },60);
}
function polishAivSheet(mdRoot){
  if(!mdRoot)return;
  // 1) Wrap data tables cleanly & detect compact key-value first column (e.g. ទីកន្លែង / នាទី) so it never squishes
  mdRoot.querySelectorAll('table:not(.vt-tbl)').forEach(tb=>{
    if(!tb.parentElement?.classList.contains('aiv-twrap')){
      const w=document.createElement('div');w.className='aiv-twrap';
      tb.parentNode.insertBefore(w,tb);w.appendChild(tb);
    }
    const rows=[...tb.querySelectorAll('tbody tr')];
    if(rows.length>=2){
      const firstCells=rows.map(r=>r.children[0]).filter(Boolean);
      const allShort=firstCells.length===rows.length&&firstCells.every(c=>(c.textContent||'').trim().length<=26);
      const colCnt=rows[0]?.children.length||0;
      if(allShort&&colCnt>=2&&colCnt<=4)tb.classList.add('aiv-tbl-kv');
    }
  });
  // 2) Upgrade standalone numbered paragraphs or headings (e.g. "<p>១.</p>", "<h3>២៦.</h3>") into crisp numbered badge headers!
  const NUM_ONLY=/^([០-៩0-9]{1,2})\s*[.)៖:]?$/;
  [...mdRoot.children].forEach(el=>{
    if(!/^(?:P|H2|H3|H4)$/.test(el.tagName))return;
    const txt=(el.textContent||'').trim();
    const nm=txt.match(NUM_ONLY);
    if(!nm)return;
    const numStr=nm[1],nxt=el.nextElementSibling;
    // If immediately followed by a 1-item <ul> whose bold heading wraps a nested <ul> (like Q6 in Biology!), merge into 1 clean titled header!
    if(nxt&&nxt.tagName==='UL'&&nxt.children.length===1){
      const li=nxt.children[0],subUl=[...li.children].find(ch=>ch.tagName==='UL'||ch.tagName==='OL');
      if(subUl){
        const leadParts=[];
        for(const nd of [...li.childNodes]){
          if(nd===subUl)break;
          leadParts.push(nd);
        }
        const leadText=leadParts.map(n=>n.textContent||'').join('').trim().replace(/[:：៖]+$/,'').trim();
        if(leadText&&leadText.length<=120){
          const hd=document.createElement('div');hd.className='aiv-qnum';
          hd.innerHTML=`<span class="aiv-qbadge">${esc(numStr)}</span><span class="aiv-qtitle">${esc(leadText)}</span><span class="aiv-qline"></span>`;
          el.replaceWith(hd);
          nxt.replaceWith(subUl);
          return;
        }
      }
    }
    const hd=document.createElement('div');hd.className='aiv-qnum';
    hd.innerHTML=`<span class="aiv-qbadge">${esc(numStr)}</span><span class="aiv-qline"></span>`;
    el.replaceWith(hd);
  });
  // 3) Polish <ul> lists: upgrade parent sub-heading items (ក. ..., ខ. ... with nested lists) & turn numbered items (• ១. ក. ...) into dot-free step cards!
  const STEP_RE=/^(?:[០-៩0-9]{1,2}\s*[.)]\s*(?:[កខគឃងចឆជឈញa-d]\s*[.)]\s*)?|[កខគឃងចឆជឈញ]\s*[.)]\s+)/i;
  mdRoot.querySelectorAll('ul').forEach(ul=>{
    let cleanCount=0;
    const lis=[...ul.children].filter(ch=>ch.tagName==='LI');
    lis.forEach(li=>{
      const subList=[...li.children].find(ch=>ch.tagName==='UL'||ch.tagName==='OL');
      const firstEl=li.firstElementChild;
      const directBold=(firstEl?.tagName==='STRONG'||firstEl?.tagName==='B')?firstEl:(firstEl?.tagName==='P'&&(firstEl.firstElementChild?.tagName==='STRONG'||firstEl.firstElementChild?.tagName==='B')&&firstEl.childNodes.length<=2?firstEl.firstElementChild:null);
      if(subList&&directBold){
        // Parent section item (e.g. "• ក. ការពន្យល់ពាក្យ៖" followed by sub-bullets) -> clean tinted sub-header bar with NO bullet dot!
        const bar=document.createElement('div');bar.className='aiv-sh-bar';
        bar.innerHTML=directBold.innerHTML;
        if(directBold.parentElement===firstEl&&firstEl.tagName==='P'&&firstEl.textContent.trim()===directBold.textContent.trim()){
          firstEl.replaceWith(bar);
        }else{
          directBold.replaceWith(bar);
        }
        li.classList.add('aiv-subhead');
        cleanCount++;
        return;
      }
      const liTxt=(li.textContent||'').trim();
      if(STEP_RE.test(liTxt)){
        // Already manually numbered/lettered (e.g. "១. ក. ដំណាក់ដំបូង៖ ...") -> remove ugly duplicate bullet dot & style as a clean card!
        li.classList.add('aiv-step');
        if(liTxt.length>320)li.classList.add('aiv-step-long');
        cleanCount++;
      }else if(directBold&&liTxt.length>15){
        // Bold term definition bullet (e.g. "• កូដុង៖ ...") -> tint term label cleanly
        li.classList.add('aiv-term');
      }
    });
    if(lis.length&&cleanCount===lis.length)ul.classList.add('aiv-clean-list');
  });
  // 3b) Style `បម្រាប់៖ ...` (or inline `៣០. បម្រាប់៖ ...`) into a crisp Given-Data strip right under the exercise number!
  const NUM_GIVEN_RE=/^([០-៩0-9]{1,2})\s*[.)៖:\-–—]?\s*(បម្រាប់)\s*[:：៖]?\s*([\s\S]*)$/;
  const GIVEN_RE=/^(?:📋\s*)?(បម្រាប់)\s*[:：៖]\s*([\s\S]*)$/;
  [...mdRoot.children].forEach(el=>{
    if(!el.parentNode||!/^(?:P|H2|H3|H4)$/.test(el.tagName))return;
    const tx=(el.textContent||'').trim();
    const mNG=tx.match(NUM_GIVEN_RE);
    if(mNG){
      const numStr=mNG[1];
      const restHtml=el.innerHTML.replace(/^\s*(?:<(?:strong|b)>)?\s*[០-៩0-9]{1,2}\s*[.)៖:\-–—]?\s*(?:<\/(?:strong|b)>)?\s*(?:<(?:strong|b)>)?\s*បម្រាប់\s*[:：៖]?\s*(?:<\/(?:strong|b)>)?\s*/i,'').trim();
      const frag=document.createDocumentFragment();
      const hd=document.createElement('div');hd.className='aiv-qnum';
      hd.innerHTML=`<span class="aiv-qbadge">${esc(numStr)}</span><span class="aiv-qline"></span>`;
      frag.appendChild(hd);
      if(restHtml){
        const gv=document.createElement('div');gv.className='aiv-given';
        gv.innerHTML=`<span class="aiv-given-tag"><i class="fa-solid fa-clipboard-list"></i>បម្រាប់</span><span class="aiv-given-body">${restHtml}</span>`;
        frag.appendChild(gv);
      }
      el.replaceWith(frag);
      return;
    }
    const mG=tx.match(GIVEN_RE);
    if(mG){
      const restHtml=el.innerHTML.replace(/^\s*(?:<(?:strong|b)>)?\s*(?:📋\s*)?បម្រាប់\s*[:：៖]?\s*(?:<\/(?:strong|b)>)?\s*(?:<br\s*\/?>\s*)?/i,'').trim();
      if(restHtml){
        const gv=document.createElement('div');gv.className='aiv-given';
        gv.innerHTML=`<span class="aiv-given-tag"><i class="fa-solid fa-clipboard-list"></i>បម្រាប់</span><span class="aiv-given-body">${restHtml}</span>`;
        el.replaceWith(gv);
      }
    }
  });
  // 4) Bulletproof Conclusion Box for ALL forms of "ដូចនេះ", "ដូច្នេះ", "សន្និដ្ឋាន", "ចម្លើយចុងក្រោយ"
  const CONCL_ONLY=/^(?:[⇒→✓✔👉•·\-]\s*)*(ដូចនេះ|ដូច្នេះ|សន្និដ្ឋាន|ចម្លើយចុងក្រោយ)\s*[:：៖,]?\s*$/;
  const CONCL_START=/^(?:[⇒→✓✔👉•·\-]\s*)*(ដូចនេះ|ដូច្នេះ|សន្និដ្ឋាន|ចម្លើយចុងក្រោយ)(?!ហើយ)/;
  const CONCL_STRIP_HTML=/^\s*(?:<(?:strong|b)>)?\s*(?:[⇒→✓✔👉•·\-]\s*)*(?:ដូចនេះ|ដូច្នេះ|សន្និដ្ឋាន|ចម្លើយចុងក្រោយ)\s*[:：៖,]?\s*(?:<\/(?:strong|b)>)?\s*(?:[:：៖,]\s*)?(?:<br\s*\/?>\s*)?/i;
  const CONCL_BR_SPLIT=/<br\s*\/?>\s*(?=(?:<(?:strong|b)>)?\s*(?:[⇒→✓✔👉]\s*)?(?:ដូចនេះ|ដូច្នេះ|សន្និដ្ឋាន|ចម្លើយចុងក្រោយ)(?!ហើយ))/i;
  // 4a) Split any <p> where ដូចនេះ sits after a <br> inside the same paragraph
  [...mdRoot.querySelectorAll('p')].forEach(p=>{
    if(p.closest('.aiv-concl,blockquote'))return;
    const h=p.innerHTML;
    const m=h.match(CONCL_BR_SPLIT);
    if(!m||m.index===0)return;
    const before=h.slice(0,m.index).trim(),after=h.slice(m.index+m[0].length).trim();
    if(!before||!after)return;
    p.innerHTML=before;
    const p2=document.createElement('p');p2.innerHTML=after;
    p.insertAdjacentElement('afterend',p2);
  });
  const isResSib=el=>{
    if(!el)return false;
    if(el.tagName==='UL'||el.tagName==='OL')return true;
    if(el.tagName==='P'){
      const tx=(el.textContent||'').trim();
      if(!tx)return false;
      if(/^(?:ដោយ|តាម|ជំនួស|ឧទាហរណ៍|សំណួរ|លំហាត់|បម្រាប់|[កខគឃង]\.\s|[០-៩0-9]{1,2}\.\s)/.test(tx))return false;
      if(/^\$\$|^\\\[/.test(tx)||el.querySelector('.katex-display'))return true;
      if(tx.length<=280)return true;
    }
    return false;
  };
  const makeConclBox=lbl=>{
    const box=document.createElement('div');box.className='aiv-concl';
    box.innerHTML=`<div class="aiv-concl-hd"><i class="fa-solid fa-circle-check"></i><span>${esc(lbl)}</span></div><div class="aiv-concl-body"></div>`;
    return box;
  };
  // 4b) Wrap top-level <p> / <h3> / <h4> conclusions + any trailing result list/formulas
  const kids=[...mdRoot.children];
  for(let idx=0;idx<kids.length;idx++){
    const el=kids[idx];
    if(!el.parentNode||!/^(?:P|H3|H4)$/.test(el.tagName)||el.closest('.aiv-concl,blockquote'))continue;
    const rawTxt=(el.textContent||'').trim();
    const mOnly=rawTxt.match(CONCL_ONLY);
    const mStart=!mOnly?rawTxt.match(CONCL_START):null;
    if(!mOnly&&!mStart)continue;
    const lbl=(mOnly?mOnly[1]:mStart[1]);
    if(mOnly){
      const grab=[];
      let nx=el.nextElementSibling;
      while(nx&&isResSib(nx)&&grab.length<4){
        grab.push(nx);
        if(nx.tagName==='UL'||nx.tagName==='OL')break;
        nx=nx.nextElementSibling;
      }
      if(!grab.length)continue;
      const box=makeConclBox(lbl),bd=box.querySelector('.aiv-concl-body');
      el.replaceWith(box);
      grab.forEach(g=>bd.appendChild(g));
    }else if(mStart){
      const hasMath=/[$=]|<br>|\d|[០-៩]/i.test(el.innerHTML);
      const nx=el.nextElementSibling;
      const pullNx=nx&&(nx.tagName==='UL'||nx.tagName==='OL'||(nx.tagName==='P'&&/^\$\$|^\\\[/.test((nx.textContent||'').trim())));
      if(rawTxt.length>420&&!hasMath&&!pullNx)continue;
      const box=makeConclBox(lbl),bd=box.querySelector('.aiv-concl-body');
      const cleanedHtml=el.innerHTML.replace(CONCL_STRIP_HTML,'').trim();
      el.replaceWith(box);
      if(cleanedHtml){
        const p2=document.createElement('p');p2.innerHTML=cleanedHtml;bd.appendChild(p2);
      }
      if(pullNx)bd.appendChild(nx);
    }
  }
  // 4c) Also box any <li> starting with ដូចនេះ / ដូច្នេះ / សន្និដ្ឋាន (when AI puts the conclusion inside a bullet item!)
  [...mdRoot.querySelectorAll('li')].forEach(li=>{
    if(!li.parentNode||li.closest('.aiv-concl,blockquote'))return;
    const rawTxt=(li.textContent||'').trim();
    const mOnly=rawTxt.match(CONCL_ONLY),mStart=!mOnly?rawTxt.match(CONCL_START):null;
    if(!mOnly&&!mStart)return;
    const lbl=(mOnly?mOnly[1]:mStart[1]);
    const box=makeConclBox(lbl),bd=box.querySelector('.aiv-concl-body');
    const firstP=li.firstElementChild?.tagName==='P'?li.firstElementChild:null;
    if(firstP){
      const ch=firstP.innerHTML.replace(CONCL_STRIP_HTML,'').trim();
      if(ch)firstP.innerHTML=ch;else firstP.remove();
      while(li.firstChild)bd.appendChild(li.firstChild);
    }else{
      const sub=li.querySelector(':scope > ul, :scope > ol');
      if(sub)sub.remove();
      const ch=li.innerHTML.replace(CONCL_STRIP_HTML,'').trim();
      li.innerHTML='';
      if(ch){const p2=document.createElement('p');p2.innerHTML=ch;bd.appendChild(p2)}
      if(sub)bd.appendChild(sub);
    }
    if(bd.childNodes.length){
      li.classList.add('aiv-concl-li');
      li.classList.remove('aiv-step','aiv-term','aiv-subhead');
      li.appendChild(box);
    }
  });
}
function openAivDoc({k=view,title='',sub='',badge='',promptText='',heroEq='',heroTag='',bodyMd='',copyText='',autoPrint=false}){
  const en=isEN(),sj=subj(k)||S[0];
  const docKm=k!=='eng'&&(/[\u1780-\u17FF]/.test(String(bodyMd||'')+String(title||''))||!en);
  const sjLbl=docKm?sj[1]:sj[2];
  let curTitle=String(title||'').replace(/[:：៖]+$/,'').trim()||(docKm?`ចម្លើយ និងការពន្យល់ · ${sj[1]}`:'Document');
  let fullTitle=curTitle.includes(sjLbl)?curTitle:(sjLbl+' · '+curTitle);
  const metaHtml=sub
    ?`<span>${esc(sub)}</span>`
    :(docKm
      ?`<span class="aiv-meta-chip">👤 រៀបរៀងដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍</span>${CLS()?`<span class="aiv-meta-chip">🎓 ថ្នាក់ ${esc(CLS())}</span>`:''}<span class="aiv-meta-chip">📚 NGS-HUB</span>`
      :`${ME.profile?.name?`<span class="aiv-meta-chip">👤 ${esc(ME.profile.name)}</span>`:''}${CLS()?`<span class="aiv-meta-chip">🎓 ${esc(CLS())}</span>`:''}<span class="aiv-meta-chip">📚 NGS-HUB</span>`);
  let o=$('#aiv');if(o)o.remove();
  o=document.createElement('div');o.id='aiv';o.dataset.subj=sj[0];o.className='fixed inset-0 flex flex-col';o.style.zIndex='72';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  const prBox=promptText?`<div class="aiv-prompt"><div class="aiv-prompt-lbl">📌 ប្រធានតែងសេចក្តី</div><div class="aiv-prompt-txt">${esc(promptText)}</div></div>`:'';
  const badgeHtml=badge?`<div class="aiv-score">🏆 ${esc(badge)}</div>`:'';
  const hdHtml=heroTag
    ?`<header class="aiv-hero">
        <div class="aiv-hero-top"><span>📐 ${esc(heroTag)}</span></div>
        <h1 data-aiv-h1 data-av="ren" title="ចុចដើម្បីកែចំណងជើង">${esc(curTitle)}</h1>
        ${heroEq?`<div class="aiv-hero-eq">${heroEq}</div>`:''}
        <div class="aiv-hero-meta">
          <span class="aiv-pill">👤 រៀបរៀងដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍</span>
          ${CLS()?`<span class="aiv-pill">🎓 ថ្នាក់ ${esc(CLS())}</span>`:''}
        </div>
      </header>`
    :`<header class="aiv-hd">
        <div class="aiv-eyebrow"><i class="fa-solid ${sj[3]}"></i><span>${esc(sjLbl)}${docKm?' · ថ្នាក់ទី១២':' · Grade 12'}</span></div>
        <h1 data-aiv-h1 data-av="ren" title="ចុចដើម្បីកែចំណងជើង">${esc(curTitle)}</h1>
        <div class="aiv-sub">${metaHtml}</div>
        ${badgeHtml}
      </header>`;
  o.innerHTML=`<div class="wtop">
    <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${sj[4]}26;color:${sj[4]};border:1px solid ${sj[4]}48"><i class="fa-solid ${sj[3]} text-xs"></i></div>
    <div class="min-w-0 flex-1"><b data-aiv-top class="block text-sm truncate">${esc(curTitle)}</b><span class="text-[11px] text-slate-400 block truncate">${esc(sjLbl)} · ${en?'A4 Preview':'ទម្រង់ A4 · PDF'}</span></div>
    <button data-av="ren" class="wib" title="${en?'Edit title':'កែចំណងជើង'}" aria-label="កែចំណងជើង"><i class="fa-solid fa-pen text-xs"></i></button>
    <button data-av="cp" class="wib" title="${en?'Copy':'ចម្លង'}" aria-label="ចម្លង"><i class="fa-solid fa-copy text-xs"></i></button>
    <button data-av="pdf" class="btn aiv-pdfbtn text-xs py-1.5 px-3 whitespace-nowrap" style="min-height:36px"><i class="fa-solid fa-print"></i>${en?'Save PDF':'រក្សាទុក PDF'}</button>
    <button data-av="x" class="wib" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button>
  </div>
  <div class="aiv-scroll">
    <article class="aiv-sheet">
      ${hdHtml}
      ${prBox}
      <div class="md">${md(bodyMd)}</div>
      <footer class="aiv-ft"><span>📚 <b>NGS-HUB</b></span><span>·</span><span>រៀបរៀងដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍</span><span>·</span><b>${esc(sjLbl)}</b></footer>
    </article>
  </div>`;
  o.onclick=e=>{
    const b=e.target.closest('[data-av]');if(!b)return;
    const act=b.dataset.av;
    if(act=='x')o.remove();
    else if(act=='ren'){
      const nv=prompt(en?'Edit document title:':'កែចំណងជើងឯកសារ៖',curTitle);
      if(nv&&nv.trim()){
        curTitle=nv.trim().slice(0,110);
        fullTitle=curTitle.includes(sjLbl)?curTitle:(sjLbl+' · '+curTitle);
        const h1=o.querySelector('[data-aiv-h1]'),tp=o.querySelector('[data-aiv-top]');
        if(h1)h1.textContent=curTitle;
        if(tp)tp.textContent=curTitle;
      }
    }
    else if(act=='cp')navigator.clipboard?.writeText(copyText||bodyMd).then(()=>toast('បានចម្លងអត្ថបទ ✓'));
    else if(act=='pdf')aivPrintNow(fullTitle);
  };
  document.body.appendChild(o);
  polishAivSheet(o.querySelector('.aiv-sheet .md'));
  rm(o);
  if(autoPrint)setTimeout(()=>aivPrintNow(fullTitle),180);
}
const stripChatGreeting=t=>{
  // Remove conversational greeting lead-in (e.g. "សួស្តី សារ៉ែន...! នេះគឺជាដំណោះស្រាយ...") & stray top divider from A4 Document Preview
  const s=String(t||'').trimStart();
  const m=s.match(/^(?:សួស្តី|ជម្រាបសួរ|បាទ|ចាស|hello|hi\b)[^\n]{0,180}(?:\r?\n)+(?:[ \t]*-{3,}[ \t]*(?:\r?\n)+)?/i);
  if(m&&s.slice(m[0].length).trim().length>30)return s.slice(m[0].length).trimStart();
  return s;
};
A.viewmsg=i=>{
  const t=MSGT(i);if(!t)return;
  const k=view,sj=subj(k)||S[0],cc=ck(k),msgs=chat[cc]||[],uPrev=msgs[+i-1];
  const uHint=uPrev&&uPrev.role=='user'?String(uPrev.content||'').replace(/^📎 [^·]+ · /,'').replace(/\s*\(មុខវិជ្ជា[^)]*\)\s*/g,'').replace(/\s+/g,' ').trim():'';
  const cleanU=uHint&&!/^(?:ដោះស្រាយលំហាត់ក្នុងរូប|សូមអាន|please read|ជួយដោះស្រាយ|solve)/i.test(uHint)&&uHint.length<=75?uHint:'';
  const picked=msgTitle(t,cleanU,k).replace(/^💬\s*/,'').replace(/[:：៖]+$/,'').trim();
  const bodyClean=stripChatGreeting(t);
  openAivDoc({k,title:picked,bodyMd:bodyClean,copyText:bodyClean});
};
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#aiv'))$('#aiv').remove()});
A.svnote=async i=>{const t=cleanAI(chat[ck(view)]?.[i]?.content||'');if(!t)return;const d=sd(view);d.nl=d.nl||[];d.nl.push({id:Date.now().toString(36),t:'💬 '+(h=>h.length>60?h.slice(0,60)+'…':h)(t.replace(/[#*$\\>`_|]/g,'').split('\n').map(x=>x.replace(/^[-\s]+/,'').trim()).find(x=>x.length>2)||'ចម្លើយ AI'),b:t,md:1,d:today(),ts:Date.now(),pin:0});await save(view);toast('បានរក្សាទុកក្នុងកំណត់ត្រា ✓')};
A.svmsg=async i=>{if(!SCI.has(view))return A.svnote(i);const t=cleanAI(chat[ck(view)]?.[i]?.content||'');if(!t)return;fL(view).push({t:'💬 '+t.replace(/[#*$\\]/g,'').trim().split('\n')[0].slice(0,40),b:t});FSEL[view]='';await save(view);toast('បានរក្សាទុកក្នុងរូបមន្ត ✓ (ផ្នែក «ទូទៅ»)')};
// Reads each photo into plain text with the picture model (small request: only the picture + a short instruction). '' = could not read it.
let PHERR='';
async function readPhotos(imgs){
  const out=[];PHERR='';
  for(let j=0;j<imgs.length;j++){
    prog('📖 កំពុងអានរូប'+(imgs.length>1?'ទី '+(j+1)+'/'+imgs.length:'')+'…');
    const go=mt=>ask([{role:'system',content:'You are an exact transcriber of school exercise sheets (Cambodian Grade 12: Khmer, English, maths, physics, chemistry, biology). Copy ALL the printed and handwritten text of the photo exactly as written: question numbers, lettered parts (ក. ខ. គ. ឃ. or a. b. c.), Khmer words, numbers, units and every formula. Write chemical formulas and ions with Unicode subscripts and superscripts (H₂O₂, MnO₄⁻, Fe³⁺, E° = 0.77 V) and reactions with arrows (→, ⇌); if a catalyst or condition is written above or below an arrow, put it in square brackets after the arrow, like → [Pt(s)]. Ignore blank answer lines, page headers, footers and page numbers. Never solve, translate, explain or add anything. Write only Khmer, English, digits and symbols: never Chinese, Thai or Lao letters.'},{role:'user',content:[{type:'text',text:'Transcribe this exercise photo.'},{type:'image_url',image_url:{url:imgs[j].u}}]}],false,true,null,undefined,{mt,budget:100000,maxWait:60000,patient:true,effort:'minimal'});
    let r=await go(1700);if(r&&LASTCUT){const r2=await go(3400);if(r2&&r2.length>r.length)r=r2} // a long page: the first answer stopped at the limit, so ask again with room
    out.push(r&&r.trim().length>8?r.trim():'');if(!out[j])PHERR=ERR||'';
  }
  return out;
}
A.send=async()=>{
  const k=view,i=$('#ci'),q=i.value.trim();if(!q&&!IMGS.length&&!ATT)return;if(needNet())return;
  const cc=ck(k);await loadChat(cc);const c=chat[cc];let ctx=await getSrc(k,aiSrcOf(k),q);const srcs=[...LASTSRC],imgs=IMGS,att=ATT;IMGS=[];ATT=null;$('#pa')?.classList.add('hide');pcUI();
  const mid=Date.now().toString(36)+Math.random().toString(36).slice(2,4);if(imgs.length){MEMIMG[mid]=imgs.map(x=>x.u);const mks=Object.keys(MEMIMG);while(mks.length>12)delete MEMIMG[mks.shift()]}c.push({role:'user',content:(att?'📎 '+att.name+' · ':'')+(q||(k=='eng'?(att?'Please read this file':imgs.length>1?'Please read the exercises in these photos':'Please read the exercise in this photo'):(att?'សូមអានឯកសារនេះ':imgs.length>1?'ដោះស្រាយលំហាត់ក្នុងរូបទាំងនេះ':'ដោះស្រាយលំហាត់ក្នុងរូបនេះ'))),...(imgs.length?{imgs:imgs.map(x=>x.t),mid}:{})});i.value='';autoGrowCi(i);DRAFT[cc]='';AI_PLUS=false;$('#ai-plus-menu')?.classList.add('hide');$('#ai-plus-btn')?.classList.remove('on');AI_FORCE_BOT=true;PEND[cc]=Date.now();draw($('#cl'),c,true);
  if(FM(k)&&ctx.trim().length<30){c.push({role:'assistant',content:'⚠ AI មិនអាចអានអត្ថបទពីឯកសារនេះបានទេ (អក្សរខ្មែរក្នុង PDF អាចខូច)។ ចុច «👁 មើលអត្ថបទដែល AI អាន» ដើម្បីពិនិត្យ ឬលុបឯកសារ រួចផ្ទុកឡើងម្តងទៀត — ប្រព័ន្ធនឹងស្កេនទំព័រដោយ AI។'});PEND[cc]=0;saveChat(cc);draw($('#cl'),c);return}
  const h=c.filter(m=>!(m.role=='assistant'&&String(m.content).startsWith('⚠'))).slice(-10); // error bubbles are not sent back to the model
  if(att)h[h.length-1]={role:'user',content:(q||(k=='eng'?'Please read, summarize and answer questions about this file.':'សូមអាន សង្ខេប និងឆ្លើយសំណួរពីឯកសារនេះ។'))+'\n\n[ឯកសារភ្ជាប់៖ '+att.name+']\n"""'+att.t+'"""'};
  const mkSM=cx=>[{role:'system',content:sys(k)+STYS[STY][1]+(hmode()?HINTRULE(k):'')+(imgs.length?'':digest(k))+(FM(k)?' SELECTED-FILES MODE: use ONLY the excerpts from the file(s) the student selected. Never use other lessons or files, or earlier chat about other files. If the excerpts do not contain the answer, say "'+(k=='eng'?'Not in this file':'មិនមានក្នុងឯកសារនេះ')+'" in one short sentence, then answer from general knowledge of the subject and mark it "'+(k=='eng'?'(general knowledge)':'(ចំណេះដឹងទូទៅ)')+'".':'')+(STRICT?' STRICT MODE: answer ONLY from the excerpts below. If they do not contain the answer, reply exactly "'+(k=='eng'?'Not in the file':'មិនមានក្នុងឯកសារ')+'" and ask the student to upload or photograph the page. Do not use outside knowledge.':'')+(cx?`\n\nឯកសារ និងកំណត់ត្រារបស់សិស្ស (ប្រើជាប្រភពសំខាន់)៖\n"""${cx.slice(0,imgs.length?3600:9000)}"""`:'')}];
  // an answer that stopped at the token limit is continued from its last full line — it is never shown half-written
  const finish=async(a,hh,sm)=>{
    for(let n=0;a&&LASTCUT&&n<2;n++){
      const part=fixTex(a,true),nl=part.lastIndexOf('\n'),keep=nl>part.length*.5?part.slice(0,nl):part;
      const more=await ask([...sm,...hh,{role:'assistant',content:keep},{role:'user',content:k=='eng'?'Continue the answer exactly where it stopped. Do not repeat anything already written.':'សូមបន្តចម្លើយពីកន្លែងដែលឈប់ ដោយមិនសរសេរឡើងវិញនូវអ្វីដែលបានសរសេររួចទេ។'}],false,false,null,undefined,{mt:3000});
      if(!more){a=keep;break}
      a=keep+'\n'+more.trim();
    }
    return a;
  };
  let r=null,txs=[];const allSrc=[];
  if(imgs.length){
    // 1) read each photo into text 2) find the matching lessons in the student's files FOR THAT EXERCISE
    // 3) solve it directly following the student's Study Rules (no second-model double-check, and never save chat photos into Files/Formulas)
    txs=await readPhotos(imgs);
    if(txs.some(Boolean)){
      const outs=[];
      for(let j=0;j<imgs.length;j++){
        if(!txs[j]){outs.push((k=='eng'?'⚠ Photo ':'⚠ រូបទី ')+(j+1)+(k=='eng'?' could not be read — please send a clearer photo.':' អានមិនបានទេ — សូមថតម្តងទៀតឱ្យច្បាស់ ឬរង់ចាំបន្តិច'+(PHERR?' ('+String(PHERR).slice(0,90)+')':'')+'។'));continue}
        prog((k=='eng'?'🧠 Solving photo ':'🧠 កំពុងស្រាយរូបទី ')+(j+1)+'/'+imgs.length+'…');
        const cx=await getSrc(k,aiSrcOf(k),(q+' '+txs[j]).slice(0,2200));allSrc.push(...LASTSRC);
        const sm=mkSM(cx);sm[0].content+=' The exercise below was transcribed from the student\'s photo by a reading tool, so it may contain small reading errors (subscripts, charges, Khmer spelling): interpret formulas sensibly (for example "MnO4-" means MnO₄⁻) but never change the question.'+(hmode()?'':' Answer EVERY numbered question and EVERY lettered part (ក. ខ. គ. ឃ.) in order, and make each answer address exactly what that part asks. Use the definitions, method and notation of the student\'s course excerpts first.');
        const ins=(q?q+'\n':'')+(hmode()?(k=='eng'?'Do NOT solve these. Give only hint 1 for the first part of each exercise below.':'កុំដោះស្រាយ។ សូមផ្តល់តែជំនួយទី ១ សម្រាប់ចំណុចទីមួយនៃលំហាត់នីមួយៗខាងក្រោម។'):k=='eng'?'Solve all the exercises below correctly, one part at a time, in order.':'សូមដោះស្រាយលំហាត់ទាំងអស់ខាងក្រោមឱ្យត្រឹមត្រូវ មួយសំណួរ និងមួយចំណុច (ក. ខ. គ.) ម្តងៗតាមលំដាប់ ជាភាសាខ្មែរ។')+'\n\n<exercises'+(imgs.length>1?' photo="'+(j+1)+'/'+imgs.length+'"':'')+'>\n'+txs[j]+'\n</exercises>';
        const hh=h.slice(0,-1).slice(-4),um=[{role:'user',content:ins}];
        let a=await ask([...sm,...hh,...um],false,false,null,undefined,{mt:3600});
        a=await finish(a,[...hh,...um],sm);
        outs.push(a?(imgs.length>1?'### 📄 '+(k=='eng'?'Photo ':'រូបទី ')+(j+1)+'\n\n':'')+a:(k=='eng'?'⚠ Photo ':'⚠ រូបទី ')+(j+1)+(k=='eng'?': the AI is busy — try again.':' ៖ AI រវល់ — សូមសាកម្តងទៀត។'));
      }
      if(outs.some(x=>!x.startsWith('⚠')))r=outs.join('\n\n');
    }
    if(!r){
      const hv=[...h.slice(0,-1),{role:'user',content:[{type:'text',text:(q||(k=='eng'?'Please read the exercise in this picture carefully and answer it step by step in English.':'សូមអានលំហាត់ក្នុងរូបនេះឱ្យច្បាស់ ហើយដោះស្រាយមួយជំហានម្តងៗជាភាសាខ្មែរ។'))+(imgs.length>1?(k=='eng'?'\n\n(The student attached '+imgs.length+' photos: read all of them, in order.)':'\n\n(សិស្សភ្ជាប់រូប '+imgs.length+' សន្លឹក៖ សូមអានទាំងអស់តាមលំដាប់។)'):'')},...imgs.map(x=>({type:'image_url',image_url:{url:x.u}}))]}];
      r=await ask([...mkSM(ctx),...hv],false,true,null,undefined,{think:1});
      if(!r){toast('កំពុងអានរូបភាពដោយឧបករណ៍…');const ots=[];for(const x of imgs){const t=await ocr(x.u);if(t.length>8)ots.push(t)}const ot=ots.join('\n---\n');if(ot.length>8){r=await ask([...mkSM(ctx),...h.slice(0,-1),{role:'user',content:(q||(k=='eng'?'Please answer this exercise step by step in English.':'សូមដោះស្រាយលំហាត់នេះមួយជំហានម្តងៗជាភាសាខ្មែរ។'))+'\n\n[អត្ថបទអានពីរូបភាព៖ អាចមានកំហុសបន្តិចបន្តួច]\n'+ot.slice(0,4000)}],false,false)}}
      if(r)r=await finish(r,h,mkSM(ctx));
    }
  }else{
    const sm=mkSM(ctx);
    r=await ask([...sm,...h],false,false,null,undefined,{mt:4600});
    r=await finish(r,h,sm);
  }
  const srcL=[...new Set(allSrc.length?allSrc:srcs)];
  c.push({role:'assistant',by:r?WHO:'',...(r&&txs.some(Boolean)?{tx:txs.map((x,j)=>x?(imgs.length>1?'— '+(j+1)+' —\n':'')+x:'').filter(Boolean).join('\n\n').slice(0,6000)}:{}),content:(r?cleanAI(r,false)+(srcL.length?'\n\n'+FOOT+' '+srcL.slice(0,4).join(' · '):''):null)||'⚠ '+(imgs.length?'AI មិនអាចអានរូបភាពបានទេឥឡូវនេះ។ សូមព្យាយាមម្តងទៀត ឬវាយលំហាត់ជាអក្សរ។':'AI កំពុងរវល់ សូមព្យាយាមម្តងទៀតបន្តិចក្រោយ។')+(ERR?` (${ERR})`:'')});
  PEND[cc]=0;endProg();saveChat(cc);if(r)updMem(k);
  if(view==k&&tab=='ai'&&ck(k)==cc){draw($('#cl'),c);updAISt()}
};
A.retrygm=async()=>{
  if(!myOn('gemini'))return toast('សូមដាក់ API key Gemini ក្នុង «ប្រវត្តិរូប» ជាមុន');
  const k=view,cc=ck(k),c=chat[cc]||[];
  let ui=-1;for(let j=c.length-1;j>=0;j--)if(c[j].role=='user'){ui=j;break}
  if(ui<0)return;
  delete PBAD[GM];
  for(const key of Object.keys(CD))if(key.startsWith(GM+'|'))delete CD[key];
  const umsg=c[ui],imgs=umsg.mid&&MEMIMG[umsg.mid]?MEMIMG[umsg.mid].map((u,j)=>({u,t:(umsg.imgs||[])[j]||u,s:0})):[];
  c.splice(ui);saveChat(cc);
  if(imgs.length){IMGS=imgs;pcUI()}
  const ci=$('#ci');if(ci)ci.value=String(umsg.content||'').replace(/^📎 [^·]+ · /,'');
  toast('កំពុងសាកល្បងជាមួយ Gemini ម្តងទៀត…');
  await A.send();
};
// ---------- an AI answer -> flashcards / questions / a simpler explanation (buttons under every tutor answer) ----------
const trimTitle=(s,mx=58)=>{
  const t=String(s||'').replace(/\s+/g,' ').trim();
  if(t.length<=mx)return t;
  const cut=t.slice(0,mx),sp=cut.lastIndexOf(' ');
  return (sp>=Math.floor(mx*0.55)?cut.slice(0,sp):cut).replace(/[.,;:៖\-–—·\s]+$/,'')+'…';
};
const msgTitle=(t,fallback='',k=view)=>{
  const raw=String(t||''),sj=subj(k)||S[0];
  const strip=s=>String(s||'').replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/g,' ').replace(/[#*>`_|\\]/g,'').replace(/^[-\s•·▪▸]+/,'').replace(/\s+/g,' ').trim().replace(/[:：៖]+$/,'').trim();
  const isGreet=s=>/^(?:សួស្តី|ជម្រាបសួរ|បាទ|ចាស|hello|hi\b|sure|here is|ខាងក្រោមនេះ|នេះគឺជា)/i.test(s);
  const isSubPart=s=>/^(?:[កខគឃងចឆជឈញ]|[a-d]|[០-៩0-9]{1,2})\s*[.)៖:\-–—]?(?:\s|$)/i.test(s);
  const isBodySent=s=>/^(?:ដោយ|តាម|ជំនួស|ដូចនេះ|ដូច្នេះ|នាំឱ្យ|គេបាន|គេមាន|គេដឹង|គេឱ្យ|យើងមាន|យើងបាន|យើងដឹង|ពី|ព្រោះ|ចំពោះ|បើ|ប្រសិនបើ|កាលណា|ក្នុងករណី|នៅពេល|សម្រាប់|ដើម្បី|បម្រាប់|ផ្អែកលើ|យោងតាម|because|since|given|let\b|therefore|substitute|from\b)/i.test(s)||/(?:គេបាន|គេមាន|ដូចខាងក្រោម|មានដូចជា)\s*[:：៖]?$/.test(s)||s.includes('=');
  const isGood=(c,rawLn='')=>c.length>=3&&c.length<=78&&!isGreet(c)&&!isSubPart(c)&&!isBodySent(c)&&!/[:：៖]\s*$/.test(String(rawLn||'').trim().replace(/\*+$/,''));
  const lines=raw.split('\n');
  // 1) Prefer first real Markdown heading (# / ## / ###) that is NOT a sub-item or derivation sentence
  for(const l of lines){
    if(/^\s*#{1,3}\s+/.test(l)){const c=strip(l);if(isGood(c,l))return dname('💬 '+trimTitle(c,58))}
  }
  // 2) Or a standalone bold document title line near the top (NEVER a bullet, sub-part, colon label, or វាចា)
  for(const l of lines.slice(0,8)){
    const tr=l.trim();
    if(!tr||/^[-*•·]\s+/.test(tr))continue;
    const bm=tr.match(/^\*\*([^*\n]{4,80})\*\*$/);
    if(bm){const c=strip(bm[1]);if(isGood(c,bm[1]))return dname('💬 '+trimTitle(c,58))}
  }
  // 3) Prefer clean user question / fallback topic when concise and descriptive
  const fb=strip(fallback);
  if(fb.length>=3&&fb.length<=72&&!isGreet(fb)&&!isBodySent(fb))return dname('💬 '+trimTitle(fb,58));
  // 4) Clean subject-aware default (NEVER grab a random វាចា or mid-solution sentence!)
  if(k=='eng')return dname(`💬 ${sj[2]} · Study Notes`);
  const isSol=/ដំណោះស្រាយ|លំហាត់|គណនា|\$\$/.test(raw);
  return dname(isSol?`💬 ដំណោះស្រាយលំហាត់ · ${sj[1]}`:`💬 សង្ខេប និងការពន្យល់ · ${sj[1]}`);
};
const MSGT=i=>cleanAI(chat[ck(view)]?.[i]?.content||'',false).trim();
A.m2c=(i,b)=>{const t=MSGT(i);return txt2cards(view,t,msgTitle(t),0,b)};
async function txt2cards(k,t,ttl,n0,b){
  if(!t||needNet())return;const n=n0||Math.max(3,Math.min(8,Math.round(t.length/260)));
  if(b)b.disabled=true;toast('🃏 AI កំពុងបង្កើតប័ណ្ណ…');
  const cs=await genMany(n,'កំពុងបង្កើតប័ណ្ណពីចម្លើយ',async(m,prev)=>{
    const r=await ask([{role:'system',content:sys(k)+' Output ONLY '+m+' flashcards in this exact plain-text format, each separated by a line containing only ---. No JSON, no code fences.\nF: <a question or term>\nB: <a short clear answer, under 30 words>\nReplace each <…> with the real text — never write the < > symbols or the words front/back. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script. Use ONLY facts that are in the given text; add nothing new.\n'+(SCI.has(k)?MATHF+' ':'')+LQ(k)+(prev.length?' Do NOT repeat these: '+prev.join(' | ').slice(0,1200)+'.':'')},{role:'user',content:`Make ${m} flashcards from this text:\n"""${t.slice(0,6000)}"""`}],false,false,x=>parseCards(x).length>0,undefined,{mt:1500+m*260});
    return parseCards(r)},'f');
  if(b)b.disabled=false;
  if(!cs.length)return toast('មិនអាចបង្កើតប័ណ្ណបានទេ '+(ERR||'សូមព្យាយាមម្តងទៀត'));
  const d=sd(k),g=NID();d.dn={...(d.dn||{}),[g]:{t:dname(ttl)}};
  d.cards=[...(d.cards||[]),...cs.map(x=>({...x,g,box:1,due:today()}))].slice(-1000);await save(k);toast('✅ បានបង្កើត '+cs.length+' ប័ណ្ណ — មើលក្នុងផ្ទាំង «ប័ណ្ណចងចាំ»');
}
A.m2q=async(i,b)=>{
  const k=view,t=MSGT(i);if(!t||needNet())return;if(GENQ[k]&&Date.now()-GENQ[k]<6e5)return toast('កំពុងបង្កើតសំណួរ… សូមរង់ចាំបន្តិច');
  const n=Math.max(3,Math.min(6,Math.round(t.length/350)));GENQ[k]=Date.now();if(b)b.disabled=true;const job=jobStart({k,title:'❓ សំណួរពីចម្លើយ',total:n,estSec:Math.max(12,n*3.5),step:'កំពុងបង្កើតសំណួរ…',onCancel:()=>{GENQ[k]=0;if(b)b.disabled=false}});
  const qs=await genMany(n,'កំពុងបង្កើតសំណួរពីចម្លើយ',async(m,prev)=>{
    const r=await ask([{role:'system',content:sys(k)+qPrompt(k,'mix',m,'medium')+' Use ONLY facts that are in the given text; add nothing new.'+(prev.length?' Do NOT repeat these questions: '+prev.join(' | ').slice(0,1200)+'.':'')},{role:'user',content:`Make ${m} questions from this text:\n"""${t.slice(0,6000)}"""`}],false,false,x=>parseQ2(x,k).length>0,job.sig,{mt:2200+m*520});
    return await verifyQuiz(k,parseQ2(r,k))},'q',(d,tot,st)=>jobStep(job,d,st),job.sig);
  if(b)b.disabled=false;GENQ[k]=0;
  if(job.cancelled)return;
  if(!qs.length){jobFail(job,'មិនអាចបង្កើតសំណួរបានទេ '+(ERR||''));return}
  const sid=NID();setQ({k,qs,i:0,s:0,sid,t:''});await qsLoad(k);QSETS[k].unshift({id:sid,t:msgTitle(t),d:today(),qs:qs.map(slimQ)});await qsSave(k);
  if(view==k){tab='quiz';render()}
  jobDone(job,qs.length+' សំណួរ',()=>jobGoTab(k,'quiz',()=>{Q=qGet(k);if(Q)A.qzopen();else A.qsplay(sid)}));
};
A.msimp=i=>{const t=MSGT(i);if(!t)return;const sn=t.replace(/\s+/g,' ').slice(0,140);$('#ci').value=TT('សូមពន្យល់ចម្លើយនេះម្តងទៀតឱ្យងាយយល់ជាងនេះ ដោយប្រើពាក្យសាមញ្ញ និងឧទាហរណ៍ក្នុងជីវិតពិត៖ «'+sn+'…»','Please explain this answer again in simpler words, with a real-life example: "'+sn+'…"');A.send()};
// ---------- SIMILAR PRACTICE: the same kind of exercise again, with new numbers or a new situation ----------
async function mkSim(k,src,ttl,b){
  src=String(src||'').trim();if(!src||needNet())return;
  if(GENQ[k]&&Date.now()-GENQ[k]<6e5)return toast('កំពុងបង្កើត… សូមរង់ចាំបន្តិច');
  const N=4,pl=k=='eng'?'a. b. c.':'ក. ខ. គ.';GENQ[k]=Date.now();if(b)b.disabled=true;const job=jobStart({k,title:'🔁 លំហាត់ស្រដៀងគ្នា',total:N,estSec:30,step:'កំពុងបង្កើតលំហាត់ស្រដៀង…',onCancel:()=>{GENQ[k]=0;if(b)b.disabled=false}});
  const ex=await genMany(N,'🔁 កំពុងបង្កើតលំហាត់ស្រដៀងគ្នា',async(n,prev)=>{
    const r=await ask([{role:'system',content:sys(k)+' You write SIMILAR practice exercises for a student who wants more practice. From the ORIGINAL exercise, write '+n+' NEW exercises that need exactly the same method, rule or idea at the same difficulty, but with different numbers, names, objects or situation (for a theory subject: a different case or example of the same idea). Never copy the original. Output ONLY '+n+' blocks separated by a line containing only ---. No JSON, no code fences. Format of each block:\nQ: <the new exercise; when it has parts, put every part on its own line and start it with '+pl+'>\nLINES: <a number from 2 to 8: ruled answer lines needed>\nHINT: <1 concise question-specific hint/clue WITHOUT revealing the answer>\nANS: <the complete model answer with the key steps and the final result>\nWHY: <one short sentence: the method or rule this exercise practises>\nReplace each <…> with real text — never write the < > symbols. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script. Solve every new exercise yourself first and double-check the final results. '+(SCI.has(k)?MATHF+' ':'')+LQ(k)+(prev.length?' Do NOT repeat these exercises: '+prev.join(' | ').slice(0,3800)+'.':'')},{role:'user',content:`ORIGINAL:\n"""${src.slice(0,3500)}"""\nWrite ${n} similar exercises.`}],false,false,t=>parseWs(t,k).length>0,job.sig,{mt:2200+n*800});
    return await verifyWs(k,parseWs(r,k));
  },'q',(d,t,st)=>jobStep(job,d,st),job.sig);
  if(b)b.disabled=false;GENQ[k]=0;
  if(job.cancelled)return;
  if(!ex.length){jobFail(job,'មិនអាចបង្កើតលំហាត់ស្រដៀងបានទេ '+(ERR||''));return}
  const sid=NID();await qsLoad(k);QSETS[k].unshift({id:sid,t:dname('🔁 '+ttl),d:today(),qs:ex.map(slimQ),sim:1});await qsSave(k);jobDone(job,ex.length+' លំហាត់',()=>jobGoTab(k,'quiz',()=>A.wsopen(sid)));
  if(view==k){setQ({k,qs:ex.map(q=>({...q,k})),i:0,s:0,sid,t:''});tab='quiz';render();toast('🔁 លំហាត់ស្រដៀងគ្នា '+ex.length+' — រក្សាទុកក្នុង «ឈុតសំណួររបស់ខ្ញុំ» (បោះពុម្ពបាន)')}else toast('✅ លំហាត់ស្រដៀងគ្នារួចរាល់ — បើកផ្ទាំង «សំណួរ»');
  if(ex.length<N)toastL('⚠ បានតែ '+ex.length+'/'+N+' លំហាត់ ('+(ERR?ERR.slice(0,70):'AI ឆ្លើយមិនគ្រប់')+')');
}
A.msim=(i,b)=>{
  const t=MSGT(i);if(!t)return;const u=chat[ck(view)]?.[i-1],q=u&&u.role=='user'?String(u.content||'').trim().slice(0,1200):'';
  mkSim(view,(q?'Student question:\n'+q+'\n\nTutor answer:\n':'')+t,msgTitle(t).replace(/^💬\s*/,''),b);
};
A.msim2=(id,b)=>{const x=(sd(view).mist||[]).find(y=>y.i==id);if(!x)return;mkSim(view,String(x.q)+'\nCorrect answer: '+mistOk(x),String(x.q).replace(/\s+/g,' ').slice(0,40),b)};
A.chip=i=>{const c=chs()[i];$('#ci').value=view=='eng'?c[1]:c[1]+' (មុខវិជ្ជា '+subj(view)[1]+')';if(c[2]){toast('ថតរូបលំហាត់ និងចម្លើយរបស់អ្នក រួចចុចផ្ញើ');$('#ph').click();return}A.send()};

// ---------- KEY TERMS: the 8th tab of the six subjects that have no formulas (Khmer, History, Geography, Earth Science, Civics, English) ----------
const KTM={
  eng:{n:'Vocabulary',w:'Word or phrase',m:'Meaning (Khmer or English) and an example',x:'vocabulary words and useful phrases',b:'the meaning in simple English, then the Khmer meaning in brackets, then "e.g." and one short English example sentence; under 30 words'},
  hist:{n:'ព្រឹត្តិការណ៍',w:'ព្រឹត្តិការណ៍ / ព្រះនាម / ឆ្នាំ',m:'ពិពណ៌នាខ្លី និងសារៈសំខាន់',x:'key events, dates, people and their significance',b:'a short clear description with the year and why it matters, under 25 words'},
  khm:{n:'ពាក្យគន្លឹះ',w:'ពាក្យ / អ្នកនិពន្ធ / ស្នាដៃ',m:'អត្ថន័យ ឬព័ត៌មានសំខាន់',x:'key literary terms, authors, works and their meanings',b:'a short clear meaning, under 25 words'},
  geo:{n:'ពាក្យគន្លឹះ',w:'ពាក្យ / ទីកន្លែង',m:'និយមន័យ',x:'key geography terms, places and definitions',b:'a short clear definition, under 25 words'},
  civ:{n:'ពាក្យគន្លឹះ',w:'ពាក្យ / មាត្រា',m:'និយមន័យ',x:'key civics and morality terms, laws, values and definitions',b:'a short clear definition, under 25 words'},
  earth:{n:'ពាក្យគន្លឹះ',w:'ពាក្យ',m:'និយមន័យ',x:'key earth-science terms and definitions',b:'a short clear definition, under 25 words'}
};
const ktm=k=>KTM[k]||KTM.geo,GENT={};
const KT={k:'',f:'all',q:'',test:false,rev:new Set(),edit:null};
const ktList=k=>sd(k).terms||(sd(k).terms=[]);
const ktRow=x=>{const en=view=='eng',hide=KT.test&&!KT.rev.has(x.id);
  return `<div class="rounded-xl p-3 bg-black/10 flex items-start gap-2.5"><button data-a="ktk" data-v="${x.id}" class="shrink-0 text-lg leading-none mt-0.5" title="${en?'I know it':'ចាំហើយ'}">${x.k?'✅':'⬜'}</button><div class="min-w-0 flex-1 ${KT.test?'cursor-pointer':''}" ${KT.test?`data-a="ktrev" data-v="${x.id}"`:''}><div class="font-semibold break-words">${esc(x.w)}</div><div class="text-sm text-slate-300 mt-0.5 whitespace-pre-wrap break-words">${hide?`<span class="text-slate-500">••• ${en?'tap to reveal':'ចុចដើម្បីមើល'}</span>`:esc(x.m)}</div></div><button data-a="ktedit" data-v="${x.id}" class="shrink-0 text-slate-500 hover:text-blue-300 px-1.5 py-1" title="${en?'Edit':'កែ'}"><i class="fa-solid fa-pen text-xs"></i></button><button data-a="ktdel" data-v="${x.id}" class="shrink-0 text-slate-500 hover:text-red-400 px-1.5 py-1" title="${en?'Delete':'លុប'}"><i class="fa-solid fa-trash text-xs"></i></button></div>`};
function ktRefresh(){
  const k=view,L=ktList(k),en=k=='eng',kn=L.filter(x=>x.k).length,q=KT.q.trim().toLowerCase();
  const sh=L.filter(x=>(KT.f=='all'||!x.k)&&(!q||(x.w+' '+x.m).toLowerCase().includes(q))).slice().reverse();
  const l=$('#ktl'),c=$('#ktc');if(!l)return;
  if(c)c.textContent=en?`${L.length} items · ${kn} learned`:`សរុប ${L.length} · ចាំហើយ ${kn}`;
  l.innerHTML=sh.length?sh.slice(0,300).map(ktRow).join(''):`<p class="text-sm text-slate-400 text-center py-6">${L.length?(en?'Nothing matches.':'រកមិនឃើញទេ។'):(en?'No items yet. Add your own above, or let AI pull them from your files.':'មិនទាន់មានទេ។ បន្ថែមខ្លួនឯងខាងលើ ឬឱ្យ AI ស្រង់ចេញពីឯកសាររបស់អ្នក។')}</p>`;
}
function terms(){
  const k=view,M=ktm(k),en=k=='eng',L=ktList(k);
  if(KT.k!==k){Object.assign(KT,{k,f:'all',q:'',test:false,rev:new Set(),edit:null})}
  const ed=KT.edit&&L.find(x=>x.id==KT.edit);
  $('#pane').innerHTML=`<div class="space-y-2 mb-3">
    <input id="ktw" class="inp" placeholder="${esc(M.w)}" autocomplete="off" value="${ed?esc(ed.w):''}">
    <textarea id="ktm" rows="2" class="inp" placeholder="${esc(M.m)}">${ed?esc(ed.m):''}</textarea>
    <div class="flex gap-2"><button data-a="ktadd" class="btn flex-1"><i class="fa-solid ${ed?'fa-check':'fa-plus'}"></i>${ed?(en?'Save':'រក្សាទុក'):(en?'Add':'បន្ថែម')}</button>${ed?`<button data-a="ktcancel" class="btn btn-sec">${en?'Cancel':'បោះបង់'}</button>`:''}</div>
    <details class="glass-soft p-3"><summary class="cursor-pointer text-sm font-semibold">✨ ${en?'Let AI pull items from my files':'ឱ្យ AI ស្រង់ចេញពីឯកសាររបស់ខ្ញុំ'}</summary><div class="space-y-2 mt-2.5"><div id="kt-src"></div><div id="kt-lp" class="hide"></div><div class="flex flex-col sm:flex-row gap-2"><input id="ktt" class="inp sm:flex-1 min-w-0" placeholder="${en?'Topic':'ប្រធានបទ'}"><div class="flex gap-2 items-center sm:shrink-0"><input id="ktn" type="number" min="1" max="40" value="" placeholder="${en?'Qty':'ចំនួន'}" class="inp shrink-0 text-center" style="width:82px" title="${en?'How many':'ចំនួន'}"><button data-a="ktai" class="btn flex-1 sm:flex-none whitespace-nowrap shrink-0"><i class="fa-solid fa-wand-magic-sparkles"></i><span>${en?'Create':'បង្កើត'}</span></button></div></div></div></details>
  </div>
  <div class="flex flex-wrap items-center gap-2 mb-2"><input id="ktq" class="inp !py-1.5 !text-sm" style="flex:1 1 7rem;min-width:7rem" placeholder="${en?'Search…':'ស្វែងរក…'}" value="${esc(KT.q)}" autocomplete="off"><button data-a="ktf" data-v="all" class="seg shrink-0 whitespace-nowrap ${KT.f=='all'?'on':''}">${en?'All':'ទាំងអស់'}</button><button data-a="ktf" data-v="new" class="seg shrink-0 whitespace-nowrap ${KT.f=='new'?'on':''}">${en?'Not yet':'មិនទាន់ចាំ'}</button><button data-a="kttest" class="seg shrink-0 whitespace-nowrap ${KT.test?'on':''}">🙈 ${en?'Test myself':'ប្រលងខ្លួនឯង'}</button></div>
  <p id="ktc" class="text-xs text-slate-400 mb-2"></p><div id="ktl" class="space-y-2"></div>`;
  mountMultiSrcPicker(k,$('#kt-src'),$('#kt-lp'),KTSUB[k]||'all',v=>{KTSUB[k]=v});
  $('#ktq').oninput=e=>{KT.q=e.target.value;ktRefresh()};
  $('#ktw').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('#ktm').focus()}};
  ktRefresh();
}
A.ktadd=()=>{
  const k=view,en=k=='eng',w=$('#ktw').value.trim(),m=$('#ktm').value.trim(),L=ktList(k);
  if(!w||!m)return toast(en?'Please fill in both fields':'សូមបញ្ចូលទាំងពាក្យ និងអត្ថន័យ');
  if(KT.edit){const x=L.find(y=>y.id==KT.edit);if(x){x.w=w.slice(0,200);x.m=m.slice(0,800)}KT.edit=null}
  else{
    if(L.some(x=>x.w.toLowerCase()==w.toLowerCase()))return toast(en?'Already in your list':'មានក្នុងបញ្ជីរួចហើយ');
    if(L.length>=800)return toast(en?'The list is full (800)':'បញ្ជីពេញហើយ (800)');
    L.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),w:w.slice(0,200),m:m.slice(0,800),k:0,ts:Date.now()});
  }
  save(k);terms();$('#ktw')?.focus();
};
A.ktcancel=()=>{KT.edit=null;terms()};
A.ktedit=id=>{KT.edit=id;terms();$('#ktw')?.focus();$('#ktw')?.scrollIntoView({block:'nearest'})};
A.ktdel=id=>{const d=sd(view);d.terms=ktList(view).filter(x=>x.id!=id);if(KT.edit==id)KT.edit=null;save(view);ktRefresh()};
A.ktk=id=>{const x=ktList(view).find(y=>y.id==id);if(!x)return;x.k=x.k?0:1;save(view);ktRefresh()};
A.ktf=v=>{KT.f=v;terms()};
A.kttest=()=>{KT.test=!KT.test;KT.rev=new Set();terms()};
A.ktrev=id=>{KT.rev.has(id)?KT.rev.delete(id):KT.rev.add(id);ktRefresh()};
A.ktai=async(_,b)=>{
  const k=view,en=k=='eng';if(needNet())return;
  if(GENT[k]&&Date.now()-GENT[k]<3e5)return toast(en?'Already working on it…':'កំពុងបង្កើត… សូមរង់ចាំបន្តិច');
  const _rawN=Math.floor(+($('#ktn')?.value||0));if(!_rawN||_rawN<1)return toast(en?'Please enter the amount first':'សូមបញ្ចូលចំនួនជាមុនសិន');const N=Math.min(40,_rawN),top=$('#ktt').value.trim(),M=ktm(k),L=ktList(k),src=KTSUB[k]||'all';
  GENT[k]=Date.now();b.disabled=true;prog(en?'Pulling vocabulary from your files…':'កំពុងស្រង់ពីឯកសាររបស់អ្នក…');
  let got=[];
  try{
    const ctx=await getSrc(k,src,top);
    const r=await ask([{role:'system',content:sys(k)+' Output ONLY '+N+' items: '+M.x+'. Use this exact plain-text format, items separated by a line containing only ---. No JSON, no code fences.\nF: <the term, word, name or event>\nB: <'+M.b+'>\nReplace each <…> with real text — never write the < > symbols. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script.\nWhen a source is given use ONLY facts that appear in it. '+(en?'Write in English.':KH_PURE)+(L.length?' Do NOT repeat these: '+L.slice(-80).map(x=>x.w).join(' | ').slice(0,1500)+'.':'')},{role:'user',content:`List ${N} items${top?` about: ${top}`:''}.${ctx?`\nBase them on:\n"""${ctx.slice(0,5200)}"""`:''}`}],false,false,t=>parseCards(t).length>0,undefined,{effort:'high',deep:1,mt:3200});
    got=parseCards(r);
  }finally{GENT[k]=0;b.disabled=false;endProg()}
  const have=new Set(L.map(x=>x.w.toLowerCase())),fresh=got.filter(x=>!have.has(x.f.toLowerCase())).slice(0,N);
  if(!fresh.length)return toast(en?'Could not create items: '+(ERR||'try again'):'មិនអាចបង្កើតបានទេ៖ '+(ERR||'សូមព្យាយាមម្តងទៀត'));
  fresh.forEach((x,i)=>L.push({id:Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),w:x.f.slice(0,200),m:x.b.slice(0,800),k:0,ts:Date.now()+i}));
  if(L.length>800)sd(k).terms=L.slice(-800);
  await save(k);toast(en?'Added '+fresh.length+' items ✓':'បានបន្ថែម '+fresh.length+' ✓');
  if(view==k&&tab=='terms')terms();
};

// ---------- ENGLISH SUBJECT: the whole English page (tabs, buttons, hints, messages) is shown in English ----------
// Only the English subject is affected. Text is swapped as it appears on screen; anything not listed stays in Khmer.
// The "📚 ឯកសារដែល AI បានអាន៖" footer under AI answers is deliberately never translated.
const ENUI={
  // Core Navigation & Shell
  'NGS-HUB — ថ្នាក់រៀន':'NGS-HUB — Grade 12 Study Hub',
  'ទំព័រដើម':'Home','កិច្ចការ':'Homework','កាលវិភាគ':'Schedule','ស្វែងរក':'Search','របាយការណ៍':'Report',
  'ថ្នាក់រៀន':'Class','ថ្នាក់យើង':'Class','ប្រវត្តិរូប':'Profile','ប្រវត្តិរូបរបស់ខ្ញុំ':'My Profile','កំណត់គណនី':'Account settings',
  'ហ្វឹកហាត់':'Practice','ឯកសារ':'Files','ម៉ឺនុយ':'Menu','ប្តូរពន្លឺ / ងងឹត':'Toggle light / dark','ពន្លឺ / ងងឹត':'Light / Dark',
  '📴 គ្មានអ៊ីនធឺណិត — កំណត់ត្រា ប័ណ្ណ សំណួរ រូបមន្ត នៅតែប្រើបាន · AI ត្រូវការអ៊ីនធឺណិត':'📴 Offline — notes, flashcards, quizzes & formulas still work · AI needs internet',
  '📴 គ្មានអ៊ីនធឺណិត — មុខងារ AI ត្រូវការអ៊ីនធឺណិត':'📴 Offline — AI features require internet',
  '📴 គ្មានអ៊ីនធឺណិត — កំណត់ត្រា ប័ណ្ណ សំណួរ នៅតែមើលបាន':'📴 Offline — notes, cards & quizzes remain available',
  '✅ ត្រឡប់មកអនឡាញវិញ — កំពុងធ្វើសមកាលកម្ម':'✅ Back online — syncing data',
  '📴 ត្រូវការអ៊ីនធឺណិត':'📴 Internet required',

  // Auth / Login
  'បង្កើតដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍':'Created by Saren Siripunnavadh',
  'កន្លែងសិក្សាឆ្លាតវៃ · ថ្នាក់រៀន':'Smart Study Hub · Grade 12',
  'អ៊ីមែល':'Email','ពាក្យសម្ងាត់ (យ៉ាងតិច ៦ តួ)':'Password (at least 6 characters)',
  'ចូលគណនី':'Sign in','បង្កើតគណនី':'Create account','បង្កើតគណនីថ្មី':'Create new account',
  'ខ្ញុំមានគណនីរួចហើយ':'I already have an account','ភ្លេចពាក្យសម្ងាត់?':'Forgot password?','ចាកចេញ':'Sign out',
  'ចែករំលែកតំណនេះជាមួយមិត្តភក្តិ។ ម្នាក់ៗបង្កើតគណនីផ្ទាល់ខ្លួន ហើយទិន្នន័យរបស់អ្នកនៅតែជាឯកជន។':'Share this link with classmates. Everyone creates their own account and your data stays private.',
  '🎯 សូមចូលគណនី ឬបង្កើតគណនីជាមុន ដើម្បីចូលហ្វឹកហាត់ និងរក្សាទុកពិន្ទុក្នុងគណនីរបស់អ្នក។':'🎯 Sign in or create an account first to enter Practice and save scores to your account.',
  'បានផ្ញើអ៊ីមែលកំណត់ពាក្យសម្ងាត់ឡើងវិញ។ សូមពិនិត្យប្រអប់សំបុត្រ។':'Password reset email sent. Please check your inbox.',
  'សូមវាយអ៊ីមែលរបស់អ្នកជាមុនសិន។':'Please enter your email first.',

  // 10 Subjects
  'ភាសាខ្មែរ':'Khmer','គណិតវិទ្យា':'Math','រូបវិទ្យា':'Physics','គីមីវិទ្យា':'Chemistry','ជីវវិទ្យា':'Biology',
  'ផែនដីវិទ្យា':'Earth Science','ប្រវត្តិវិទ្យា':'History','ភូមិវិទ្យា':'Geography','សីលធម៌ពលរដ្ឋ':'Civics & Morality','ភាសាអង់គ្លេស':'English',

  // Dashboard
  'ត្រៀមខ្លួនសម្រាប់និទ្ទេស A ជាមួយគ្នាថ្ងៃនេះ!':'Let’s prepare for Grade A together today!',
  'មិនទាន់មានពិន្ទុ':'No scores yet','និទ្ទេស A 🌟':'Grade A 🌟','និទ្ទេស B 🔥':'Grade B 🔥','និទ្ទេស C 💪':'Grade C 💪','និទ្ទេស D':'Grade D','ត្រូវប្រឹងបន្ថែម':'Keep practicing',
  '📢 ប្រកាសពីថ្នាក់':'📢 Class Announcements','មិនទាន់មានប្រកាសទេ':'No announcements yet','សរសេរប្រកាសដល់ថ្នាក់…':'Write a class announcement…','ផ្សាយ':'Post','ថ្មី':'New',
  '🎯 ភាពត្រៀមខ្លួនប្រឡង':'🎯 Exam Readiness','ធ្វើសំណួរ ឬប័ណ្ណចងចាំ ដើម្បីឃើញភាពត្រៀមខ្លួនតាមមុខវិជ្ជា':'Take a quiz or review cards to see readiness by subject',
  'កិច្ចការផ្ទះត្រូវធ្វើ':'Upcoming Homework','មើលទាំងអស់ →':'View all →','មើលកាលវិភាគ →':'View schedule →','គ្មានកិច្ចការដល់កំណត់ទេ 🎉':'No upcoming homework 🎉',
  'មិនកំណត់':'No due date','មុខវិជ្ជាទាំង ៩':'All 9 Subjects',
  'ថ្ងៃនេះរៀន':'Today’s Classes','ថ្ងៃស្អែករៀន':'Tomorrow’s Classes','ថ្ងៃច័ន្ទខាងមុខ':'Next Monday',
  '📅 ថ្ងៃនេះរៀន':'📅 Today’s Classes','📅 ថ្ងៃស្អែករៀន':'📅 Tomorrow’s Classes','📅 ថ្ងៃច័ន្ទខាងមុខ':'📅 Next Monday',
  'ថ្ងៃនេះហើយ! ស៊ូៗ 💪':'Today is exam day! You’ve got this 💪','បានបញ្ចប់':'Completed',
  '🔑 ដាក់ API key ផ្ទាល់ខ្លួនរបស់អ្នកជាមុន':'🔑 Add your personal API key first',
  'សិស្សម្នាក់ៗត្រូវមាន API key ខ្លួនឯង (Gemini និង/ឬ Groq ឥតគិតថ្លៃ ១ នាទី) ទើបប្រើ AI បាន។ ចុចទីនេះដើម្បីដាក់។':'Each student uses their own free API key (Gemini and/or Groq, 1-min setup) to use AI. Tap here to add yours.',

  // Schedule, Report, Badges & Class
  'កាលវិភាគ ថ្នាក់រៀន':'Class Schedule','សូមបញ្ចូលថ្នាក់រៀនក្នុងប្រវត្តិរូបជាមុនសិន។':'Please enter your class in Profile first.',
  'របាយការណ៍ប្រចាំសប្តាហ៍':'Weekly Report','រាប់ពេលដោយស្វ័យប្រវត្តិពេលអ្នកនៅក្នុងមុខវិជ្ជា · ៧ ថ្ងៃចុងក្រោយ':'Time is tracked automatically while studying · Last 7 days',
  'តាមមុខវិជ្ជា':'By Subject','សួរយោបល់គ្រូបង្វឹក AI':'Ask AI Study Coach','បង្កើតកាលវិភាគរៀន ៧ ថ្ងៃ':'Generate 7-Day Study Plan',
  'កំពុងវិភាគការសិក្សារបស់អ្នក…':'Analyzing your study progress…','កំពុងរៀបចំផែនការសិក្សា…':'Creating your study plan…','មិនអាចទាញយោបល់បានទេ។':'Could not generate advice.',
  '🏅 សមិទ្ធផល':'🏅 Achievements','រៀនជាប់គ្នា ៧ ថ្ងៃ':'7-day study streak','រៀនគ្រប់ ១០ ម៉ោង':'10 hours studied','ធ្វើសំណួរ ១០ ដង':'10 quizzes taken',
  'ចាំប័ណ្ណ ៥០ សន្លឹក':'50 flashcards mastered','ពិន្ទុសំណួរ 80%+':'80%+ quiz score','រក្សាទុកឯកសារ ១០':'10 files stored','ពិន្ទុហ្វឹកហាត់ 90%+':'90%+ practice score','រៀនគ្រប់មុខវិជ្ជាទាំង ៩':'Studied all 9 subjects',
  'តារាងមិត្តរួមថ្នាក់តម្រៀបតាមម៉ោងសិក្សា។ កំណត់ត្រា និងឯកសាររបស់អ្នកនៅតែជាឯកជនជានិច្ច។':'Class leaderboard ranked by study time. Your notes and files always stay private.',
  'មិនទាន់មានមិត្តរួមថ្នាក់ទេ។':'No classmates yet.','លុបចេញពីតារាង':'Remove from leaderboard','លុបឈ្មោះនេះចេញពីតារាងថ្នាក់ឬ?':'Remove this student from the class leaderboard?',

  // Profile & Keys
  'អ្នកគ្រប់គ្រងថ្នាក់':'Class Admin','ប្តូររូបថតប្រវត្តិរូប':'Change profile photo','ឈ្មោះរបស់អ្នក':'Your name',
  'ក្បួនសិក្សាសម្រាប់ AI':'AI Study Rules','ចុចដើម្បីជ្រើសរើសក្បួន (មិនបាច់វាយអក្សរ)':'Tap to choose AI rules (no typing)',
  'API key ផ្ទាល់ខ្លួនរបស់ខ្ញុំ':'My Personal AI Keys','➖ មិនទាន់ដាក់':'➖ Not set yet',
  'របៀបយក key Gemini ឥតគិតថ្លៃ (១ នាទី)':'How to get a free Gemini key (1 min)','របៀបយក key Groq ឥតគិតថ្លៃ (១ នាទី)':'How to get a free Groq key (1 min)',
  'សាកល្បង':'Test','រក្សាទុក':'Save','រក្សាទុកការកំណត់':'Save settings','បោះបង់':'Cancel','បិទ':'Close',
  'អញ្ជើញមិត្តភក្តិ':'Invite friends','ដំឡើងកម្មវិធី':'Install app','ប្តូរពាក្យសម្ងាត់':'Reset password',
  'រូបរាង':'Theme','ពន្លឺ':'Light','ងងឹត':'Dark','តាមឧបករណ៍':'Auto','ទំហំអក្សរ':'Text size','ភាសា':'Language',
  'បានរក្សាទុកការកំណត់ ✓':'Settings saved ✓','សូមបញ្ចូលថ្នាក់រៀនរបស់អ្នក':'Please enter your class',

  // Subject Tabs & Files
  'ផ្ទុកឡើង':'Upload','កែសម្រួល .md':'Edit .md','មេរៀន':'Lesson','កិច្ចការផ្ទះ':'Homework','វិញ្ញាសា':'Exam','រូបមន្ត':'Formulas',
  'កំហុស':'Mistakes','ពាក្យគន្លឹះ':'Key terms','កំណត់ត្រា':'Notes','គ្រូ AI':'AI Tutor','សួរគ្រូ AI':'Ask AI Tutor','សំណួរ':'Quiz','ក្រាប':'Graph','ប័ណ្ណចងចាំ':'Flashcards',
  '📚 ឯកសារទាំងអស់':'📚 All files','មើលបានគ្រប់ឧបករណ៍':'Available on every device','ធំជាង 20MB — មានតែលើឧបករណ៍នេះ':'Larger than 20MB — only on this device',
  'កែឈ្មោះ':'Rename','បើកមើល':'Open','មើលឯកសារ':'Preview','មើលជាមុន':'Preview','លុប':'Delete','កែ':'Edit','កែសម្រួល':'Edit','ចម្លង':'Copy','ខ្ទាស់':'Pin','ដកខ្ទាស់':'Unpin',
  'ចែករំលែក':'Share','ចែករំលែកឯកសារនេះឱ្យមិត្ត':'Share this file with classmates','បានចែករំលែក':'Shared','បានប្តូរឈ្មោះ ✓':'Renamed ✓','បានលុបឯកសារ ✓':'File deleted ✓','បានលុប ✓':'Deleted ✓',
  '⏳ AI នឹងអានពេលប្រើ':'⏳ AI will read when used','AI មិនទាន់អាន':'Not read by AI yet','លុបឯកសារនេះឬ?':'Delete this file?',

  // Formulas
  'ទូទៅ (រូបមន្តមូលដ្ឋាន)':'General (Base Formulas)','ទាញពីឯកសារ':'Extract from file','សួរលំហាត់':'Ask exercise','កែរូបមន្ត':'Edit formula',
  'បង្កើតមេរៀនរូបមន្តថ្មី':'Create new formula lesson','ប្តូរឈ្មោះមេរៀននេះ':'Rename this lesson','ចែករំលែកមេរៀនរូបមន្តនេះឱ្យមិត្ត':'Share this formula sheet',
  'បោះពុម្ព / រក្សាទុកជា PDF':'Print / Save as PDF','សម្អាតរូបមន្តក្នុងមេរៀននេះ':'Clear formulas in this lesson','ស្តារ​រូបមន្តដើមវិញ':'Restore default formulas',
  'គ្មានរូបមន្តក្នុងមេរៀននេះទេ។ ចុច «ទាញពីឯកសារ» ដើម្បីបង្កើតរូបមន្ត។':'No formulas in this lesson yet. Tap “Extract from file” to generate them.',
  'បានកែរូបមន្ត ✓':'Formula updated ✓','បានប្តូរឈ្មោះមេរៀន ✓':'Lesson renamed ✓',

  // Notes & Visual Summary
  'ចំណងជើង':'Title','សរសេរកំណត់ត្រារបស់អ្នកនៅទីនេះ…':'Write your notes here…','ចុះផ្សាយ':'Post','សម្អាត':'Clear','បោះពុម្ព / PDF':'Print / PDF',
  'កំណត់ត្រាចាស់':'Old notes','សូមសរសេរអ្វីមួយសិន':'Please write something first','បានចុះផ្សាយ ✓':'Posted ✓','បានចម្លង ✓':'Copied ✓','បានចម្លងចម្លើយ ✓':'Answer copied ✓',
  'កំពុងកែសម្រួល — ចុច «ចុះផ្សាយ» ដើម្បីរក្សាទុក':'Editing — tap “Post” to save','លុបកំណត់ត្រានេះឬ?':'Delete this note?',
  'សង្ខេបជារូប':'Visual summary','បន្ទាត់ពេលវេលា':'Timeline','តារាងប្រៀបធៀប':'Comparison table','ផែនទីគំនិត':'Mind map','បង្កើតរូបសង្ខេប':'Create visual summary',

  // Homework
  'កិច្ចការទាំងអស់':'All Homework','ចែករំលែក / PDF':'Share / PDF','បន្ថែមរូបភាព':'Add photos',
  'សន្លឹកកិច្ចការ':'Worksheet','✓ កិច្ចការផ្ទះ':'✓ Homework','ប្រឡង':'Exam','ឆែកសៀវភៅ':'Notebook check','ថ្ងៃកំណត់ប្រគល់':'Deadline',
  'បន្ថែមកិច្ចការ':'Add task','មិនទាន់មានកិច្ចការទេ 🎉':'No tasks yet 🎉','ប្រធានបទ (មិនបាច់វាយក៏បាន)…':'Topic (optional)…',
  'សូមជ្រើសប្រភេទ ឬវាយប្រធានបទសិន':'Please choose a type or write a topic first','លុបកិច្ចការនេះឬ?':'Delete this task?',
  'ជួយខ្ញុំដោះស្រាយកិច្ចការនេះមួយជំហានម្តងៗ៖':'Help me solve this task step by step:','មើលរូបភាព':'View photos','រក្សាទុកក្នុងកិច្ចការរបស់ខ្ញុំ':'Save to my homework',

  // Mistakes & Mistake-Cause Coach
  'សំណួរដែលឆ្លើយខុស មកទីនេះដោយស្វ័យប្រវត្តិ':'Wrong answers appear here automatically',
  'មិនទាន់មានកំហុសទេ 🎉 ធ្វើសំណួរ ហើយចម្លើយខុសនឹងមកទីនេះដោយស្វ័យប្រវត្តិ។':'No mistakes yet 🎉 Take a quiz and wrong answers will appear here automatically.',
  'មិនទាន់ដាក់ក្រុម':'Not grouped yet','ពន្យល់ពីហេតុផល':'Explain why','🔁 លំហាត់ស្រដៀង':'🔁 Similar exercise',
  '🔁 ធ្វើប្រធានបទនេះ':'🔁 Practice this topic','🗂 ចាត់ក្រុមតាមប្រធានបទ (AI)':'🗂 Group by topic (AI)','🔁 ធ្វើទាំងអស់ឡើងវិញ':'🔁 Redo all',
  'បានចាត់ក្រុមរួចហើយ ✓':'Already grouped ✓','សម្អាតកំហុសទាំងអស់ឬ?':'Clear all mistakes?',

  // AI Tutor
  'ជម្រើស':'Options','ថតរូបលំហាត់':'Photograph an exercise','ភ្ជាប់ឯកសារ (PDF, Word, រូបភាព)':'Attach a file (PDF, Word, image)','និយាយសួរ':'Ask by voice','ផ្ញើ':'Send','និមិត្តសញ្ញា':'Symbols','សម្អាតការសន្ទនា':'Clear chat',
  'វាយសំណួរ ឬលំហាត់ (ឧ. ទំព័រ ៤០-៦០)…':'Type a question or exercise (e.g. pages 40–60)…','គ្រូ AI កំពុងគិត និងសរសេរចម្លើយ…':'AI tutor is thinking and writing…','ទុកក្នុងកំណត់ត្រា':'Save to notes','ចម្លើយ AI':'AI answer','ដកចេញ':'Remove','📷 បានភ្ជាប់រូបថត ·':'📷 Photo attached ·',

  // Quiz, Worksheets, Practice Room & Bank Manager
  'បង្កើតសំណួរ':'Create quiz','បង្កើតសន្លឹកលំហាត់':'Create Exam Worksheet','បង្កើតសន្លឹកកិច្ចការ':'Create Task Sheet',
  'សន្លឹកលំហាត់':'Exam Worksheet','សំណួរងាយចេញប្រឡង':'Likely Exam Questions','លំហាត់ងាយចេញប្រឡង':'Likely Exam Exercises',
  '🔮 សំណួរងាយចេញប្រឡង':'🔮 Likely Exam Questions','📝 លំហាត់ងាយចេញប្រឡង':'📝 Likely Exam Exercises',
  'កម្រិតងាយ':'Easy','កម្រិតមធ្យម':'Medium','កម្រិតពិបាក (បាក់ឌុប)':'Hard (BacII)','ប្រធានបទ':'Topic','ចំនួនសំណួរ':'Number of questions','ចំនួនប័ណ្ណ':'Number of cards',
  'ជ្រើសរើស ក ខ គ ឃ':'Multiple choice (A–D)','🎲 ចម្រុះ (គ្រប់ប្រភេទ)':'🎲 Mixed (All types)','ត្រូវ / ខុស':'True / False','បំពេញចន្លោះ':'Fill in the blank','ផ្គូផ្គង':'Matching',
  'បន្តហាត់':'Resume quiz','លុបសំណួរនេះ':'Delete quiz','សំណួរបន្ទាប់ →':'Next question →','មើលលទ្ធផល':'See results','មើលលទ្ធផល និងកំហុស →':'See results & mistakes →',
  'សំណួរថ្មី':'New quiz','បានរក្សាទុកពិន្ទុ ✓':'Score saved ✓','ពិនិត្យចម្លើយ':'Check answer','ផ្ញើចម្លើយ (Submit)':'Submit answer','ផ្ញើចម្លើយម្តងទៀត':'Resubmit answer',
  'វាយចម្លើយរបស់អ្នក…':'Type your answer…','សរសេរចម្លើយរបស់អ្នកនៅទីនេះ…':'Write your answer here…',
  '✓ ត្រឹមត្រូវ!':'✓ Correct!','✗ មិនត្រឹមត្រូវ':'✗ Incorrect','✗ នៅតែមិនត្រឹមត្រូវ':'✗ Still incorrect','សាកល្បងឆ្លើយម្តងទៀត':'Try again','បើកមើលដំណោះស្រាយ':'View solution','ចម្លើយគំរូ':'Model answer',
  '🔁 បន្តទៅសំណួរបន្ទាប់សិន — សំណួរនេះនឹងចេញឱ្យអ្នកធ្វើឡើងវិញបន្ទាប់ពីចប់ឈុតនេះ។':'🔁 Keep going — this question will pop up again for you to redo after this set finishes.',
  'សំណួរធ្វើឡើងវិញបន្ទាប់ →':'Next redo question →','✓ ត្រឹមត្រូវ! (កែត្រូវឡើងវិញ)':'✓ Correct! (Fixed on redo)',
  '🔓 គ្រប់ ១ នាទី ៣០ វិនាទីហើយ! អ្នកអាចបើកមើលចម្លើយ និងដំណោះស្រាយបានឥឡូវនេះ។':'🔓 1 min 30s complete! You can now view the answer and solution.',
  '🔓 គ្រប់ ១ នាទី ៣០ វិនាទីហើយ! ចុចខាងក្រោមដើម្បីមើលដំណោះស្រាយគំរូ។':'🔓 1 min 30s complete! Tap below to view the model solution.',
  '✓ ចម្លើយត្រឹមត្រូវ៖':'✓ Correct answer:','✓ ដំណោះស្រាយគំរូ៖':'✓ Model solution:','💡 មូលហេតុ និងការពន្យល់៖':'💡 Explanation:',
  'តើចម្លើយរបស់អ្នកត្រឹមត្រូវតាមដំណោះស្រាយខាងលើទេ?':'Does your answer match the model solution above?','ខ្ញុំធ្វើត្រូវ':'I got it right','ខ្ញុំធ្វើខុស':'I got it wrong',
  'ចម្លើយរបស់អ្នក៖':'Your answer:','ចម្លើយរបស់ខ្ញុំក៏ត្រូវដែរ — ដាក់ពិន្ទុឱ្យខ្ញុំ':'My answer is also correct — mark right',
  'ចាប់ផ្តើមធ្វើលំហាត់ឥឡូវនេះ':'Start practicing now','រក្សាទុកសន្លឹកលំហាត់ទទេ (PDF)':'Download blank worksheet (PDF)',
  'រក្សាទុកលទ្ធផល + ការពន្យល់ (PDF)':'Save results + explanations (PDF)','រក្សាទុកលំហាត់ + ចម្លើយគំរូ (PDF)':'Save worksheet + answer key (PDF)',
  'ធ្វើជុំថ្មីម្តងទៀត':'Start a new round','ធ្វើលំហាត់ម្តងទៀត':'Practice again',
  '💾 បានរក្សាទុកពិន្ទុ និងកំហុសចូលគណនីរបស់អ្នករួចរាល់ ✓':'💾 Score and mistakes saved to your account ✓',
  '✓ រក្សាទុកពិន្ទុក្នុងគណនីរបស់អ្នក':'✓ Progress saved to your account',
  '🎉 អស្ចារ្យណាស់! អ្នកឆ្លើយត្រូវទាំងអស់ គ្មានកំហុសទេ!':'🎉 Amazing! You got every single question right!',
  'ហាត់ធ្វើឥឡូវ':'Practice now','បើកធំ · សរសេរចម្លើយ':'Full screen · Write answers','បើកធំ · ធ្វើលំហាត់':'Full screen · Practice',
  'PDF (មានចម្លើយ)':'PDF (with answers)','PDF (គ្មានចម្លើយ)':'PDF (blank)','បោះពុម្ពគ្មានចម្លើយ':'Print blank','បោះពុម្ពជាសន្លឹកលំហាត់':'Print worksheet',
  'រក្សាទុក PDF':'Save PDF','ទាញយក PDF':'Download PDF','ប្តូរឈ្មោះ':'Rename',
  'ចូលលំហាត់បន្ទាប់ →':'Next exercise →','បញ្ចប់ និងមើលលទ្ធផល →':'Finish & view results →',
  '🔀 លំដាប់លំហាត់ និងជម្រើស QCM ត្រូវបាន Random ថ្មីរាល់ដង':'🔀 Question order and QCM choices shuffle every time',
  '💡 មានគន្លឹះ (Hint) ជួយណែនាំរបៀបធ្វើតាមលំហាត់នីមួយៗ':'💡 Exercise-specific hints included on every question',
  '✅ ធ្វើត្រូវ ឬខុស អាចបន្តទៅសំណួរបន្ទាប់បានភ្លាម · 🔁 ចប់ឈុតនឹងចេញសំណួរដែលខុសឱ្យធ្វើឡើងវិញ (បើនៅតែខុស រង់ចាំ ១ នាទី ៣០ វិនាទី ទើបមើលដំណោះស្រាយបាន)':'✅ Move on right away after any answer · 🔁 Wrong questions pop up to redo at the end (1.5-min wait if still wrong)',
  '💾 ពិន្ទុ និងកំហុសត្រូវបានរក្សាទុកចូលគណនីរបស់អ្នកដោយស្វ័យប្រវត្តិ':'💾 Scores and mistakes save automatically to your account',
  '📊 ស្ថិតិឃ្លាំងសំណួរសរុប':'📊 Total Question Bank Summary','ធ្វើសមកាលកម្ម':'Sync index','កំពុងផ្ទុក…':'Loading…','កំពុងផ្ទុកហ្វឹកហាត់…':'Loading Practice…',
  'មិនទាន់មានឈុត':'No sets yet','មិនទាន់មានឈុតដែលបានអនុម័តក្នុងមុខវិជ្ជានេះទេ។':'No approved sets in this subject yet.',
  'ស្វែងរកសំណួរក្នុងឈុតនេះដើម្បីកែ ឬលុប…':'Search questions in this set to edit or delete…',

  // Flashcards
  'បង្កើតប័ណ្ណ':'Create cards','ចាប់ផ្តើមរំលឹកឥឡូវនេះ':'Start reviewing now','🔀 រំលឹកប័ណ្ណទាំងអស់':'🔀 Review all cards (shuffled)',
  'មិនទាន់ចាំ (ម្តងទៀត)':'Not yet (again)','ចាំច្បាស់ហើយ ✓':'I know it ✓','ចុចលើប័ណ្ណដើម្បីមើលចម្លើយ':'Tap card to reveal answer',
  '🎉 អស្ចារ្យណាស់! អ្នកបានរំលឹកប័ណ្ណថ្ងៃនេះចប់អស់ហើយ!':'🎉 Great job! You finished today’s review cards!',
  'លុបប័ណ្ណទាំងអស់':'Delete all cards','លុបប័ណ្ណទាំងអស់ឬ?':'Delete all cards?','🔧 កែ format គណិតនៃប័ណ្ណចាស់ដោយ AI':'🔧 Fix math formatting on old cards (AI)',

  // Class Sharing Drawers
  '👥 សំណួរពីមិត្តក្នុងថ្នាក់':'👥 Quizzes from classmates','👥 ប័ណ្ណពីមិត្តក្នុងថ្នាក់':'👥 Cards from classmates',
  '👥 រូបមន្តពីមិត្តក្នុងថ្នាក់':'👥 Formulas from classmates','👥 កិច្ចការពីមិត្តក្នុងថ្នាក់':'👥 Homework from classmates','👥 ឯកសារពីមិត្តក្នុងថ្នាក់':'👥 Files from classmates',
  'ចែករំលែកជាមួយថ្នាក់':'Share with class','រក្សាទុកក្នុងឈុតរបស់ខ្ញុំ':'Save to my sets','ធ្វើតេស្ត':'Take quiz',
  'សាក Gemini ម្តងទៀត':'Retry Gemini','Gemini រួចរាល់ 🧠':'Gemini ready 🧠','Groq រួចរាល់ 🧠':'Groq ready 🧠','មិនទាន់មាន key':'No API key yet',
  'សូមវាយចម្លើយសិន':'Please type an answer first','សូមសរសេរចម្លើយរបស់អ្នកសិន':'Please write your answer first','សូមជ្រើសអក្សរ (ក ខ គ…) ឱ្យគ្រប់ជួរសិន':'Please match every row first',
  'បានចម្លងលីងហ្វឹកហាត់ ✓':'Practice link copied ✓','បានទាញយករូប QR ✓':'QR code downloaded ✓','បានចាប់ផ្តើមជុំថ្មី ✓':'Started a new round ✓','បានធ្វើសមកាលកម្មឃ្លាំងសំណួរ ✓':'Question bank synced ✓',
  'បានកែសំណួរក្នុងឃ្លាំង ✓':'Question updated in bank ✓','បានលុបសំណួរចេញពីឃ្លាំង ✓':'Question removed from bank ✓','បានដកឈុតចេញពីឃ្លាំង ✓':'Set removed from bank ✓',
  '🔊 បើកសំឡេងបែបផែន ✓':'🔊 Sound effects ON ✓','🔇 បិទសំឡេងបែបផែន':'🔇 Sound effects OFF','សំឡេងបែបផែន':'Sound effects','សំឡេងបែបផែន (បើក / បិទ)':'Sound effects (ON / OFF)'
};
const ENTAG={'មេរៀន':'Lesson','កិច្ចការផ្ទះ':'Homework','វិញ្ញាសា':'Exam','រូបមន្ត':'Formulas'};
const SUBJ_EN={'ភាសាខ្មែរ':'Khmer','គណិតវិទ្យា':'Math','រូបវិទ្យា':'Physics','គីមីវិទ្យា':'Chemistry','ជីវវិទ្យា':'Biology','ផែនដីវិទ្យា':'Earth Science','ប្រវត្តិវិទ្យា':'History','ភូមិវិទ្យា':'Geography','សីលធម៌ពលរដ្ឋ':'Civics & Morality','ភាសាអង់គ្លេស':'English'};
const trSubj=s=>SUBJ_EN[s]||ENUI[s]||s;
const ENPAT=[
  [/^(មេរៀន|កិច្ចការផ្ទះ|វិញ្ញាសា|រូបមន្ត) · (\d+)$/,(m,a,n)=>(ENTAG[a]||a)+' · '+n],
  [/^មិនទាន់មាន (មេរៀន|កិច្ចការផ្ទះ|វិញ្ញាសា|រូបមន្ត) ទេ។.*$/,(m,a)=>'No '+(ENTAG[a]||a).toLowerCase()+' files yet. Upload .txt or .md files for AI.'],
  [/^កំណត់ត្រារបស់ខ្ញុំ (\d+)$/,'My notes ($1)'],
  [/AI អានបាន (\d+) តួអក្សរ/,'AI read $1 chars'],
  [/^✍️ ចម្លើយ៖ (.+)$/,(m,a)=>'✍️ Answer: '+({'ធម្មតា':'Normal','ខ្លី':'Short','លម្អិត':'Detailed'}[a]||a)],
  [/^សំណួរទី (\d+)\/(\d+)(?: · (.+))?$/,(m,a,b,c)=>'Question '+a+'/'+b+(c?' · '+(ENUI[c]||c):'')],
  [/^ប័ណ្ណទី (\d+)\/(\d+)$/,'Card $1/$2'],
  [/^ពិន្ទុ (\d+)$/,'Score $1'],
  [/^ពិន្ទុ (\d+) · គ្មានម៉ោងកំណត់$/,'Score $1 · Untimed'],
  [/^កំពុងហាត់ · សំណួរទី (\d+)\/(\d+)$/,'In progress · Question $1/$2'],
  [/^ហាត់សំណួរ · (.+)$/,(m,a)=>'Quiz · '+a.split(' · ').map(trSubj).join(' · ')],
  [/^បានចប់ (\d+)\/(\d+)$/,'Finished $1/$2'],
  [/^📇 មើលប័ណ្ណទាំងអស់ \((\d+)\)$/,'📇 View all cards ($1)'],
  [/^📂 ឈុតសំណួររបស់ខ្ញុំ \((\d+)\)$/,'📂 My quiz sets ($1)'],
  [/^📒 កំហុសរបស់ខ្ញុំ \((.+)\)$/,(m,a)=>'📒 My mistakes ('+trSubj(a)+')'],
  [/^✗ ចម្លើយរបស់ខ្ញុំ៖ /,'✗ My answer: '],
  [/^✓ ចម្លើយត្រឹមត្រូវ៖ /,'✓ Correct answer: '],
  [/^បានជ្រើស (\d+) ក្បួន$/,'$1 rule(s) selected'],
  [/^ថ្ងៃនេះ៖ Gemini (\d+) · Groq (\d+)$/,'Today: Gemini $1 · Groq $2'],
  [/^(\d+) ផ្នែក(?:រូបមន្ត)?$/,'$1 items'],
  [/^កំពុងបង្ហាញ៖ /,'Showing: '],
  [/^មិនទាន់ដាក់មូលហេតុ (\d+)$/,'$1 untagged'],
  [/^នៅសល់ (\d+) ថ្ងៃទៀត$/,'$1 days left'],
  [/^ចាប់ផ្តើមពី៖ (.+) \(ខ្សោយជាងគេ\)$/,(m,a)=>'Start with: '+trSubj(a)+' (weakest)'],
  [/^(\d+) កិច្ចការ · ពិន្ទុ (\d+)%(?: · (\d+) ប័ណ្ណ)?$/,(m,a,b,c)=>a+' tasks · avg '+b+'%'+(c?' · '+c+' cards':'')],
  [/^(\d+) កិច្ចការ(?: · (\d+) ប័ណ្ណ)?$/,(m,a,c)=>a+' tasks'+(c?' · '+c+' cards':'')],
  [/^(\d+) កិច្ចការ$/,'$1 tasks'],
  [/^សួស្តី (.+) 👋$/,'Hi $1 👋'],
  [/^សរុប (\d+) នាទី$/,'Total $1 min'],
  [/^(\d+) នាទី(?: · ពិន្ទុ (\d+)%)?$/,(m,a,b)=>a+' min'+(b?' · score '+b+'%':'')],
  [/^ពិន្ទុមធ្យម (\d+)%$/,'Avg score $1%'],
  [/^កាលវិភាគ ថ្នាក់រៀន(?: · (.+))?$/,(m,a)=>'Class Schedule'+(a?' · '+a:'')],
  [/^ថ្នាក់រៀន · (.+)$/,'Class · $1'],
  [/^❌ សំណួរដែលខុស \((\d+)\)$/,'❌ Wrong answers ($1)'],
  [/^📋 សំណួរទាំងអស់ \((\d+)\)$/,'📋 All questions ($1)'],
  [/^← ជ្រើសលំហាត់ផ្សេងទៀត \((.+)\)$/,(m,a)=>'← Choose another set ('+trSubj(a)+')'],
  [/^📚 មុខវិជ្ជាទាំង ៩$/,'📚 All 9 Subjects'],
  [/^(\d+)% · ✓ ត្រូវ (\d+) · ✗ ខុស (\d+)$/,'$1% · ✓ $2 right · ✗ $3 wrong'],
  [/^✓ ត្រឹមត្រូវ · សំណួរទី (\d+)$/,'✓ Correct · Question $1'],
  [/^✗ មិនត្រឹមត្រូវ · សំណួរទី (\d+)$/,'✗ Incorrect · Question $1'],
  [/^(\d+) ចំណុច · (\d+) ឈុត · (\d+) រូបមន្ត$/,'$1 items · $2 sets · $3 formulas'],
  [/^(\d+) ចំណុច \((\d+) ឈុត\)$/,'$1 items ($2 sets)'],
  [/^📂 ឈុតលំហាត់ \/ សំណួរដែលបានអនុម័ត \((\d+)\)$/,'📂 Approved sets ($1)'],
  [/^📐 តារាងរូបមន្តដែលបានអនុម័ត \((\d+)\)$/,'📐 Approved formula sheets ($1)'],
  [/^បង្កើតគន្លឹះទាំងអស់ \((\d+)\)$/,'Generate all hints ($1)'],
  [/^បង្កើតគន្លឹះ \((\d+)\)$/,'Generate hints ($1)'],
  [/^មើលដំណោះស្រាយ \((\d+:\d+)\)$/,'View solution ($1)'],
  [/^⏳ សូមគិត និងសាកល្បងធ្វើដោយខ្លួនឯងសិន — អាចបើកមើលចម្លើយ និងដំណោះស្រាយក្នុង (\d+:\d+)$/,'⏳ Think & try solving it first — solution unlocks in $1'],
  [/^🔒 ដំណោះស្រាយ និងចម្លើយត្រឹមត្រូវនឹងបើកក្នុង (\d+:\d+)$/,'🔒 Solution & answer unlock in $1'],
  [/^ចម្លង ID \((.+)\)$/,'Copy ID ($1)'],
  [/^កំពុងបង្កើតប័ណ្ណ /,'Creating cards '],
  [/^កំពុងបង្កើតសំណួរ /,'Creating questions '],
  [/^បានបង្កើត (\d+) ប័ណ្ណ ✓$/,'Created $1 cards ✓'],
  [/^បានផ្ទុកឡើង (\d+) ឯកសារ ✓.*$/,'Uploaded $1 file(s) ✓'],
  [/^បានរក្សាទុក (\d+) ឯកសារ ✓$/,'Saved $1 file(s) ✓'],
  [/ · ប្រគល់ /g,' · Due '],
  [/ · ពី /g,' · from '],
  [/ · របស់ខ្ញុំ/g,' · mine'],
  [/ \(អ្នក\)$/,' (You)']
];
const ENKH=/[ក-៿]/;
function trE(t){
  const lead=t.match(/^\s*/)[0],trail=t.match(/\s*$/)[0],n=t.trim().replace(/\s+/g,' ');
  if(!n||!ENKH.test(n))return t;
  let r=ENUI[n];
  if(r===undefined){let m=n;for(const [re,f] of ENPAT)m=m.replace(re,f);if(m!==n)r=m}
  return r===undefined?t:lead+r+trail;
}
const ENSCOPE='#app,#auth,#fv,#aiv,#mde,#lp-m,#mk-m,#src-m,#moeys-m,#khe-m,#qzv,#wsv,#gqv,#bm-m,#qr-m,#toast,#jobdock,#rules-m,#share-m,#wsb-m,#qzm-m,#lkm-m,#vz-m,#aiform-m,#aiterms-m,#aith-m,#tools-dlg';
const ENSKIP_SEL='.md,.noen,.qq,.gqq,.qo,.gqo,.katex,.katex-display,.rpl-ink,svg,script,style,canvas,code,pre';
const enSkip=el=>!el||!!el.closest(ENSKIP_SEL);
function enApply(root){
  if(!isEN()||!root||root.nodeType!=1||enSkip(root))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
    acceptNode(nd){
      const p=nd.parentElement;
      if(!p||enSkip(p))return NodeFilter.FILTER_REJECT;
      return ENKH.test(nd.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
    }
  }),ns=[];let n;
  while(n=w.nextNode())ns.push(n);
  for(const x of ns){const v=trE(x.nodeValue);if(v!==x.nodeValue)x.nodeValue=v}
  const el=[...root.querySelectorAll('[placeholder],[title],[aria-label],optgroup[label]')];if(root.matches('[placeholder],[title],[aria-label],optgroup[label]'))el.push(root);
  for(const e of el){if(enSkip(e))continue;for(const a of ['placeholder','title','aria-label','label']){const v=e.getAttribute(a);if(v&&ENKH.test(v)){const t=trE(v);if(t!==v)e.setAttribute(a,t)}}}
}
function applyGlobalLang(){
  if(uiLang()=='en'){
    document.documentElement.lang='en';
    document.title='NGS-HUB — Grade 12 Study Hub';
    enApply(document.body);
  }
}
new MutationObserver(ms=>{
  if(!isEN())return;
  const seen=new Set();
  for(const m of ms){
    if(m.type=='characterData'){
      const nd=m.target,p=nd.parentElement;
      if(p&&!enSkip(p)&&p.closest(ENSCOPE)&&ENKH.test(nd.nodeValue)){const v=trE(nd.nodeValue);if(v!==nd.nodeValue)nd.nodeValue=v}
      continue;
    }
    for(const nd of m.addedNodes){
      if(nd.nodeType==3){
        const p=nd.parentElement;
        if(p&&!enSkip(p)&&p.closest(ENSCOPE)&&ENKH.test(nd.nodeValue)){const v=trE(nd.nodeValue);if(v!==nd.nodeValue)nd.nodeValue=v}
      }else if(nd.nodeType==1){
        if(nd.classList&&(nd.classList.contains('rpl-ink')||nd.classList.contains('katex')||nd.classList.contains('katex-display')))continue;
        if(seen.has(nd)||enSkip(nd))continue;
        if(nd.closest(ENSCOPE)||nd.matches?.(ENSCOPE)){seen.add(nd);enApply(nd)}
      }
    }
  }
}).observe(document.body,{childList:true,subtree:true,characterData:true});
{const _cf=window.confirm.bind(window);window.confirm=m=>_cf(isEN()?trE(String(m)):m)}
// ---------- ENGLISH WRITING COACH: mistakes found by "✅ Check my writing" are saved and summarised in the Mistakes tab ----------
const WCATS=['Verb tense','Subject-verb agreement','Articles','Prepositions','Spelling','Punctuation','Word choice','Word order','Plurals','Other'];
function extractWM(r){
  let items=[];const m=String(r).match(/<mistakes>([\s\S]*?)(?:<\/mistakes>|$)/i);
  if(m){try{const j=JSON.parse(m[1].replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,'').trim());if(Array.isArray(j))items=j}catch(e){}}
  return{text:String(r).replace(/<mistakes>[\s\S]*?(?:<\/mistakes>|$)/gi,'').trim(),items};
}
function addWM(items){
  const d=sd('eng'),L=d.wm||(d.wm=[]);let n=0;
  for(const x of items.slice(0,12)){
    if(!x||typeof x!='object')continue;
    const bad=String(x.bad||'').trim().slice(0,160),good=String(x.good||'').trim().slice(0,160);
    if(!bad||!good||bad.toLowerCase()==good.toLowerCase())continue;
    const cat=WCATS.find(c=>c.toLowerCase()==String(x.cat||'').trim().toLowerCase())||'Other',rule=String(x.rule||'').trim().slice(0,220);
    const f=L.find(y=>y.bad.toLowerCase()==bad.toLowerCase()&&y.good.toLowerCase()==good.toLowerCase());
    if(f){f.n=(f.n||1)+1;f.ts=Date.now();if(rule)f.rule=rule}
    else{L.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),bad,good,cat,rule,n:1,ts:Date.now()});n++}
  }
  if(L.length>300)d.wm=L.slice(-300);
  save('eng');return n;
}
function wmHTML(){
  const L=sd('eng').wm||[],cnt={};L.forEach(x=>{cnt[x.cat]=(cnt[x.cat]||0)+(x.n||1)});
  const cats=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
  if(!L.length)return `<div class="glass-soft p-3.5 mb-3"><h4 class="font-bold text-sm">✍️ Writing weak spots</h4><p class="text-xs text-slate-400 mt-1">Tap <b>✅ Check my writing</b> in the AI Tutor tab. Every mistake the AI finds is saved here, so you can see which rules you break most.</p></div>`;
  return `<div class="glass-soft p-3.5 mb-3"><div class="flex items-center justify-between"><h4 class="font-bold text-sm">✍️ Writing weak spots</h4><span class="text-xs text-slate-400">${L.length} saved</span></div>
    <div class="mt-2 space-y-1.5">${cats.map(([c,n])=>`<div class="text-xs"><div class="flex justify-between mb-0.5"><span>${esc(c)}</span><span class="text-slate-400">×${n}</span></div><div class="h-1.5 rounded bg-slate-700/40 overflow-hidden"><div class="h-full rounded bg-pink-500" style="width:${Math.max(6,Math.round(n/cats[0][1]*100))}%"></div></div></div>`).join('')}</div>
    <div class="flex flex-wrap gap-2 mt-3"><button data-a="wprac" data-v="${encodeURIComponent(cats[0][0])}" class="chip">🔁 Practice: ${esc(cats[0][0])}</button><button data-a="wprac" data-v="" class="chip">🔁 Practice all</button><button data-a="wclr" class="chip text-red-300">Clear</button></div>
    <details class="mt-3"><summary class="cursor-pointer text-xs text-slate-300">Show all mistakes</summary><div class="mt-2 space-y-2">${L.slice().reverse().slice(0,80).map(x=>`<div class="rounded-xl p-2.5 bg-black/10 text-sm flex items-start gap-2"><div class="min-w-0 flex-1"><p><span class="line-through text-red-300 break-words">${esc(x.bad)}</span> → <span class="text-emerald-300 break-words">${esc(x.good)}</span></p>${x.rule?`<p class="text-xs text-slate-400 mt-0.5">${esc(x.rule)}</p>`:''}<p class="text-[11px] text-slate-500 mt-0.5">${esc(x.cat)}${x.n>1?' · ×'+x.n:''}</p></div><button data-a="wdel" data-v="${x.id}" class="shrink-0 text-slate-500 hover:text-red-400 px-1.5" title="Delete"><i class="fa-solid fa-trash text-xs"></i></button></div>`).join('')}</div></details></div>`;
}
A.wdel=id=>{const d=sd('eng');d.wm=(d.wm||[]).filter(x=>x.id!=id);save('eng');mist()};
A.wclr=()=>{if(confirm('Clear all saved writing mistakes?')){sd('eng').wm=[];save('eng');mist()}};
A.wprac=v=>{
  const cat=decodeURIComponent(v||''),L=(sd('eng').wm||[]).filter(x=>!cat||x.cat==cat).slice(-6);if(!L.length)return;
  tab='ai';render();const ci=$('#ci');
  if(ci){ci.value='Give me 6 short practice sentences (fill in the blank, or find and fix the mistake) on '+(cat||'my weak spots')+', based on mistakes I really made: '+L.map(x=>'"'+x.bad+'" → "'+x.good+'"').join('; ')+'. Give them one at a time: wait for my answer, then correct it and explain the rule before the next one.';A.send()}
};

// ---------- SHARE: send an AI answer or a note to Telegram / Messenger / anything in the phone's share menu ----------
const SUPS={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','n':'ⁿ'},SUBS={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','+':'₊','-':'₋'};
const TEXSYM={times:' × ',cdot:' · ',pi:'π',Delta:'Δ',delta:'δ',alpha:'α',beta:'β',gamma:'γ',theta:'θ',lambda:'λ',mu:'μ',omega:'ω',Omega:'Ω',sigma:'σ',Sigma:'Σ',rho:'ρ',epsilon:'ε',varepsilon:'ε',phi:'φ',rightarrow:' → ',to:' → ',Rightarrow:' ⇒ ',leftrightarrow:' ↔ ',rightleftharpoons:' ⇌ ',leq:' ≤ ',le:' ≤ ',geq:' ≥ ',ge:' ≥ ',neq:' ≠ ',approx:' ≈ ',pm:' ± ',infty:'∞',circ:'°',degree:'°',cdots:'…',ldots:'…',int:'∫',sum:'Σ',left:'',right:'',quad:' ',qquad:'  '},TEXFN=new Set(['log','ln','sin','cos','tan','cot','exp','lim','max','min']);
function texToText(x){
  let s=String(x);
  for(let i=0;i<3;i++)s=s.replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'($1)/($2)').replace(/\\sqrt\s*\{([^{}]*)\}/g,'√($1)').replace(/\\(?:mathrm|text|mathbf|textbf|operatorname)\s*\{([^{}]*)\}/g,'$1');
  s=s.replace(/\\([A-Za-z]+)( ?)/g,(m,n,sp)=>n in TEXSYM?TEXSYM[n]:TEXFN.has(n)?n+(sp||''):m);
  s=s.replace(/\^\{([^{}]*)\}/g,(m,a)=>[...a].every(c=>SUPS[c])?[...a].map(c=>SUPS[c]).join(''):'^('+a+')').replace(/\^([0-9n+-])/g,(m,a)=>SUPS[a]||m);
  s=s.replace(/_\{([^{}]*)\}/g,(m,a)=>[...a].every(c=>SUBS[c])?[...a].map(c=>SUBS[c]).join(''):'_('+a+')').replace(/_([0-9])/g,(m,a)=>SUBS[a]);
  return s.replace(/\\\\/g,' ').replace(/\\[,;!: ]/g,' ').replace(/[{}]/g,'').replace(/\s+/g,' ').trim();
}
function plainText(md0){
  let t=String(md0||'');
  t=t.replace(/\$\$([\s\S]+?)\$\$/g,(m,a)=>texToText(a)).replace(/\$([^$\n]+?)\$/g,(m,a)=>texToText(a)).replace(/\\\(([\s\S]+?)\\\)/g,(m,a)=>texToText(a)).replace(/\\\[([\s\S]+?)\\\]/g,(m,a)=>texToText(a));
  return t.split('\n').filter(l=>!/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l)).join('\n')
    .replace(/^[ \t]*#{1,6}[ \t]*/gm,'').replace(/\*\*(.+?)\*\*/g,'$1').replace(/__(.+?)__/g,'$1').replace(/`([^`\n]+)`/g,'$1')
    .replace(/^[ \t]*>[ \t]?/gm,'').replace(/^[ \t]*[-*+][ \t]+/gm,'• ').replace(/^[ \t]*\|[ \t]*/gm,'').replace(/[ \t]*\|[ \t]*$/gm,'').replace(/[ \t]*\|[ \t]*/g,' | ')
    .replace(/\n{3,}/g,'\n\n').trim();
}
async function shareOut(title,body,isMd=true){
  const core=isMd?plainText(body):String(body||'').trim();if(!core)return;
  const text=(title?'📚 '+title+'\n\n':'')+core+'\n\n— NGS-HUB · '+location.origin+location.pathname;
  try{
    if(navigator.share){
      if(text.length>3500&&navigator.canShare){const f=new File([text],'NGS-HUB.txt',{type:'text/plain'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'NGS-HUB'});return}}
      await navigator.share({title:'NGS-HUB',text});return;
    }
  }catch(e){if(e&&e.name=='AbortError')return}
  try{await navigator.clipboard.writeText(text);toast('បានចម្លងសម្រាប់ចែករំលែក ✓ — បិទភ្ជាប់ក្នុង Telegram / Messenger')}catch(e){toast('មិនអាចចែករំលែកបានទេ')}
}
A.shmsg=i=>{const m=chat[ck(view)]?.[i];if(m)shareOut(subj(view)[1],cleanAI(m.content,false))};
A.nshare=id=>{const n=(sd(view).nl||[]).find(x=>x.id==id);if(!n)return;const t=String(n.t||'').replace(/^💬\s*/,'');shareOut(subj(view)[1],(t?t+'\n\n':'')+(n.b||''),!!n.md)};

// ---------- PHOTO CLEAN-UP + SYMBOL KEYBOARD ----------
// grey + auto-levels + gentle S-curve: pen on paper stays dark, shaded paper turns white, so handwriting reads much better in a dim photo
function cleanPhoto(u){return new Promise(ok=>{const i=new Image();i.onerror=()=>ok(u);i.onload=()=>{
  try{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);
  const im=x.getImageData(0,0,c.width,c.height),d=im.data,n=c.width*c.height,h=new Uint32Array(256);
  for(let p=0;p<d.length;p+=4){const g=(d[p]*.299+d[p+1]*.587+d[p+2]*.114)|0;d[p]=g;h[g]++}
  let lo=0,hi=255,a=0;for(let v=0;v<256;v++){a+=h[v];if(a>=n*.01){lo=v;break}}a=0;for(let v=0;v<256;v++){a+=h[v];if(a>=n*.7){hi=v;break}}
  if(hi-lo<30){hi=Math.min(255,lo+30)}
  const lut=new Uint8Array(256);for(let v=0;v<256;v++){let t=Math.min(1,Math.max(0,(v-lo)/(hi-lo)));t=t*t*(3-2*t);lut[v]=Math.round(t*255)}
  for(let p=0;p<d.length;p+=4){const g=lut[d[p]];d[p]=d[p+1]=d[p+2]=g}
  x.putImageData(im,0,0);ok(c.toDataURL('image/jpeg',.85))}catch(e){ok(u)}};i.src=u})}
const SYMS='² ³ ⁿ ⁻¹ √ ∛ π ∫ Σ Δ ∞ ± × ÷ ≤ ≥ ≠ ≈ → ⇌ ° ½ α β θ λ μ ω Ω ε ρ ₀ ₁ ₂ ₃ ₄ ⁺ ⁻'.split(' ');
const symRow=(x='')=>`<div class="symrow flex gap-1 overflow-x-auto pb-1 ${x}" role="toolbar" aria-label="និមិត្តសញ្ញា">${SYMS.map(s=>`<button type="button" data-a="symi" data-v="${s}" class="chip sym">${s}</button>`).join('')}</div>`;
let SYMT=null;
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('textarea,input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=date])'))SYMT=e.target});
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('.symrow'))e.preventDefault()});
A.symi=v=>{const el=SYMT&&document.contains(SYMT)?SYMT:$('#ci');if(!el)return;const a=el.selectionStart??el.value.length,b=el.selectionEnd??a;el.value=el.value.slice(0,a)+v+el.value.slice(b);el.focus();try{el.setSelectionRange(a+v.length,a+v.length)}catch(e){}el.dispatchEvent(new Event('input',{bubbles:true}))};
A.symt=()=>{const r=$('#symr');if(r)r.classList.toggle('hide');AI_PLUS=false;$('#ai-plus-menu')?.classList.add('hide');$('#ai-plus-btn')?.classList.remove('on')};

// ---------- CHECK MY WORK (ពិនិត្យការងារខ្ញុំ) ----------
// The student photographs (or types) their own solution. Stage 1: a vision model only TRANSCRIBES it (so the student can see what was read);
// stage 2: a text model solves the problem itself and marks the transcription step by step; stage 3 (sciences): an independent re-check.
const CKS={},CKBUSY={};
const CK_TRANSCRIBE='You are a careful OCR transcriber for a Cambodian Grade 12 student\'s handwritten work (Khmer script is not Thai or Lao: never output Thai or Lao letters). Transcribe EXACTLY what the student wrote, line by line, and KEEP their mistakes as written - never solve, correct, judge or add anything. Output format: first line "PROBLEM: <the problem statement if it is visible on the page, otherwise (not shown)>", second line "WORK:", then the student\'s lines (one step per line). Write maths in LaTeX inside $...$. Keep Khmer text as written. Use [?] for any part you cannot read.';
const CK_RULES0=k=>' MODE: CHECK-MY-WORK. You are marking the student\'s OWN work, not teaching a new lesson. '+
 (SCI.has(k)
  ?'First solve the problem yourself, completely and independently, and verify your result (substitution, units, plausibility) BEFORE judging the student\'s result. Then compare the student\'s work line by line. Never call a step wrong unless you have verified that it is wrong; if a line is unreadable or ambiguous write "មិនច្បាស់" instead of marking it wrong. If the student reaches a correct answer by a different valid method, mark it correct. A later step that is correct given an earlier mistake is marked ✅ (តាមលទ្ធផលមុន).'
  :'Judge the student\'s answer for factual accuracy against the Cambodian MoEYS Grade 12 textbook, completeness and structure (and, for English, grammar and vocabulary). Quote the exact parts that are wrong or missing. Never invent facts; if you are unsure say so.')+
 ' Reply ONLY in Khmer with exactly these four sections (markdown headings as written):\n'+
 '### 🎯 លទ្ធផល\n<one line verdict: ត្រូវទាំងស្រុង / ត្រូវមួយផ្នែក / ខុស> · ពិន្ទុប្រហាក់ប្រហែល៖ X/10 (short reason: method marks and final answer)\n'+
 '### 🔎 ពិនិត្យម្តងមួយជំហាន\n<numbered list, one line per student step: the step in short - ✅ ត្រូវ or ❌ ខុស plus the reason. Put "⚠️ កំហុសដំបូង" on the first wrong step.>\n'+
 '### 🛠 កែឱ្យត្រូវ\n<the correct solution from the first wrong step to the final answer'+(SCI.has(k)?', maths in LaTeX, final answer in $\\boxed{...}$':'')+'; if everything is correct write "គ្មានកំហុស 🎉" and one way to make the answer shorter or stronger>\n'+
 '### 💡 ដំបូន្មាន\n<the type of mistake (គណនា / រូបមន្ត / ឯកតា / ខ្វះជំហាន / យល់ខុសសំណួរ …) and one concrete tip to avoid it next time, at most 2 lines>\n'+
 'Be kind but exact. Do not repeat the transcription.';
const CK_RULES=k=>k!='eng'?CK_RULES0(k):' MODE: CHECK-MY-WORK. You are marking the student\'s OWN English work (an answer, a paragraph or an exercise), not teaching a new lesson. Judge grammar, spelling, vocabulary, punctuation, sentence structure and, when there is a question, whether the answer is correct and complete. Quote the exact words that are wrong. Never invent rules; if you are unsure, say so. If part of a photo is unreadable write "unclear" instead of marking it wrong. Reply ONLY in English with exactly these four sections (markdown headings as written):\n'+
 '### 🎯 Result\n<one line verdict: Correct / Partly correct / Needs work> · approximate score: X/10 (short reason)\n'+
 '### 🔎 Line-by-line check\n<numbered list, one line per sentence or step: ✅ correct or ❌ wrong, plus the reason and the rule. Put "⚠️ First mistake" on the first wrong item.>\n'+
 '### 🛠 Corrected version\n<the corrected text or answer; if everything is correct write "No mistakes 🎉" and one way to make it stronger>\n'+
 '### 💡 Tip\n<the type of mistake (grammar / spelling / vocabulary / punctuation / meaning …) and one concrete tip to avoid it next time, at most 2 lines>\n'+
 'After the four sections, on new lines, list every mistake as JSON between the tags <mistakes> and </mistakes>: an array (at most 12 items) of {"bad":"<the exact wrong words copied from the student\'s text>","good":"<the corrected words>","cat":"<exactly one of: Verb tense, Subject-verb agreement, Articles, Prepositions, Spelling, Punctuation, Word choice, Word order, Plurals, Other>","rule":"<the rule in one short sentence>"}. Use [] when there are no mistakes. Write nothing after </mistakes>. '+
 'Be kind but exact. Do not repeat the transcription.';
// Wording of the ✅ check panel for each subject (a History student must not see a maths example)
const CKX=k=>{
  if(k=='eng')return {ql:'Task or question (optional — if it is not in the photo)',qp:'e.g. Write a paragraph about your hometown',al:'Or paste / type your writing',ap:'Paste or type your writing here…'};
  const sol=SCI.has(k)&&k!='bio',ql=sol?'លំហាត់ / សំណួរ (ជម្រើស — បើមិនមាននៅក្នុងរូប)':'សំណួរ / លំហាត់ (ជម្រើស — បើមិនមាននៅក្នុងរូប)';
  const qp={math:'ឧ. ដោះស្រាយសមីការ z² + 2z + 5 = 0',phys:'ឧ. វត្ថុធ្លាក់ដោយសេរីពីកម្ពស់ 45 m។ គណនាល្បឿនពេលប៉ះដី (g = 10 m/s²)',chem:'ឧ. គណនាកំហាប់ម៉ូលនៃសូលុយស្យុងដែលមាន NaOH 4 g ក្នុង 500 mL',bio:'ឧ. ពន្យល់ពីដំណើរការធ្វើរស្មីសំយោគ',hist:'ឧ. ចូរពន្យល់ពីមូលហេតុនៃសង្គ្រាមលោកលើកទី២',geo:'ឧ. ចូរពន្យល់ពីលក្ខណៈអាកាសធាតុមូសុងនៅអាស៊ីអាគ្នេយ៍',earth:'ឧ. ចូរពន្យល់ពីមូលហេតុនៃការកើតរញ្ជួយដី',civ:'ឧ. ចូរពន្យល់ពីសិទ្ធិ និងករណីយកិច្ចរបស់ពលរដ្ឋ',khm:'ឧ. សរសេរកិច្ចតែងសេចក្តីអំពី «សារៈសំខាន់នៃការអប់រំ»'}[k]||'ឧ. សំណួរដែលអ្នកចង់ពិនិត្យ';
  return {ql,qp,al:k=='khm'?'ឬវាយកិច្ចតែង / ចម្លើយរបស់អ្នកជាអក្សរ':'ឬវាយចម្លើយរបស់អ្នកជាអក្សរ',ap:sol?'សរសេរជំហានដោះស្រាយរបស់អ្នកនៅទីនេះ…':k=='khm'?'សរសេរកិច្ចតែង ឬចម្លើយរបស់អ្នកនៅទីនេះ…':'សរសេរចម្លើយ ឬការពន្យល់របស់អ្នកនៅទីនេះ…'};
};
function ckUI(){
  const z=$('#ckw');if(!z)return;
  const k=view,S0=CKS[k]||(CKS[k]={imgs:[],q:'',a:'',open:false});
  if(CKBUSY[k]){z.innerHTML='<div class="rounded-2xl p-3 border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300 animate-pulse"><i class="fa-solid fa-magnifying-glass-chart mr-1"></i>កំពុងពិនិត្យការងាររបស់អ្នក… អ្នកអាចទៅផ្ទាំងផ្សេងបាន ចម្លើយនឹងរង់ចាំអ្នកក្នុងការសន្ទនា</div>';return}
  if(!S0.open){z.innerHTML='';return}
  z.innerHTML=`<div class="glass-soft p-3 space-y-2.5 border border-emerald-500/30">
    <div class="flex items-center justify-between"><b class="text-sm">✅ ពិនិត្យការងារខ្ញុំ</b><button data-a="ckclose" class="text-xs text-slate-400 hover:text-red-400" title="បិទ"><i class="fa-solid fa-xmark"></i></button></div>
    <label class="block text-[11px] text-slate-400">${CKX(k).ql}<textarea id="ckq" rows="2" class="inp mt-1" placeholder="${CKX(k).qp}"></textarea></label>
    <div class="flex flex-wrap items-center gap-2"><label class="btn btn-sec cursor-pointer"><i class="fa-solid fa-camera"></i>ថតចម្លើយ / ជ្រើសរូប<input id="ckf" type="file" accept="image/*" multiple class="hide"></label>${S0.imgs.length?`<span class="text-xs text-emerald-300">📷 ${S0.imgs.length}/3</span>`:'<span class="text-[11px] text-slate-500">អតិបរមា ៣ រូប</span>'}</div>
    ${S0.imgs.length?`<div class="flex flex-wrap gap-2">${S0.imgs.map((u,i)=>`<div class="relative"><img src="${u}" alt="" class="h-16 w-16 object-cover rounded-lg border border-slate-600/40"><button data-a="ckrm" data-v="${i}" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] leading-none flex items-center justify-center" aria-label="ដកចេញ">✕</button></div>`).join('')}</div>`:''}
    ${SCI.has(k)?symRow():''}<label class="block text-[11px] text-slate-400">${CKX(k).al}<textarea id="cka" rows="4" class="inp mt-1" placeholder="${CKX(k).ap}"></textarea></label>
    <button data-a="ckgo" class="btn w-full"><i class="fa-solid fa-magnifying-glass-chart"></i>ពិនិត្យឥឡូវនេះ</button>
    <p class="text-[11px] text-slate-500">💡 ថតឱ្យភ្លឺ ត្រង់ និងអក្សរច្បាស់។ AI នឹងបង្ហាញអ្វីដែលវាអាន — បើអានខុស សូមថតម្តងទៀត។</p></div>`;
  const q=$('#ckq'),a=$('#cka');q.value=S0.q||'';a.value=S0.a||'';q.oninput=()=>{S0.q=q.value};a.oninput=()=>{S0.a=a.value};
  $('#ckf').onchange=async e=>{const fs=[...e.target.files];e.target.value='';for(const f of fs){if(S0.imgs.length>=3){toast('អតិបរមា ៣ រូប');break}try{S0.imgs.push(await cleanPhoto(await shrink(f,1400)))}catch(_){toast('មិនអាចអានរូបភាពនេះបានទេ')}}if(view==k&&tab=='ai')ckUI()};
}
A.cktoggle=()=>{const S0=CKS[view]||(CKS[view]={imgs:[],q:'',a:''});S0.open=!S0.open;ckUI();if(S0.open){$('#ckw')?.scrollIntoView({block:'nearest'});$('#ckq')?.focus()}};
A.ckopen=()=>{(CKS[view]||(CKS[view]={imgs:[],q:'',a:''})).open=true;ckUI();$('#ckq')?.focus()};
A.ckclose=()=>{if(CKS[view])CKS[view].open=false;ckUI()};
A.ckrm=i=>{CKS[view]?.imgs.splice(+i,1);ckUI()};
A.ckgo=async()=>{
  const k=view,S0=CKS[k];if(!S0)return;
  if(needNet())return;if(CKBUSY[k])return toast('កំពុងពិនិត្យ… សូមរង់ចាំបន្តិច');
  const q=(S0.q||'').trim(),a=(S0.a||'').trim();let imgs=[...S0.imgs];
  if(!imgs.length&&a.length<3)return toast('សូមថតរូបចម្លើយរបស់អ្នក ឬវាយចម្លើយជាអក្សរ');
  const cc=ck(k);await loadChat(cc);const c=chat[cc];
  CKBUSY[k]=1;CKS[k]={imgs:[],q:'',a:'',open:false};
  c.push({role:'user',content:'✅ ពិនិត្យការងារ'+(imgs.length?' · 📷 '+imgs.length+' រូប':'')+(q?'\n'+q:'')+(a?'\n'+a.slice(0,500):'')});
  PEND[cc]=Date.now();saveChat(cc);
  if(view==k&&tab=='ai'){ckUI();draw($('#cl'),c,true)}
  let msg='',work=a,how=imgs.length?'photo':'typed';
  try{
    if(imgs.length){
      prog('📖 កំពុងអានការងាររបស់អ្នក…');
      const tm=us=>ask([{role:'system',content:CK_TRANSCRIBE},{role:'user',content:[{type:'text',text:(q?'PROBLEM (typed by the student): '+q+'\n':'')+'Transcribe the student\'s handwritten work in the picture'+(us.length>1?'s (in order)':'')+'.'},...us.map(u=>({type:'image_url',image_url:{url:u}}))]}],false,true);
      let tr=await tm(imgs);
      if(!tr&&/413|too large|request/i.test(ERR||'')){imgs=await Promise.all(imgs.map(async u=>shrink(await (await fetch(u)).blob(),900)));tr=await tm(imgs)}
      if(tr&&tr.trim().length>10)work=(a?'(typed) '+a+'\n':'')+tr.trim();
      else{ // last resort: simple on-device OCR, which is poor on handwriting
        prog('📖 កំពុងអានដោយឧបករណ៍សាមញ្ញ…');let ot='';for(const u of imgs)ot+=(await ocr(u))+'\n';ot=ot.trim();
        if(ot.length>8){work=(a?a+'\n':'')+ot;how='ocr'}else if(!a){msg='⚠ AI មិនអាចអានរូបភាពបានទេឥឡូវនេះ។ សូមថតម្តងទៀតឱ្យភ្លឺ និងច្បាស់ ឬវាយចម្លើយជាអក្សរ'+(ERR?` (${ERR})`:'')}
      }
    }
    if(!msg){
      prog('🔎 កំពុងពិនិត្យម្តងមួយជំហាន…');
      const ctx=await getSrc(k,aiSrcOf(k),q||work.slice(0,300));
      const user='PROBLEM:\n'+(q||'(not typed — it may be written at the top of the transcription)')+'\n\nSTUDENT WORK ('+(how=='ocr'?'read by basic OCR — may be badly garbled; if it is unreadable say so and ask for a clearer photo instead of marking steps wrong':how=='photo'?'transcribed from a handwritten photo — may contain reading errors':'typed by the student')+'):\n"""'+work.slice(0,6000)+'"""';
      let r=await ask([{role:'system',content:sys(k)+CK_RULES(k)+(ctx?'\n\nREFERENCE — the student\'s lessons and notes:\n"""'+ctx.slice(0,6000)+'"""':'')},{role:'user',content:user}],false,false);

      if(r&&k=='eng'){const wm=extractWM(r);if(wm.text)r=wm.text;if(wm.items.length){const n=addWM(wm.items);if(n)toast('✍️ '+n+' new mistake'+(n>1?'s':'')+' saved in the Mistakes tab')}}
      if(r){
        const tbl=how!='typed'?'**📝 AI អានការងាររបស់អ្នកបែបនេះ** _(បើអានខុស សូមថតម្តងទៀតឱ្យច្បាស់)_\n\n'+work.split('\n').filter(l=>l.trim()).map(l=>'> '+l.trim()).join('\n')+'\n\n---\n\n':'';
        c.push({role:'assistant',by:WHO,content:tbl+cleanAI(r,false)});
      }else msg='⚠ AI កំពុងរវល់ មិនអាចពិនិត្យបានទេ។ សូមព្យាយាមម្តងទៀតបន្តិចក្រោយ'+(ERR?` (${ERR})`:'');
    }
  }catch(e){msg='⚠ មានបញ្ហា៖ '+String(e.message||e).slice(0,120)}
  if(msg)c.push({role:'assistant',by:'',content:msg});
  CKBUSY[k]=0;PEND[cc]=0;endProg();saveChat(cc);
  if(view==k&&tab=='ai'){ckUI();if(ck(k)==cc)draw($('#cl'),c)}
};

// ---------- FLASHCARDS ----------
let CQ=[],CI=0,CF=false,CQK=''; // CQK = subject of the review session in progress, so it can be resumed
const dueC=k=>(sd(k).cards||[]).filter(c=>c.due<=today());
function cards(){
  const k=view,en=isEN(),n=(sd(k).cards||[]).length,d=dueC(k).length;
  $('#pane').innerHTML=`<div class="space-y-2 mb-3"><div id="cd-src"></div><div id="cd-lp" class="hide"></div><div class="flex flex-col sm:flex-row gap-2"><input id="qt" class="inp sm:flex-1 min-w-0" placeholder="${en?'Topic':'ប្រធានបទ'}"><div class="flex gap-2 items-center sm:shrink-0"><input id="cn" type="number" min="1" max="150" value="" placeholder="${en?'Qty':'ចំនួន'}" class="inp shrink-0 text-center" style="width:82px" title="${en?'Number of cards':'ចំនួនប័ណ្ណ'}"><button data-a="mkc" class="btn flex-1 sm:flex-none whitespace-nowrap shrink-0"><i class="fa-solid fa-plus"></i><span>${en?'Create cards':'បង្កើតប័ណ្ណ'}</span></button></div></div>
</div>
  ${d&&n>d?'<div class="grid grid-cols-2 gap-2"><button data-a="cstudy" class="btn text-xs sm:text-sm">ចាប់ផ្តើមរំលឹកឥឡូវនេះ</button><button data-a="cstudyall" class="btn btn-sec text-xs sm:text-sm">🔀 រំលឹកប័ណ្ណទាំងអស់</button></div>':d?'<button data-a="cstudy" class="btn w-full">ចាប់ផ្តើមរំលឹកឥឡូវនេះ</button>':n?'<button data-a="cstudyall" class="btn w-full">🔀 រំលឹកប័ណ្ណទាំងអស់</button>':''}
  <div id="cs" class="mt-3"></div>${cardList(k)}
  ${shBox('c')}
  ${(sd(view).cards||[]).some(mathy)?'<button data-a="fixcards" class="text-xs text-blue-300 mt-3 mr-4 hover:underline">🔧 កែ format គណិតនៃប័ណ្ណចាស់ដោយ AI</button>':''}${n?'<button data-a="cclear" class="text-xs text-red-400 mt-3 hover:underline">លុបប័ណ្ណទាំងអស់</button>':''}`;
  mountMultiSrcPicker(k,$('#cd-src'),$('#cd-lp'),CDSUB[k]||'all',(v,tp)=>{CDSUB[k]=v;CDLES[k]=tp?{title:tp}:null});
  shWire();rm($('#pane'));
  if(CQK===k&&CQ.length&&CI<CQ.length)showC();
  
}
// every card of the subject stays visible (and deletable) here, so nothing seems to "disappear" after it is generated
function cardList(k){
  const d=sd(k),all=d.cards||[];if(!all.length)return '';
  const order=[];for(let i=all.length-1;i>=0;i--){const g=all[i].g||'';if(!order.includes(g))order.push(g)}
  const btn=(a,v,ic,t,cl='')=>`<button data-a="${a}" data-v="${v}" title="${t}" aria-label="${t}" class="${cl||'text-slate-300 hover:text-white'}"><i class="fa-solid ${ic}"></i></button>`;
  const one=([c,i])=>`<div class="rounded-xl p-2.5 bg-black/10 text-sm flex justify-between gap-2"><div class="min-w-0"><div class="font-semibold break-words md">${md(c.f)}</div><div class="text-slate-300 mt-1 break-words md">${md(c.b)}</div></div><button data-a="delcard" data-v="${i}" class="text-red-400 text-xs shrink-0" title="លុប"><i class="fa-solid fa-xmark"></i></button></div>`;
  return `<details class="mt-3 glass-soft p-3"><summary class="cursor-pointer text-sm font-semibold">📇 មើលប័ណ្ណទាំងអស់ (${all.length})</summary><div class="space-y-3 mt-2.5 max-h-[55vh] overflow-y-auto pr-1">${order.map(g=>{
    const cs=all.map((c,i)=>[c,i]).filter(([c])=>(c.g||'')==g).reverse(),nm=g?(d.dn||{})[g]?.t||'ឈុតប័ណ្ណ':'ប័ណ្ណផ្សេងៗ (ពីសំណួរដែលឆ្លើយខុស ។ល។)';
    return `<div><div class="flex items-center justify-between gap-2 mb-1.5"><p class="text-xs font-bold text-blue-300 break-words min-w-0">🗂 ${esc(nm)} <span class="text-slate-400 font-normal">(${cs.length})</span>${g&&(d.dn||{})[g]?.sh?' <span class="text-emerald-400 font-normal">· 👥</span>':''}</p>${g?`<span class="flex gap-3.5 shrink-0 text-sm">${btn('cdren',g,'fa-pen','ប្តូរឈ្មោះ')}${btn('cdsh',g,'fa-share-nodes',(d.dn||{})[g]?.sh?'បានចែករំលែក ✓ (ចុចដើម្បីឈប់ចែករំលែក)':'ចែករំលែក',(d.dn||{})[g]?.sh?'text-emerald-400 hover:text-emerald-300':'text-slate-400 hover:text-emerald-300')}${btn('cddel',g,'fa-trash','លុបឈុត')}</span>`:''}</div><div class="space-y-2">${cs.slice(0,60).map(one).join('')}</div></div>`}).join('')}</div></details>`;
}
A.delcard=i=>{const d=sd(view);d.cards=(d.cards||[]).filter((_,j)=>j!=+i);save(view);cards();$('#pane details')?.setAttribute('open','')};
async function genMany(...a){SPEED=1;try{return await genMany0(...a)}finally{SPEED=0}}
const _QSTOP_RE=/តើ|ដូចម្តេច|ដូចម្ដេច|អ្វីខ្លះ|អ្វីទៅ|អ្វី|ហៅថា|គឺជា|មានន័យ|ណាមួយ|មួយណា|ចូរ|បកស្រាយ|ពន្យល់|កាលណា|នៅពេល|ក្នុង|នៃ|របស់|ទៅលើ|លើ|និង|ឬ|បាន|ត្រូវបាន|ត្រូវ|ដែល|នេះ|នោះ|គឺ|ប្រភេទ|លក្ខណៈ|ករណី|ប្រែប្រួល|ជះឥទ្ធិពល|យ៉ាង|ចាត់ទុក|ជា|តាមរយៈ|ដោយរបៀបណា|មធ្យោបាយណា|ពីក្នុងជម្រើសខាងក្រោម|មានរូបមន្ត|តំណាងឱ្យ|កន្សោម|ចំពោះ/gi;
const _qCore=s=>khd(s).toLowerCase().replace(/\\(?:mathrm|text|left|right|displaystyle|frac|Delta|lim|to|,|;|!)/g,'').replace(_QSTOP_RE,'').replace(/[\s.,;:!?()\[\]{}"'“”‘’។៕\-–—_*$\\]+/g,'');
const _qGrams=s=>{const m=new Set();if(!s)return m;if(s.length<3){m.add(s);return m}for(let i=0;i<=s.length-3;i++)m.add(s.slice(i,i+3));return m};
const _qAnsStr=x=>x?(x.ty=='match'?(x.pairs||[]).map(p=>p[0]+':'+p[1]).join(';'):x.ty=='fill'||x.ty=='short'?String(x.ans||''):x.options?String(x.options[x.answer]||''):String(x.b||'')):'';
const _QGEN_ANS=new Set(['ត្រូវ','ខុស','true','false','កាន់តែលឿន','កាន់តែយឺត','ថយចុះ','កើនឡើង']);
function isNearDupItem(cand,key,poolMeta){
  const qTxt=String(cand?.[key]||''),aTxt=_qAnsStr(cand);
  const c=_qCore(qTxt);if(!c)return true;
  const g=_qGrams(c),na=nzA(aTxt),ca=_qCore(aTxt),gA=ca.length>=5?_qGrams(ca):null;
  const isGen=_QGEN_ANS.has(na);
  for(const ex of poolMeta){
    if(ex.c===c)return true;
    let inter=0;g.forEach(x=>{if(ex.g.has(x))inter++});
    const jac=inter/Math.max(1,g.size+ex.g.size-inter);
    const cont=inter/Math.max(1,Math.min(g.size,ex.g.size));
    const sameA=!!(na&&ex.na&&(na===ex.na||(Math.min(na.length,ex.na.length)>=6&&(na.includes(ex.na)||ex.na.includes(na)))));
    if(!na||!ex.na){
      if(jac>=0.50||(Math.min(c.length,ex.c.length)>=12&&cont>=0.68))return true;
      continue;
    }
    if(sameA&&!isGen){
      if(jac>=0.25||(Math.min(c.length,ex.c.length)>=8&&cont>=0.42))return true;
    }else if(sameA&&isGen){
      if(jac>=0.46||(Math.min(c.length,ex.c.length)>=10&&cont>=0.62))return true;
    }else if(gA&&ex.gA&&!isGen&&!_QGEN_ANS.has(ex.na)){
      // Mirror/flipped duplicate detection (e.g. Q1's answer is Q2's topic and vice-versa)
      let i1=0,i2=0;
      gA.forEach(x=>{if(ex.g.has(x))i1++});
      ex.gA.forEach(x=>{if(g.has(x))i2++});
      if(i1/Math.max(1,gA.size)>=0.65&&i2/Math.max(1,ex.gA.size)>=0.45)return true;
    }
  }
  poolMeta.push({c,g,na,gA});
  return false;
}
async function genMany0(total,label,mk,key,onProg,sig,opts={}){
  // Non-overlapping source chunks + semantic/mirror deduplication + rich avoid list
  const out=[],meta=[],t0=Date.now();
  const perMax=Math.max(3,Math.min(18,+opts.perMax||15));
  const keyCnt=kl('gemini').length+kl('groq').length;
  const distinctChunks=Math.max(1,+opts.distinctChunks||1);
  // Only run parallel batches when we have genuinely distinct non-overlapping chunks (prevents blind duplicate races!)
  const basePar=Math.max(1,Math.min(3,+opts.maxPar||(keyCnt>1?3:2)));
  let fails=0,round=0,rotIdx=0;
  while(!sig?.aborted&&out.length<total&&fails<(total>80?7:5)&&Date.now()-t0<(total>80?1500000:(total>35?900000:420000))){
    const need=total-out.length;
    // First pass across distinct chunks runs in parallel; wrap-around passes run sequentially so every batch sees ALL prior items!
    const effPar=(distinctChunks>=2&&rotIdx+1<distinctChunks)?Math.min(basePar,distinctChunks-rotIdx):1;
    const nb=Math.min(effPar,Math.max(1,Math.ceil(need/perMax)));
    const per=Math.min(perMax,Math.ceil(need*(need>perMax?1.08:1)/nb));
    const prev=out.slice(-80).map(x=>{
      const qS=String(x[key]||'').replace(/\s+/g,' ').trim().slice(0,52);
      const aS=_qAnsStr(x).replace(/\s+/g,' ').trim().slice(0,28);
      return aS?`${qS} => ${aS}`:qS;
    });
    const stTxt=label+' '+out.length+'/'+total+(fails?' · ព្យាយាមម្តងទៀត':'')+'…';
    if(onProg)onProg(out.length,total,stTxt);else prog(stTxt);
    let got=0;
    const startRot=rotIdx;rotIdx+=nb;
    await Promise.all(Array.from({length:nb},(_,i)=>mk(per,prev,{rot:startRot+i,part:i,of:nb,sig}).catch(()=>[]).then(part=>{
      if(sig?.aborted)return;
      let added=0;
      for(const x of part||[]){
        if(out.length>=total)break;
        if(isNearDupItem(x,key,meta))continue;
        out.push(x);got++;added++;
      }
      if(added&&onProg)onProg(Math.min(total,out.length),total,label+' '+Math.min(total,out.length)+'/'+total+'…');
    })));
    if(sig?.aborted)break;
    if(got)fails=0;else{fails++;await new Promise(r=>setTimeout(r,1500*fails))}
    round++;
  }
  if(!onProg)endProg();
  return out.slice(0,total);
}
A.mkc=async(_,b)=>{
  const k=view;if(needNet())return;if(GENC[k]&&Date.now()-GENC[k]<6e5)return toast('កំពុងបង្កើតប័ណ្ណ… សូមរង់ចាំបន្តិច');
  const _rawN=Math.floor(+($('#cn')?.value||0));if(!_rawN||_rawN<1)return toast('សូមបញ្ចូលចំនួនប័ណ្ណជាមុនសិន');const N=Math.min(150,_rawN);if(N>60&&!confirm('ប័ណ្ណ '+N+' ត្រូវប្រើពេលយូរ។ បន្តឬ?'))return;
  const src=CDSUB[k]||'all',top=$('#qt').value.trim(),lbl=top||(src!='all'?(CDLES[k]?.title||''):''),ph=PHT[k];
  const job=jobStart({k,title:'🃏 ប័ណ្ណចងចាំ'+(lbl?' · '+lbl.slice(0,20):''),total:N,estSec:Math.max(10,Math.round(N*2.4+5)),step:'កំពុងអានមេរៀន…',onCancel:()=>{GENC[k]=0;if(b)b.disabled=false;if(view==k&&tab=='cards'&&$('#cs'))$('#cs').innerHTML=''}});
  GENC[k]=Date.now();b.disabled=true;
  const fullC=ph?'':await getFullSrcText(k,src,top);
  const srcB=ph?null:mkSrcBatcher(fullC,N,15);
  const cs=await genMany(N,'កំពុងបង្កើតប័ណ្ណ',async(n,prev,o)=>{
    const cx=ph?phSlice(ph.t,o.rot):srcB.pick(o.rot);
    const r=await ask([{role:'system',content:sys(k)+' Output ONLY '+n+' flashcards in this exact plain-text format, each separated by a line containing only ---. No JSON, no code fences.\nF: <a question or term>\nB: <a short clear answer, under 30 words>\nReplace each <…> with the real text — never write the < > symbols or the words front/back. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script.\nDouble-check every fact against the source before writing it.\n'+(SCI.has(k)?MATHF+' ':'')+LQ(k)+(prev.length?' Do NOT repeat these: '+prev.join(' | ').slice(0,3800)+'.':'')},{role:'user',content:`Make ${n} flashcards${top?` about: ${top}`:''}.${o.of>1?` (This is part ${o.part+1} of ${o.of}: cover different points from the other parts.)`:''}${cx?`\nBase them on:\n"""${cx.slice(0,8200)}"""`:''}`}],false,false,t=>parseCards(t).length>0,job.sig,{rot:o.rot,effort:'medium',deep:0,mt:2200+n*320});
    return parseCards(r);
  },'f',(d,t,st)=>jobStep(job,d,st),job.sig,{perMax:15,distinctChunks:srcB?srcB.chunks.length:1});
  b.disabled=false;GENC[k]=0;
  if(job.cancelled)return;
  if(!cs.length){jobFail(job,'មិនអាចបង្កើតប័ណ្ណបានទេ '+(ERR||''));if(view==k&&tab=='cards'&&$('#cs'))$('#cs').innerHTML=`<p class="text-sm text-amber-300">មិនអាចបង្កើតប័ណ្ណបានទេ ${esc(ERR||'សូមព្យាយាមម្តងទៀត')}</p>`;return}
  const d=sd(k);const g=NID();d.dn={...(d.dn||{}),[g]:{t:defTitle(lbl,'c',cs.length)}};d.cards=[...(d.cards||[]),...cs.map(x=>({...x,g,box:1,due:today()}))].slice(-1000);await save(k);if(cs.length<N)toastL('⚠ បានតែ '+cs.length+'/'+N+' ប័ណ្ណ — AI ឥតគិតថ្លៃរវល់/អស់កូតា ('+(ERR?ERR.slice(0,70):'ឆ្លើយមិនគ្រប់')+') · ចុចបង្កើតម្តងទៀតដើម្បីបន្ថែម');jobDone(job,cs.length+' ប័ណ្ណ',()=>jobGoTab(k,'cards'));if(view==k&&tab=='cards')cards();
};
A.cstudy=()=>{const L=dueC(view);if(!L.length)return toast('មិនមានប័ណ្ណត្រូវរំលឹកថ្ងៃនេះទេ');CQ=shufFresh(L);CI=0;CF=false;CQK=view;showC()};
A.cstudyall=()=>{const L=sd(view).cards||[];if(!L.length)return toast('មិនទាន់មានប័ណ្ណទេ');CQ=shufFresh(L);CI=0;CF=false;CQK=view;showC()};
function showC(){
  const z=$('#cs'),c=CQ[CI];if(!z)return;
  if(!c){z.innerHTML='<p class="text-center py-5 font-bold text-emerald-400 score-pop">🎉 អស្ចារ្យណាស់! អ្នកបានរំលឹកប័ណ្ណថ្ងៃនេះចប់អស់ហើយ!</p>';burstConfetti();return}
  z.innerHTML=`<p class="text-xs text-slate-400 mb-1.5">ប័ណ្ណទី ${CI+1}/${CQ.length}</p>
  <button data-a="flip" class="fcard3d w-full min-h-[9.5rem] rounded-2xl glass-soft p-5 text-center transition ${CF?'border-blue-500/50 ring-1 ring-blue-400/30':'font-semibold text-base'}">${esc(fixTex(CF?c.b:c.f))}</button>
  ${CF?'<div class="flex gap-2.5 mt-3"><button data-a="cno" class="btn flex-1" style="background:#dc2626">មិនទាន់ចាំ (ម្តងទៀត)</button><button data-a="cyes" class="btn flex-1" style="background:#059669">ចាំច្បាស់ហើយ ✓</button></div>':'<p class="text-xs text-slate-500 text-center mt-2">ចុចលើប័ណ្ណដើម្បីមើលចម្លើយ</p>'}`;
  rm(z);
}
A.flip=()=>{CF=true;if(typeof SFX!='undefined')SFX.play('flip');showC()};
const gradeC=ok=>{const c=CQ[CI];c.box=ok?Math.min((c.box||1)+1,5):1;c.due=ok?new Date(Date.now()+[1,2,4,8,16][c.box-1]*864e5).toLocaleDateString('en-CA'):today();if(!ok)CQ.push(c);CI++;CF=false;save(view);showC()};
A.cyes=()=>{if(typeof SFX!='undefined')SFX.play('ok');gradeC(true)};A.cno=()=>{if(typeof SFX!='undefined')SFX.play('bad');gradeC(false)};
A.fixcards=async()=>{
  const k=view,d=sd(k),idx=(d.cards||[]).map((c,i)=>mathy(c)?i:-1).filter(i=>i>=0);if(!idx.length)return toast('គ្មានប័ណ្ណត្រូវកែ');
  let fixed=0;SPEED=1;
  try{for(let a=0;a<idx.length;a+=8){const part=idx.slice(a,a+8);prog('កំពុងកែ format '+Math.min(a+8,idx.length)+'/'+idx.length+'…');
    const r=await ask([{role:'system',content:sys(k)+' Rewrite each flashcard below. Keep the meaning and wording, but write ALL math in LaTeX inside $...$ (for example $\\frac{z_1}{z_2}$, $|z|^{2}$, $\\sqrt{a^{2}+b^{2}}$, $\\overline{z}$). Output the SAME number of cards in the same order, in this exact format, separated by a line containing only ---:\nF: <front>\nB: <back>'},{role:'user',content:part.map(i=>'F: '+d.cards[i].f+'\nB: '+d.cards[i].b).join('\n---\n')}],false,false,t=>parseCards(t).length==part.length);
    const out=r?parseCards(r):[];if(out.length==part.length){out.forEach((c,j)=>{d.cards[part[j]].f=c.f;d.cards[part[j]].b=c.b});fixed+=part.length}}}finally{SPEED=0;endProg()}
  await save(k);toast(fixed?'បានកែ format '+fixed+' ប័ណ្ណ ✓':'AI មិនអាចកែបាន៖ '+(ERR||''));if(view==k&&tab=='cards')cards();
};
A.cclear=()=>{if(confirm('លុបប័ណ្ណទាំងអស់ឬ?')){sd(view).cards=[];CQ=[];CQK='';save(view);cards()}};

// ---------- PWA ----------
let SWW=null;
const showUpdBan=w=>{if(w)SWW=w;if($('#updban'))return;const b=document.createElement('button');b.id='updban';b.className='fixed top-3 left-1/2 -translate-x-1/2 z-[999] px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-xl border border-blue-300/40 flex items-center gap-2';b.innerHTML='<i class="fa-solid fa-sparkles"></i>មានកំណែថ្មីរបស់ NGS-HUB — ចុចធ្វើបច្ចុប្បន្នភាព';b.onclick=()=>{try{SWW?.postMessage({t:'skip'})}catch(e){}location.reload()};document.body.appendChild(b)};
if('serviceWorker' in navigator)addEventListener('load',()=>{
  const hadCtrl=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtrl)showUpdBan()});
  navigator.serviceWorker.register('./sw.js').then(reg=>{
    if(reg.waiting)showUpdBan(reg.waiting);
    reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state=='installed'&&navigator.serviceWorker.controller)showUpdBan(nw)})});
  }).catch(()=>{});
  setTimeout(warmSW,6000);setTimeout(warmSW,45000);
});
let IP=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();IP=e});
A.inst=()=>IP?IP.prompt():toast('ចុចម៉ឺនុយ Chrome (⋮) → Add to Home screen');

// ---------- STATS & REPORT ----------
const dayStr=i=>new Date(Date.now()-i*864e5).toLocaleDateString('en-CA');
const minsOn=d=>Math.round(S.reduce((t,s)=>t+(sd(s[0]).log?.[d]||0),0));
const subMins=(k,n=7)=>{let t=0;for(let i=0;i<n;i++)t+=sd(k).log?.[dayStr(i)]||0;return Math.round(t)};
const subAvg=(k,n=7)=>{const c=dayStr(n-1),x=sd(k).scores.filter(y=>y.d>=c);return x.length?Math.round(x.reduce((a,b)=>a+b.s/b.n,0)/x.length*100):null};
const avgQ=k=>subAvg(k,3650);
const allMin=k=>Math.round(Object.values(sd(k).log||{}).reduce((a,b)=>a+b,0));

function statsHTML(){
  const tot=S.reduce((t,s)=>t+allMin(s[0]),0),q=S.reduce((t,s)=>t+sd(s[0]).scores.length,0),mast=S.reduce((t,s)=>t+(sd(s[0]).cards||[]).filter(c=>c.box>=4).length,0);
  const ra=S.map(s=>[s,avgQ(s[0])]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]),mo=[...S].sort((a,b)=>allMin(b[0])-allMin(a[0]))[0];
  const c=(i,l,v)=>`<div class="glass-soft p-3"><p class="text-xs text-slate-400">${i} ${l}</p><p class="font-bold text-sm mt-0.5">${v}</p></div>`;
  return `<h3 class="font-bold text-sm">📊 ស្ថិតិសិក្សារបស់ខ្ញុំ</h3>
  <div class="grid grid-cols-2 gap-2.5">${c('⏱️','ពេលសិក្សាសរុប',Math.floor(tot/60)+'ម៉ោង '+tot%60+'នាទី')}${c('🔥','រៀនជាប់ៗខ្ពស់បំផុត',(ME.best||streakN)+' ថ្ងៃ')}${c('📝','សំណួរបានធ្វើ',q+' ដង')}${c('🃏','ប័ណ្ណចាំស្ទាត់',mast+' ប័ណ្ណ')}${c('💪','មុខវិជ្ជាខ្លាំង',ra.length?`${ra[0][0][1]} (${ra[0][1]}%)`:'—')}${c('🎯','គួរពង្រឹងបន្ថែម',ra.length>1?`${ra.at(-1)[0][1]} (${ra.at(-1)[1]}%)`:'—')}</div>
  <p class="text-xs text-slate-400">មុខវិជ្ជារៀនច្រើនជាងគេ៖ ${tot?mo[1]:'—'}</p>
  <div class="flex flex-wrap gap-1.5">${BADGES(tot,q,mast,ra).map(([i,l,on])=>`<span class="text-xs px-2.5 py-1 rounded-full ${on?'bg-amber-500/20 text-amber-200 border border-amber-500/30':'bg-slate-800/60 text-slate-500'}">${i} ${l}</span>`).join('')}</div>`;
}
A.gorep=()=>go('report');
A.share=()=>{const u=location.origin+location.pathname;navigator.share?navigator.share({title:'NGS-HUB',text:'ចូលរួមរៀនក្នុងថ្នាក់រៀន លើ NGS-HUB',url:u}).catch(()=>{}):navigator.clipboard?.writeText(u).then(()=>toast('បានចម្លងតំណ ✓'))};

function report(){
  const en=uiLang()=='en';
  $('#ttl').textContent=en?'Report':'របាយការណ៍';
  const days=[...Array(7)].map((_,i)=>dayStr(6-i)),vals=days.map(minsOn),mx=Math.max(30,...vals),totMin=vals.reduce((a,b)=>a+b,0);
  const rows=S.map(s=>({s,m:subMins(s[0]),a:subAvg(s[0])})).sort((x,y)=>y.m-x.m),dn=d=>(en?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['អា','ច','អ','ព','ព្រ','សុ','ស'])[new Date(d+'T00:00').getDay()];
  $('#main').innerHTML=`<div class="max-w-3xl mx-auto space-y-4">
    <div>
      <h2 class="font-extrabold text-xl tracking-tight">${en?'Weekly Report':'របាយការណ៍ប្រចាំសប្តាហ៍'}</h2>
      <p class="text-xs text-slate-400 mt-0.5">${en?'Time is tracked automatically while studying · Last 7 days':'រាប់ពេលដោយស្វ័យប្រវត្តិពេលអ្នកនៅក្នុងមុខវិជ្ជា · ៧ ថ្ងៃចុងក្រោយ'}</p>
    </div>
    <div class="glass p-4 sm:p-5">
      <div class="flex items-center justify-between gap-2 mb-4">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">${en?'Weekly Study Time':'ម៉ោងសិក្សាសរុបប្រចាំសប្តាហ៍'}</span>
        <span class="px-2.5 py-1 rounded-full text-xs font-extrabold tabular-nums bg-blue-500/15 text-blue-400 border border-blue-400/25">${en?'Total':'សរុប'} <b data-count="${totMin}">${totMin}</b> ${en?'min':'នាទី'}</span>
      </div>
      <div class="flex items-end gap-2.5 h-36 pt-2">${vals.map((v,i)=>`<div class="flex-1 flex flex-col items-center justify-end h-full group">
        <span class="text-[10.5px] font-semibold tabular-nums text-slate-400 mb-1">${v||''}</span>
        <div class="w-full max-w-[38px] rounded-xl bg-gradient-to-t from-blue-600 via-blue-500 to-sky-400 bar-y group-hover:brightness-110 transition" style="height:${Math.max(6,v/mx*82)}%;animation-delay:${i*45}ms"></div>
        <span class="text-[11px] font-medium text-slate-400 mt-1.5">${dn(days[i])}</span>
      </div>`).join('')}</div>
    </div>
    <div class="glass p-4 sm:p-5 space-y-3">
      <h3 class="font-bold text-sm">${en?'By Subject':'តាមមុខវិជ្ជា'}</h3>
      ${rows.map((r,i)=>`<button data-a="gos" data-v="${r.s[0]}" class="w-full block text-left group">
        <div class="flex justify-between items-center text-xs mb-1">
          <span class="font-semibold flex items-center gap-2"><i class="fa-solid ${r.s[3]} w-4 text-center" style="color:${r.s[4]}"></i><span class="group-hover:text-blue-400 transition">${en?r.s[2]:r.s[1]}</span></span>
          <span class="text-slate-400 tabular-nums">${r.m} ${en?'min':'នាទី'}${r.a!=null?` · ${en?'avg':'ពិន្ទុ'} ${r.a}%`:''}</span>
        </div>
        <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full bar-x" style="width:${r.m?Math.max(3,Math.min(100,r.m/Math.max(1,rows[0].m)*100)):0}%;background:${r.s[4]};animation-delay:${i*25}ms"></div></div>
      </button>`).join('')}
    </div>
    <div class="glass p-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button data-a="coach" class="btn"><i class="fa-solid fa-user-graduate"></i>${en?'Ask AI Study Coach':'សួរយោបល់គ្រូបង្វឹក AI'}</button>
        <button data-a="plan" class="btn" style="background:linear-gradient(135deg,#6366f1,#8b5cf6)"><i class="fa-solid fa-calendar-check"></i>${en?'Generate 7-Day Study Plan':'បង្កើតកាលវិភាគរៀន ៧ ថ្ងៃ'}</button>
      </div>
      <div id="co" class="md text-sm mt-3"></div>
    </div>
  </div>`;
  animNums($('#main'));
}
A.coach=async(_,b)=>{
  b.disabled=true;$('#co').innerHTML='<p class="text-slate-400">កំពុងវិភាគការសិក្សារបស់អ្នក…</p>';
  const rows=S.map(s=>{const a=subAvg(s[0]);return `${s[1]}: ${subMins(s[0])} min, ${a==null?'no quiz':'quiz '+a+'%'}, hw pending ${sd(s[0]).hw.length}`}).join('\n'),pf=ME.profile||{};
  const r=await ask([{role:'system',content:`You are an encouraging study coach for a Cambodian Grade 12 student. Reply in simple, motivating Khmer using bullet points.`},{role:'user',content:`Streak ${streakN} days.\n${rows}\nGive me: 1) ចំណុចធ្វើបានល្អ, 2) មុខវិជ្ជាដែលត្រូវប្រុងប្រយ័ត្ន, 3) ដំបូន្មានខ្លីៗសម្រាប់សប្តាហ៍ក្រោយ។`}]);
  b.disabled=false;const o=$('#co');if(o)o.innerHTML=r?md(r):`<p class="text-amber-300">មិនអាចទាញយោបល់បានទេ។</p>`;
};

// ---------- CLASS ----------
// The class list shows only students whose class matches yours. `status` already existed in the Firestore rules, so it now holds the normalised class.
async function syncPub(){
  const cls=CLS();if(!cls)return;
  const r=doc(db,'publicProfiles',U.uid);let prev=0;try{prev=(await getDoc(r)).data()?.points||0}catch(e){}
  const tot=S.reduce((t,x)=>t+allMin(x[0]),0),qa=S.map(x=>avgQ(x[0])).filter(x=>x!=null),pts=prev?Math.max(prev,Math.min(tot,prev+100)):tot;
  await setDoc(r,{displayName:(ME.profile?.name||(U.email||'សិស្ស').split('@')[0]).slice(0,30),photoURL:ME.profile?.avatar||'',status:cls,studyStreak:streakN,avgBand:qa.length?Math.round(qa.reduce((a,b)=>a+b,0)/qa.length):0,points:pts,updatedAt:Date.now()}).catch(()=>{});
}
async function friends(){
  $('#ttl').textContent='ថ្នាក់រៀន';
  const adm=isAdmin(),cls=activeCls();
  $('#main').innerHTML=`<div class="max-w-md mx-auto space-y-3">
    <div class="flex items-start justify-between gap-2">
      <div>
        <h2 class="font-extrabold text-xl">ថ្នាក់រៀន${cls?' · '+esc(cls):''}</h2>
        <p class="text-xs text-slate-400 mt-1">តារាងមិត្តរួមថ្នាក់តម្រៀបតាមម៉ោងសិក្សា។ កំណត់ត្រា និងឯកសាររបស់អ្នកនៅតែជាឯកជនជានិច្ច។</p>
      </div>
      ${adm?`<button data-a="chclsuid" class="chip text-[11px] text-sky-300 border-sky-400/40 shrink-0 whitespace-nowrap" title="ប្តូរថ្នាក់សិស្សតាម User ID (Admin)"><i class="fa-solid fa-key mr-1"></i>ប្តូរថ្នាក់ (UID)</button>`:''}
    </div>
    <div id="fl2" class="space-y-2"><p class="text-sm text-slate-400">កំពុងផ្ទុក…</p></div>
  </div>`;
  let rows=[],err='';
  if(cls){
    try{
      rows=(await getDocs(query(collection(db,'publicProfiles'),where('status','==',cls),limit(100)))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.points||0)-(a.points||0));
    }catch(e){err=e.code||'error'}
  }
  const el=$('#fl2');if(!el||view!='friends')return;
  el.innerHTML=err?`<p class="text-sm text-amber-300">មិនអាចផ្ទុកតារាងថ្នាក់បាន (${esc(err)})។</p>`:rows.length?rows.map((r,i)=>{
    const rCls=normCls(r.status||''),isRAdm=!!ADMIN_UID&&ADMIN_UID!=='PASTE_ADMIN_UID_HERE'&&r.id===ADMIN_UID;
    const canDel=r.id!=U.uid&&adm;
    return `<div class="glass p-3.5 flex items-center gap-3 ${r.id==U.uid?'ring-1 ring-blue-400':''}">
      <span class="w-6 text-center font-bold text-slate-400">${['🥇','🥈','🥉'][i]||i+1}</span>
      ${avatar(38,{avatar:r.photoURL,name:r.displayName})}
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold truncate">${esc(r.displayName)}${r.id==U.uid?' (អ្នក)':''}${isRAdm?' <span class="text-[10px] text-amber-300">👑</span>':''}</p>
      </div>
      <div class="text-right text-xs"><p class="font-bold">🔥 ${r.studyStreak||0}</p><p class="text-slate-400">${r.points||0} នាទី</p></div>
      ${adm&&r.id!=U.uid?`<button data-a="chcls" data-v="${r.id}|${esc(rCls)}" class="text-sky-400/85 hover:text-sky-300 px-1" title="ប្តូរថ្នាក់រៀនសិស្សនេះ (Admin)"><i class="fa-solid fa-pen-to-square text-xs"></i></button>`:''}
      ${canDel?`<button data-a="delpub" data-v="${r.id}" class="text-red-400/70 hover:text-red-400 px-1" title="លុបចេញពីតារាង"><i class="fa-solid fa-trash-can text-xs"></i></button>`:''}
    </div>`;
  }).join(''):(cls?'<p class="text-sm text-slate-400">មិនទាន់មានមិត្តរួមថ្នាក់ទេ។</p>':'<p class="text-sm text-amber-300">សូមបញ្ចូលថ្នាក់រៀនក្នុងប្រវត្តិរូបជាមុនសិន។</p>');
}
A.chcls=async v=>{
  if(!isAdmin())return toast('មុខងារនេះសម្រាប់តែ Admin ប៉ុណ្ណោះ');
  const [uid,curCls]=String(v||'').split('|');if(!uid)return;
  const raw=prompt('បញ្ចូលថ្នាក់ថ្មីសម្រាប់សិស្សនេះ (ឧ. 12NGS-B)៖',curCls||'');
  if(raw==null)return;
  const nc=normCls(raw);if(!nc)return toast('ឈ្មោះថ្នាក់មិនត្រឹមត្រូវ');
  prog('កំពុងប្តូរថ្នាក់រៀន…');
  try{
    await fsSetDoc(doc(db,'users',uid),{profile:{cls:nc}},{merge:true});
    await fsSetDoc(doc(db,'publicProfiles',uid),{status:nc},{merge:true});
    endProg();toast('✅ បានប្តូរថ្នាក់សិស្សទៅ '+nc+' ✓');friends();
  }catch(e){
    endProg();toastL(e.code=='permission-denied'?'⚠ សូម Publish firestore.rules ថ្មីជាមុនសិន':'ប្តូរថ្នាក់មិនបាន៖ '+(e.code||e.message));
  }
};
A.chclsuid=async()=>{
  if(!isAdmin())return toast('មុខងារនេះសម្រាប់តែ Admin ប៉ុណ្ណោះ');
  const uid=(prompt('បិទភ្ជាប់ User ID របស់សិស្សដែលសុំប្តូរថ្នាក់ (សិស្សចម្លងពី «ប្រវត្តិរូប → ចម្លង ID»)៖')||'').trim();
  if(!uid)return;
  const raw=prompt('បញ្ចូលថ្នាក់ថ្មីសម្រាប់សិស្សនេះ (ឧ. 12NGS-B)៖','');
  if(raw==null)return;
  const nc=normCls(raw);if(!nc)return toast('ឈ្មោះថ្នាក់មិនត្រឹមត្រូវ');
  prog('កំពុងប្តូរថ្នាក់រៀន…');
  try{
    await fsSetDoc(doc(db,'users',uid),{profile:{cls:nc}},{merge:true});
    await fsSetDoc(doc(db,'publicProfiles',uid),{status:nc},{merge:true});
    endProg();toast('✅ បានប្តូរថ្នាក់សិស្សទៅ '+nc+' ✓');if(view=='friends')friends();
  }catch(e){
    endProg();toastL(e.code=='permission-denied'?'⚠ សូម Publish firestore.rules ថ្មីជាមុនសិន':'ប្តូរថ្នាក់មិនបាន៖ '+(e.code||e.message));
  }
};
A.delpub=async id=>{if(!canManageAny())return;if(!confirm('លុបឈ្មោះនេះចេញពីតារាងថ្នាក់ឬ?'))return;try{await deleteDoc(doc(db,'publicProfiles',id));friends();toast('បានលុប ✓')}catch(e){toast('មិនអាចលុបបាន៖ '+(e.code||''))}};

// ---------- VOICE ----------
A.mic=()=>{AI_PLUS=false;$('#ai-plus-menu')?.classList.add('hide');$('#ai-plus-btn')?.classList.remove('on');const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return toast('កម្មវិធីរុករកនេះមិនគាំទ្រការបញ្ចូលសំឡេងទេ');const r=new R();r.lang=sd(view).lang=='en'?'en-US':'km-KH';r.onresult=e=>{const i=$('#ci');if(i){i.value=e.results[0][0].transcript;i.dispatchEvent(new Event('input',{bubbles:true}))}};r.onerror=()=>toast('ស្តាប់មិនឮទេ');r.start();toast('🎤 កំពុងស្តាប់…')};

// ---------- BADGES, REPORT-PAGE STUDY PLAN, BACKUP IMPORT ----------
const BADGES=(tot,q,mast,ra)=>[
  ['🔥','រៀនជាប់គ្នា ៧ ថ្ងៃ',(ME.best||streakN)>=7],
  ['⏱️','រៀនគ្រប់ ១០ ម៉ោង',tot>=600],
  ['📝','ធ្វើសំណួរ ១០ ដង',q>=10],
  ['🃏','ចាំប័ណ្ណ ៥០ សន្លឹក',mast>=50],
  ['🎯','ពិន្ទុសំណួរ 80%+',ra.length>0&&ra[0][1]>=80],
  ['📚','រក្សាទុកឯកសារ ១០',S.reduce((t,s)=>t+sd(s[0]).files.length,0)>=10],
  ['🏆','ពិន្ទុហ្វឹកហាត់ 90%+',S.some(s=>(sd(s[0]).scores||[]).some(x=>x.n>=5&&x.s/x.n>=.9))],
  ['🌟','រៀនគ្រប់មុខវិជ្ជាទាំង ៩',S.every(s=>allMin(s[0])>0)]
];
A.plan=async(_,b)=>{
  b.disabled=true;$('#co').innerHTML='<p class="text-slate-400">កំពុងរៀបចំផែនការសិក្សា…</p>';
  const pf=ME.profile||{},ex=BAC,left=Math.ceil((new Date(ex.date+'T00:00')-new Date(today()+'T00:00'))/864e5);
  const rows=S.map(s=>{const a=avgQ(s[0]);return `${s[1]}: ${a==null?'មិនទាន់ធ្វើសំណួរ':'ពិន្ទុ '+a+'%'}, កិច្ចការសល់ ${sd(s[0]).hw.length}`}).join('\n');
  const r=await ask([{role:'system',content:`You are a study planner for a Cambodian Grade 12 student. Reply in simple Khmer. Create a clear 7-day study schedule, assigning 2 subjects per day with concrete tasks.`},{role:'user',content:`${ex?`Exam: ${ex.name} in ${left} days.`:''}\n${rows}`}]);
  b.disabled=false;const o=$('#co');if(o)o.innerHTML=r?md(r):`<p class="text-amber-300">មិនអាចបង្កើតផែនការបានទេ។</p>`;
};
async function importBackup(file){
  const en=uiLang()=='en';
  try{
    const o=JSON.parse(await file.text());if(!o.subjects||typeof o.subjects!='object')throw new Error('x');let n=0;
    const un=(a,b,key)=>{const m=new Set((a||[]).map(key));return [...(a||[]),...(b||[]).filter(x=>!m.has(key(x)))]};
    for(const k of Object.keys(o.subjects)){if(!S.some(s=>s[0]==k))continue;const src=o.subjects[k]||{},d=sd(k);
      d.nl=un(d.nl,src.nl,x=>x.id);
      d.cards=un(d.cards,src.cards,x=>x.f+'|'+x.b);
      d.mist=un(d.mist,src.mist,x=>x.i);
      d.hw=un(d.hw,src.hw,x=>x.id);
      if(Array.isArray(src.hwOld))d.hwOld=un(d.hwOld,src.hwOld,x=>x.id);
      hwArch(d);
      d.forms=un(d.forms,src.forms,x=>x.t+'|'+(x.src||''));
      d.scores=un(d.scores,src.scores,x=>JSON.stringify(x));
      d.know={...(src.know||{}),...(d.know||{})};
      if(src.log&&typeof src.log=='object'){d.log=d.log||{};for(const [dk,mv] of Object.entries(src.log))d.log[dk]=Math.max(Number(d.log[dk]||0),Number(mv||0))}
      await save(k);n++}
    if(o.practiceProgress&&typeof o.practiceProgress=='object'){
      for(const [pk,pv] of Object.entries(o.practiceProgress)){
        if(typeof pv=='string'&&(pk.startsWith('ngs_gscores:')||pk.startsWith('ngs_pr_')||pk.startsWith('gqlock:')||pk.startsWith('ws:'))){
          try{if(!localStorage.getItem(pk))localStorage.setItem(pk,pv)}catch(e){}
        }
      }
    }
    if(Array.isArray(o.studyRules)&&o.studyRules.length&&U?.uid){
      try{if(!localStorage.getItem('myrids:'+U.uid))localStorage.setItem('myrids:'+U.uid,JSON.stringify(o.studyRules))}catch(e){}
    }
    if(o.prefs&&typeof o.prefs=='object'){
      for(const pk of ['ngs-theme','ngslang','ngs-sfx']){if(o.prefs[pk]!=null&&!localStorage.getItem(pk))try{localStorage.setItem(pk,String(o.prefs[pk]))}catch(e){}}
    }
    toast(en?`Restored ${n} subjects ✓`:'បាននាំចូលទិន្នន័យ '+n+' មុខវិជ្ជា ✓');render();
  }catch(e){toast(en?'Invalid backup file':'ឯកសារ Backup មិនត្រឹមត្រូវ')}
}
document.addEventListener('change',e=>{if(e.target&&e.target.id=='bk-in'&&e.target.files[0]){importBackup(e.target.files[0]);e.target.value=''}});
A.import=()=>{$('#bk-in')?.click()};
A.export=()=>{
  const en=uiLang()=='en';
  const o=typeof window.collectFullBackup=='function'?window.collectFullBackup():{version:2,exported:new Date().toISOString(),profile:{...ME.profile,avatar:undefined},subjects:D};
  const json=JSON.stringify(o,null,1),kb=Math.max(1,Math.round(json.length/1024));
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  a.href=u;a.download=`ngs-hub-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
  window.recordBackupDone?.();
  document.getElementById('bk-rem')?.remove();
  toast(en?`Full backup saved (${kb} KB) ✓`:`បានបម្រុងទុកទាំងអស់ (${kb} KB) ✓`);
  if(view=='profile')profile();
};

// ---------- MY OWN AI KEYS (every student adds PERSONAL keys: Gemini on top = used first, Groq below = backup when Gemini does not work. There is no shared class key: without a key the AI does not work) ----------
// A free key has its own daily allowance, so every student adds their own. They live only on this device (localStorage) and in the student's private account space (users/{uid}/priv/ai).
const KN=['gemini','groq'],KBOX={gemini:'#mk-gm',groq:'#mk-gq'},KNAME={gemini:'Gemini',groq:'Groq'};
const myKey=()=>'myk:'+(U?.uid||'x');
async function myLoad(){
  let o={};try{o=JSON.parse(localStorage.getItem(myKey())||'{}')||{}}catch(e){}
  if(!Object.keys(o).length){try{const c=await getDoc(doc(db,'users',U.uid,'priv','ai'));if(c.exists()){o=c.data()||{};try{localStorage.setItem(myKey(),JSON.stringify(o))}catch(e){}}}catch(e){}}
  MY={};for(const n of KN)for(const v of kSplit(o[n])){const p=provOf(v);if(!MY[p])MY[p]=v} // one Gemini key + one Groq key at most; the key itself says which provider it belongs to
  BADK.clear();AIQ=null;
}
const mkTail=k=>k?k.slice(0,4)+'…'+k.slice(-4):'';
const mkLine=n=>MY[n]?`<span class="text-emerald-300">✅ ${KNAME[n]} — ${esc(mkTail(MY[n]))}</span>`:'<span class="text-slate-400">➖ មិនទាន់ដាក់</span>';
const mkSummary=()=>{
  const a=!!MY.gemini,b=!!MY.groq,en=uiLang()=='en';
  if(a&&b)return `<span class="text-emerald-300">✅ Gemini + Groq (${en?'Ready':'រួចរាល់'})</span>`;
  if(a)return `<span class="text-emerald-300">✅ Gemini · ${esc(mkTail(MY.gemini))}</span>`;
  if(b)return `<span class="text-emerald-300">✅ Groq · ${esc(mkTail(MY.groq))}</span>`;
  return `<span class="text-amber-300">⚠ ${en?'Not set yet (tap to add)':'មិនទាន់ដាក់ key (ចុចដើម្បីបញ្ចូល)'}</span>`;
};
const mkStatus=()=>{const a=!!MY.gemini,b=!!MY.groq;return !(a||b)?'<span class="text-red-300">⚠ មិនទាន់មាន API key — AI មិនដំណើរការរហូតដល់អ្នកដាក់ key ផ្ទាល់ខ្លួន (Gemini ឬ Groq)</span>':a&&b?'<span class="text-emerald-300">✅ Gemini ប្រើមុន · Groq ជំនួសពេល Gemini មិនដំណើរការ — កូតារបស់អ្នកម្នាក់ឯង</span>':a?'<span class="text-emerald-300">✅ កំពុងប្រើ Gemini</span> <span class="text-amber-300">· 💡 ដាក់ key Groq ជាជំនួស ដើម្បីកុំឲ្យ AI ឈប់ពេលអស់កូតា</span>':'<span class="text-emerald-300">✅ កំពុងប្រើ Groq</span> <span class="text-amber-300">· 💡 អាចដាក់ key Gemini បន្ថែម (ប្រើមុន)</span>'};
const keyBanner=()=>{
  const en=uiLang()=='en';
  const hasAny=!!(MY.gemini||MY.groq);
  const badG=!!(MY.gemini&&BADK.has(MY.gemini)),badQ=!!(MY.groq&&BADK.has(MY.groq));
  // 1) No key saved at all
  if(!hasAny){
    return `<button type="button" data-a="mkgo" class="w-full text-left rounded-2xl p-3.5 border border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/15 transition"><p class="text-sm font-bold text-amber-300">🔑 ${en?'Add your free personal API key first':'ដាក់ API key ផ្ទាល់ខ្លួនរបស់អ្នកជាមុន'}</p><p class="text-xs text-slate-300 mt-0.5">${en?'Each student uses their own free Gemini and/or Groq key (takes 1 minute). Tap to set up.':'សិស្សម្នាក់ៗត្រូវមាន API key ខ្លួនឯង (Gemini និង/ឬ Groq ឥតគិតថ្លៃ ១ នាទី) ទើបប្រើ AI បាន។ ចុចទីនេះដើម្បីដាក់។'}</p></button>`;
  }
  // 2) All saved keys were rejected (401/403)
  if(!hasKey()){
    const who=[badG?'Gemini':'',badQ?'Groq':''].filter(Boolean).join(' & ')||'API';
    return `<div role="alert" class="rounded-2xl p-3.5 border border-red-400/55 bg-red-500/10 flex flex-wrap items-center gap-3">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-bold text-red-300">⚠ ${en?`${who} API key rejected`:`API key ${who} មិនត្រឹមត្រូវ ឬត្រូវបានបិទ`}</p>
        <p class="text-[11.5px] text-slate-300 mt-0.5">${en?'Create a fresh free key and update it so AI works again.':'សូមបង្កើត key ថ្មី (ឥតគិតថ្លៃ) ហើយប្តូរដើម្បីឱ្យ AI ដំណើរការវិញ។'}</p>
      </div>
      <button type="button" data-a="mkgo" class="btn text-xs py-1.5 px-3 min-h-[34px] shrink-0" style="background:#ef4444">${en?'Fix key':'កែ key'}</button>
    </div>`;
  }
  // 3) One key invalid while the backup provider is still active
  if(badG||badQ){
    const badName=badG?'Gemini':'Groq',okName=badG?'Groq':'Gemini';
    return `<div role="status" class="rounded-2xl p-3 border border-amber-400/45 bg-amber-500/10 flex flex-wrap items-center gap-2.5">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-bold text-amber-300">⚠ ${en?`${badName} key needs attention — using ${okName}`:`API key ${badName} មានបញ្ហា — កំពុងប្រើ ${okName} ជំនួស`}</p>
        <p class="text-[11px] text-slate-300 mt-0.5">${en?`Update your ${badName} key anytime for automatic backup.`:`អ្នកអាចប្តូរ key ${badName} ថ្មីដើម្បីឱ្យមាន key ជំនួសស្វ័យប្រវត្តិ។`}</p>
      </div>
      <button type="button" data-a="mkgo" class="chip text-[11px] shrink-0">${en?'Update':'កែ key'}</button>
    </div>`;
  }
  // 4) Active quota / rate limit warning
  if(AIQ&&!AIQ.dismissed&&AIQ.until>Date.now()){
    const mins=Math.max(1,Math.ceil((AIQ.until-Date.now())/60000));
    const isDaily=AIQ.kind==='RPD'||AIQ.kind==='TPD';
    const onlyOne=!(myOn('gemini')&&myOn('groq'));
    const backupName=myOn('gemini')?'Groq':'Gemini';
    const title=isDaily
      ?(en?`⏳ ${AIQ.prov} daily free quota reached`:`⏳ កូតាប្រចាំថ្ងៃរបស់ ${AIQ.prov} អស់ហើយ`)
      :(en?`⏳ ${AIQ.prov} busy / rate-limited (${mins}m)`:`⏳ ${AIQ.prov} រវល់ / ដល់កម្រិត (${mins} នាទី)`);
    const body=isDaily
      ?(onlyOne?(en?`Add a free ${backupName} backup key to keep chatting right away, or wait until the daily reset.`:`ដាក់ key ${backupName} ជំនួស (ឥតគិតថ្លៃ) ដើម្បីប្រើ AI បន្តភ្លាម ឬរង់ចាំដល់ថ្ងៃស្អែក។`):(en?'Both providers hit their free limit for now. Please try again later.':'កូតាឥតគិតថ្លៃអស់ជាបណ្តោះអាសន្ន។ សូមសាកម្តងទៀតពេលក្រោយ។'))
      :(onlyOne?(en?`Wait ~${mins} min and retry — or add a free ${backupName} backup key so AI rarely pauses.`:`រង់ចាំ ~${mins} នាទី ឬដាក់ key ${backupName} ជំនួស (ឥតគិតថ្លៃ) កុំឱ្យ AI ឈប់។`):(en?`Wait ~${mins} min and try again.`:`រង់ចាំ ~${mins} នាទី ហើយសាកម្តងទៀត។`));
    return `<div role="status" class="rounded-2xl p-3 border border-sky-400/45 bg-sky-500/10 flex flex-wrap items-center gap-2.5">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-bold text-sky-300">${title}</p>
        <p class="text-[11px] text-slate-300 mt-0.5 leading-relaxed">${body}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        ${onlyOne?`<button type="button" data-a="mkgo" class="btn text-[11px] py-1 px-2.5 min-h-[32px]">${en?`Add ${backupName}`:`ដាក់ ${backupName}`}</button>`:''}
        <button type="button" data-a="aiqdis" class="ib" style="width:1.9rem;height:1.9rem" aria-label="${en?'Dismiss':'បិទ'}"><i class="fa-solid fa-xmark text-xs"></i></button>
      </div>
    </div>`;
  }
  return '';
};
A.aiqdis=()=>{if(AIQ)AIQ.dismissed=true;aiHelperRefresh()};
A.mkgo=()=>A.mkopen();
const mkBox=(n,title,guide,open)=>`<div class="rounded-xl p-3 space-y-1.5" style="border:1px solid rgba(148,163,184,.28)" data-box="${n}">
    <div class="flex items-center justify-between gap-2"><p class="text-xs font-bold">${title}</p><button type="button" data-mk="del" data-mv="${n}" class="text-red-400 px-2 py-1 rounded-lg hover:bg-slate-800/70" title="លុប key ${KNAME[n]}" aria-label="លុប key ${KNAME[n]}"><i class="fa-solid fa-trash text-xs"></i></button></div>
    <p id="mkst-${n}" class="text-xs">${mkLine(n)}</p>
    <details class="text-xs text-slate-400" ${open?'open':''}><summary class="cursor-pointer text-sky-300">របៀបយក key ${KNAME[n]} ឥតគិតថ្លៃ (១ នាទី)</summary>${guide}</details>
    <input id="${KBOX[n].slice(1)}" type="password" autocomplete="off" placeholder="${n=='gemini'?'Gemini៖ AQ.… ឬ AIza…':'Groq៖ gsk_…'}" class="inp font-mono text-xs" value="${esc(MY[n]||'')}" aria-label="API key ${KNAME[n]}">
  </div>`;
const aiMine=()=>`<button type="button" data-a="mkopen" id="mk" class="w-full glass-soft p-3 flex items-center justify-between gap-2 text-left hover:bg-slate-800/70 transition${hasKey()?'':' ring-1 ring-amber-400/60'}">
  <div class="min-w-0">
    <p class="text-xs font-bold text-emerald-300"><i class="fa-solid fa-key mr-1.5"></i>API key ផ្ទាល់ខ្លួនរបស់ខ្ញុំ</p>
    <p id="mk-sub" class="text-[11px] text-slate-400 mt-0.5 truncate">${mkSummary()}</p>
  </div>
  <i class="fa-solid fa-chevron-right text-slate-400 text-xs shrink-0"></i>
</button>`;
const mkRead=()=>{const o={};for(const n of KN){const k=kSplit($(KBOX[n])?.value)[0];if(!k)continue;const p=provOf(k);if(!o[p]||p==n)o[p]=k}return o};
const mkRefresh=()=>{
  const e=$('#mkst');if(e)e.innerHTML=mkStatus();
  const sub=$('#mk-sub');if(sub)sub.innerHTML=mkSummary();
  for(const n of KN){const l=$('#mkst-'+n);if(l)l.innerHTML=mkLine(n);const i=$(KBOX[n]);if(i)i.value=MY[n]||''}
  const m=$('#mk');if(m){m.classList.toggle('ring-1',!hasKey());m.classList.toggle('ring-amber-400/60',!hasKey())}
  aiHelperRefresh();
};
A.mkopen=()=>{
  let m=$('#mk-m');if(m)m.remove();
  const en=uiLang()=='en';
  m=document.createElement('div');m.id='mk-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div class="min-w-0">
        <h3 class="font-bold text-sm text-emerald-300"><i class="fa-solid fa-key mr-1.5"></i>${en?'My Personal API Keys':'API key ផ្ទាល់ខ្លួនរបស់ខ្ញុំ'}</h3>
        <p class="text-[11px] text-slate-400 mt-0.5">${en?'Stored privately in your account only':'រក្សាទុកជាឯកជនក្នុងគណនីរបស់អ្នកតែម្នាក់ឯង'}</p>
      </div>
      <button type="button" data-mk="close" class="ib" aria-label="${en?'Close':'បិទ'}">✕</button>
    </div>
    <div class="flex-1 overflow-y-auto p-3.5 space-y-3">
      <p id="mkst" class="text-xs leading-relaxed glass-soft p-2.5">${mkStatus()}</p>
      ${mkBox('gemini','១) Gemini','<ol class="list-decimal pl-5 mt-1 space-y-1"><li>បើក <b>aistudio.google.com/apikey</b> ហើយចូលដោយគណនី Google</li><li>ចុច <b>Create API key</b> → រើស Project ឬបង្កើតថ្មី → <b>Create API key</b></li><li>ចុច Copy key (ចាប់ផ្តើមដោយ <b>AQ.</b> ឬ <b>AIza</b>)</li></ol>',!hasKey())}
      ${mkBox('groq','២) Groq','<ol class="list-decimal pl-5 mt-1 space-y-1"><li>បើក <b>console.groq.com/keys</b> → <b>Create API Key</b></li><li>Copy key (ចាប់ផ្តើមដោយ <b>gsk_</b>) — វាបង្ហាញតែម្តង</li></ol>',false)}
    </div>
    <div class="p-3 border-t border-slate-700/50 grid grid-cols-2 gap-2">
      <button type="button" data-mk="test" class="btn btn-sec text-xs"><i class="fa-solid fa-heart-pulse text-emerald-400"></i>${en?'Test':'សាកល្បង'}</button>
      <button type="button" data-mk="save" class="btn text-xs"><i class="fa-solid fa-floppy-disk"></i>${en?'Save':'រក្សាទុក'}</button>
    </div>
  </div>`;
  m.onclick=async e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-mk]');if(!b)return;
    const act=b.dataset.mk;
    if(act=='close')m.remove();
    else if(act=='test')await A.mktest(null,b);
    else if(act=='save')await A.mksave(null,b);
    else if(act=='del')await A.mkdel(b.dataset.mv);
  };
  document.body.appendChild(m);
  setTimeout(()=>{$(MY.gemini&&!MY.groq?KBOX.groq:KBOX.gemini)?.focus()},80);
};
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#mk-m'))$('#mk-m').remove()});
A.mktest=async(_,b)=>{
  const o=mkRead();if(!Object.keys(o).length)return toast('សូមដាក់ API key មុនសិន');
  const old=MY;MY=o;BADK.clear();AV=null;GAV=null;if(b)b.disabled=true;toast('កំពុងសាកល្បង API key របស់អ្នក…');
  let t='';try{t=await diag()}finally{MY=old;AV=null;GAV=null;if(b)b.disabled=false}
  alert(t);
};
A.mksave=async(_,b)=>{
  const o=mkRead();if(!Object.keys(o).length)return toast('សូមដាក់ API key មុនសិន — ឬចុច 🗑 ដើម្បីលុប');
  if(b)b.disabled=true;
  try{
    try{if(o.gemini){const r=await fetch(GM+'?key='+encodeURIComponent(o.gemini));if([400,401,403].includes(r.status))return toast('API key Gemini មិនត្រឹមត្រូវ — សូមចម្លងម្តងទៀតឱ្យអស់ (AQ. / AIza…)')}}catch(e){}
    try{if(o.groq){const r=await fetch('https://api.groq.com/openai/v1/models',{headers:{Authorization:'Bearer '+o.groq}});if(r.status==401)return toast('API key Groq មិនត្រឹមត្រូវ (401) — សូមចម្លងម្តងទៀតឱ្យអស់ (gsk_…)')}}catch(e){}
    MY=o;BADK.clear();AIQ=null;AV=null;GAV=null;
    try{localStorage.setItem(myKey(),JSON.stringify(o))}catch(e){}
    try{await setDoc(doc(db,'users',U.uid,'priv','ai'),o)}catch(e){}
    mkRefresh();
    $('#mk-m')?.remove();
    if(view=='dash')dash();else if(subj(view)&&tab=='ai')ai();
    toast('បានរក្សាទុក ✓ — '+(o.gemini&&o.groq?'Gemini ប្រើមុន Groq ជំនួស':'AI ដំណើរការហើយ'));
  }finally{if(b)b.disabled=false}
};
A.mkdel=async v=>{
  const ns=KN.includes(v)?[v]:KN;
  if(!ns.some(n=>MY[n]||kSplit($(KBOX[n])?.value).length))return toast('មិនមាន API key '+(ns.length==1?KNAME[ns[0]]+' ':'')+'ផ្ទាល់ខ្លួនទេ');
  const left=KN.filter(n=>!ns.includes(n)&&MY[n]);
  if(!confirm('លុប API key '+ns.map(n=>KNAME[n]).join(' + ')+' ចេញពីឧបករណ៍ និងគណនីនេះ?'+(left.length?'':' (AI នឹងឈប់ដំណើរការរហូតដល់អ្នកដាក់ key ថ្មី)')))return;
  ns.forEach(n=>delete MY[n]);BADK.clear();AIQ=null;AV=null;GAV=null;
  const o={};KN.forEach(n=>{if(MY[n])o[n]=MY[n]});
  try{if(Object.keys(o).length)localStorage.setItem(myKey(),JSON.stringify(o));else localStorage.removeItem(myKey())}catch(e){}
  try{if(Object.keys(o).length)await setDoc(doc(db,'users',U.uid,'priv','ai'),o);else await deleteDoc(doc(db,'users',U.uid,'priv','ai'))}catch(e){}
  mkRefresh();toast('បានលុប API key '+ns.map(n=>KNAME[n]).join(' + ')+' ហើយ');
};
A.cpid=()=>navigator.clipboard?.writeText(U.uid).then(()=>toast('បានចម្លង ID ✓'));

// ---------- DAILY MISSIONS & CHEAT SHEET ----------
function missionsCard(){
  const t=today();let hwDue=0;
  S.forEach(s=>sd(s[0]).hw.forEach(h=>{if(h.due&&h.due<=t)hwDue++}));
  const cdT=S.reduce((n,s)=>n+dueC(s[0]).length,0),cd=[...S].sort((a,b)=>dueC(b[0]).length-dueC(a[0]).length)[0][0];
  const wk=S.map(s=>[s,avgQ(s[0])]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1])[0];
  const m=[
    [hwDue==0,hwDue?`ធ្វើកិច្ចការផ្ទះដែលដល់កំណត់ (${hwDue})`:'គ្មានកិច្ចការផ្ទះដល់កំណត់ថ្ងៃនេះ','allhw'],
    [cdT==0,cdT?`ពិនិត្យប័ណ្ណចងចាំ ${cdT} សន្លឹក`:'ប័ណ្ណចងចាំបានពិនិត្យអស់ហើយ',cd+'|cards'],
    [S.some(s=>sd(s[0]).scores.some(x=>x.d==t)),`ធ្វើសំណួរហាត់សម (${wk?wk[0][1]:'មុខវិជ្ជាណាមួយ'})`,(wk?wk[0][0]:S[0][0])+'|quiz']
  ];
  const ok=m.filter(x=>x[0]).length;
  return `<div class="glass p-4"><div class="flex items-center justify-between mb-2"><h3 class="font-bold text-sm"><i class="fa-solid fa-bullseye text-emerald-400 mr-1.5"></i>ភារកិច្ចប្រចាំថ្ងៃ</h3><span class="text-xs font-semibold text-emerald-400">${ok}/${m.length}</span></div><div class="h-1.5 rounded bg-slate-800 mb-2.5"><div class="h-1.5 rounded bg-emerald-500 transition-all" style="width:${ok/m.length*100}%"></div></div>${m.map(([d,l,v])=>`<button data-a="gt" data-v="${v}" class="w-full flex items-center gap-2.5 text-left text-sm py-1.5 hover:text-blue-300 transition"><span>${d?'✅':'⬜'}</span><span class="flex-1 ${d?'line-through text-slate-500':''}">${l}</span><i class="fa-solid fa-chevron-right text-slate-500 text-xs"></i></button>`).join('')}</div>`;
}
A.gt=v=>{if(!v.includes('|'))return go(v);const [k,t]=v.split('|');go(k);tab=t;render()};
A.cheat=async(_,b)=>{
  const k=view,top=$('#cht').value.trim();if(!top)return toast('សូមវាយប្រធានបទជាមុនសិន');b.disabled=true;toast('កំពុងបង្កើតសន្លឹកសង្ខេប…');
  const ctx=await getSrc(k,'all');
  const r=await ask([{role:'system',content:sys(k)+' Write a clean one-page summary sheet in Markdown with these headings: ## ១. និយមន័យ ## ២. រូបមន្តសំខាន់ៗ ## ៣. ឧទាហរណ៍គំរូ ## ៤. ចំណុចត្រូវប្រុងប្រយ័ត្នពេលប្រឡង. Put every formula in LaTeX ($...$ or $$...$$). Write everything in Khmer.'},{role:'user',content:'ប្រធានបទ៖ '+top+(ctx?`\n\nឯកសាររបស់សិស្ស៖\n"""${ctx.slice(0,6000)}"""`:'')}]);
  b.disabled=false;if(!r)return toast('មិនអាចបង្កើតបានទេ សូមព្យាយាមម្តងទៀត');
  const d=sd(k);d.notes=(d.notes?d.notes+'\n\n---\n\n':'')+'### 📌 '+top+'\n\n'+r;NV=true;await save(k);if(view==k&&tab=='notes')notes();toast('បានបន្ថែមទៅកំណត់ត្រា ✓');
};

const VSCSS=`.vs-tl{padding:2px 0}.vs-ev{display:grid;grid-template-columns:78px 18px 1fr;gap:0 6px;break-inside:avoid}.vs-d{text-align:right;font-weight:700;font-size:.82rem;padding-top:1px;word-break:break-word}.vs-l{position:relative}.vs-l:before{content:'';position:absolute;left:8px;top:0;bottom:0;width:2px;background:rgba(148,163,184,.5)}.vs-ev:first-child .vs-l:before{top:8px}.vs-ev:last-child .vs-l:before{bottom:calc(100% - 14px)}.vs-l i{position:absolute;left:3px;top:4px;width:12px;height:12px;border-radius:50%;border:2px solid rgba(255,255,255,.85)}.vs-b{padding-bottom:14px;font-size:.88rem}.vs-n{opacity:.8;font-size:.8rem;margin-top:2px;line-height:1.55}
.vs-tw{overflow-x:auto}.vs-tb{border-collapse:collapse;width:100%;font-size:.82rem;min-width:420px}.vs-tb th,.vs-tb td{border:1px solid rgba(148,163,184,.45);padding:6px 9px;vertical-align:top;text-align:left}.vs-tb thead th{background:rgba(59,130,246,.18);border-bottom:3px solid var(--bc,#3b82f6)}.vs-tb tbody th{background:rgba(148,163,184,.15);font-weight:700;width:22%}
.vs-mm{display:flex;flex-direction:column;align-items:center}.vs-c{padding:.65rem 1.2rem;border-radius:999px;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#fff;font-weight:800;text-align:center;max-width:92%;position:relative;margin-bottom:18px}.vs-c:after{content:'';position:absolute;left:50%;top:100%;width:2px;height:18px;background:rgba(148,163,184,.6)}.vs-bs{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;width:100%}.vs-br{border-left:5px solid var(--bc);background:var(--bg);border-radius:12px;padding:8px 11px;break-inside:avoid}.vs-bn{font-weight:800;color:var(--bc);margin-bottom:3px;font-size:.92rem}.vs-br ul{list-style:disc;padding-left:1.1rem;margin:0;font-size:.82rem;line-height:1.55}
.vs-fl{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:2px 0}
.vs-step{position:relative;border:1px solid rgba(148,163,184,.28);border-left:5px solid var(--bc,#3b82f6);background:var(--bg,rgba(59,130,246,.08));border-radius:12px;padding:9px 12px;break-inside:avoid;page-break-inside:avoid}
.vs-st-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:3px}
.vs-st-tag{display:inline-flex;align-items:center;padding:1px 8px;border-radius:999px;font-size:.72rem;font-weight:800;background:var(--bc,#3b82f6);color:#fff;white-space:nowrap}
.vs-st-h{font-weight:800;font-size:.9rem;line-height:1.45}
.vs-st-d{font-size:.82rem;line-height:1.65;opacity:.88;margin-top:2px}
.vs-arr{display:flex;justify-content:center;align-items:center;height:20px;color:#64748b;font-size:12px;font-weight:800;user-select:none}.vs-br ul ul{list-style:circle;opacity:.85}`;document.head.insertAdjacentHTML('beforeend','<style>'+VSCSS+'</style>');
// ---------- VISUAL SUMMARIES: Timeline · Comparison Table · Mind Map · Flowchart (Multi-Select Lessons + Firestore-Safe + Zero Stuck Jobs) ----------
const VSKS=[
  ['t','⏳','បន្ទាត់ពេលវេលា','Timeline'],
  ['c','⚖️','តារាងប្រៀបធៀប','Comparison table'],
  ['m','🧠','ផែនទីគំនិត','Mind map'],
  ['f','🔀','ដ្យាក្រាមលំហូរ','Flowchart']
];
const VSPAL=['#3b82f6','#10b981','#f59e0b','#ec4899','#8b5cf6','#06b6d4','#ef4444','#84cc16'];
const VSDEF=k=>k=='hist'?'t':(k=='geo'||k=='civ'||k=='earth')?'c':(k=='bio'||k=='chem')?'f':'m';
const VSS={},GENV={},vss=k=>VSS[k]||(VSS[k]={kind:VSDEF(k),cur:null,open:false,top:'',src:'all'});
const inl=t=>md(String(t||'')).replace(/^\s*<p>([\s\S]*?)<\/p>\s*$/,'$1');
const vsClean=x=>ux(String(x||'').replace(/\*\*/g,'').trim());
const vsLine=l=>l.replace(/^\s*(?:[-*•·]|\d{1,2}[.)])\s+/,'').trim();
const vsData=c=>{if(!c)return null;if(c.x)return c.x;if(c.xj){try{return JSON.parse(c.xj)}catch(e){}}return null};

function parseTL(t){
  let title='';const ev=[];
  for(const raw of String(t||'').replace(/```[a-z]*/gi,'').split('\n')){
    const l=vsLine(raw);let m;
    if(m=l.match(/^TITLE\s*[:：]\s*(.+)$/i)){title=vsClean(m[1]);continue}
    if(l.includes('|')){const p=l.split('|').map(vsClean);if(p.length>=2&&p[0]&&p[1]&&!/^[-:\s]+$/.test(p[0])&&!/^date$/i.test(p[0]))ev.push([p[0].slice(0,28),p[1].slice(0,130),(p[2]||'').slice(0,260)])}
  }
  if(wrongLang(title+ev.flat().join('')))return null;
  return ev.length>=3?{t:title,x:{e:ev.slice(0,14)}}:null;
}
function parseCmp(t){
  let title='',cols=[],rows=[];
  for(const raw of String(t||'').replace(/```[a-z]*/gi,'').split('\n')){
    const l=vsLine(raw);let m;
    if(m=l.match(/^TITLE\s*[:：]\s*(.+)$/i)){title=vsClean(m[1]);continue}
    if(m=l.match(/^COLS?\s*[:：]\s*(.+)$/i)){cols=m[1].split('|').map(vsClean).filter(Boolean).slice(0,4);continue}
    if(m=l.match(/^ROW\s*[:：]\s*(.+)$/i)){const p=m[1].split('|').map(vsClean);if(p[0])rows.push(p)}
  }
  if(cols.length<2)return null;
  rows=rows.map(p=>[p[0].slice(0,80),...cols.map((_,i)=>(p[i+1]||'—').slice(0,260))]);
  if(wrongLang(title+cols.join('')+rows.flat().join('')))return null;
  return rows.length>=3?{t:title,x:{c:cols,r:rows.slice(0,12)}}:null;
}
function parseMM(t){
  let center='',cur=null,br=[];
  for(const raw of String(t||'').replace(/```[a-z]*/gi,'').split('\n')){
    let m;const ind=raw.match(/^[\t ]*/)[0].replace(/\t/g,'  ').length,l=raw.trim();
    if(m=l.match(/^CENTER\s*[:：]\s*(.+)$/i)){center=vsClean(m[1]);continue}
    if(m=l.match(/^BRANCH\s*\d*\s*[:：]\s*(.+)$/i)){cur={n:vsClean(m[1]).slice(0,65),l:[]};br.push(cur);continue}
    if(cur&&(m=l.match(/^(?:[-*•·]|\d{1,2}[.)])\s+(.+)$/))){const s=vsClean(m[1]).slice(0,150);if(!s)continue;if(ind>=2&&cur.l.length)cur.l[cur.l.length-1][1].push(s);else cur.l.push([s,[]])}
  }
  br=br.filter(b=>b.n&&b.l.length).slice(0,8).map(b=>({n:b.n,l:b.l.slice(0,7).map(([s,sub])=>[s,sub.slice(0,4)])}));
  if(wrongLang(center+JSON.stringify(br)))return null;
  return center&&br.length>=3?{t:center,x:{c:center,b:br}}:null;
}
function parseFlow(t){
  let title='';const steps=[];
  for(const raw of String(t||'').replace(/```[a-z]*/gi,'').split('\n')){
    const l=vsLine(raw);let m;
    if(m=l.match(/^TITLE\s*[:：]\s*(.+)$/i)){title=vsClean(m[1]);continue}
    const body=(m=l.match(/^STEP\s*\d*\s*[:：]\s*(.+)$/i))?m[1]:(l.includes('|')?l:'');
    if(!body||!body.includes('|'))continue;
    const p=body.split('|').map(vsClean);
    if(p.length>=2&&p[0]&&p[1]&&!/^[-:\s]+$/.test(p[0])&&!/^stage$/i.test(p[0])){
      steps.push([p[0].slice(0,36),p[1].slice(0,130),(p[2]||'').slice(0,260)]);
    }
  }
  if(wrongLang(title+steps.flat().join('')))return null;
  return steps.length>=3?{t:title,x:{s:steps.slice(0,12)}}:null;
}
const VSP={t:parseTL,c:parseCmp,m:parseMM,f:parseFlow};

function vsBody(c){
  const x=vsData(c);if(!x)return '';
  if(c.k=='t')return `<div class="vs-tl">${(x.e||[]).map(([d,e,n],i)=>`<div class="vs-ev"><div class="vs-d">${inl(d)}</div><div class="vs-l"><i style="background:${VSPAL[i%VSPAL.length]}"></i></div><div class="vs-b"><b>${inl(e)}</b>${n?`<div class="vs-n">${inl(n)}</div>`:''}</div></div>`).join('')}</div>`;
  if(c.k=='c')return `<div class="vs-tw"><table class="vs-tb"><thead><tr><th></th>${(x.c||[]).map((h,i)=>`<th style="--bc:${VSPAL[i%VSPAL.length]}">${inl(h)}</th>`).join('')}</tr></thead><tbody>${(x.r||[]).map(r=>`<tr>${r.map((v,i)=>i?`<td>${inl(v)}</td>`:`<th scope="row">${inl(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if(c.k=='f')return `<div class="vs-fl">${(x.s||[]).map(([stg,hd,dt],i)=>{const col=VSPAL[i%VSPAL.length];return `${i?'<div class="vs-arr"><i class="fa-solid fa-arrow-down"></i></div>':''}<div class="vs-step" style="--bc:${col};--bg:${col}14"><div class="vs-st-top"><span class="vs-st-tag">${inl(stg)}</span><span class="vs-st-h">${inl(hd)}</span></div>${dt?`<div class="vs-st-d">${inl(dt)}</div>`:''}</div>`}).join('')}</div>`;
  return `<div class="vs-mm"><div class="vs-c">${inl(x.c)}</div><div class="vs-bs">${(x.b||[]).map((b,i)=>{const col=VSPAL[i%VSPAL.length];return `<div class="vs-br" style="--bc:${col};--bg:${col}1f"><div class="vs-bn">${inl(b.n)}</div><ul>${b.l.map(([s,sub])=>`<li>${inl(s)}${sub.length?`<ul>${sub.map(z=>`<li>${inl(z)}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul></div>`}).join('')}</div></div>`;
}
const vsCell=x=>String(x||'').replace(/\|/g,'/').replace(/\s*\n\s*/g,' ');
function vsMd(c){
  const x=vsData(c),ic=(VSKS.find(v=>v[0]==c.k)||VSKS[0])[1];
  if(!x)return '';
  if(c.k=='t')return '### '+ic+' '+c.t+'\n\n'+(x.e||[]).map(([d,e,n])=>'- **'+d+'** — **'+e+'**'+(n?': '+n:'')).join('\n');
  if(c.k=='c')return '### '+ic+' '+c.t+'\n\n| | '+(x.c||[]).map(vsCell).join(' | ')+' |\n|---|'+(x.c||[]).map(()=>'---').join('|')+'|\n'+(x.r||[]).map(r=>'| '+r.map(vsCell).join(' | ')+' |').join('\n');
  if(c.k=='f')return '### '+ic+' '+c.t+'\n\n'+(x.s||[]).map(([stg,hd,dt],i)=>`${i+1}. **${stg} — ${hd}**`+(dt?'\n   '+dt:'')).join('\n');
  return '### '+ic+' '+x.c+'\n\n'+(x.b||[]).map(b=>'- **'+b.n+'**\n'+b.l.map(([s,sub])=>'  - '+s+sub.map(z=>'\n    - '+z).join('')).join('\n')).join('\n');
}
function vsCardsOf(c){
  const x=vsData(c);if(!x)return [];
  if(c.k=='t')return (x.e||[]).map(([d,e,n])=>({f:TT('តើមានអ្វីកើតឡើង៖ ','What happened: ')+d+' ('+c.t+')?',b:e+(n?' — '+n:'')}));
  if(c.k=='c')return (x.r||[]).map(r=>({f:TT('ប្រៀបធៀប «'+r[0]+'»៖ ','Compare "'+r[0]+'": ')+(x.c||[]).join(' / '),b:(x.c||[]).map((h,i)=>'- '+h+': '+r[i+1]).join('\n')}));
  if(c.k=='f')return (x.s||[]).map(([stg,hd,dt])=>({f:c.t+' — '+stg+': '+hd+'?',b:dt||hd}));
  return (x.b||[]).map(b=>({f:x.c+' — '+b.n+'?',b:b.l.map(([s,sub])=>'- '+s+(sub.length?' ('+sub.join('; ')+')':'')).join('\n')}));
}
function vsPanel(k){
  const s=vss(k),L=sd(k).vs||[],c=L.find(x=>x.id==s.cur),ico=x=>(VSKS.find(v=>v[0]==x.k)||VSKS[0])[1],busy=!!(GENV[k]&&Date.now()-GENV[k]<3e5);
  return `<details id="vsd" class="glass-soft p-3 mb-4"${s.open?' open':''}><summary class="cursor-pointer text-sm font-semibold">🗺️ ${TT('សង្ខេបជារូប','Visual summary')}<span class="block text-[11px] font-normal text-slate-400">${TT('បន្ទាត់ពេលវេលា · តារាងប្រៀបធៀប · ផែនទីគំនិត · ដ្យាក្រាមលំហូរ ពីមេរៀនរបស់អ្នក','Timeline · comparison table · mind map · flowchart from your lessons')}</span></summary>
  <div class="mt-3 space-y-2.5">
    <div><p class="text-[11px] text-slate-400 mb-1">${TT('ប្រភពមេរៀន','Lesson source')}</p><div id="vs-src"></div><div id="vs-lp" class="hide mt-1.5"></div></div>
    <input id="vst" class="inp" value="${esc(s.top)}" placeholder="${TT('ប្រធានបទ','Topic')}">
    <div class="flex flex-wrap gap-1.5">${VSKS.map(([v,ic,kh,en])=>`<button type="button" data-a="vsk" data-v="${v}" class="chip${s.kind==v?' !border-blue-400 !bg-blue-500/25 font-bold':''}">${ic} ${TT(kh,en)}</button>`).join('')}</div>
    <button type="button" data-a="vsmk" class="btn w-full"${busy?' disabled':''}><i class="fa-solid fa-wand-magic-sparkles"></i>${busy?TT('កំពុងបង្កើត…','Generating…'):TT('បង្កើតរូបសង្ខេប','Create the summary')}</button>
    ${L.length?`<div class="flex flex-wrap gap-1.5 text-xs">${L.map(x=>`<button type="button" data-a="vsopen" data-v="${x.id}" class="chip max-w-full inline-flex items-center gap-1.5${x.id==s.cur?' !border-blue-400 !bg-blue-500/15 font-bold':''}" title="${esc(x.t)}"><span class="shrink-0">${ico(x)}</span><span class="truncate max-w-[16rem]">${esc(x.t)}</span></button>`).join('')}</div>`:''}
    ${c?`<div id="vsr" class="rounded-xl p-3 bg-black/10"><p class="font-bold text-sm leading-snug break-words mb-2.5">${ico(c)} ${esc(c.t)} <span class="text-[11px] font-normal text-slate-400 whitespace-nowrap">· ${esc(c.d||'')}</span></p>${vsBody(c)}<div class="flex flex-wrap gap-3 mt-3 text-xs"><button type="button" data-a="vsnote" class="text-emerald-300 hover:underline">📝 ${TT('ទុកក្នុងកំណត់ត្រា','Save to notes')}</button><button type="button" data-a="vscards" class="text-blue-300 hover:underline">🃏 ${TT('ធ្វើជាប័ណ្ណ','Make cards')}</button><button type="button" data-a="vsprint" class="text-sky-300 hover:underline"><i class="fa-solid fa-print mr-1"></i>${TT('បោះពុម្ព / PDF','Print / PDF')}</button><button type="button" data-a="vsdel" class="text-red-400 hover:underline">${TT('លុប','Delete')}</button></div></div>`:''}
  </div></details>`;
}
function vsMountSrc(k){
  const s=vss(k),h=$('#vs-src'),lp=$('#vs-lp');
  if(h)mountMultiSrcPicker(k,h,lp,s.src||'all',v=>{s.src=v});
}
function vsRedraw(){const w=$('#vsd');if(!w)return;w.outerHTML=vsPanel(view);const n=$('#vsd');if(n){rm(n);vsMountSrc(view)}}
const vsCur=()=>(sd(view).vs||[]).find(x=>x.id==vss(view).cur);
A.vsk=v=>{const s=vss(view);s.top=$('#vst')?.value||s.top;s.kind=v;s.open=true;vsRedraw()};
A.vsopen=id=>{const s=vss(view);s.top=$('#vst')?.value||s.top;s.cur=id;s.open=true;vsRedraw()};
A.vsmk=async(_,b)=>{
  const k=view,s=vss(k);
  if(GENV[k]&&Date.now()-GENV[k]<3e5)return toast(TT('កំពុងបង្កើតរូបសង្ខេប… សូមរង់ចាំបន្តិច ឬចុច ✕ ដើម្បីបញ្ឈប់','Already creating a visual summary — wait or click ✕ to stop'));
  const rawTop=($('#vst')?.value||'').trim(),src=s.src||'all';
  const sumLbl=src!='all'?summarizeMultiSrc(k,src).autoTopic:'';
  const top=rawTop||sumLbl;
  s.top=rawTop;s.open=true;
  if(!top&&src=='all')return toast(TT('សូមវាយប្រធានបទ ឬជ្រើសឯកសារមេរៀនជាមុនសិន','Type a topic or select lesson files first'));
  if(needNet())return;
  const kind=s.kind;
  GENV[k]=Date.now();
  if(b)b.disabled=true;
  const job=jobStart({
    k,title:'🗺️ រូបសង្ខេប'+(top?' · '+top.slice(0,26):''),total:1,estSec:18,
    step:TT('AI កំពុងអានមេរៀន និងធ្វើរូបសង្ខេប…','Reading lessons & drawing visual summary…'),
    onCancel:()=>{GENV[k]=0;if(view==k&&tab=='notes')vsRedraw()}
  });
  try{
    const ctx=await getSrc(k,src,rawTop);
    if(job.cancelled)return;
    const lang=k=='eng'?'Write everything in English.':'Write everything 100% in pure Khmer ONLY (keep years, numbers, math/chemical formulas only — NO English words or English keywords in brackets).',
    base=' You turn lesson material into a visual summary for a Grade 12 student. Use ONLY facts that are in the student\'s material (when there is none, use the standard Cambodian BacII textbook content) and never invent dates, numbers or names. '+lang+' '+(SCI.has(k)?MATHF+' ':''),
    FM={
      t:' Make a TIMELINE of the key events of the topic, oldest first, 6 to 12 events. Output ONLY these lines, nothing else:\nTITLE: <a short title>\n<date> | <event> | <detail>\n<date> | <event> | <detail>\nThe date is the year or date exactly as in the material (short), the event is at most 8 words, the detail is one short sentence. Replace each <…> with real text — never write the < > symbols. Skip events whose date you are not sure of.',
      c:' Make a COMPARISON TABLE of 2 to 4 things of the topic (two concepts, periods, laws, regions…) on 5 to 9 aspects. Output ONLY these lines, nothing else:\nTITLE: <a short title>\nCOLS: <item 1> | <item 2> | <item 3 if needed>\nROW: <aspect> | <about item 1> | <about item 2> | <about item 3 if needed>\nEvery ROW has exactly one value for each COLS item, at most 20 words each. If the topic names the things to compare, compare exactly those; otherwise choose the 2 or 3 most important contrasts. Replace each <…> with real text — never write the < > symbols.',
      m:' Make a MIND MAP of the topic: 4 to 7 main branches, each with 2 to 5 short points (at most 10 words each); a point may have up to 3 sub-points indented by two spaces. Output ONLY these lines, nothing else:\nCENTER: <the topic>\nBRANCH: <branch name>\n- <point>\n- <point>\n  - <sub-point>\nBRANCH: <next branch>\n- <point>\nReplace each <…> with real text — never write the < > symbols.',
      f:' Make a CAUSE-AND-EFFECT / PROCESS FLOWCHART of the topic in 5 to 9 clear sequential steps (e.g., Causes → Key Mechanism/Events → Outcomes/Consequences, or Step 1 → Step 2 → Final Result). Output ONLY these lines, nothing else:\nTITLE: <a short title>\nSTEP: <short stage tag, e.g. ដំណាក់កាលទី១ / មូលហេតុ> | <clear headline> | <concise 1-2 sentence explanation>\nSTEP: <next stage tag> | <clear headline> | <concise explanation>\nReplace each <…> with real text — never write the < > symbols.'
    }[kind];
    const r=await ask([{role:'system',content:sys(k)+base+FM},{role:'user',content:(rawTop?'Topic: '+rawTop:'Summarize the selected lesson(s)')+(ctx?`\n\nThe student's material:\n"""${ctx.slice(0,6800)}"""`:'')}],false,false,t=>!!VSP[kind](t),job.sig,{effort:'high',deep:1,mt:3600});
    if(job.cancelled)return;
    const x=r&&VSP[kind](r);
    if(!x){jobFail(job,TT('មិនអាចបង្កើតរូបសង្ខេបបានទេ ','Could not create summary ')+(ERR||''));return}
    // Store structured visual data as JSON string (xj) so Firestore NEVER rejects nested arrays!
    const d=sd(k),it={id:NID(),k:kind,t:dname(x.t||top),d:today(),xj:JSON.stringify(x.x)};
    d.vs=[it,...(d.vs||[])].slice(0,12).map(v=>v.x?{id:v.id,k:v.k,t:v.t,d:v.d,xj:JSON.stringify(v.x)}:v);
    s.cur=it.id;
    const onNotes=view==k&&tab=='notes';
    jobDone(job,it.t,()=>jobGoTab(k,'notes',()=>{vss(k).open=true;vss(k).cur=it.id;vsRedraw()}),onNotes?3500:0);
    await save(k);
    if(view==k&&tab=='notes'){try{vsRedraw()}catch(e){}}
  }catch(e){
    if(!job.cancelled)jobFail(job,TT('មិនអាចបង្កើតរូបសង្ខេបបានទេ','Could not create summary'));
  }finally{
    endProg();
    GENV[k]=0;
    if(b&&b.isConnected)b.disabled=false;
  }
};
A.vsnote=async()=>{const c=vsCur();if(!c)return;const d=sd(view);d.nl=d.nl||[];d.nl.push({id:Date.now().toString(36),t:'🗺️ '+c.t,b:vsMd(c),md:1,d:today(),ts:Date.now(),pin:0});await save(view);toast('📝 '+TT('បានទុកក្នុងកំណត់ត្រា ✓','Saved to notes ✓'));if(tab=='notes'){const o=vss(view).open;nlist();if(o){vss(view).open=true;vsRedraw()}}};
A.vscards=async()=>{const c=vsCur();if(!c)return;const cs=vsCardsOf(c);if(!cs.length)return;const d=sd(view),g=NID();d.dn={...(d.dn||{}),[g]:{t:dname('🗺️ '+c.t)}};d.cards=[...(d.cards||[]),...cs.map(x=>({...x,g,box:1,due:today()}))].slice(-1000);await save(view);toast('🃏 '+cs.length+TT(' ប័ណ្ណ — មើលក្នុងផ្ទាំង «ប័ណ្ណចងចាំ»',' cards — see the Cards tab'))};
A.vsprint=()=>{const c=vsCur();if(!c)return;printDoc(c.t,`<style>${VSCSS}</style><h1>${esc(c.t)}</h1>${vsBody(c)}`)};
A.vsdel=async()=>{const c=vsCur();if(!c||!confirm(TT('លុបរូបសង្ខេបនេះឬ?','Delete this summary?')))return;const d=sd(view),s=vss(view);d.vs=(d.vs||[]).filter(x=>x.id!=c.id);s.cur=null;await save(view);vsRedraw()};

// ---------- PROFILE ----------
let PAV='';
const avatar=(z,pf=ME.profile||{})=>pf.avatar?`<img src="${pf.avatar}" alt="" class="rounded-full object-cover flex-shrink-0" style="width:${z}px;height:${z}px">`:`<div class="rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white flex-shrink-0" style="width:${z}px;height:${z}px">${esc((pf.name||U?.email||'?')[0].toUpperCase())}</div>`;
function pbtn(){$('#prof').innerHTML=`${avatar(36)}<span class="min-w-0 flex-1"><b class="block text-sm truncate">${esc(ME.profile?.name||'ប្រវត្តិរូបរបស់ខ្ញុំ')}</b><span class="text-[11px] text-slate-400">កំណត់គណនី</span></span>`}
$('#prof').onclick=()=>go('profile');

function profile(){
  const p=ME.profile||{};PAV=p.avatar||'';$('#ttl').textContent='ប្រវត្តិរូប';
  const adm=isAdmin(),clsLocked=!adm&&!!CLS(),clsVal=p.cls||'';
  const roleBadge=adm?'<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30"><i class="fa-solid fa-crown mr-1"></i>អ្នកគ្រប់គ្រងថ្នាក់ (Admin)</span>':'';
  $('#main').innerHTML=`<div class="max-w-md mx-auto space-y-4">
    <div class="glass p-5 space-y-3.5">
      <div class="flex flex-col items-center gap-2">
        <div id="pav">${avatar(84,p)}</div>
        ${roleBadge}
        <label class="text-xs text-blue-300 cursor-pointer hover:underline">ប្តូររូបថតប្រវត្តិរូប<input id="pph" type="file" accept="image/*" class="hide"></label>
      </div>
      <label class="block text-xs text-slate-400">ឈ្មោះរបស់អ្នក<input id="pn" class="inp mt-1" maxlength="30" placeholder="ឧ. សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍" value="${esc(p.name||'')}"></label>
      <div>
        <label class="block text-xs text-slate-400">ថ្នាក់រៀន ${clsLocked?'<span class="text-amber-400 font-semibold ml-1"><i class="fa-solid fa-lock text-[10px] mr-0.5"></i>បានចាក់សោ</span>':''}<input id="pcls" class="inp mt-1${clsLocked?' opacity-65 cursor-not-allowed':''}" maxlength="20" placeholder="បញ្ចូលឈ្មោះថ្នាក់រៀនរបស់អ្នក" value="${esc(clsVal)}" ${clsLocked?'disabled readonly':''} autocapitalize="characters" autocomplete="off"></label>
        <p class="text-[11px] text-slate-400 mt-1">${clsLocked?'🔒 អ្នកមិនអាចប្តូរថ្នាក់រៀនដោយខ្លួនឯងបានទេ — សូមទាក់ទង Admin ប្រសិនបើត្រូវការប្តូរថ្នាក់។':adm?'👑 Admin អាចបញ្ចូល ឬប្តូរថ្នាក់រៀនបានគ្រប់ពេល។':'⚠️ សូមបញ្ចូលថ្នាក់រៀនឱ្យត្រឹមត្រូវ (ក្រោយរក្សាទុក អ្នកមិនអាចប្តូរដោយខ្លួនឯងបានទេ ត្រូវទាក់ទង Admin)។'}</p>
      </div>
      <button data-a="rulesopen" class="w-full glass-soft p-3 flex items-center justify-between gap-2 text-left hover:bg-slate-800/70 transition">
        <div class="min-w-0">
          <p class="text-xs font-bold text-sky-300"><i class="fa-solid fa-brain mr-1.5"></i>ក្បួនសិក្សាសម្រាប់ AI</p>
          <p class="text-[11px] text-slate-400 mt-0.5">${myRuleIds().length?'បានជ្រើស '+myRuleIds().length+' ក្បួន':'ចុចដើម្បីជ្រើសរើសក្បួន (មិនបាច់វាយអក្សរ)'}</p>
        </div>
        <i class="fa-solid fa-chevron-right text-slate-400 text-xs"></i>
      </button>
      ${aiMine()}
      <button data-a="psave" class="btn w-full"><i class="fa-solid fa-floppy-disk"></i>រក្សាទុកការកំណត់</button>
      <div class="pt-2 border-t border-slate-800 space-y-2">
        <div class="flex items-center justify-between text-xs text-slate-400"><span class="truncate">${esc(U.email)}</span><button data-a="cpid" class="text-blue-300 hover:underline whitespace-nowrap"><i class="fa-solid fa-copy mr-1"></i>ចម្លង ID (${U.uid.slice(0,6)}…)</button></div>
        <div class="grid grid-cols-2 gap-2">
          <button data-a="share" class="btn btn-sec text-xs"><i class="fa-solid fa-user-plus"></i>អញ្ជើញមិត្តភក្តិ</button>
          <button data-a="inst" class="btn btn-sec text-xs"><i class="fa-solid fa-mobile-screen"></i>ដំឡើងកម្មវិធី</button>
        </div>
        <div class="flex justify-between text-xs text-blue-300 pt-1">
          
          <button data-a="preset" class="hover:underline">ប្តូរពាក្យសម្ងាត់</button>
        </div>
      </div>
    </div>
    ${window.ngsBackupCard?.()||''}
    <div class="glass p-5 space-y-3">${statsHTML()}</div>
    <div class="glass p-5 text-center"><img src="logo.png" alt="" class="mx-auto w-16 h-16 object-contain mb-2"><p class="text-xs text-slate-400">NGS-HUB · ថ្នាក់រៀន</p><p class="text-sm font-semibold mt-1">បង្កើតដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍</p><div class="mt-3 text-[11px] text-slate-500">រូបរាង<div class="grid grid-cols-3 gap-2 mt-1.5"><button data-a="theme" data-v="light" class="seg ${themeMode()=='light'?'on':''}"><i class="fa-solid fa-sun"></i>ពន្លឺ</button><button data-a="theme" data-v="dark" class="seg ${themeMode()=='dark'?'on':''}"><i class="fa-solid fa-moon"></i>ងងឹត</button><button data-a="theme" data-v="auto" class="seg ${themeMode()=='auto'?'on':''}"><i class="fa-solid fa-circle-half-stroke"></i>តាមឧបករណ៍</button></div></div><div class="mt-3 text-[11px] text-slate-500">ភាសា<div class="grid grid-cols-2 gap-2 mt-1.5"><button data-a="lang" data-v="km" class="seg ${uiLang()=='km'?'on':''}">🇰🇭 ខ្មែរ</button><button data-a="lang" data-v="en" class="seg ${uiLang()=='en'?'on':''}">🇬🇧 English</button></div></div><div class="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-slate-500">ទំហំអក្សរ<button data-a="fsm" class="px-2 py-0.5 rounded bg-slate-800/80 text-slate-300">A−</button><button data-a="fsp" class="px-2 py-0.5 rounded bg-slate-800/80 text-slate-300">A+</button></div></div>
  </div>`;
  $('#pph').onchange=async e=>{const f=e.target.files[0];if(!f)return;PAV=await shrink(f,256);$('#pav').innerHTML=avatar(84,{avatar:PAV})};
}

A.psave=async()=>{
  const adm=isAdmin(),prevRaw=ME.profile?.cls||'';
  let cl;
  if(adm){
    cl=normCls($('#pcls').value);
    if(!cl)return toast('សូមបញ្ចូលថ្នាក់រៀនរបស់អ្នក');
  }else if(prevRaw){
    cl=prevRaw;
  }else{
    cl=normCls($('#pcls').value);
    if(!cl)return toast('សូមបញ្ចូលថ្នាក់រៀនរបស់អ្នក');
    if(!confirm('បញ្ជាក់ថ្នាក់រៀន «'+cl+'» ឬ?\nក្រោយរក្សាទុក អ្នកមិនអាចប្តូរថ្នាក់ដោយខ្លួនឯងបានទេ (ត្រូវទាក់ទង Admin ដើម្បីប្តូរ)។'))return;
  }
  const pf={...(ME.profile||{}),name:$('#pn').value.trim(),cls:cl,avatar:PAV,ruleIds:myRuleIds(),lang:uiLang()};
  ME.profile=pf;applyClass();
  try{
    await setDoc(doc(db,'users',U.uid),{profile:pf},{merge:true});
  }catch(e){
    return toast(e.code=='permission-denied'?'🔒 ថ្នាក់រៀនត្រូវបានចាក់សោ — សូមទាក់ទង Admin ដើម្បីប្តូរថ្នាក់':'រក្សាទុកមិនបាន៖ '+e.code);
  }
  Object.keys(SHC).forEach(x=>delete SHC[x]);Object.keys(VSHC).forEach(x=>delete VSHC[x]);HSC.ts=0;NOTES=null;NOTES_CLS='';
  syncPub();pbtn();if(view=='profile')profile();
  toast('បានរក្សាទុកការកំណត់ ✓');
};
A.preset=async()=>{try{await fp(auth,U.email);toast('បានផ្ញើអ៊ីមែលកំណត់ពាក្យសម្ងាត់ថ្មី។')}catch(e){toast('មិនអាចផ្ញើអ៊ីមែលបានទេ')}};

// ---------- AUTO STUDY TIME ----------
const fmt=ms=>{const t=Math.max(0,Math.round(ms/1000));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const weekMin=()=>{let t=0;for(let i=0;i<7;i++)t+=minsOn(dayStr(i));return t};
let LA=Date.now(),AC={k:null,s:0},FL=0;
['pointerdown','keydown','scroll','touchstart'].forEach(e=>addEventListener(e,()=>{LA=Date.now()},{passive:true,capture:true}));
function flushT(){
  if(!U||!AC.k||AC.s<=0)return;const k=AC.k,d=sd(k);d.log=d.log||{};d.log[today()]=(d.log[today()]||0)+AC.s/60;AC.s=0;save(k);syncPub();
}
setInterval(()=>{
  if(!U||document.hidden||Date.now()-LA>12e4||!subj(view))return;
  if(AC.k&&AC.k!=view)flushT();
  AC.k=view;AC.s+=5;if(++FL%12==0)flushT();
},5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushT()});addEventListener('pagehide',flushT);

// ---------- BACII COUNTDOWN ----------
const BAC={name:'BacII',date:'2027-08-09',start:'2026-10-01'};
function examCard(){
  const en=uiLang()=='en';
  const nowD=new Date(today()+'T00:00'),endD=new Date(BAC.date+'T00:00'),stD=new Date(BAC.start+'T00:00');
  const left=Math.ceil((endD-nowD)/864e5);
  const tot=Math.max(1,Math.ceil((endD-stD)/864e5));
  const pct=Math.max(0,Math.min(100,Math.round((tot-Math.max(0,left))/tot*100)));
  const wks=Math.floor(Math.max(0,left)/7),remD=Math.max(0,left)%7;
  const dateFmt=en?'Aug 9, 2027':'09 សីហា 2027';
  const subMetric=left>0?(en?`${wks}w ${remD}d remaining`:`ប្រហែល ${wks} សប្តាហ៍`):'';
  return `<div class="glass bac-card p-4 space-y-3">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-400/25 text-blue-400 flex items-center justify-center shrink-0"><i class="fa-solid fa-graduation-cap text-xs"></i></span>
        <h3 class="font-bold text-sm truncate">${en?'BacII Countdown':'រាប់ថយក្រោយប្រឡងបាក់ឌុប'}</h3>
      </div>
      <span class="bac-pill px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap">${BAC.name} · ${dateFmt}</span>
    </div>
    <div class="flex items-baseline justify-between gap-3 flex-wrap">
      ${left>0
        ?`<div class="flex items-baseline gap-2"><span class="bac-num text-4xl font-extrabold leading-none" data-count="${left}">${left}</span><span class="text-sm font-semibold text-slate-400">${en?'days left':'ថ្ងៃទៀត'}</span></div>`
        :`<p class="bac-num text-2xl font-extrabold">${left==0?(en?'Exam day — good luck!':'ថ្ងៃប្រឡងហើយ! ជោគជ័យ'):(en?'Completed':'បានបញ្ចប់')}</p>`}
      ${subMetric?`<span class="text-xs font-medium text-slate-400 tabular-nums">${subMetric}</span>`:''}
    </div>
    <div class="space-y-1">
      <div class="h-1.5 rounded-full bac-track overflow-hidden"><div class="h-full rounded-full bac-fill bar-x" style="width:${pct}%"></div></div>
      <div class="flex items-center justify-between text-[10.5px] text-slate-400 tabular-nums"><span>${en?'Academic year progress':'វដ្តឆ្នាំសិក្សា'}</span><span>${pct}%</span></div>
    </div>
  </div>`;
}

