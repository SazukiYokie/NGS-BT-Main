// ---------- AI ENGINE (100% Free Deep Thinking: Native Gemini first + Groq backup, every student uses their OWN key) ----------
const VIS=['meta-llama/llama-4-scout-17b-16e-instruct','meta-llama/llama-4-maverick-17b-128e-instruct'];
const PREF=['openai/gpt-oss-120b','qwen/qwen3.8-27b','openai/gpt-oss-20b','llama-3.3-70b-versatile','qwen/qwen3-32b','llama-3.1-8b-instant'];
const GQ='https://api.groq.com/openai/v1/chat/completions',GM='https://generativelanguage.googleapis.com/v1beta/models/';
const NOKEY='មិនទាន់មាន API key — សិស្សម្នាក់ៗត្រូវដាក់ API key ផ្ទាល់ខ្លួន (Gemini និង/ឬ Groq ឥតគិតថ្លៃ) ក្នុង «ប្រវត្តិរូប» ទើបប្រើ AI បាន';
const provOf=k=>/^gsk_/i.test(k)?'groq':'gemini'; // a key that starts with gsk_ is Groq, an AIza… / AQ.… key is Gemini (so a key pasted into the wrong box still goes to the right provider)
const GMPREF=['gemini-2.5-flash','gemini-2.5-flash-lite','gemini-3.5-flash-lite','gemini-3.8-flash','gemini-3.1-flash-lite-preview','gemini-3-flash-preview'];
const pName=u=>u==GM?'Gemini':'Groq';
const kSplit=v=>String(v||'').split(/[\s,;]+/).map(x=>x.replace(/[^A-Za-z0-9_\-\.]/g,'')).filter(x=>x.length>10);
const kl=n=>kSplit(MY[n]).filter(k=>!BADK.has(k)); // only the student's own key: nothing shared, nothing to fall back on
const myOn=n=>kl(n).length>0,hasKey=()=>myOn('gemini')||myOn('groq');
const shuf=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
const shufFresh=a=>{if(!Array.isArray(a)||a.length<2)return [...(a||[])];let r=shuf(a);for(let t=0;t<4&&r.every((v,i)=>v===a[i]);t++)r=shuf(a);return r};
const shufQ=q=>{
  if(!q||typeof q!='object')return q;
  const c={...q};delete c.sh;
  if((!c.ty||c.ty=='mcq')&&Array.isArray(c.options)&&c.options.length>1){
    const idx=shufFresh(c.options.map((_,i)=>i));
    c.options=idx.map(i=>q.options[i]);
    const na=idx.indexOf(+q.answer);
    if(na>=0)c.answer=na;
  }
  return c;
};
const shufQuiz=list=>shufFresh(list||[]).map(shufQ);
const jparse=t=>JSON.parse(String(t||'').replace(/^[\s\S]*?(\{[\s\S]*\})[\s\S]*$/,'$1'));
const MATHF='MATH FORMAT: write every formula in LaTeX — inline $...$, display $$...$$ on its own line. Never plain-text math (no x^2, sqrt(), 1/2): use $x^{2}$, $\\sqrt{x}$, $\\frac{1}{2}$, $\\lim_{x\\to 0}$, $\\vec{AB}$. Never put ** or _ markdown inside formulas. Chemical formulas, ions, units with a power and every variable are formulas too — even a single one: write $\\mathrm{Fe^{2+}}$, $\\mathrm{H_{2}O_{2}}$, $E^{\\circ}_{cell}$, $\\mathrm{g\\,mol^{-1}}$, never bare Fe^{2+} or H_{2}O_{2} outside $…$. Never put ^ or _ inside \\text{…}: write $\\text{g}\\cdot\\text{mol}^{-1}$.';
const parseQuiz=(t,k)=>String(t||'').replace(/```[a-z]*/gi,'').split(/^\s*-{3,}\s*$/m).map(b=>{const m=b.match(/Q\s*\d*\s*[:：.)]\s*([\s\S]*?)\n\s*A\s*[):.：]\s*([\s\S]*?)\n\s*B\s*[):.：]\s*([\s\S]*?)\n\s*C\s*[):.：]\s*([\s\S]*?)\n\s*D\s*[):.：]\s*([\s\S]*?)\n\s*(?:ANSWER|ANS|ចម្លើយ)\s*[:：]\s*\(?([A-Da-d])\)?[^\n]*(?:\n\s*(?:WHY|EXPLANATION|ហេតុផល)\s*[:：]\s*([\s\S]*))?/i);if(!m)return null;return{q:ux(m[1]),options:[m[2],m[3],m[4],m[5]].map(ux),answer:'ABCD'.indexOf(m[6].toUpperCase()),why:ux(m[7]||''),k}}).filter(x=>x&&x.q&&x.options.every(Boolean)&&x.answer>=0&&!wrongLang(x.q+x.options.join('')+x.why));
const EN_KEEP_SYM=new Set(['aq','eq','s','l','g','si','rlc','pdf','dna','adn','arn','arnm','atp','ph','poh','stp','ntp','sin','cos','tan','cot','log','ln','exp','mol','atm','max','min','lim','rms']);
function stripEnParen(t,k=view){
  t=String(t??'');if(!t||k=='eng')return t;
  const parts=t.split(/(```[\s\S]*?```|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/);
  for(let i=0;i<parts.length;i+=2){
    parts[i]=parts[i].replace(/[ \t]*[\(\[（]([A-Za-z][^\(\)\[\]（）\n]{1,90})[\)\]）]/g,(m,inner)=>{
      const s=inner.trim();
      if(/[\u1780-\u17FF0-9=<>+\-*/^_{}\\]/.test(s))return m;
      if(!/^[A-Za-z][A-Za-z\s,\-–—/&'\.]+$/.test(s))return m;
      if(/^[A-Z]{1,4}$/.test(s))return m;
      const ws=s.match(/[A-Za-z]+/g)||[];
      if(ws.length==1&&(ws[0].length<=2||EN_KEEP_SYM.has(ws[0].toLowerCase())))return m;
      if(ws.some(w=>/[a-z]{2,}/.test(w)&&w.length>=3))return '';
      return m;
    });
  }
  return parts.join('');
}
const ux=(x,k=view)=>fixTex(stripEnParen(unang(x),k)); // clean generated text: strip English glosses in ()/[] for Khmer subjects + repair LaTeX
const mathy=c=>!/\$/.test((c.f||'')+(c.b||''))&&/[|^√*\/²³≠≤≥∈θπ]|\b[a-z]\d\b|\([^)]*[+\-*\/][^)]*\)/i.test((c.f||'')+(c.b||''));
// ---------- QUESTION TYPES ----------
// (no ty) = multiple choice ក ខ គ ឃ · 'tf' = true/false (2 options, so it plays like a choice question) · 'fill' = type the missing word or number ·
// 'match' = match 3-6 pairs · 'short' = written answer that the AI marks. Every type is stored as plain JSON so named sets and class sharing carry them.
const KL='កខគឃងច',TFO=k=>k=='eng'?['True','False']:['ត្រូវ','ខុស'];
const QTYPES=[['mcq','ជ្រើសរើស ក ខ គ ឃ'],['mix','🎲 ចម្រុះ (គ្រប់ប្រភេទ)'],['tf','ត្រូវ / ខុស'],['fill','បំពេញចន្លោះ'],['match','ផ្គូផ្គង']];
const QTAG={tf:'ត្រូវ / ខុស',fill:'បំពេញចន្លោះ',match:'ផ្គូផ្គង',short:'ឆ្លើយខ្លី'};
const QFMT={
  mcq:'TYPE: mcq\nQ: <question>\nA) <option>\nB) <option>\nC) <option>\nD) <option>\nANSWER: <A, B, C or D>\nHINT: <direct quiz-solving clue for THIS problem — key formula or rule || first step to apply, WITHOUT revealing the answer or option letter; NEVER say check/review the lesson; plain Unicode math ONLY, ZERO LaTeX>\nWHY: <short explanation>',
  tf:'TYPE: tf\nQ: <one clear statement that is either true or false>\nANSWER: <TRUE or FALSE>\nHINT: <direct clue stating the exact rule, condition, or trap to test in THIS statement || what to check, WITHOUT saying true or false; NEVER say check/review the lesson; plain Unicode ONLY, ZERO LaTeX>\nWHY: <short explanation>',
  fill:'TYPE: fill\nQ: <a sentence or problem with ____ where the missing word, number or expression goes>\nANSWER: <the missing part only: one word, number or short expression, no unit>\nALT: <other accepted forms separated by |, or leave empty>\nHINT: <direct clue giving the exact formula, grammar/context cue, or first step to find the missing part || what to check, WITHOUT giving the answer; NEVER say check/review the lesson; plain Unicode ONLY, ZERO LaTeX>\nWHY: <short explanation>',
  match:'TYPE: match\nQ: <short instruction, e.g. Match each term with its meaning>\n1) <left item> || <right item>\n2) <left item> || <right item>\n3) <left item> || <right item>\n4) <left item> || <right item>\nHINT: <direct strategy clue to distinguish these specific items || key contrast to check, WITHOUT giving the pairings; NEVER say check/review the lesson; plain Unicode ONLY, ZERO LaTeX>\nWHY: <short explanation>',
  short:'TYPE: short\nQ: <a direct lesson-content question testing definitions, laws, properties, facts, or concepts from the uploaded lesson — NEVER an exercise-analysis or numerical calculation problem>\nANSWER: <the clear, accurate model answer based strictly on the uploaded lesson content>\nHINT: <direct clue naming the key rule, principle, or first point to address in THIS question || what to explain or compare, WITHOUT revealing the answer; NEVER say check/review the lesson; plain Unicode ONLY, ZERO LaTeX>\nWHY: <short explanation referencing the key lesson concept>'
};
const MIXW={mcq:.5,fill:.2,tf:.2,match:.1};
function mixPlan(n){const ks=Object.keys(MIXW),c={},r=[];let s=0;ks.forEach(t=>{c[t]=Math.floor(n*MIXW[t]);s+=c[t];r.push([t,n*MIXW[t]-c[t]])});r.sort((a,b)=>b[1]-a[1]);for(let i=0;s<n;i++,s++)c[r[i%r.length][0]]++;return c}
const qPrompt=(k,kd,n,LV)=>{
  const plan=kd=='mix'?mixPlan(n):{[kd]:n},used=Object.keys(plan).filter(t=>plan[t]>0);
  return ' You are an experienced Cambodian Grade 12 MoEYS BacII '+subj(k)[2]+' examiner. Think deeply and carefully before writing each item: focus on high-yield, likely BacII exam concepts, key formulas/laws, tricky distinctions, and real exam-style reasoning rather than trivial recall. Output ONLY '+n+' '+LV+' '+(kd=='mcq'?'multiple-choice ':'')+'questions in this exact plain-text format, each separated by a line containing only ---. No JSON, no code fences.'+(kd=='mix'?' Make exactly '+used.map(t=>plan[t]+' of type '+t).join(', ')+'.':'')+'\n'+used.map(t=>QFMT[t]).join('\n\n')+'\nReplace each <…> with real text — never write the < > symbols. For Khmer subjects write 100% pure Khmer (NO English words or English keywords in brackets; only math/chemical symbols and SI units). For English subject write English. Never write Arabic, Thai, Lao, Chinese, Japanese, Korean, or any other script.\nIndependently solve and verify every calculation, sign, unit, date, and fact step-by-step first, then double-check that the marked answer is 100% unambiguously correct. '+(used.includes('mcq')?'For QCM: write 4 realistic, non-obvious options (A, B, C, D) with plausible distractors reflecting common BacII student mistakes; exactly one option is correct and all four must be distinct. QUESTION-STYLE VARIETY (CRITICAL): Vary the question format across the batch — actively mix (a) real-world / PISA situational application questions whenever applied topics, case studies, or everyday examples appear in the excerpt, (b) concrete reaction/example/substance classification, (c) short numerical or formula-application problems (for Science), (d) cause-and-effect («ហេតុអ្វី...») reasoning, and (e) «មួយណាមិនត្រឹមត្រូវ / លើកលែង» trap questions. STRICTLY FORBIDDEN: NEVER write trivial counting/meta questions like «មានប៉ុន្មានប្រភេទ?» («how many types?»), «តើឈ្មោះទាំងពីរមានអ្វីខ្លះ?», or «យោងតាមកថាខណ្ឌចុងក្រោយនៃអត្ថបទ...» («according to the last paragraph...»), and NEVER write more than 2 pure «តើ X គឺជាអ្វី?» definition questions in a row. ':'')+(used.includes('tf')?'About half of the true/false statements must be false, testing real conceptual traps. ':'')+(used.includes('fill')?'A fill-in answer is one word, number or short expression, never a sentence, and the blank is written as ____ . ':'')+(used.includes('match')?'Every matching question has 4 meaningful exam-relevant pairs and the right sides must all be different. ':'')+(SCI.has(k)?MATHF+' ':'')+'HINT RULE (CRITICAL): In HINT: lines ONLY, NEVER use LaTeX ($, $$, \\frac, \\sqrt, \\mathrm, \\times, \\cdot) — write plain Unicode math only (×, ÷, √(...), ², ³, 10⁵ Pa, →, ⇌, ±, ≤, ≥, ≠, Δ, π; for Physics pressure use 1 atm = 10⁵ Pa), use || between two short lines when helpful, and NEVER tell the student to check back or review the lesson. '+LQ(k);
};
// one block of generated text -> a question of any type (null when it is incomplete, in the wrong language or not clearly right)
function parseOne(b,k){
  const L=String(b||'').split('\n'),f={q:[],ans:[],alt:[],why:[],h:[],t:[]},opt={},pairs=[];let cur=null,ty='';
  for(const ln of L){
    let m;
    if(m=ln.match(/^\s*TYPE\s*[:：]\s*([a-z]+)/i)){ty=m[1].toLowerCase();cur=null;continue}
    if(m=ln.match(/^\s*Q\s*\d*\s*[:：.)]\s*(.*)$/i)){cur='q';f.q.push(m[1]);continue}
    if(cur&&(m=ln.match(/^\s*([A-D])\s*[):.：]\s*(.*)$/))&&!pairs.length){cur='o'+m[1];opt[m[1]]=m[2];continue}
    if(m=ln.match(/^\s*(?:ANSWER|ANS|ចម្លើយ)\s*[:：]\s*(.*)$/i)){cur='ans';f.ans.push(m[1]);continue}
    if(m=ln.match(/^\s*ALT\s*[:：]\s*(.*)$/i)){cur='alt';f.alt.push(m[1]);continue}
    if(m=ln.match(/^\s*(?:HINT|CLUE|គន្លឹះ)\s*[:：]\s*(.*)$/i)){cur='h';f.h.push(m[1]);continue}
    if(m=ln.match(/^\s*(?:WHY|EXPLANATION|ហេតុផល)\s*[:：]\s*(.*)$/i)){cur='why';f.why.push(m[1]);continue}
    if(cur&&(m=ln.match(/^\s*\d+\s*[).:]\s*(.+?)\s*\|\|\s*(.+?)\s*$/))){pairs.push([ux(m[1]),ux(m[2])]);cur='p';continue}
    if(!ln.trim())continue;
    if(cur=='q')f.q.push(ln);else if(cur=='ans')f.ans.push(ln);else if(cur=='h')f.h.push(ln);else if(cur=='why')f.why.push(ln);else if(cur&&cur[0]=='o')opt[cur[1]]+=' '+ln.trim();
  }
  const q=ux(f.q.join('\n')),ans=ux(f.ans.join(' ')),why=ux(f.why.join('\n'));
  const rawH=stripEnParen(unang(f.h.join('\n')),k),hint0=typeof cleanHintText==='function'?cleanHintText(rawH):rawH.replace(/\s*\|\|\s*/g,'\n').trim();
  const hint=(typeof isLessonCheckHint==='function'&&isLessonCheckHint(hint0))?'':hint0;
  if(!q)return null;
  const all=q+Object.values(opt).join('')+ans+why+hint+pairs.flat().join('');if(wrongLang(all))return null;
  const o4=['A','B','C','D'].map(x=>ux(opt[x]||'')),hx=hint?{hint}:{};
  let r=null;
  if(o4.every(Boolean)&&/^\(?[A-Da-d]\b/.test(ans)){const a='ABCD'.indexOf(ans.replace(/^\(/,'')[0].toUpperCase());r=a>=0?{q,options:o4,answer:a,why,...hx}:null}
  else if(pairs.length>=3&&ty!='tf'){const rs=pairs.slice(0,6);r=new Set(rs.map(p=>p[1])).size==rs.length&&rs.every(p=>p[0]&&p[1])?{ty:'match',q,pairs:rs,why,...hx}:null}
  else if(ty=='tf'||(!ty&&/^(?:true|false|ត្រូវ|ខុស)\s*[.។]?$/i.test(ans))){
    const T=/^(?:(?:true|t|yes)\b|ត្រូវ|ពិត)/i.test(ans),F=/^(?:(?:false|f|no)\b|ខុស|មិនត្រូវ)/i.test(ans);
    r=T||F?{ty:'tf',q,options:TFO(k),answer:T?0:1,why,...hx}:null}
  else if(ans&&(ty=='fill'||(ty!='short'&&/_{2,}|…{2,}|\.{4,}/.test(q)))){
    const alt=f.alt.join('|').split('|').map(x=>ux(x)).filter(Boolean).slice(0,5);
    r=ans.length<=60?{ty:'fill',q,ans,alt,why,...hx}:null}
  else if(ans&&ans.length<=500)r={ty:'short',q,ans,why,...hx};
  return r?{...r,k}:null;
}
const parseQ2=(t,k)=>String(t||'').replace(/```[a-z]*/gi,'').split(/^\s*-{3,}\s*$/m).map(b=>parseOne(b,k)).filter(Boolean);
const wantTy=(kd,x)=>kd=='mix'||(x.ty||'mcq')==kd;
// answers typed by the student: Khmer digits = Latin digits, spaces / $ / trailing dots ignored, numbers compared by value
const khd=s=>String(s??'').replace(/[០-៩]/g,d=>'០១២៣៤៥៦៧៨៩'.indexOf(d));
const nzA=s=>khd(s).toLowerCase()
  .replace(/[\u200B-\u200D\uFEFF]+/g,'')
  .replace(/[−–—]/g,'-')
  .replace(/\\(?:mathrm|text|left|right|displaystyle|,|;|!)/g,'')
  .replace(/ភាគរយ/g,'%').replace(/ទីដ/g,'ទីត').replace(/ស៊ីដ/g,'ស៊ីត')
  .replace(/កូវ៉ាឡង់/g,'គូវ៉ាឡង់').replace(/ប្រូតេអុីន/g,'ប្រូតេអ៊ីន')
  .replace(/កំដៅ/g,'កម្ដៅ').replace(/អោយ/g,'ឱ្យ').replace(/ឳ/g,'ឱ')
  .replace(/[\s$\\{}'"“”‘’`()\[\]«»]+/g,'')
  .replace(/[.។៕,;:!?]+$/,'');
const numA=s=>{
  const t=nzA(s).replace(/,/g,'.').replace(/%$/,'');
  const fm=t.match(/^([-+]?\d+(?:\.\d+)?)\/([-+]?\d+(?:\.\d+)?)$/);
  if(fm&&+fm[2]!==0)return (+fm[1])/(+fm[2]);
  return /^[-+]?\d+(\.\d+)?$/.test(t)?+t:NaN;
};
const editDist=(a,b)=>{
  if(Math.abs(a.length-b.length)>2)return 99;
  const dp=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){
    let prev=dp[0];dp[0]=i;
    for(let j=1;j<=b.length;j++){
      const tmp=dp[j];
      dp[j]=a[i-1]===b[j-1]?prev:1+Math.min(prev,dp[j],dp[j-1]);
      prev=tmp;
    }
  }
  return dp[b.length];
};
const sameAns=(a,list)=>{
  const na=nzA(a);if(!na)return false;
  const xa=numA(a);
  const cands=[];
  for(const raw of (list||[])){
    const s=String(raw||'').trim();if(!s)continue;
    cands.push(s);
    for(const p of s.split(/\s*(?:[;|]|\s+ឬ\s+|\s+\/\s+)\s*/)){
      const pt=p.trim();if(pt&&pt!==s)cands.push(pt);
    }
  }
  return cands.some(b=>{
    const nb=nzA(b);if(!nb)return false;
    if(na===nb)return true;
    const xb=numA(b);
    if(!isNaN(xa)&&!isNaN(xb))return Math.abs(xa-xb)<=1e-6*Math.max(1,Math.abs(xb));
    if(!isNaN(xa)){
      const um=nb.match(/^([-+]?\d+(?:[.,]\d+)?)[a-zA-Z°%µΩ\u1780-\u17FF\/²³·\-]{1,10}$/);
      if(um){const uNum=+um[1].replace(',','.');if(Math.abs(xa-uNum)<=1e-6*Math.max(1,Math.abs(uNum)))return true}
    }
    if(isNaN(xa)&&isNaN(xb)&&na.length>=6&&nb.length>=6){
      const maxD=Math.min(na.length,nb.length)>=12?2:1;
      if(editDist(na,nb)<=maxD)return true;
    }
    return false;
  });
};
// the correct answer as text (answer key, mistake cards, review cards)
const qAns=q=>q.ty=='match'?q.pairs.map(p=>p[0]+' → '+p[1]).join('; '):q.ty=='fill'||q.ty=='short'?q.ans:(q.options||[])[q.answer];
const unpackZ=z=>z&&z.ty=='match'&&Array.isArray(z.pairs)?{...z,pairs:z.pairs.map(p=>Array.isArray(p)?p:[p?.l||'',p?.r||''])}:z;
const packMistZ=q=>{const z=slimQ(q);return z.ty=='match'&&Array.isArray(z.pairs)?{...z,pairs:z.pairs.map(p=>Array.isArray(p)?{l:p[0],r:p[1]}:p)}:z};
const mistMine=x=>x.z?(x.z.ty=='match'?'':String(x.m??'—')):((x.o||[])[x.m]??'—'),mistOk=x=>x.z?qAns(unpackZ(x.z)):((x.o||[])[x.a]??''),mistQ=(x,k)=>x.z?{...unpackZ(x.z),k}:{q:x.q,options:x.o,answer:x.a,why:'',k};
const cardOf=q=>q.ty=='match'?{f:q.q+'\n'+q.pairs.map(p=>'• '+p[0]).join('\n'),b:qAns(q)}:q.ty=='tf'?{f:q.q,b:qAns(q)+(q.why?' — '+q.why:'')}:{f:q.q,b:qAns(q)};
// compact form kept in named sets / shared sets / mistakes
const slimQ=x=>{const _sh=x.hint?(typeof cleanHintText==='function'?cleanHintText(x.hint):String(x.hint).trim()).slice(0,600):'',_hObj=_sh&&!(typeof isLessonCheckHint==='function'&&isLessonCheckHint(_sh))?{hint:_sh}:{};const sc={...(x.sec?{sec:x.sec}:{}),..._hObj,...(x.pts?{pts:+x.pts}:{}),...(x.rubric?{rubric:String(x.rubric).slice(0,500)}:{})};return x.ty=='fill'?{ty:'fill',q:x.q,ans:x.ans,alt:x.alt||[],why:x.why||'',...sc}:x.ty=='short'?{ty:'short',q:x.q,ans:x.ans,why:x.why||'',...(x.ln?{ln:x.ln}:{}),...sc}:x.ty=='match'?{ty:'match',q:x.q,pairs:x.pairs,why:x.why||'',...sc}:{...(x.ty=='tf'?{ty:'tf'}:{}),q:x.q,options:x.options,answer:x.answer,why:x.why||'',...sc}};
async function verifyQuiz(k,items,sig){
  if(!SCI.has(k)||!items.length||sig?.aborted)return items;
  const ch=items.filter(x=>x.options&&x.ty!='tf');
  let drop=new Set;
  if(ch.length){
    const list=ch.map((x,i)=>(i+1)+'. '+x.q+'\n'+x.options.map((o,j)=>'ABCD'[j]+') '+o).join('\n')).join('\n\n');
    const r=await ask([{role:'system',content:'You are a strict '+subj(k)[2]+' examiner. Solve every question yourself, carefully and independently. Then output ONLY one line per question in the form "N: A" (or B, C, D) giving the correct option. If no option is correct, output "N: X". No explanations.'},{role:'user',content:list}],false,false,null,sig,{effort:'low',deep:0,mt:1400,to:45000});
    if(r){const key={};r.split('\n').forEach(l=>{const m=l.match(/^\s*(\d+)\s*[:.)\-]\s*([A-Da-dXx])/);if(m)key[+m[1]]=m[2].toUpperCase()});ch.forEach((x,i)=>{const a=key[i+1];if(a&&a!=='ABCD'[x.answer])drop.add(x)})}
  }
  // Only verify fill-in items whose expected answer is a pure number (skip non-numeric text terms)
  const fl=items.filter(x=>x.ty=='fill'&&!isNaN(numA(x.ans)));
  if(fl.length&&!sig?.aborted){
    const r=await ask([{role:'system',content:'You are a strict '+subj(k)[2]+' examiner. Solve every numeric fill-in-the-blank item yourself, carefully and independently. Output ONLY one line per item in the form "N: <the number>", no explanation, no unit.'},{role:'user',content:fl.map((x,i)=>(i+1)+'. '+x.q).join('\n')}],false,false,null,sig,{effort:'low',deep:0,mt:1000,to:40000});
    if(r){const kk={};r.split('\n').forEach(l=>{const m=l.match(/^\s*(\d+)\s*[:.)\-]\s*(.+)$/);if(m)kk[+m[1]]=m[2].trim()});fl.forEach((x,i)=>{const a=numA(kk[i+1]),b=numA(x.ans);if(!isNaN(a)&&!isNaN(b)&&Math.abs(a-b)>1e-6*Math.max(1,Math.abs(b)))drop.add(x)})}
  }
  return items.filter(x=>!drop.has(x));
}
const parseCards=t=>String(t||'').replace(/```[a-z]*/gi,'').split(/^\s*-{3,}\s*$/m).map(b=>{const m=b.match(/F\s*[:：]\s*([\s\S]*?)\n\s*B\s*[:：]\s*([\s\S]*)/i);return m?{f:ux(m[1]),b:ux(m[2])}:null}).filter(x=>x&&x.f&&x.b&&!wrongLang(x.f+x.b));
const okJ=k=>t=>{try{return jparse(t)[k].some(x=>x.q||x.f)}catch(e){return false}};
let AV=null,ERR='',WHO='';

const tf=async(u,o,ms=26000,sig)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms),on=()=>c.abort();if(sig){if(sig.aborted)c.abort();else sig.addEventListener('abort',on,{once:true})}try{return await fetch(u,{...o,signal:c.signal})}finally{clearTimeout(t);sig?.removeEventListener('abort',on)}};

async function avail(){
  const keys=kl('groq');if(!keys.length)return [];
  if(AV?.length)return AV;
  for(const k of keys){
    try{
      const r=await tf('https://api.groq.com/openai/v1/models',{headers:{Authorization:'Bearer '+k}},8000);
      if(r.ok){
        const j=await r.json();
        AV=(j.data||[]).map(x=>x.id).filter(id=>!/whisper|tts|orpheus|guard|embed|allam/i.test(id));
        if(AV.length)return AV;
      }
    }catch(e){}
  }
  return AV||[];
}

let GAV=null;
async function gavail(){ // Native Gemini models list (works with both AQ. and AIza keys). Keeps ONLY free-tier deep-thinking Flash & Flash-Lite models (2.5 & 3.x), interleaved so a 503 on Flash immediately hits Flash-Lite!
  const k=kl('gemini')[0];if(!k)return [];if(GAV?.length)return GAV;
  try{const r=await tf(GM+'?pageSize=100&key='+encodeURIComponent(k),{},10000);
    if(r.ok){const j=await r.json();
      const raw=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>String(m.name||'').replace(/^models\//,''));
      const sc=id=>{
        if(/embed|imagen|veo|lyria|aqa|tts|audio|live|computer|antigravity|deep-research|nano-banana|robotics|customtools|image|exp\b/i.test(id))return null;
        const m=/^gemini-(2\.5|3(?:\.\d+)?)-(flash-lite|flash)(?:-(preview|latest)[\w-]*)?$/.exec(id);
        return m?[m[3]&&m[3]!='latest'?0:1,+m[1],m[2]=='flash'?1:0]:null;
      };
      const items=raw.map(id=>[id,sc(id)]).filter(x=>x[1]).sort((a,b)=>b[1][0]-a[1][0]||b[1][1]-a[1][1]||b[1][2]-a[1][2]);
      const fl=items.filter(x=>x[1][2]==1).map(x=>x[0]),lt=items.filter(x=>x[1][2]==0).map(x=>x[0]),out=[];
      for(let i=0;i<Math.max(fl.length,lt.length);i++){if(fl[i])out.push(fl[i]);if(lt[i])out.push(lt[i])}
      if(out.length){GAV=[...new Set(out)];return GAV}
    }
  }catch(e){}
  return GAV?.length?GAV:GMPREF;
}
let SPEED=0;
const PBAD={},GTO=()=>window.__gto||90000; // PBAD: brief cooldown ONLY if every Gemini model failed
// ---- rate limits: every model rests when the free tier says "try again in N s", and callers WAIT for it instead of giving up ----
const CD={},cdId=x=>x.u+'|'+String(x.k).slice(-6)+'|'+x.m; // 'provider|key|model' → time until which that model is resting
let ASKW=0,ASKLONG=0,RLN=0,CUT=false,LASTCUT=false,LASTCT=0,LASTRT=0,RLK='';
let AIQ=null; // smart AI key/quota helper banner state: {type:'quota'|'busy', prov, kind, until, dismissed}
const aiHelperRefresh=()=>{const el=document.getElementById('ai-helper-banner');if(el&&typeof keyBanner=='function'){const h=keyBanner();el.innerHTML=h;el.classList.toggle('hide',!h);if(el.closest('.ai-srcbar'))el.classList.toggle('mb-1.5',!!h)}};
const retryOf=(h,msg)=>{
  const ra=parseFloat(h&&h.get&&h.get('retry-after'));if(ra>0)return ra;
  msg=String(msg||'');let m=/try again in\s*(?:(\d+)h)?\s*(?:(\d+)m(?!s))?\s*(?:([\d.]+)s)?\s*(?:([\d.]+)ms)?/i.exec(msg);
  if(m&&(m[1]||m[2]||m[3]||m[4]))return (+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0)+(+m[4]||0)/1000;
  m=/retryDelay"?\s*[:=]\s*"?([\d.]+)s/i.exec(msg);if(m)return +m[1];
  return 0;
};
const httpErr=async(r,u)=>{let j={},raw='';try{raw=await r.text();j=JSON.parse(raw);if(Array.isArray(j))j=j[0]||{}}catch(e){}const msg=String(j.error?.message||j.message||raw||'');const e=new Error(r.status+' '+msg.slice(0,95));e.status=r.status;if(r.status==429){const z=msg+' '+raw;RLK=/tokens per day|\(TPD\)|PerDay/i.test(z)?'TPD':/requests per day|\(RPD\)/i.test(z)?'RPD':/tokens per minute|\(TPM\)/i.test(z)?'TPM':/requests per minute|\(RPM\)/i.test(z)?'RPM':RLK}
  if(r.status==429||r.status==503||r.status==500){e.retry=retryOf(r.headers,msg+' '+raw)||(r.status==429?6:3);if(/PerDay/i.test(raw))e.retry=Math.max(e.retry,3600)}
  return e};
async function gemCall(k,m,messages,json,vision,sig,o={}){
  // Native Gemini generateContent API: works cleanly with AQ. & AIza keys, native multimodal images, and guaranteed deep thinking!
  const sys=[],contents=[];
  for(const msg of messages){
    if(msg.role=='system'){
      const tx=typeof msg.content=='string'?msg.content:(Array.isArray(msg.content)?msg.content.map(p=>p.text||'').join('\n'):'');
      if(tx.trim())sys.push(tx.trim());
      continue;
    }
    const role=msg.role=='assistant'?'model':'user';
    const parts=[];
    if(typeof msg.content=='string'){if(msg.content)parts.push({text:msg.content})}
    else if(Array.isArray(msg.content)){
      for(const p of msg.content){
        if(p.type=='text'&&p.text)parts.push({text:p.text});
        else if(p.type=='image_url'&&p.image_url?.url){
          const dm=/^data:([^;]+);base64,(.+)$/.exec(p.image_url.url);
          if(dm)parts.push({inlineData:{mimeType:dm[1],data:dm[2]}});
        }
      }
    }
    if(!parts.length)continue;
    if(contents.length&&contents[contents.length-1].role==role)contents[contents.length-1].parts.push(...parts);
    else contents.push({role,parts});
  }
  if(!contents.length||contents[0].role!='user')contents.unshift({role:'user',parts:[{text:' '}]});
  const eff=o.effort||'high',isMin=eff=='minimal',is3=/^gemini-3/i.test(m);
  const tb=isMin?0:o.deep?12288:eff=='low'?1024:eff=='medium'?4096:8192; // deep=12288 for exhaustive science formulas; minimal=0 for fast OCR
  const genCfg={temperature:.2,maxOutputTokens:isMin?Math.max(o.mt||4096,4096):Math.max((o.mt||(o.deep?12000:5000))+tb,o.deep?24576:16384)};
  genCfg.thinkingConfig=is3?{thinkingLevel:isMin?'MINIMAL':eff.toUpperCase()}:{thinkingBudget:tb};
  if(json)genCfg.responseMimeType='application/json';
  const body={contents,generationConfig:genCfg};
  if(sys.length)body.systemInstruction={parts:[{text:sys.join('\n\n')}]};
  const url=GM+encodeURIComponent(m)+':generateContent?key='+encodeURIComponent(k);
  const go=()=>tf(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},o.to||(o.deep?210000:vision?90000:180000),sig);
  let r=await go();
  if(!r.ok&&r.status==400){
    const t=await r.clone().text().catch(()=>'');
    if(/maxOutputTokens|max_output_tokens/i.test(t)){body.generationConfig.maxOutputTokens=body.generationConfig.maxOutputTokens>16384?16384:8192;r=await go();if(!r.ok&&r.status==400){body.generationConfig.maxOutputTokens=8192;r=await go()}}
    if(!r.ok&&r.status==400&&body.generationConfig.thinkingConfig&&/thinking|budget|level/i.test(t)){
      body.generationConfig.thinkingConfig=body.generationConfig.thinkingConfig.thinkingLevel?{thinkingBudget:tb}:{thinkingBudget:isMin?0:-1};
      r=await go();
      if(!r.ok&&r.status==400){delete body.generationConfig.thinkingConfig;r=await go()}
    }
  }
  if(!r.ok)throw await httpErr(r,GM);
  const data=await r.json(),c0=data.candidates?.[0];
  CUT=c0?.finishReason=='MAX_TOKENS';
  LASTCT=data.usageMetadata?.candidatesTokenCount||0;
  LASTRT=data.usageMetadata?.thoughtsTokenCount||0;
  if(o.rtcb)o.rtcb(LASTRT);
  const parts=c0?.content?.parts||[];
  const out=parts.filter(p=>!p.thought&&p.text).map(p=>p.text).join('');
  if(!out.trim()&&CUT){const nx={high:'medium',medium:'low'}[eff];if(nx)return gemCall(k,m,messages,json,vision,sig,{...o,effort:nx})}
  return out;
}
async function oaCall(u,k,m,messages,json,vision,sig,o={}){
  if(u==GM)return gemCall(k,m,messages,json,vision,sig,o);
  const body={model:m,messages,temperature:.2,max_tokens:o.mt||5000};
  const think=o.effort!='minimal'&&o.think!==false,eff=o.effort=='minimal'?'low':(o.effort||'high'); // fast OCR, full deep thinking on all study tasks
  if(/gpt-oss/.test(m))body.reasoning_effort=eff;
  else if(u==GQ&&/qwen/i.test(m))body.reasoning_effort=think?'default':'none';
  if(json&&u==GQ)body.response_format={type:'json_object'};
  const go=()=>tf(u,{method:'POST',headers:{'Content-Type':'application/json',...(k?{Authorization:'Bearer '+k}:{})},body:JSON.stringify(body)},o.to||(o.deep?210000:vision?90000:180000),sig);
  let r=await go();
  if(!r.ok&&body.reasoning_effort&&!/gpt-oss/.test(m)){const t=await r.clone().text().catch(()=>'');if(/reasoning|thinking/i.test(t)){delete body.reasoning_effort;r=await go()}}
  if(!r.ok)throw await httpErr(r,u);
  const data=await r.json();CUT=data.choices?.[0]?.finish_reason=='length';LASTCT=data.usage?.completion_tokens||0;
  const out=data.choices?.[0]?.message?.content||'',mg=data.choices?.[0]?.message||{};
  LASTRT=data.usage?.completion_tokens_details?.reasoning_tokens||Math.ceil(String(mg.reasoning||mg.reasoning_content||(String(out).match(/<think>[\s\S]*?(?:<\/think>|$)/)||[''])[0]).length/3)||0;
  if(o.rtcb)o.rtcb(LASTRT);
  if(!String(out).replace(/<think>[\s\S]*?(<\/think>|$)/g,'').trim()&&CUT){const nx={high:'medium',medium:'low'}[eff];if(nx&&think)return oaCall(u,k,m,messages,json,vision,sig,{...o,effort:nx})}
  return out;
}
// Free AI tiers cap a single request (Groq: "413 Request too large" / tokens-per-minute). When a provider says the prompt is too big,
// retry the same model with a shorter one (older chat turns dropped, long excerpts clipped) instead of failing.
const tooBig=m=>{m=String(m||'');if(/\b413\b|request too large|too large|reduce the length|context[ _-]?(length|window)|maximum context/i.test(m))return true;const r=/Limit (\d+)[\s\S]*?Requested (\d+)/i.exec(m);return !!r&&+r[2]>+r[1]};
function shrinkMsgs(ms,f){
  // Cut the long quoted excerpts ("""…""") and the old chat turns, and keep the instructions (the answer format!) untouched.
  // Only when there is no excerpt to cut are the other messages trimmed; the system rules are never chopped.
  const sy=ms.filter(m=>m.role=='system'),rest=ms.filter(m=>m.role!='system'),keep=rest.slice(-Math.max(1,Math.ceil(rest.length*f)));let cut=false;
  const out=[...sy,...keep].map(m=>{if(typeof m.content!='string')return m;const c=m.content.replace(/"""([\s\S]*?)"""/g,(a,b)=>{if(b.length<1000)return a;cut=true;return '"""'+b.slice(0,Math.max(700,Math.floor(b.length*f)))+'…"""'});return c===m.content?m:{...m,content:c}});
  if(cut)return out;
  return out.map(m=>{if(typeof m.content!='string'||m.role=='system')return m;const n=Math.max(1500,Math.floor(m.content.length*f));return m.content.length>n?{...m,content:m.content.slice(0,n)+'…'}:m});
}
const aiStatKey=()=>'aist:'+today();
const getAIStat=()=>{try{return JSON.parse(localStorage.getItem(aiStatKey())||'{}')||{}}catch(e){return {}}};
const bumpAIStat=p=>{try{const s=getAIStat();s[p]=(s[p]||0)+1;localStorage.setItem(aiStatKey(),JSON.stringify(s))}catch(e){}};
const aiPillHTML=()=>{
  const s=getAIStat(),g=s.g||0,q=s.q||0,cc=ck(view),c=chat[cc]||[],last=c[c.length-1];
  const lbl=WHO||(myOn('gemini')?'Gemini រួចរាល់ 🧠':myOn('groq')?'Groq រួចរាល់ 🧠':'មិនទាន់មាន key');
  const isGm=/^Gemini/i.test(lbl),showRetry=myOn('gemini')&&c.some(m=>m.role=='user')&&(!last||last.role=='assistant')&&(!isGm||String(last?.content||'').startsWith('⚠'));
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${isGm?'bg-blue-500/15 text-blue-300 border border-blue-400/30':'bg-slate-800/80 text-slate-300 border border-slate-700/60'}"><span class="w-1.5 h-1.5 rounded-full ${hasKey()?'bg-emerald-400':'bg-amber-400'}"></span>${esc(lbl)}</span><span class="text-[11px] text-slate-400">ថ្ងៃនេះ៖ Gemini ${g} · Groq ${q}</span>${showRetry?'<button data-a="retrygm" class="ml-auto px-2.5 py-0.5 rounded-full text-[11px] bg-blue-600/25 text-blue-200 border border-blue-400/40 hover:bg-blue-600/40"><i class="fa-solid fa-rotate-right mr-1"></i>សាក Gemini ម្តងទៀត</button>':''}`;
};
const aiMiniHTML=()=>{
  const lbl=WHO||(myOn('gemini')?'Gemini 🧠':myOn('groq')?'Groq 🧠':'No key');
  const shortLbl=String(lbl).replace(/\s*រួចរាល់/,'');
  return `<span class="w-1.5 h-1.5 rounded-full ${hasKey()?'bg-emerald-400':'bg-amber-400'} shrink-0"></span><span class="truncate">${esc(shortLbl)}</span>`;
};
const updAISt=()=>{const el=$('#aist');if(el)el.innerHTML=aiPillHTML();const mn=$('#aist-mini');if(mn)mn.innerHTML=aiMiniHTML()};
async function ask(...a){try{return await ask0(...a)}finally{LASTASK=Date.now()}}
async function ask0(messages,json,vision,check,sig,o={}){
  // Universal Deep Thinking (effort:'high', deep:1) across QCM, Worksheets, Likely Exam, MoEYS Papers, Flashcards, Key Terms, Visual Summaries, Hints, Khmer Essay & AI Tutor
  const _fastOnly=o.effort==='minimal'||o.deep===0;
  o=_fastOnly?{...o}:{effort:'high',deep:1,...o};
  if(!_fastOnly&&o.effort!=='low')o.deep=1;
  messages=messages.map(m=>({role:m.role,content:m.content}));
  const _mr=typeof myRules=='function'?myRules():'';
  const _rids=typeof myRuleIds=='function'?myRuleIds():[];
  if(!o.noRules&&messages[0]?.role=='system'&&typeof messages[0].content=='string'){
    let _s0=messages[0].content;
    const _internal=/^You are a strict |^You are an exact transcri|^You classify exam questions|^You are a .* teacher diagnosing WHY|^You are a fair, careful .* marking one short answer|^Transcribe /i.test(_s0);
    if(!_internal){
      if(_mr&&!_s0.includes("STUDENT'S PERMANENT PERSONAL STUDY RULES")){
        _s0+="\n\nSTUDENT'S PERMANENT PERSONAL STUDY RULES (ALWAYS REMEMBER AND FOLLOW STRICTLY): "+_mr;
      }
      if(_rids.includes('chem_formula_only')&&/\bChemistry\b|គីមីវិទ្យា/.test(_s0)){
        _s0+="\n\nCRITICAL REMINDER (CHEMISTRY FORMULA-ONLY): Write ONLY chemical formulas (e.g. $\\mathrm{NaCl}$, $\\mathrm{BaCl_2}$, $\\mathrm{BaSO_4}$, $\\mathrm{OH^-}$) — NEVER write Khmer compound/ion names like សូដ្យូមក្លរួ, បារ្យ៉ូមក្លរួ, ស៊ុលផាត, ផូស្វាត, or អ៊ីដ្រុកស៊ីត.";
      }
      if(!_s0.includes("CLEAN LINE-BREAK RULE")){
        _s0+="\n\nCLEAN LINE-BREAK RULE (MANDATORY FOR ALL OUTPUTS & PDFs): NEVER cram sub-parts or multiple points onto one continuous line. ALWAYS start a NEW LINE before every sub-part (ក., ខ., គ., ឃ., a., b., c.), before every numbered point ((១), (២), (៣), 1., 2., 3.), and use clean bullet lines (- ) whenever listing 2 or more causes, effects, achievements, sectors, or steps.";
      }
      messages[0]={role:'system',content:_s0};
    }
  }
  let msgs=messages,lvl=0;const canShrink=!vision&&!/^You are a strict /.test(typeof messages[0]?.content=='string'?messages[0].content:'');
  if(OFFLINE()){ERR='គ្មានអ៊ីនធឺណិត — AI ត្រូវការអ៊ីនធឺណិត';return null}
  ERR='';ASKLONG=0;let thfb=null;const t0=Date.now(),EM={},dead=new Set(),L=[],gKeys=kl('groq'),mKeys=kl('gemini');
  if(mKeys.length){
    const av=await gavail();let models=av.slice(0,6);if(o.rot&&models.length>1){const r=o.rot%models.length;models=[...models.slice(r),...models.slice(0,r)]}
    models.forEach(m=>mKeys.slice(0,2).forEach(k=>L.push({m,u:GM,k})));
  }
  const LG=L.splice(0);
  if(gKeys.length){
    const av=await avail();let models;
    if(vision)models=av.filter(m=>/qwen3\.8|qwen.*vl|vision|scout|maverick|llava|pixtral/i.test(m)).sort((a,b)=>/qwen/i.test(b)-/qwen/i.test(a));
    else{models=PREF.filter(m=>av.includes(m));if(av.length)models=[...new Set([...models,...av])];if(!models.length)models=PREF.slice(0,3);if(o.deep){const rs=models.filter(m=>/gpt-oss|qwen/i.test(m));if(rs.length)models=[...rs,...models.filter(m=>!rs.includes(m))]}}
    let base=models.slice(0,vision?2:5);if(o.rot&&base.length>1){const r=o.rot%Math.min(base.length,4);base=[...base.slice(r),...base.slice(0,r)]}
    base.forEach(m=>shuf(gKeys).slice(0,2).forEach(k=>L.push({m,u:GQ,k})));
  }
  // Always put ALL free Gemini deep-thinking models FIRST (unless every Gemini model failed in the last 30s)
  L.splice(0,0,...(PBAD[GM]>Date.now()&&L.length?[]:LG));
  if(PBAD[GM]>Date.now()&&L.length&&LG.length)L.push(...LG);
  if(!L.length){ERR=NOKEY;return null}
  const end=t0+(o.budget??(vision?120000:420000)),maxWait=o.maxWait??40000;let round=0,soon=0,gmFails=0;
  for(;;){
    soon=0;let hadRL=false,h5=false;
    for(const x of L){
      if(sig?.aborted){ERR='បានបោះបង់';return null}
      const dk=x.u+'|'+x.k,id=cdId(x);if(dead.has(dk))continue;
      if((CD[id]||0)>Date.now()){hadRL=true;soon=soon?Math.min(soon,CD[id]):CD[id];continue}
      if(Date.now()>end)break;
      try{
        let t;
        const callO=L.some(y=>y.u!=x.u)&&x.u==GM?{...o,to:Math.min(o.to||1e9,vision?Math.min(GTO(),60000):o.deep?Math.max(GTO(),150000):GTO())}:o;
        for(;;){try{t=await oaCall(x.u,x.k,x.m,msgs,json,vision,sig,callO);var cut=CUT,ctk=LASTCT,rt=LASTRT;break}catch(e){if(canShrink&&lvl<3&&tooBig(e.message)){msgs=shrinkMsgs(messages,[.6,.4,.25][lvl++]);continue}throw e}}
        t=(t||'').replace(/<think>[\s\S]*?<\/think>/g,'').trim();
        if(!t)throw new Error('គ្មានចម្លើយ');
        if(!o.anyLang&&!check&&wrongLang(t)){thfb=thfb||{t,m:x.m,u:x.u};throw new Error('ភាសាខុស (ថៃ/ឡាវ/ចិន)')}
        if(check&&!check(t))throw new Error('ទម្រង់មិនត្រឹមត្រូវ');
        if(x.u==GM)delete PBAD[GM];
        if(AIQ){AIQ=null;aiHelperRefresh()}
        WHO=pName(x.u)+' · '+x.m.split('/').pop()+(rt>0?' 🧠':'');
        bumpAIStat(x.u==GM?'g':'q');updAISt();
        if(o.note)o.note(WHO,Date.now()-t0,cut?-1:ctk);
        LASTCUT=!!cut;return t;
      }catch(e){
        if(sig?.aborted){ERR='បានបោះបង់';return null}
        const m=e.name=='AbortError'?'អស់ពេលរង់ចាំ':e.message||'កំហុសបណ្តាញ',lb=pName(x.u);
        EM[lb]=EM[lb]||x.m.split('/').pop()+' → '+m;
        if(/\b(401|403)\b|invalid_api_key|unauthor|API key not valid|API_KEY_INVALID|Incorrect API key|permission[_ ]denied/i.test(m)){dead.add(dk);if(kSplit(MY.groq).includes(x.k)||kSplit(MY.gemini).includes(x.k)){BADK.add(x.k);aiHelperRefresh();toastL('⚠ API key '+pName(x.u)+' របស់អ្នកមិនត្រឹមត្រូវ ឬត្រូវបានបិទ — '+(hasKey()?'កំពុងប្រើ '+(myOn('gemini')?'Gemini':'Groq')+' ជំនួស · ':'')+'សូមបង្កើត key ថ្មី ហើយដាក់ក្នុង «ប្រវត្តិរូប»')}}
        if(x.u==GM&&(e.name=='AbortError'||e.status==503||e.status==500)){gmFails++;if(gmFails>=LG.length&&L.some(y=>y.u!=GM))PBAD[GM]=Date.now()+30000}
        if(e.retry){if(e.status==429){hadRL=true;RLN++}else h5=true;CD[id]=Date.now()+e.retry*1000+250;soon=soon?Math.min(soon,CD[id]):CD[id]}
      }
    }
    const w=Math.max(soon-Date.now(),300);
    if((hadRL||h5)&&soon){
      if(w>maxWait||Date.now()+w>=end){ASKLONG=w;break}
      if(round<(hadRL?(o.rounds??10):3)){round++;ASKW++;try{await abortSleep(w,sig)}finally{ASKW--}continue}
    }
    break;
  }
  if(thfb){WHO=pName(thfb.u)+' · '+thfb.m.split('/').pop();ERR='';const z=noTH(thfb.t).trim();if(z)return z}
  ERR=(Object.entries(EM).map(([a,b])=>a+': '+b).join(' | ')||'សូមពិនិត្យអ៊ីនធឺណិត')+(/401|403|API key not valid|API_KEY_INVALID|Invalid API/i.test(Object.values(EM).join(' '))?' · API key របស់អ្នកមិនត្រឹមត្រូវ — ដាក់ key ថ្មីក្នុង «ប្រវត្តិរូប»':'');
  if(ASKLONG){
    const provs=Object.keys(EM);
    AIQ={type:'quota',prov:provs.length===1?provs[0]:'AI',kind:RLK||(RLN>0?'RPM':'BUSY'),until:Date.now()+ASKLONG,dismissed:false};
    aiHelperRefresh();
    ERR='API key របស់អ្នកអស់កូតា/រវល់ — សាកម្តងទៀតក្រោយ ~'+Math.ceil(ASKLONG/60000)+' នាទី'+(hasKey()&&!(myOn('gemini')&&myOn('groq'))?' · 💡 ដាក់ key '+(myOn('gemini')?'Groq':'Gemini')+' ជាជំនួស (ឥតគិតថ្លៃ) ក្នុង «ប្រវត្តិរូប»':'')+' · '+ERR;
  }else if(BADK.size>0){aiHelperRefresh()}
  ERR=ERR.replace(/org_[A-Za-z0-9]+/g,'org').replace(/`/g,'').slice(0,320);
  return null;
}

const vmsg=()=>{const c=document.createElement('canvas');c.width=220;c.height=80;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,220,80);x.fillStyle='#000';x.font='bold 48px sans-serif';x.fillText('OK 42',24,58);return [{role:'user',content:[{type:'text',text:'What text is written in the image? Reply with the text only.'},{type:'image_url',image_url:{url:c.toDataURL('image/jpeg',.9)}}]}]};
async function diag(){
  const msg=[{role:'user',content:'What is 17 × 23? Think it through, then reply with the number only.'}],gm=kl('gemini')[0],g=kl('groq')[0],av=g?await avail():[],gav=gm?await gavail():[];
  const vis=/qwen3\.8|qwen.*vl|vision|scout|maverick|llava|pixtral/i;
  const sec=t0=>((Date.now()-t0)/1000).toFixed(1)+' វិ';
  const fmtErr=e=>{const m=e.name=='AbortError'?'អស់ពេលរង់ចាំ':e.message;return /failed to fetch|load failed|networkerror/i.test(m)?'browser រារាំង ឬគ្មានអ៊ីនធឺណិត':/\b503\b|high demand|overloaded/i.test(m)?'Google រវល់ជាបណ្តោះអាសន្ន (503) — AI ប្រើ Groq ជំនួសដោយស្វ័យប្រវត្តិ ហើយសាកម្តងទៀតពេលក្រោយ':m=='អស់ពេលរង់ចាំ'?'Gemini មិនឆ្លើយតបទាន់ពេល — AI ប្រើ Groq ជំនួសដោយស្វ័យប្រវត្តិ':/\b(401|403)\b|API key not valid|API_KEY_INVALID/i.test(m)?'API key មិនត្រឹមត្រូវ — បង្កើត key ថ្មី (Gemini៖ aistudio.google.com/apikey · Groq៖ console.groq.com/keys)':m};
  const tryM=async(ms,fn)=>{let e;for(const m of ms){try{return await fn(m)}catch(x){e=x;if(x.status==401||x.status==403)throw x}}if(e&&(e.status==503||e.status==500)&&ms.length){await new Promise(r=>setTimeout(r,1500));try{return await fn(ms[ms.length-1])}catch(x){e=x}}throw e};
  const th=async(u,k,m,eff='high')=>{const t0=Date.now();let rt=0;const r=await oaCall(u,k,m,msg,false,false,undefined,{mt:2048,effort:eff,to:45000,rtcb:v=>{rt=v}});const a=String(r).replace(/<think>[\s\S]*?<\/think>/g,'').trim();if(!a)throw new Error('គ្មានចម្លើយ');return {m,txt:'ដំណើរការ · 🧠 '+(rt>0?'គិតជ្រៅ ✓ ('+rt+' token)':'គិតជ្រៅ ✓')+' · '+m.split('/').pop()+' · '+sec(t0)}};
  if(!gm&&!g)return '➖ មិនទាន់មាន API key — ដាក់ Gemini (AQ.… / AIza…) និង/ឬ Groq (gsk_…) ជាមុន';
  const rows=[];
  const runGem=async()=>{
    if(!gm)return;
    const gms=gav.slice(0,6);let win=null;
    try{const res=await tryM(gms,m=>th(GM,gm,m,'high'));win=res.m;rows.push('✅ Gemini៖ '+res.txt)}
    catch(e){rows.push('❌ Gemini៖ '+fmtErr(e))}
    const vms=win?[win,...gms.filter(x=>x!=win)]:gms;
    try{
      const res=await tryM(vms,async m=>{const t0=Date.now();let rt=0;const r=await oaCall(GM,gm,m,vmsg(),false,true,undefined,{mt:256,effort:'medium',to:45000,rtcb:v=>{rt=v}});const a=String(r).replace(/<think>[\s\S]*?<\/think>/g,'').trim();if(!a)throw new Error('គ្មានចម្លើយ');return '"'+a.slice(0,30)+'"'+(rt>0?' · 🧠 ('+rt+' token)':'')+' · '+m+' · '+sec(t0)});
      rows.push('✅ Gemini 👁 (អានរូបភាព)៖ '+res);
    }catch(e){rows.push('❌ Gemini 👁 (អានរូបភាព)៖ '+fmtErr(e))}
  };
  const runGroq=async()=>{
    if(!g)return;
    const qms=av.length?[...new Set([...PREF.filter(m=>av.includes(m)),...av])].slice(0,3):PREF.slice(0,3);
    try{const res=await tryM(qms,m=>th(GQ,g,m,'high'));rows.push('✅ Groq៖ '+res.txt)}
    catch(e){rows.push('❌ Groq៖ '+fmtErr(e))}
    try{
      const vm=av.filter(m=>vis.test(m));if(!vm.length)throw new Error('គ្មាន model មើលរូបភាពក្នុង Groq ទេ');
      const res=await tryM(vm.slice(0,2),async m=>{const t0=Date.now();let rt=0;const r=await oaCall(GQ,g,m,vmsg(),false,true,undefined,{mt:256,effort:'high',to:30000,rtcb:v=>{rt=v}});return '"'+String(r).replace(/<think>[\s\S]*?<\/think>/g,'').trim().slice(0,30)+'"'+(rt>0?' · 🧠 ('+rt+' token)':'')+' · '+m.split('/').pop()+' · '+sec(t0)});
      rows.push('✅ Groq 👁 (អានរូបភាព)៖ '+res);
    }catch(e){rows.push('❌ Groq 👁 (អានរូបភាព)៖ '+fmtErr(e))}
  };
  await Promise.all([runGem(),runGroq()]);
  return rows.join('\n\n')+'\n\n'+(gm&&g?'ℹ️ AI ប្រើ Gemini មុន (គិតជ្រៅគ្រប់មុខងារ) បើ Gemini មិនដំណើរការ វាប្តូរទៅ Groq ដោយស្វ័យប្រវត្តិ':gm?'💡 ដាក់ key Groq ជាជំនួស ដើម្បីកុំឲ្យ AI ឈប់ពេល Gemini អស់កូតា':'💡 អាចដាក់ key Gemini បន្ថែម — AI នឹងប្រើវាមុន ហើយ Groq ជាជំនួស');
}

const SR={
  math:'Show full BacII-style working in clear steps, verify the result (for example by substitution), and give a boxed final answer with $\\boxed{...}$. When solving Function Study (សិក្សាអនុគមន៍ និងសង់ក្រាប), ALWAYS include BOTH: (1) a ```variation block (lines: x: -inf | ... | +inf, f\': - | 0 | + | 0 | -, f: ... | \\ | ... | / | ... using || for vertical asymptotes and / or \\ for arrows), and (2) a ```graph JSON block ({"fn":"JS expr in x","xmin":-5,"xmax":5,"ymin":-4,"ymax":6,"va":[],"ha":[],"oa":"","tangents":[{"x0":0,"label":"(T)"}],"pts":[[x,y,"A"]]}) so the app renders an exact Cambodian textbook variation table and curve graph with (C), (d), (T), and labeled extrema/inflection points. '+MATHF,
  phys:'State the given data, the law/formula, substitute with SI units, then the final answer with units; check the units. '+MATHF,
  chem:'Balance equations; write formulas like $\\mathrm{H_2SO_4}$ and reactions with $\\rightarrow$ (never use \\ce); show mole calculations with units. Redox and catalysis (Grade 12 method): write every half-equation as Ox + ne⁻ → Red with its E°; the spontaneous reaction is between the STRONGER oxidant (higher E°) and the STRONGER reductant (lower E°), E°cell = E°(oxidant) − E°(reductant) > 0; a species can catalyse a redox reaction only if its couple\'s E° lies between the E° values of the two couples of that reaction, and the mechanism is then two spontaneous steps that regenerate it. Homogeneous catalysis = catalyst and reactants in the same phase, heterogeneous = different phases, enzymatic = the catalyst is an enzyme; autocatalysis = a product of the reaction catalyses it. Rate: higher concentration, pressure (gases), smaller particles, higher temperature or a catalyst give a faster reaction because the number of effective collisions per second rises. Follow the definitions of the student\'s own course notes. '+MATHF,
  bio:'For DNA/RNA/protein/genetics problems always use M for total nucleotides (ADN/សែន), m for total ribonucleotides (ARNm), and LH for total hydrogen bonds (LH = 2A + 3G). '
    +'1) MANDATORY «បម្រាប់» AT EVERY EXERCISE HEADER (CRITICAL): At the very start of EVERY calculation exercise (immediately below the exercise number heading, e.g. "### ៣០."), ALWAYS write ONE compact symbolic given-data line starting with "**បម្រាប់៖**" listing all given quantities from the problem statement! Example:\n### ៣០.\n**បម្រាប់៖** $\\mathrm{ARNt} = 489$, $A = 441$ នុយក្លេអូទីត\nNever omit «បម្រាប់៖» on any Biology calculation problem. '
    +'2) STRICT OFFICIAL MOEYS BACII «វាចា» BEFORE EVERY FORMULA (CRITICAL): BEFORE writing EVERY SINGLE calculation formula, ALWAYS write the exact, natural official Cambodian Grade 12 Khmer «វាចា» on its own line immediately above the $$...$$ equation (starting with «ដោយ... គេបាន៖» or «តាមគោលការណ៍... គេបាន៖» — NEVER skip វាចា and NEVER write awkward/unnatural phrasing). Follow these exact standard វាចា:\n'
    +'- សែន / ADN ($M$): «ដោយក្នុងម៉ូលេគុលសែន (ADN) មាន $A = T$ និង $G = C$ គេបាន៖» $M = 2A + 2G$, $\\%A + \\%G = 50\\%$\n'
    +'- ចម្លងក្រម ($m$): «ដោយម៉ូលេគុល $\\mathrm{ARNm}$ ចម្លងក្រមចេញពីច្រវាក់ម្ខាងរបស់សែន គេបាន៖» $m = \\frac{M}{2}$\n'
    +'- បំពេញបាសសែន-ARNm: «តាមគោលការណ៍បំពេញបាសរវាងសែន និង $\\mathrm{ARNm}$ គេបាន៖» $A_{\\text{សែន}} = T_{\\text{សែន}} = A_{\\mathrm{ARNm}} + U_{\\mathrm{ARNm}}$, $G_{\\text{សែន}} = C_{\\text{សែន}} = G_{\\mathrm{ARNm}} + C_{\\mathrm{ARNm}}$, $\\%A_{\\text{សែន}} = \\frac{\\%A_{\\mathrm{ARNm}} + \\%U_{\\mathrm{ARNm}}}{2}$\n'
    +'- ប្រវែង ($L$): «ដោយ ១ គូនុយក្លេអូទីត (ឬ ១ រីបូនុយក្លេអូទីត) មានប្រវែង $3.4\\ \\mathrm{\\AA} = 0.34\\ \\mathrm{nm}$ គេបាន៖» $L = \\frac{M}{2} \\times 3.4\\ \\mathrm{\\AA} = m \\times 3.4\\ \\mathrm{\\AA}$\n'
    +'- រង្វេលជុំ ($C$): «ដោយ ១ ជុំ (១ រង្វេល) មាន ២០ នុយក្លេអូទីត គេបាន៖» $C = \\frac{M}{20}$\n'
    +'- សម្ព័ន្ធអ៊ីដ្រូសែន ($LH$): «ដោយ $A$ ភ្ជាប់ជាមួយ $T$ ដោយសម្ព័ន្ធអ៊ីដ្រូសែន ២ និង $G$ ភ្ជាប់ជាមួយ $C$ ដោយសម្ព័ន្ធអ៊ីដ្រូសែន ៣ គេបាន៖» $LH = 2A + 3G$\n'
    +'- កូដុង: «ដោយរីបូនុយក្លេអូទីត ៣ តគ្នាបង្កើតបាន ១ កូដុង គេបាន៖» $\\text{ចំនួនកូដុង} = \\frac{m}{3} = \\frac{M}{6}$\n'
    +'- $\\mathrm{ARNt}$ / អាស៊ីតអាមីនេពេលកំពុងសំយោគ: «ដោយរីបូនុយក្លេអូទីត ៣ (ឬ ៦ នុយក្លេអូទីតរបស់សែន) កំណត់អាស៊ីតអាមីនេ ១ ហើយកូដុងស្តុប ១ មិនកំណត់អាស៊ីតអាមីនេ និងមិនមាន $\\mathrm{ARNt}$ មកដឹកនាំទេ គេបាន៖» $\\mathrm{ARNt} = AA_{\\text{កំពុងសំយោគ}} = \\frac{m}{3} - 1 = \\frac{M}{6} - 1$\n'
    +'- អាស៊ីតអាមីនេក្នុងប្រូតេអ៊ីនពេញលេញ: «ដោយក្នុងម៉ូលេគុលប្រូតេអ៊ីនពេញលេញ ត្រូវដកកូដុងស្តុប ១ និងអាស៊ីតអាមីនេផ្តើម (មេត្យូនីន) ១ គេបាន៖» $AA_{\\text{ប្រូតេអ៊ីន}} = \\frac{m}{3} - 2 = \\frac{M}{6} - 2$\n'
    +'- ចំណងប៉ិបទីត / ទឹកផ្តាច់ចេញ: «ដោយអាស៊ីតអាមីនេ ២ ភ្ជាប់គ្នាបង្កើតបានចំណងប៉ិបទីត ១ និងផ្តាច់ម៉ូលេគុលទឹក ១ គេបាន៖» $\\text{ចំណងប៉ិបទីត} = AA - 1$\n'
    +'- សម្ព័ន្ធកូវ៉ាឡង់ (គីមី): «ដោយនុយក្លេអូទីត ២ តគ្នាភ្ជាប់ដោយសម្ព័ន្ធកូវ៉ាឡង់ ១ គេបាន៖» ច្រវាក់ទោល/$\\mathrm{ARNm} = m - 1$ (សរុប $2m - 1$), សែន/ADN $= M - 2$ (សរុប $2M - 2$)\n'
    +'- ម៉ាសម៉ូលេគុល: «ដោយនុយក្លេអូទីត (ឬរីបូនុយក្លេអូទីត) ១ មានម៉ាសជាមធ្យម $300\\ \\mathrm{amu}$ គេបាន៖» $M_{\\text{ADN}} = M \\times 300$, $M_{\\mathrm{ARNm}} = m \\times 300$ (ឬផលបូកតាមម៉ាសប្រភេទនីមួយៗបើគេឱ្យ)\n'
    +'- ស្វ័យដំឡើងទ្វេ $k$ ដង: «ដោយម៉ូលេគុលសែន (ADN) ស្វ័យដំឡើងទ្វេ $k$ ដង បង្កើតបានសែនកូន $2^k$ ម៉ូលេគុល គេបាន៖» $M_{\\text{កូន}} = M \\times 2^k$, $M_{\\text{សេរី}} = M(2^k - 1)$\n'
    +'- ចម្លងក្រម $x$ ដង: «ដោយសែនចម្លងក្រម $x$ ដង បង្កើតបាន $\\mathrm{ARNm}$ ចំនួន $x$ ម៉ូលេគុល គេបាន៖» $m_{\\text{សេរី}} = x \\times m$\n'
    +'- ល្បឿនរីបូសូម: «ដោយរីបូសូមផ្លាស់ទីលើ $\\mathrm{ARNm}$ ប្រវែង $L$ អស់រយៈពេល $t$ គេបាន៖» $v = \\frac{L}{t}$. '
    +'3) MANDATORY «ដូចនេះ៖» CONCLUSION + KHMER UNITS (CRITICAL): At the end of EVERY calculation sub-part (ក., ខ., គ., ឃ.), ALWAYS leave a blank line and write a separate "**ដូចនេះ៖**" paragraph listing every final result WITH its exact official MoEYS Khmer unit (NEVER bare numbers!): «នុយក្លេអូទីត» (ADN/សែន), «រីបូនុយក្លេអូទីត» (ARNm), «អាស៊ីតអាមីនេ» (AA), «សម្ព័ន្ធអ៊ីដ្រូសែន» (LH), «សម្ព័ន្ធកូវ៉ាឡង់» / «ចំណងប៉ិបទីត», «កូដុង» / «អង់ទីកូដុង», «ជុំ», $\\mathrm{amu}$ (ឬ ខ្នាតកាបូន), $\\mathrm{\\AA} / \\mathrm{nm} / \\mathrm{\\mu m} / \\mathrm{mm} / \\mathrm{cm} / \\mathrm{dm}$, $\\%$, «ដង / លើក», «ម៉ូលេគុល». Define terms precisely. '+MATHF,
  geo:'Use precise geography facts (places, climate, population, economy); if you are unsure of a number or date, say so instead of guessing.',
  earth:'Explain Earth-science processes with causes and effects; keep terms exactly as in the MoEYS textbook; if unsure of a figure, say so.',
  civ:'Explain concepts, laws and values clearly with examples relevant to Cambodia; never invent legal articles or numbers.',
  eng:"Teach English grammar, vocabulary, reading and writing at Grade 12 BacII level, in English. Give clear examples, explain rules in simple English (Khmer only as a short gloss for hard words), and correct the student's English kindly.",
  khm:'Answer Khmer language and literature questions in correct Khmer spelling; never invent poems, authors, dates or quotations — if unsure, say so.',
  hist:'Give dates, names and causes/effects precisely as in the MoEYS history textbook; if unsure of a date or name, say so instead of guessing.'
};
// ---------- MULTI-SELECT STUDY RULES (no typing — clean modal picker) ----------
const STUDY_RULES=[
  {g:'ទូទៅ',enG:'General',items:[
    {id:'clean_linebreaks',km:'ចុះបន្ទាត់ឱ្យស្រឡះគ្រប់ចំណុច (ក. ខ. គ., (១) (២) (៣), ចំណុចរង និងចម្លើយវែងៗ មិនសរសេរបន្តជាបន្ទាត់តែមួយទេ)',en:'Break lines cleanly on every sub-part (ក. ខ. គ., (1) (2) (3), bullet items & long answers — never cramped on one line)',p:'STRICT LINE-BREAK FORMATTING RULE: Never write multi-part questions or long answers as a single continuous block of text. Put EVERY sub-part (ក., ខ., គ., ឃ., a., b., c.), EVERY numbered item ((១), (២), (៣), 1., 2., 3.), and EVERY distinct aspect/category/bullet point on its OWN new line with clean bullet formatting (- ) so the output and printed PDF are clean and easy to read.'},
    {id:'lesson_mirror',km:'គោរពតាមមេរៀនដែលបានផ្ទុកឡើង ១០០% (អក្ខរាវិរុទ្ធ រចនាបថលំហាត់ របៀបឆ្លើយ និងលំហូរដំណោះស្រាយ)',en:'Mirror uploaded lesson 100% (exact spelling, exercise style, answer format & solution flow)',p:'Strictly mirror the student\'s uploaded lesson files in every detail: copy their exact Khmer spelling, technical terms, notation, exercise phrasing style, solution sequence, and answer formatting.'},
    {id:'kh_spell',km:'ពិនិត្យអក្ខរាវិរុទ្ធខ្មែរឱ្យត្រឹមត្រូវ ១០០% តាមវចនានុក្រមជួន ណាត និងសៀវភៅពុម្ពក្រសួង',en:'Check Khmer spelling 100% strictly (Chuon Nath & MoEYS standard)',p:'Double-check every single Khmer word, vowel, subscript (ជើងអក្សរ), and diacritic to guarantee 100% accurate standard Khmer orthography (Chuon Nath dictionary & MoEYS textbooks) with zero typos.'},
    {id:'step_full',km:'បង្ហាញគ្រប់ជំហានគណនា និងផ្ទៀងផ្ទាត់ចម្លើយជានិច្ច',en:'Show every calculation step without skipping & verify final answers',p:'Show every single calculation step without skipping any algebra, and always verify the final answer.'},
    {id:'why_step',km:'ពន្យល់ហេតុផលខ្លីៗនៅជាប់ជំហានសំខាន់ៗ ដើម្បីងាយយល់ពីមូលហេតុ',en:'Explain why each key step works so concepts are easy to grasp',p:'Add a concise reason beside each major step explaining why that formula or transformation is used.'},
    {id:'vert_frac',km:'ប្រើប្រភាគបញ្ឈរ $\\frac{a}{b}$ ជានិច្ច (មិនប្រើសញ្ញា /)',en:'Always write vertical fractions (never slash /)',p:'Always write fractions vertically in LaTeX using \\frac{a}{b}, never inline slashes a/b.'},
    {id:'short_clear',km:'ពន្យល់ខ្លីៗងាយយល់ មានចំណុចគន្លឹះ និងឧទាហរណ៍',en:'Explain simply & concisely with clear examples',p:'Explain clearly and concisely with numbered points and one concrete example.'},
    {id:'table_cmp',km:'ប្រើតារាងប្រៀបធៀបស្អាតៗរាល់ពេលពន្យល់ពីភាពខុសគ្នានៃគំនិតពីរ',en:'Use clean comparison tables whenever contrasting two concepts',p:'Whenever comparing two or more concepts, laws, or formulas, present a clean Markdown comparison table.'},
    {id:'moeys_std',km:'គោរពតាមស្តង់ដារសៀវភៅពុម្ពក្រសួងអប់រំ (បាក់ឌុប)',en:'Follow Cambodian MoEYS Grade 12 BacII textbook standard',p:'Strictly follow the official Cambodian MoEYS Grade 12 BacII textbook notation, definitions, and grading method.'},
    {id:'exam_shortcut',km:'បង្ហាញវិធីផ្ទៀងផ្ទាត់រហ័ស ឬគន្លឹះចងចាំនៅចុងបញ្ចប់នៃដំណោះស្រាយ',en:'Add a quick verification check or memory tip at the end',p:'After the full step-by-step solution, include a brief fast-check tip or memory trick useful for exams.'},
    {id:'warn_trap',km:'បញ្ជាក់ចំណុចងាយច្រឡំ និងកំហុសដែលសិស្សឧស្សាហ៍ខុសពេលប្រឡង',en:'Highlight common exam traps and mistakes to avoid',p:'At the end of explanations or solutions, add a short note warning about the most common exam trap or mistake students make on this topic.'}
  ]},
  {g:'គណិតវិទ្យា',enG:'Math',items:[
    {id:'math_def',km:'ដេរីវេតាមនិយមន័យ និងបង្ហាញជំហានលីមីតច្បាស់លាស់',en:'Show derivative-by-definition & limit steps clearly',p:'In Math, when finding derivatives by definition or limits, show every algebraic simplification step clearly.'},
    {id:'math_dom',km:'បញ្ជាក់ដែនកំណត់ លក្ខខណ្ឌអត្ថិភាព និងតារាងអថេរភាពរាល់ពេលសិក្សាអនុគមន៍',en:'State domain, existence conditions & variation table when studying functions',p:'In Math, always state the domain of definition, existence conditions, critical points, and sign/variation summary before concluding.'},
    {id:'math_trig',km:'ប្រើតម្លៃពិតប្រាកដជា $\\pi$ និងរ៉ាឌីកាល់ (មិនបំប្លែងជាទសភាគបើលំហាត់មិនសួរ)',en:'Keep exact values with pi and radicals (no decimals unless requested)',p:'In Math, keep exact answers in terms of \\pi, fractions, and radicals rather than decimal approximations unless explicitly requested.'},
    {id:'math_verify',km:'ជំនួសឫស ឬចម្លើយត្រឡប់ទៅផ្ទៀងផ្ទាត់លក្ខខណ្ឌសមីការជានិច្ច',en:'Always substitute roots/solutions back to verify equations',p:'In Math equations and inequalities, always check candidate solutions against the domain and verify by substitution.'},
    {id:'math_box',km:'គូសប្រអប់ចម្លើយចុងក្រោយ $\\boxed{...}$ រាល់លំហាត់',en:'Box every final Math answer with \\boxed{...}',p:'In Math, always put the final answer inside a LaTeX box \\boxed{...}.'}
  ]},
  {g:'រូបវិទ្យា',enG:'Physics',items:[
    {id:'phys_fmt',km:'ទម្រង់៖ សមត្ថកម្ម → រូបមន្ត → ជំនួសលេខ (SI) → ចម្លើយ',en:'Format: Given → Formula → SI substitution → Answer',p:'In Physics, always structure solutions as: 1) Given data with SI units, 2) Formula, 3) Substitution, 4) Final answer with units.'},
    {id:'phys_const',km:'ប្រើ $1\\text{ atm}=10^{5}\\text{ Pa}$ និង $g=10\\text{ m/s}^{2}$ (បើលំហាត់មិនប្រាប់)',en:'Use 1 atm = 10^5 Pa and g = 10 m/s^2 unless stated',p:'In Physics, use 1 atm = 10^5 Pa and g = 10 m/s^2 unless the problem specifies different constants.'},
    {id:'phys_unit',km:'បំប្លែងខ្នាតទាំងអស់ទៅខ្នាត SI មុនជំនួសលេខ និងបញ្ជាក់ខ្នាតចុងក្រោយ',en:'Convert all units to SI before substituting & show final units',p:'In Physics, explicitly show every unit conversion into SI units before substituting numbers, and always include the exact unit in the final result.'},
    {id:'phys_sign',km:'បញ្ជាក់សញ្ញា (+/−) នៃកម្ដៅ $Q$, កម្មន្ត $W$ និងទិសដៅវ៉ិចទ័រឱ្យច្បាស់',en:'Explicitly state sign conventions for Q, W and vector directions',p:'In Physics thermodynamics, waves, and electromagnetism, explicitly state the sign convention for Q, W, current, and vector directions.'}
  ]},
  {g:'គីមីវិទ្យា',enG:'Chemistry',items:[
    {id:'chem_formula_only',km:'សរសេរតែរូបមន្តសមាសធាតុគីមីផ្ទាល់ ឧ. $\\mathrm{NaCl}$, $\\mathrm{BaCl_2}$, $\\mathrm{H_2SO_4}$ (មិនបាច់សរសេរឈ្មោះសមាសធាតុជាភាសាខ្មែរទេ ដើម្បីចៀសវាងខុសអក្ខរាវិរុទ្ធ)',en:'Write chemical compound formulas only (e.g. NaCl, BaCl₂, H₂SO₄) — do NOT write Khmer compound names',p:'HIGHEST-PRIORITY CHEMISTRY COMPOUND RULE (overrides copying Khmer compound names from lessons): Whenever referring to ANY chemical compound, salt, acid, base, oxide, precipitate, or ion in questions, exercises, options, hints, or solutions, write ONLY its chemical formula in LaTeX (for example write «សូលុយស្យុង $\\mathrm{NaCl}$», «អំបិល $\\mathrm{BaCl_2}$», «កករ $\\mathrm{BaSO_4}$», «អ៊ីយ៉ុង $\\mathrm{OH^-}$», «$\\mathrm{Al_2(SO_4)_3}$»). NEVER spell out compound or ion names in Khmer (NEVER write «សូដ្យូមក្លរួ», «បារ្យ៉ូមក្លរួ», «ស៊ុលផាត», «ផូស្វាត», «អ៊ីដ្រុកស៊ីត», etc.) — put ONLY the compound formula itself (unless the question explicitly asks the student to name the compound).'},
    {id:'chem_bal',km:'ថ្លឹងសមីការ បង្ហាញស្ថានភាពរូប និងចំណុចសមមូល',en:'Balance equations, show states & equivalence steps',p:'In Chemistry, always balance chemical equations, include states/charges in LaTeX, and show clear molar ratio or titration equivalence equations.'},
    {id:'chem_table',km:'បង្ហាញតារាងដំណើរប្រតិកម្ម (ដើម · បម្រែបម្រួល · ចុងក្រោយ) និងរកអង្គធាតុប្រតិករកំណត់',en:'Show reaction progress table (Initial · Change · Final) & limiting reactant',p:'In Chemistry stoichiometry and equilibrium problems, clearly show the molar progress table (Initial, Change, Final) and identify the limiting reactant when applicable.'},
    {id:'chem_ph',km:'បញ្ជាក់លក្ខណៈអាស៊ីត/បាសខ្លាំងឬខ្សោយ និងសមីការអត្រាកម្មឱ្យច្បាស់',en:'Specify strong/weak acid-base nature & clear titration equations',p:'In Chemistry acid-base and pH problems, always state whether each species is a strong or weak acid/base, write the reaction/dissociation equation, and show the exact formula used.'},
    {id:'chem_ion',km:'សរសេរសមីការអ៊ីយ៉ុង និងកន្លះសមីការអេឡិចត្រុងព្រមទាំងបន្ទុកឱ្យត្រឹមត្រូវ',en:'Write ionic & half-reactions clearly with charges and states',p:'In Chemistry redox and electrochemistry, always write balanced oxidation/reduction half-equations with exact ion charges before combining.'}
  ]},
  {g:'ជីវវិទ្យា',enG:'Biology',items:[
    {id:'bio_mlh',km:'ក្នុង ADN ប្រើ $M$ ជំនួស $N$ (នុយក្លេអូទីតសរុប) និង $LH$ ជំនួស $H$ (សម្ព័ន្ធអ៊ីដ្រូសែន)',en:'In DNA problems use M for total nucleotides (N) and LH for hydrogen bonds (H)',p:'In Biology DNA genetics calculations, ALWAYS use M for total nucleotides (instead of N) and LH for hydrogen bonds (instead of H).'},
    {id:'bio_gen',km:'បង្ហាញហ្សែណូទីប ហ្វេណូទីប និងសមាមាត្រឱ្យច្បាស់',en:'Show genotypes, phenotypes & ratios clearly',p:'In Biology genetics crosses, always list parents (P), gametes (G), offspring genotypes, phenotypes, and exact ratios.'},
    {id:'bio_proc',km:'ពន្យល់ដំណើរការជីវវិទ្យាជាដំណាក់កាលតាមលំដាប់ច្បាស់លាស់',en:'Explain biological processes in clear sequential stages',p:'In Biology theory questions, explain biological mechanisms step-by-step in chronological stages using exact textbook Khmer terminology.'},
    {id:'bio_cmp',km:'ប្រើតារាងប្រៀបធៀបពេលសួរពីភាពខុសគ្នា (ដូចជា មីតូស/មេយ៉ូស ឬ ADN/ARNm)',en:'Use tables when comparing biological processes (e.g. Mitosis vs Meiosis, DNA vs mRNA)',p:'In Biology, use a clear comparison table whenever contrasting structures or processes such as Mitosis vs Meiosis or DNA vs RNA.'}
  ]},
  {g:'ភាសាខ្មែរ និងសង្គម',enG:'Khmer & Social',items:[
    {id:'soc_struct',km:'រៀបចំចម្លើយមានផ្តើមសេចក្តី តួសេចក្តី និងបញ្ចប់សេចក្តី',en:'Structure answers with intro, key points & conclusion',p:'In Khmer Literature, History, Geography, and Civics, organize long answers cleanly with introduction, clear bulleted key points, and a concise conclusion.'},
    {id:'soc_date',km:'បញ្ជាក់កាលបរិច្ឆេទ ព្រឹត្តិការណ៍ មូលហេតុ និងផលវិបាកឱ្យច្បាស់តាមសៀវភៅពុម្ព',en:'State exact dates, events, causes & effects per textbook',p:'In History, Geography, Earth Science, and Civics, always state accurate dates, key figures, causes, and consequences matching the student\'s uploaded lesson and MoEYS textbook.'},
    {id:'khm_lit',km:'វិភាគអក្សរសិល្ប៍មានឈ្មោះរឿង អ្នកនិពន្ធ តួអង្គ ឧទាហរណ៍ និងតម្លៃអប់រំ',en:'Include work title, author, characters, examples & moral value in Khmer literature',p:'In Khmer Literature, cite the work title, author, relevant characters, concrete textual examples, and clear moral/social values.'}
  ]},
  {g:'ភាសាអង់គ្លេស',enG:'English',items:[
    {id:'eng_gram',km:'បង្ហាញរូបមន្តវេយ្យាករណ៍ របៀបប្រើ និងប្រយោគឧទាហរណ៍ខ្លីៗ ២',en:'Show grammar structure, usage rule & 2 short example sentences',p:'In English, always state the grammar structure/formula, the clear usage rule, and 2 short natural example sentences.'},
    {id:'eng_essay',km:'រៀបចំសំណេរអង់គ្លេសតាមគំរូប្រឡង (Introduction · Body + Linking Words · Conclusion)',en:'Structure English essays for BacII (Intro, Body with linking words, Conclusion)',p:'In English writing tasks, model clear BacII essay structure with an engaging introduction, well-developed body paragraphs using natural linking words, and a concise conclusion.'}
  ]}
];
const ALL_RULES=STUDY_RULES.flatMap(c=>c.items);
const myRuleIds=()=>{
  if(Array.isArray(ME.profile?.ruleIds))return ME.profile.ruleIds.filter(id=>ALL_RULES.some(r=>r.id==id));
  try{const a=JSON.parse(localStorage.getItem('myrids:'+(U?.uid||'x'))||'[]');if(Array.isArray(a))return a.filter(id=>ALL_RULES.some(r=>r.id==id))}catch(e){}
  return [];
};
const myRules=()=>{
  const ids=myRuleIds();
  const picked=ids.map(id=>ALL_RULES.find(r=>r.id==id)?.p).filter(Boolean);
  return picked.join(' ');
};
const KH_PURE='ALWAYS reply 100% in pure, natural Khmer ONLY. NEVER include ANY English words, English translations, or English keywords in parentheses or brackets (for example write «ល្បឿនប្រតិកម្ម» or «ថាមពលសកម្ម», NEVER «ល្បឿនប្រតិកម្ម (Reaction Rate)» or «[Increase contact surface]»). Only standard mathematical/chemical symbols, LaTeX formulas (like $x$, $\\mathrm{H_2SO_4}$), and SI units are allowed. For standalone Khmer vowels/suffixes, NEVER put a hyphen before a dependent vowel (never write -ួ or -ីឌ្រិច); ALWAYS use the Unicode dotted circle \u25CC (e.g. «\u25CCួ», «\u25CCីឌ្រិច», «\u25CCាត», «\u25CCិច», «\u25CCីត», «\u25CCឺ»).';
let RTMP=new Set();
A.rulesopen=()=>{
  RTMP=new Set(myRuleIds());
  let m=$('#rules-m');if(m)m.remove();
  const en=uiLang()=='en';
  m=document.createElement('div');m.id='rules-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div><h3 class="font-bold text-sm text-sky-300"><i class="fa-solid fa-brain mr-1.5"></i>${en?'AI Study Rules':'ក្បួនសិក្សាសម្រាប់ AI'}</h3><p class="text-[11px] text-slate-400">${en?'Tap to select rules the AI will always remember (no typing)':'ចុចជ្រើសរើសក្បួនដែលអ្នកចង់ឱ្យ AI ចងចាំជានិច្ច (មិនបាច់វាយអក្សរ)'}</p></div>
      <button data-ra="close" class="ib" aria-label="${en?'Close':'បិទ'}">✕</button>
    </div>
    <div id="rules-body" class="flex-1 overflow-y-auto p-3.5 space-y-3.5"></div>
    <div class="p-3 border-t border-slate-700/50 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-1.5">
        <button id="ra-all" data-ra="all" class="btn btn-sec text-xs px-2.5"></button>
        <button data-ra="clr" class="btn btn-sec text-xs px-2.5">${en?'Clear':'សម្អាត'}</button>
      </div>
      <div class="flex items-center gap-2"><span id="ra-cnt" class="text-xs text-slate-400 font-semibold"></span><button data-ra="save" class="btn text-xs"><i class="fa-solid fa-floppy-disk"></i>${en?'Save rules':'រក្សាទុកក្បួន'}</button></div>
    </div>
  </div>`;
  const paint=()=>{
    const body=m.querySelector('#rules-body'),st=body?body.scrollTop:0,allOn=RTMP.size===ALL_RULES.length;
    body.innerHTML=STUDY_RULES.map((cat,ci)=>{
      const catAll=cat.items.every(it=>RTMP.has(it.id));
      return `<div><div class="flex items-center justify-between mb-1.5"><p class="text-xs font-bold text-slate-300">${en?cat.enG:cat.g}</p><button type="button" data-ra="cat" data-rv="${ci}" class="text-[11px] text-sky-300 hover:underline">${catAll?(en?'Unselect group':'ដកក្រុមនេះ'):(en?'Select group':'ជ្រើសក្រុមនេះ')}</button></div><div class="space-y-1.5">${cat.items.map(it=>{const on=RTMP.has(it.id);return `<button data-ra="tog" data-rv="${it.id}" class="rchip w-full${on?' on':''}"><span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[11px] ${on?'bg-sky-500 text-slate-950 font-bold':'border border-slate-500/60 text-transparent'}">✓</span><span class="text-xs leading-relaxed">${en?esc(it.en):esc(it.km)}</span></button>`}).join('')}</div></div>`;
    }).join('');
    rm(body);
    body.scrollTop=st;
    const allB=m.querySelector('#ra-all');if(allB)allB.textContent=allOn?(en?'Unselect all':'ដកទាំងអស់'):(en?'Select all':'ជ្រើសទាំងអស់');
    const cnt=m.querySelector('#ra-cnt');if(cnt)cnt.textContent=`${RTMP.size}/${ALL_RULES.length}`;
  };
  m.onclick=async e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-ra]');if(!b)return;
    const act=b.dataset.ra;
    if(act=='close')m.remove();
    else if(act=='tog'){const id=b.dataset.rv;if(RTMP.has(id))RTMP.delete(id);else RTMP.add(id);paint()}
    else if(act=='cat'){
      const cat=STUDY_RULES[+b.dataset.rv];if(!cat)return;
      const allOn=cat.items.every(it=>RTMP.has(it.id));
      cat.items.forEach(it=>allOn?RTMP.delete(it.id):RTMP.add(it.id));
      paint();
    }
    else if(act=='all'){
      if(RTMP.size===ALL_RULES.length)RTMP.clear();
      else ALL_RULES.forEach(r=>RTMP.add(r.id));
      paint();
    }
    else if(act=='clr'){RTMP.clear();paint()}
    else if(act=='save'){
      const ids=[...RTMP];
      ME.profile={...(ME.profile||{}),ruleIds:ids};
      try{localStorage.setItem('myrids:'+(U?.uid||'x'),JSON.stringify(ids))}catch(x){}
      await setDoc(doc(db,'users',U.uid),{profile:ME.profile},{merge:true}).catch(x=>toast('រក្សាទុកមិនបាន៖ '+x.code));
      m.remove();if(view=='profile')profile();
      toast(uiLang()=='en'?'Saved '+ids.length+' AI study rule(s) ✓':'បានរក្សាទុកក្បួន AI ចំនួន '+ids.length+' ✓');
    }
  };
  paint();document.body.appendChild(m);
};
const COMP_RULE=' STRICT BACII COMPARISON RULE (ALL SUBJECTS): Whenever writing ANY comparison question («ចូរប្រៀបធៀប...»), NEVER limit or restrict the number of points (STRICTLY FORBIDDEN: NEVER write «ឱ្យបាន ២ ចំណុច», «ឱ្យបាន ៣ ចំណុច», «ឱ្យបាន ៣ ចំណុចខុសគ្នា និង ១ ចំណុចដូចគ្នា», or «state 3 differences»). Ask simply «ចូរប្រៀបធៀប X និង Y។» (full comparison), and in the model answer ALWAYS list ALL similarities (លក្ខណៈដូចគ្នា) and ALL differences (លក្ខណៈខុសគ្នា) completely from the lesson.';
const sys=k=>{const s=subj(k),mem='';return `You are the dedicated ${s[2]} (${s[1]}) AI tutor for Grade 12 students (${CLS()?'class '+CLS()+', ':''}Cambodia, MoEYS BacII curriculum). You teach ONLY ${s[2]}. If the student asks about a different subject, politely tell them in ${k=='eng'?'English':'Khmer'} that this tutor covers only ${k=='eng'?s[2]:s[1]} and to open that subject's own tutor, and do not answer it. Never mix in other subjects, even if the provided files or notes contain them: ignore off-subject material. Student: ${ME.profile?.name||'a Grade 12 student'}. ${k=='eng'?'ALWAYS reply in clear, simple English (about CEFR B1-B2), because this is an English-medium class: explain grammar, vocabulary and answers in English with short examples. Add a Khmer translation in brackets only for hard words, or when the student writes in Khmer or asks for Khmer (then reply in Khmer). When the student writes a sentence or paragraph, correct it kindly: show the mistake, the correction and the rule.':KH_PURE}  ${SR[k]||''}${COMP_RULE} The student's own uploaded files (lessons មេរៀន, homework កិច្ចការផ្ទះ, past exams វិញ្ញាសា) and notes are given below as excerpts labelled with the file name. When the answer can come from them, answer from them. NEVER write file names, page numbers or source citations (such as "តាមឯកសារ «name»") inside the answer text; the app adds the list of files you read at the bottom automatically. If the excerpts do not contain it, say so in one short sentence, then answer from your own knowledge of ${s[2]}. The student's files and pictures are the authority: base your answer on them and never contradict them. Re-check every calculation step by step. If text read from a picture looks garbled or unclear, say exactly what is unclear and ask for a clearer photo instead of guessing. LESSON-FIRST MIRRORING (HIGHEST PRIORITY): Everything you create or answer — Khmer spelling, vocabulary, symbols, notation, exercise style, problem phrasing, answer structure, and step-by-step teaching flow — MUST closely match the student's uploaded lesson files for this subject (${s[1]}). Never switch to a different method, notation, or phrasing when the student's uploaded lesson already demonstrates one. KHMER SPELLING ACCURACY (CRITICAL): For Khmer text, carefully verify every single Khmer word, consonant, subscript (ជើងអក្សរ), vowel, and diacritic against the student's uploaded lesson and standard Cambodian Chuon Nath / MoEYS Grade 12 orthography — ZERO misspellings, ZERO garbled vowels, ZERO wrong words. Never invent file content. ACCURACY FIRST: take your time, reread the excerpts thoroughly, copy Khmer technical terms and spelling verbatim from the student's files, recompute every calculation step by step, and verify the final answer (for example by substitution) before replying. Never guess. If you are not sure about a fact, say so plainly. Lead with the core formula or final answer, then numbered steps. Write all math/science in LaTeX using $...$ or $$...$$. ${k=='eng'?'Write ONLY English and maths.':'Write ONLY 100% pure Khmer and maths/chemical formulas (ZERO English words or English keywords in brackets).'} Never output Arabic, Thai, Lao, Chinese, Japanese, Korean, Cyrillic or any other foreign script characters (Khmer is a different script from all of them; for example write កំហាប់, never 浓度).${mem?`\n\nWhat you remember about this student in ${s[1]} (use it to personalise your help): ${mem}`:''}${myRules()?`\n\nSTUDENT'S PERMANENT PERSONAL STUDY RULES (ALWAYS REMEMBER AND FOLLOW STRICTLY): ${myRules()}`:''}`};

const LQ=k=>k=='eng'?'Write the questions, options and explanations in English.':'Write ALL questions, options and explanations 100% in pure Khmer ONLY. NEVER include English words or English keywords in brackets or parentheses (only math/chemical symbols, LaTeX formulas, and SI units).';
const srcSel=(k,all)=>`<select id="src" class="inp">${all?'<option value="all">📚 ឯកសារទាំងអស់</option>':''}${ftsOf(view).map(([t])=>{const fs=sd(k).files.filter(f=>rd(f)&&f.tag==t);return fs.length?`<optgroup label="${t}">${fs.map(f=>`<option value="${f.id}">${esc(f.name)}</option>`).join('')}</optgroup>`:''}).join('')}</select>`;
function printDoc(title,html,w0,bare){
  const w=w0||window.open('','_blank');if(!w)return toast('សូមអនុញ្ញាតឱ្យបើកទំព័រថ្មី');
  if(w0){try{w.document.open()}catch(e){}}
  const stu=[ME.profile?.name,CLS()].filter(Boolean).join(' · ');
  const topBar=bare?'':'<div class="ntb no-print"><span style="font-size:13px;font-weight:600">📄 ទម្រង់ A4 · NGS-HUB</span><div style="display:flex;gap:8px"><button onclick="window.print()" style="background:#2563eb;color:#fff;border:0;padding:6px 14px;border-radius:8px;font-weight:600;cursor:pointer">🖨️ រក្សាទុក PDF / បោះពុម្ព</button><button onclick="closeTab()" style="background:#334155;color:#fff;border:0;padding:6px 12px;border-radius:8px;cursor:pointer">✕ បិទ</button></div></div><div class="a4-hd"><h1>'+esc(title)+'</h1>'+(stu?'<div class="a4-sub">'+esc(stu)+' · NGS-HUB</div>':'')+'</div>';
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;500;600;700;800&family=Moul&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css"><style>@page{size:A4 portrait;margin:15mm}*,*::before,*::after{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;padding:0;max-width:100%;overflow-x:hidden;background:#fff;color:#0f172a;font-family:"Kantumruy Pro","Noto Sans Khmer",system-ui,sans-serif;line-height:1.8;font-size:14.2px}@media screen{body{max-width:210mm;margin:0 auto;padding:18px 20px 32px}}.ntb{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0f172a;color:#f8fafc;padding:10px 16px;border-radius:12px;margin-bottom:16px;box-shadow:0 4px 12px rgba(15,23,42,.18)}.a4-hd{border-bottom:2.5px solid #1d4ed8;padding-bottom:10px;margin-bottom:16px;break-after:avoid;page-break-after:avoid}.a4-hd h1{font-family:"Moul","Kantumruy Pro","Noto Sans Khmer",serif;font-size:19px;color:#1e3a8a;margin:0;line-height:1.65;font-weight:400}.a4-sub{font-size:12px;color:#475569;margin-top:4px}.md{max-width:100%;overflow-wrap:break-word}.md p{margin:7px 0;orphans:3;widows:3}.md h1,.md h2{margin:16px 0 6px;color:#1e3a8a;font-size:16px;border-bottom:1.5px solid #dbeafe;padding-bottom:3px;break-after:avoid;page-break-after:avoid}.md h3,.md h4{margin:12px 0 4px;color:#0f172a;font-size:15px;break-after:avoid;page-break-after:avoid}.table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:10px 0;border-radius:8px}.md table{border-collapse:collapse;width:100%;margin:0;font-size:13.2px;break-inside:auto}.md thead{display:table-header-group}.md tfoot{display:table-footer-group}.md tr{break-inside:avoid;page-break-inside:avoid}.md th,.md td{border:1px solid #cbd5e1;padding:6px 10px;vertical-align:top;overflow-wrap:break-word}.md th{background:#eff6ff;color:#1e3a8a;font-weight:700}.md tbody tr:nth-child(even) td{background:#f8fafc}.md blockquote{margin:10px 0;padding:8px 14px;border-left:4px solid #2563eb;background:#eff6ff;border-radius:0 8px 8px 0;break-inside:auto;-webkit-box-decoration-break:clone;box-decoration-break:clone}.md ul,.md ol{padding-left:22px;margin:6px 0}.md li{margin:3px 0;orphans:3;widows:3}.md code{background:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:13px}.md hr{border:0;border-top:1px solid #e2e8f0;margin:12px 0}.chem{white-space:normal;overflow-wrap:break-word}.nowrap,.frac,.badge{white-space:nowrap}.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media screen and (max-width:820px){.grid-2,.grid-3{grid-template-columns:1fr}.katex{font-size:.94em}}.katex-display{overflow-x:auto;overflow-y:hidden;max-width:100%;text-align:left!important;-webkit-overflow-scrolling:touch;break-inside:avoid;page-break-inside:avoid}.katex-display>.katex{display:inline-block;text-align:left!important}.katex .khtex,.katex .mord.text{font-family:"Kantumruy Pro","Noto Sans Khmer",sans-serif!important;font-style:normal!important;font-weight:500}@media print{html,body{margin:0!important;padding:0!important;max-width:none!important;width:auto!important;background:#fff!important}.ntb,.tb,.no-print{display:none!important}.table-wrap{overflow:visible!important;border:none!important;border-radius:0!important;box-shadow:none!important;break-inside:auto!important;page-break-inside:auto!important}.example-card,.box,.grid-2,.grid-3,table,.md blockquote{break-inside:auto!important;page-break-inside:auto!important;-webkit-box-decoration-break:clone;box-decoration-break:clone}.grid-2{grid-template-columns:1fr 1fr!important}.grid-3{grid-template-columns:repeat(3,1fr)!important}.box-sm,.mini-card,.lesson-banner,.diagram-card,.cover-box{break-inside:avoid!important;page-break-inside:avoid!important}h1,h2,h3,h4,.sec-title,.sub-title,.box-header,.example-head,.a4-hd{break-after:avoid!important;page-break-after:avoid!important}.step-item,.math-row,.eq-box,.katex-display,tr,svg,figure{break-inside:avoid!important;page-break-inside:avoid!important}.katex-display{overflow:visible!important}img,svg{max-width:100%!important;height:auto!important}thead{display:table-header-group!important}tfoot{display:table-footer-group!important}p,li{orphans:3;widows:3}}</style></head><body>'+topBar+html+'<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"><\/script><script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"><\/script><script>window.closeTab=function(){try{window.close()}catch(e){}setTimeout(function(){if(window.closed)return;try{window.opener&&window.opener.focus()}catch(e){}var t=document.querySelector(".tb span,.ntb span");if(t){t.textContent="ចុច ✕ នៅខាងលើ ដើម្បីត្រឡប់ទៅកម្មវិធី";t.style.color="#fde68a"}},350)};var subSup='+subSup+';var plainTex='+plainTex+';var KOPT='+JSON.stringify(KOPT)+';var rm='+rm+';addEventListener("load",function(){try{document.querySelectorAll(".md table").forEach(function(tb){if(tb.parentElement&&tb.parentElement.classList.contains("table-wrap"))return;var d=document.createElement("div");d.className="table-wrap";tb.parentNode.insertBefore(d,tb);d.appendChild(tb)});rm(document.body)}catch(e){}var go=function(){setTimeout(function(){print()},450)};try{document.fonts.ready.then(go,go)}catch(e){go()}})<\/script></body></html>');
  w.document.close();
}
function formDoc(k,title,items){
  const sj=subj(k)||S[0],col=sj[4]||'#2563eb',kh=n=>String(n).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
  const pal={
    khm:['#dc2626','#991b1b','#fef2f2','#fecaca'],math:['#2563eb','#1e3a8a','#eff6ff','#bfdbfe'],
    phys:['#7c3aed','#4c1d95','#f5f3ff','#ddd6fe'],chem:['#0d9488','#115e59','#f0fdfa','#99f6e4'],
    bio:['#16a34a','#14532d','#f0fdf4','#bbf7d0'],earth:['#ea580c','#9a3412','#fff7ed','#fed7aa'],
    hist:['#9333ea','#581c87','#faf5ff','#e9d5ff'],geo:['#0284c7','#0c4a6e','#f0f9ff','#bae6fd'],
    civ:['#d97706','#78350f','#fffbeb','#fde68a']
  }[sj[0]]||[col,'#1e3a8a','#eff6ff','#bfdbfe'];
  const stu=[ME.profile?.name,CLS()].filter(Boolean).join(' · ');
  const css=`<style>
@page{size:A4 portrait;margin:15mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;padding:0;width:auto;max-width:none;background:#f8fafc;color:#0f172a;font-family:"Kantumruy Pro","Noto Sans Khmer",system-ui,sans-serif;font-size:13.8px;line-height:1.75;overflow-wrap:break-word}
@media screen{body{max-width:860px;margin:0 auto;padding:0 14px 30px}}
.tb{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#0f172ae6;backdrop-filter:blur(8px);color:#f8fafc;margin:0 -14px 16px;padding:10px 16px}
.tb span{font-size:12.5px;color:#cbd5e1}.tb button{font:inherit;font-size:13px;font-weight:700;border:0;border-radius:999px;padding:7px 16px;cursor:pointer;background:#2563eb;color:#fff}.tb button+button{background:#334155}
.fm{--c:${pal[0]};--cd:${pal[1]};--cbg:${pal[2]};--cbd:${pal[3]}}
.fm .hero{background:linear-gradient(135deg,#0f172a 0%,var(--cd) 52%,var(--c) 100%);color:#fff;border-radius:16px;padding:16px 20px;margin-bottom:14px;box-shadow:0 8px 24px -10px rgba(15,23,42,.35);break-inside:avoid;page-break-inside:avoid}
.fm .hero-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;font-weight:700;letter-spacing:.04em;opacity:.9}
.fm .hero h1{font-family:"Moul","Kantumruy Pro","Noto Sans Khmer",serif;font-weight:400;font-size:19px;line-height:1.65;margin:6px 0 4px;color:#fff}
.fm .hero-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.fm .pill{display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.26);border-radius:999px;padding:2px 11px;font-size:11.5px;font-weight:600;white-space:nowrap}
.fgrid{display:flex;flex-direction:column;gap:11px}
.fbox{position:relative;background:#fff;border:1.2px solid #dbe4f0;border-left:6px solid var(--c);border-radius:12px;padding:12px 15px 12px 16px;box-shadow:0 2px 8px rgba(15,23,42,.04);break-inside:auto;page-break-inside:auto;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.fbox.compact{break-inside:avoid;page-break-inside:avoid}
.fbox-h{display:flex;align-items:center;gap:9px;padding-bottom:7px;margin-bottom:8px;border-bottom:1.5px dashed #e2e8f0;break-after:avoid;page-break-after:avoid}
.fbox-n{flex:none;width:27px;height:27px;border-radius:50%;background:color-mix(in srgb,var(--c) 14%,#fff);border:2px solid var(--c);color:#0f172a;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center;line-height:1}
.fbox-t{font-size:14.8px;font-weight:800;color:var(--cd);margin:0;line-height:1.45}
.fbox .md{margin:0;font-size:13.6px;color:#1e293b}
.fbox .md p{margin:4px 0;orphans:3;widows:3}
.fbox .md ul,.fbox .md ol{margin:5px 0 2px;padding-left:20px}
.fbox .md li{margin:2.5px 0;orphans:3;widows:3}
.fbox .md li::marker{color:var(--c);font-weight:700}
.fbox .md .katex-display{background:var(--cbg);border:1px solid var(--cbd);border-radius:10px;padding:8px 12px;margin:7px 0;text-align:center!important;overflow-x:auto;overflow-y:hidden;max-width:100%;break-inside:avoid;page-break-inside:avoid}
.fbox .md .katex-display>.katex{display:inline-block;text-align:center!important}
.fbox .md table{border-collapse:collapse;width:100%;margin:7px 0;font-size:12.8px;break-inside:auto}
.fbox .md thead{display:table-header-group}
.fbox .md tr{break-inside:avoid;page-break-inside:avoid}
.fbox .md th,.fbox .md td{border:1px solid #cbd5e1;padding:5px 8px;overflow-wrap:break-word}
.fbox .md th{background:var(--cbg);color:var(--cd);font-weight:800}
.fbox .md blockquote{margin:7px 0;padding:7px 11px;border-left:3.5px solid #f59e0b;background:#fffbeb;border-radius:0 8px 8px 0;font-size:13px;color:#78350f;break-inside:auto;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.fbox .katex{font-size:1.03em}
.fbox .katex .khtex,.fbox .katex .mord.text{font-family:"Kantumruy Pro","Noto Sans Khmer",sans-serif!important;font-style:normal!important;font-weight:500}
.fm .ft{margin-top:16px;padding-top:8px;border-top:1px solid #cbd5e1;text-align:center;font-size:11.5px;color:#64748b;break-inside:avoid}
@media print{html,body{background:#fff!important;margin:0!important;padding:0!important;max-width:none!important}.tb,.no-print{display:none!important}.fgrid{gap:10px}.fbox{box-shadow:none!important;overflow:visible!important;break-inside:auto!important;page-break-inside:auto!important}.fbox.compact{break-inside:avoid!important;page-break-inside:avoid!important}.fbox .md .katex-display{overflow:visible!important}.table-wrap{overflow:visible!important;border:none!important;border-radius:0!important}p,li{orphans:3;widows:3}}
</style>`;
  const cleanTitle=String(title||'').replace(/\.(md|txt)$/i,'').trim();
  const cards=items.map(({t,b},i)=>{
    t=String(t||'').replace(/^💬\s*/,'').replace(/^[០-៩0-9]{1,2}\s*[.)៖:\-–—]+\s*/,'').trim();
    const nz=x=>String(x).replace(/[#*_`$\\>|\s]/g,''),ls=String(b||'').split('\n'),fi=ls.findIndex(x=>x.trim());
    if(fi>=0&&t&&nz(ls[fi])==nz(t))ls.splice(fi,1);
    const bodyTxt=ls.join('\n'),isShort=bodyTxt.length<560&&!/\|.*\|/.test(bodyTxt);
    const bodyHtml=md(bodyTxt);
    return `<section class="fbox${isShort?' compact':''}"><div class="fbox-h"><span class="fbox-n">${kh(i+1)}</span><h3 class="fbox-t">${esc(t)}</h3></div><div class="md">${bodyHtml}</div></section>`;
  }).join('');
  const tbar=`<div class="tb no-print"><span>📐 តារាងសង្ខេបរូបមន្ត A4 · ជ្រើស «Save as PDF» ក្នុងផ្ទាំងបោះពុម្ព</span><div><button onclick="window.print()">📄 រក្សាទុក PDF</button> <button onclick="closeTab()">✕ បិទ</button></div></div>`;
  const hero=`<header class="hero"><div class="hero-top"><span>📐 NGS-HUB · តារាងសង្ខេបរូបមន្ត</span></div><h1>${esc(cleanTitle||sj[1])}</h1><div class="hero-meta"><span class="pill">📚 ${esc(sj[1])}</span><span class="pill">✨ ${kh(items.length)} រូបមន្ត</span>${stu?`<span class="pill">👤 ${esc(stu)}</span>`:''}</div></header>`;
  return css+tbar+`<div class="fm">${hero}<div class="fgrid">${cards}</div><footer class="ft">📐 NGS-HUB · រៀបរៀងដោយ សារ៉ែន សិរីបុញ្ញវឌ្ឍក៍ · ${esc(sj[1])} · ${esc(cleanTitle)}</footer></div>`;
}
A.prf=()=>{const k=view,sel=fsel(k),items=fL(k).filter(x=>(x.src||'')==sel);if(!items.length)return toast('មិនទាន់មានរូបមន្តសម្រាប់បោះពុម្ពទេ');printDoc(subj(k)[1]+' · '+fName(k,sel),formDoc(k,fName(k,sel),items),null,true)};
A.prn=()=>{const n=sd(view).notes||'';if(!n.trim())return toast('មិនទាន់មានកំណត់ត្រា');printDoc(subj(view)[1]+' · កំណត់ត្រា',md(n))};
const TXT={};let LASTSRC=[];
// ---------- AUTO MULTI-LESSON .MD DETECTOR & MULTI-SELECT POPUP MODAL (ជ ១/២/៣ · ម ១/២/៣ · ជំពូក · មេរៀន) ----------
const MD_LCACHE={};
const stripInlineTex=s=>String(s||'')
  .replace(/\$\$([\s\S]+?)\$\$/g,(_,a)=>plainTex(a))
  .replace(/\$([^$\n]+?)\$/g,(_,a)=>plainTex(a))
  .replace(/\\\(([\s\S]+?)\\\)/g,(_,a)=>plainTex(a))
  .replace(/\\\[([\s\S]+?)\\\]/g,(_,a)=>plainTex(a));
function parseMdLessons(text){
  const raw=String(text||'');
  if(!raw.trim())return [];
  const lines=raw.split(/\r?\n/);
  let inCode=false,inMath=false,curChap='',curChapNum='';
  const rawLes=[],rawChap=[];
  const toNum=s=>String(s||'').replace(/[០-៩]/g,d=>String('០១២៣៤៥៦៧៨៩'.indexOf(d))).replace(/^0+(?=\d)/,'');
  const normKey=s=>String(s||'').toLowerCase().replace(/[\s•·▪▸\-–—:：៖.,!?()\[\]«»"'“”‘’]+/g,'');
  const cleanLine=l=>{
    let s=l.trim();
    const isHash=/^#{1,6}\s*/.test(s);
    const isBullet=/^[-*•·]\s+/.test(s)&&!/^\*\*/.test(s);
    s=stripInlineTex(s.replace(/^#{1,6}\s*/,'').replace(/^>\s*/,'').replace(/^[\s*_`~•·▪▸►📘📗📙📕📚📖📝🧪📐🔬⚛️🧬✨🔥⭐🎯]+/u,'').replace(/[\s*_`~]+$/,'').trim()).replace(/\s+/g,' ').trim();
    return {s,isHash,isBullet};
  };
  const RE_CHAP=/^(?:ជំពូក(?:\s*ទី)?|ជ(?=\s*[០-៩0-9]|\.\s*[០-៩0-9])\.?|chapter)\s*([០-៩0-9]+)(?:\s*[:：៖.\-–—•·]|\s|$)/i;
  const RE_LES=/^(?:មេរៀន(?:\s*ទី)?|ម(?=\s*[០-៩0-9]|\.\s*[០-៩0-9])\.?|lesson|unit)\s*([០-៩0-9]+)(?:\s*[:：៖.\-–—•·]|\s|$)/i;
  const RE_TOP=/^(?:ប្រធានបទ(?:\s*ទី)?|topic|pisa(?:\s*test)?)\s*(?:[០-៩0-9]+\s*)?[:：៖\-–—]\s*(.+)$/i;
  for(let i=0;i<lines.length;i++){
    const ln=lines[i],tr=ln.trim();
    if(/^```/.test(tr)){inCode=!inCode;continue}
    if(inCode)continue;
    if(tr==='$$'){inMath=!inMath;continue}
    if(inMath)continue;
    if(!tr)continue;
    const {s,isHash,isBullet}=cleanLine(ln);
    if(!s||isBullet)continue;
    if(!isHash&&s.length>130)continue;
    if(!isHash&&/^\S+\s*[០-៩0-9]+\s*[=<>+\-*/]/.test(s))continue;
    const cm=s.match(RE_CHAP);
    if(cm){
      const cNum=toNum(cm[1]);
      const rest=s.slice(cm[0].length).trim();
      const lmIn=rest.match(RE_LES);
      const chapLabel=lmIn?s.slice(0,cm[0].length).replace(/[:：៖.\-–—•·\s]+$/,'').trim():s;
      curChap=chapLabel;curChapNum=cNum;
      rawChap.push({line:i,title:s,chap:chapLabel,chapNum:cNum,num:cNum});
      if(lmIn)rawLes.push({line:i,title:rest,chap:chapLabel,chapNum:cNum,num:toNum(lmIn[1])});
      continue;
    }
    const lm=s.match(RE_LES);
    if(lm){rawLes.push({line:i,title:s,chap:curChap,chapNum:curChapNum,num:toNum(lm[1])});continue}
    if(isHash&&RE_TOP.test(s)){
      let startLn=i;
      if(i>0&&/^#\s+សំណួរស្រាវជ្រាវ/i.test(lines[i-1].trim()))startLn=i-1;
      rawLes.push({line:startLn,title:s,chap:'',chapNum:'top',num:'t_'+i});
    }
  }
  // Deduplicate repeated running page headers (e.g. "ជំពូកទី ១ — វិភាគគណិតវិទ្យា" repeated on every page)
  // while preferring the real body heading over a short 1-line Table of Contents entry.
  const dedupHits=(arr,keyFn)=>{
    const byKey=new Map(),order=[];
    for(let idx=0;idx<arr.length;idx++){
      const h=arr[idx],nextLn=idx+1<arr.length?arr[idx+1].line:lines.length;
      const spanLen=lines.slice(h.line+1,nextLn).join('\n').trim().length;
      const k=keyFn(h),tk=normKey(h.title);
      const prevIdx=byKey.has(k)?byKey.get(k):byKey.has('t:'+tk)?byKey.get('t:'+tk):-1;
      if(prevIdx>=0){
        const prev=order[prevIdx];
        if(prev._span<120&&spanLen>=120){
          order[prevIdx]={...h,_span:spanLen};
        }
        continue;
      }
      const pos=order.length;
      order.push({...h,_span:spanLen});
      byKey.set(k,pos);
      if(tk)byKey.set('t:'+tk,pos);
    }
    return order.sort((a,b)=>a.line-b.line);
  };
  const chapHits=dedupHits(rawChap,h=>'c:'+h.num);
  const lessonHits=dedupHits(rawLes,h=>'l:'+(h.chapNum||'')+'|'+h.num);
  const useLessons=lessonHits.length>=2;
  const picks=useLessons?lessonHits:(chapHits.length>=2?chapHits:[]);
  if(picks.length<2)return [];
  const multiChap=useLessons&&new Set(picks.map(p=>p.chapNum||p.chap).filter(Boolean)).size>1;
  // Map unique chapter starts to their chapter number so repeated headers of the SAME chapter never truncate a lesson
  const chapAtLine=new Map(chapHits.map(c=>[c.line,c.chapNum||normKey(c.chap)]));
  const pickLines=new Set(picks.map(p=>p.line));
  const out=[];
  for(let idx=0;idx<picks.length;idx++){
    const start=picks[idx].line;
    let end=idx+1<picks.length?picks[idx+1].line:lines.length;
    if(useLessons){
      const myChap=picks[idx].chapNum||normKey(picks[idx].chap);
      for(let j=start+1;j<end;j++){
        if(chapAtLine.has(j)&&!pickLines.has(j)&&chapAtLine.get(j)!==myChap){end=j;break}
      }
    }
    const body=lines.slice(start,end).join('\n').trim();
    if(!body)continue;
    const chapPrefix=picks[idx].chap&&useLessons&&!body.startsWith(picks[idx].chap)?picks[idx].chap+'\n\n':'';
    const fullText=(chapPrefix+body).trim();
    const label=(multiChap&&picks[idx].chap?(picks[idx].chap.slice(0,22)+' · '):'')+picks[idx].title;
    out.push({idx:out.length,title:label.slice(0,95),text:fullText,chars:fullText.length});
  }
  const uniqTitles=new Set(out.map(x=>normKey(x.title)).filter(Boolean));
  return out.length>=2&&uniqTitles.size>=2?out:[];
}
async function getFileLessons(k,fid){
  if(!fid||fid=='all'||fid=='notes')return [];
  const base=String(fid).split('::')[0];
  await readPending(k,base);
  let t=TXT[base];
  if(t==null){
    try{const r=await getDoc(txtRef(k,base));t=TXT[base]=r.exists()?(r.data().t||''):''}catch(e){t=''}
  }
  if(!t)return [];
  const cached=MD_LCACHE[base];
  const ls=(cached&&cached.len===t.length)?cached.ls:parseMdLessons(t);
  MD_LCACHE[base]={len:t.length,ls};
  // Auto-heal stale f.lc metadata from older uploads (e.g. duplicate chapter header previously saved as lc:2)
  try{
    const fObj=sd(k).files.find(x=>x.id==base);
    if(fObj){
      const want=ls.length>=2?ls.length:0,cur=fObj.lc||0;
      if(cur!==want){if(want>=2)fObj.lc=want;else delete fObj.lc;save(k)}
    }
  }catch(e){}
  return ls;
}
function sliceRelText(label,text,q,max=9000){
  const chunks=[];
  for(let i=0;i<text.length;i+=900)chunks.push({t:text.slice(i,i+900),i});
  const g=x=>{const a=x.replace(/\s+/g,'').toLowerCase(),m=new Set;for(let i=0;i<a.length-2;i++)m.add(a.slice(i,i+3));return m},qs=g(q||'');
  chunks.forEach(c=>{if(!qs.size){c.s=Math.random()-c.i/1e5;return}let n=0;g(c.t).forEach(x=>{if(qs.has(x))n++});c.s=n});
  chunks.sort((a,b)=>b.s-a.s);
  let o='';
  for(const c of chunks){if(o.length+c.t.length>max)break;o+='['+label+']\n'+c.t+'\n\n'}
  return o;
}
const splitSrcVal=v=>{
  const s=String(v||'all');
  if(!s.includes('::'))return [s,null];
  const [f,sub]=s.split('::');
  return [f,sub||null];
};
function parseSubIndices(sub,totalLen){
  if(sub==null||sub===''||sub==='all')return null;
  const arr=Array.isArray(sub)?sub:String(sub).split(',');
  const idxs=[...new Set(arr.map(x=>parseInt(x,10)).filter(n=>!isNaN(n)&&n>=0&&n<totalLen))].sort((a,b)=>a-b);
  if(!idxs.length||idxs.length>=totalLen)return null;
  return idxs;
}
function joinPickedLessons(ls,sub){
  const idxs=parseSubIndices(sub,ls.length);
  if(!idxs)return null;
  const picked=idxs.map(i=>ls[i]).filter(Boolean);
  if(!picked.length)return null;
  const title=picked.length==1?picked[0].title:picked.map(x=>x.title).join(' + ').slice(0,95);
  return {idxs,picked,title,text:picked.map(x=>x.text).join('\n\n')};
}
function openLessonModal(ls,initSub,fileName,onConfirm){
  let m=$('#lp-m');if(m)m.remove();
  const en=isEN();
  const initIdxs=parseSubIndices(initSub,ls.length);
  const picked=new Set(initIdxs?initIdxs:ls.map((_,i)=>i));
  m=document.createElement('div');m.id='lp-m';m.className='fixed inset-0 ovbg flex items-center justify-center p-3';m.style.zIndex='68';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-md max-h-[84vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div class="min-w-0">
        <h3 class="font-bold text-sm text-sky-300 truncate"><i class="fa-solid fa-book-open mr-1.5"></i>${en?`Choose lessons (${ls.length})`:`ជ្រើសមេរៀន (${ls.length} មេរៀន)`}</h3>
        ${fileName?`<p class="text-[11px] text-slate-400 truncate mt-0.5">${esc(fileName)}</p>`:''}
      </div>
      <button type="button" data-lpm="close" class="ib" aria-label="បិទ">✕</button>
    </div>
    <div class="flex items-center justify-between gap-2 px-4 py-2 border-b border-slate-700/40 text-xs">
      <span id="lpm-cnt" class="font-semibold text-slate-300"></span>
      <div class="flex items-center gap-3">
        <button type="button" data-lpm="all" class="text-sky-300 hover:underline font-semibold">${en?'Select all':'ជ្រើសទាំងអស់'}</button>
        <button type="button" data-lpm="clr" class="text-slate-400 hover:text-slate-200 hover:underline">${en?'Clear':'ដកទាំងអស់'}</button>
      </div>
    </div>
    <div class="flex-1 overflow-y-auto p-3 space-y-1.5">${ls.map((item,i)=>`<button type="button" data-lpm="tog" data-li="${i}" class="rchip !py-2.5 !px-3 w-full">
      <span data-lck class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[11px]">✓</span>
      <span class="text-xs font-semibold leading-snug break-words">${esc(stripInlineTex(item.title))}</span>
    </button>`).join('')}</div>
    <div class="p-3 border-t border-slate-700/50 flex items-center justify-end gap-2">
      <button type="button" data-lpm="close" class="btn btn-sec text-xs">${en?'Cancel':'បោះបង់'}</button>
      <button type="button" id="lpm-ok" data-lpm="ok" class="btn text-xs"><i class="fa-solid fa-check"></i>${en?'OK':'យល់ព្រម'}</button>
    </div>
  </div>`;
  const sync=()=>{
    m.querySelectorAll('[data-lpm="tog"]').forEach(btn=>{
      const i=+btn.dataset.li,on=picked.has(i);
      btn.classList.toggle('on',on);
      const ck=btn.querySelector('[data-lck]');
      if(ck)ck.className='w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[11px] '+(on?'bg-blue-600 text-white font-bold':'border border-slate-500/60 text-transparent');
    });
    const cnt=m.querySelector('#lpm-cnt');
    if(cnt)cnt.textContent=en?`Selected ${picked.size}/${ls.length}`:`បានជ្រើស ${picked.size}/${ls.length} មេរៀន`;
    const ok=m.querySelector('#lpm-ok');if(ok)ok.disabled=picked.size===0;
  };
  m.onclick=e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-lpm]');if(!b)return;
    const act=b.dataset.lpm;
    if(act=='close'){m.remove();return}
    if(act=='tog'){
      const i=+b.dataset.li;
      if(picked.has(i))picked.delete(i);else picked.add(i);
      sync();return;
    }
    if(act=='all'){ls.forEach((_,i)=>picked.add(i));sync();return}
    if(act=='clr'){picked.clear();sync();return}
    if(act=='ok'){
      if(!picked.size)return toast(en?'Pick at least 1 lesson':'សូមជ្រើសយ៉ាងតិច ១ មេរៀន');
      const arr=[...picked].sort((a,b)=>a-b);
      const val=arr.length>=ls.length?null:arr.join(',');
      m.remove();
      onConfirm(val);
    }
  };
  sync();
  document.body.appendChild(m);
}
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#lp-m'))$('#lp-m').remove()});

async function renderLessonPicker(k,fid,host,curSub,onPick,autoOpen=false){
  if(!host)return;
  const base=String(fid||'').split('::')[0];
  const reqId=String(Date.now())+Math.random();
  host.dataset.lpreq=reqId;
  if(!base||base=='all'||base=='notes'){
    host.innerHTML='';host.classList.add('hide');onPick(null,null);return;
  }
  const ls=await getFileLessons(k,base);
  if(host.dataset.lpreq!==reqId)return;
  if(ls.length<2){
    host.innerHTML='';host.classList.add('hide');onPick(null,null);return;
  }
  const en=isEN(),fObj=sd(k).files.find(x=>x.id==base);
  let cur=curSub==='all'?null:(parseSubIndices(curSub,ls.length)?.join(',')??(curSub==null?'0':null));
  const emit=()=>{
    const j=joinPickedLessons(ls,cur);
    onPick(cur,j?{title:j.title,count:j.picked.length}:null);
  };
  const drawChip=()=>{
    const idxs=parseSubIndices(cur,ls.length);
    let label='';
    if(!idxs)label=en?`All ${ls.length} lessons`:`គ្រប់មេរៀនទាំងអស់ (${ls.length})`;
    else if(idxs.length===1)label=ls[idxs[0]].title;
    else label=en?`${idxs.length}/${ls.length} lessons: ${idxs.map(i=>ls[i].title).join(', ')}`:`បានជ្រើស ${idxs.length}/${ls.length} មេរៀន៖ ${idxs.map(i=>ls[i].title).join(' + ')}`;
    host.classList.remove('hide');
    host.innerHTML=`<button type="button" data-lp-open="1" class="w-full glass-soft px-3 py-2 flex items-center justify-between gap-2 text-left border border-sky-400/35 hover:border-sky-400/60 transition">
      <span class="min-w-0 flex-1 text-xs font-semibold text-sky-400 truncate"><i class="fa-solid fa-book-open mr-1.5"></i>${esc(stripInlineTex(label))}</span>
      <span class="text-[11px] font-bold text-blue-400 bg-blue-500/15 border border-blue-400/25 px-2 py-0.5 rounded-full shrink-0">${en?'Select':'ជ្រើសមេរៀន'}</span>
    </button>`;
  };
  const openPop=()=>openLessonModal(ls,cur,fObj?.name||'',nextSub=>{
    cur=nextSub;
    drawChip();emit();
  });
  host.onclick=e=>{
    if(e.target.closest('[data-lp-open]'))openPop();
  };
  drawChip();emit();
  if(autoOpen)openPop();
}
// ---------- MULTI-SELECT LESSON SOURCE MODAL (#src-m) & TRIGGER (10/10 LIGHT/DARK) ----------
function parseMultiSrc(k,val){
  const files=sd(k).files.filter(rd),validIds=new Set(files.map(f=>f.id));
  const s=String(val||'all').trim();
  if(!s||s=='all'||!files.length)return {all:true,map:new Map()};
  const map=new Map();
  for(const part of s.split('|')){
    const [fid,sub]=splitSrcVal(part.trim());
    if(validIds.has(fid))map.set(fid,sub||null);
  }
  if(!map.size)return {all:true,map:new Map()};
  const allChecked=map.size===files.length&&[...map.values()].every(v=>v==null);
  return {all:allChecked,map};
}
function encodeMultiSrc(k,state){
  const files=sd(k).files.filter(rd);
  if(state.all||!files.length||!state.map.size)return 'all';
  const entries=[];
  for(const f of files){
    if(!state.map.has(f.id))continue;
    const sub=state.map.get(f.id);
    entries.push(sub!=null?(f.id+'::'+sub):f.id);
  }
  if(!entries.length)return 'all';
  if(entries.length===files.length&&entries.every(x=>!x.includes('::')))return 'all';
  return entries.join('|');
}
function summarizeMultiSrc(k,val){
  const en=isEN(),files=sd(k).files.filter(rd),st=parseMultiSrc(k,val);
  if(!files.length)return {title:en?'No readable files yet':'មិនទាន់មានឯកសារទេ',sub:'',count:0,all:true,singleId:null,singleSub:null,items:[],autoTopic:''};
  if(st.all)return {title:en?`All files (${files.length})`:`ឯកសារទាំងអស់ (${files.length})`,sub:'',count:files.length,all:true,singleId:null,singleSub:null,items:[],autoTopic:''};
  const picked=files.filter(f=>st.map.has(f.id));
  const items=picked.map(f=>{
    const sub=st.map.get(f.id),cleanNm=f.name.replace(/\.(md|txt)$/i,'');
    const cached=MD_LCACHE[f.id]?.ls||[];
    const j=sub!=null&&cached.length>=2?joinPickedLessons(cached,sub):null;
    return {id:f.id,name:f.name,cleanNm,sub,lesTitle:j?j.title:''};
  });
  if(items.length===1){
    const it=items[0];
    return {
      title:it.name,
      sub:it.lesTitle?('📖 '+it.lesTitle):'',
      count:1,all:false,singleId:it.id,singleSub:it.sub,items,
      autoTopic:it.lesTitle||it.cleanNm
    };
  }
  return {
    title:en?`${items.length}/${files.length} files selected`:`បានជ្រើស ${items.length}/${files.length} ឯកសារ`,
    sub:items.map(x=>x.cleanNm+(x.lesTitle?' ('+x.lesTitle.slice(0,18)+')':'')).join(' · '),
    count:items.length,all:false,singleId:null,singleSub:null,items,
    autoTopic:items.slice(0,2).map(x=>x.cleanNm).join(' + ').slice(0,55)
  };
}
async function openMultiSrcModal(k,curVal,onConfirm){
  const files=sd(k).files.filter(rd);
  const en=isEN();
  if(!files.length)return toast(en?'Upload .md or .txt files in the Files tab first':'សូមផ្ទុកឡើងឯកសារ .md ឬ .txt ក្នុងផ្ទាំង «ឯកសារ» ជាមុនសិន');
  let m=$('#src-m');if(m)m.remove();
  const init=parseMultiSrc(k,curVal);
  const selMap=new Map();
  if(init.all)files.forEach(f=>selMap.set(f.id,null));
  else init.map.forEach((sub,fid)=>selMap.set(fid,sub));

  const lessonMap={};
  const tagEn={មេរៀន:'Lessons',កិច្ចការផ្ទះ:'Homework',វិញ្ញាសា:'Past Exams',រូបមន្ត:'Formulas',_other:'Other'};
  const knownTags=new Set(ftsOf(k).map(x=>x[0]));
  const groups=ftsOf(k).map(([t,lbl])=>({tag:t,lbl:en?(tagEn[t]||lbl):lbl,fs:files.filter(f=>f.tag==t)})).filter(g=>g.fs.length);
  const otherFs=files.filter(f=>!knownTags.has(f.tag));
  if(otherFs.length)groups.push({tag:'_other',lbl:en?'Other':'ផ្សេងៗ',fs:otherFs});
  let qFlt='',gFlt='ALL';

  m=document.createElement('div');m.id='src-m';m.className='fixed inset-0 ovbg flex items-center justify-center p-3';m.style.zIndex='66';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-md max-h-[86vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div class="min-w-0">
        <h3 class="font-bold text-sm text-sky-300"><i class="fa-solid fa-layer-group mr-1.5"></i>${en?'Choose Lesson Sources':'ជ្រើសប្រភពមេរៀន'}</h3>
        <p id="sm-sub" class="text-[11px] text-slate-400 mt-0.5">${en?'Select 1 or multiple files':'ជ្រើស ១ ឬច្រើនឯកសារក្នុងពេលតែមួយ'}</p>
      </div>
      <button type="button" data-sm="close" class="ib" aria-label="${en?'Close':'បិទ'}">✕</button>
    </div>
    ${files.length>=4?`<div class="px-3.5 pt-2.5"><input id="sm-q" class="inp !py-1.5 !text-xs" placeholder="${en?'Search files…':'ស្វែងរកឯកសារ…'}" autocomplete="off"></div>`:''}
    ${groups.length>1?`<div id="sm-tabs" class="px-3.5 pt-2 flex items-center gap-1.5 flex-wrap"></div>`:''}
    <div class="flex items-center justify-between gap-2 px-4 py-2 border-b border-slate-700/40 text-xs">
      <span id="sm-cnt" class="font-semibold text-slate-300"></span>
      <div class="flex items-center gap-3">
        <button type="button" data-sm="all" class="text-sky-300 hover:underline font-semibold">${en?'Select all':'ជ្រើសទាំងអស់'}</button>
        <button type="button" data-sm="clr" class="text-slate-400 hover:text-slate-200 hover:underline">${en?'Clear':'ដកទាំងអស់'}</button>
      </div>
    </div>
    <div id="sm-list" class="flex-1 overflow-y-auto p-3 space-y-2.5"></div>
    <div class="p-3 border-t border-slate-700/50 flex items-center justify-end gap-2">
      <button type="button" data-sm="close" class="btn btn-sec text-xs">${en?'Cancel':'បោះបង់'}</button>
      <button type="button" id="sm-ok" data-sm="ok" class="btn text-xs"><i class="fa-solid fa-check"></i>${en?'OK':'យល់ព្រម'}</button>
    </div>
  </div>`;

  const paint=()=>{
    const list=m.querySelector('#sm-list'),stTop=list?list.scrollTop:0,qf=qFlt.trim().toLowerCase();
    const tabsEl=m.querySelector('#sm-tabs');
    if(tabsEl){
      tabsEl.innerHTML=`<button type="button" data-sm="tab" data-sv="ALL" class="seg !py-1 !px-2.5 !text-[11px] ${gFlt=='ALL'?'on':''}">${en?'All':'ទាំងអស់'} (${files.length})</button>`+groups.map(g=>{
        const sc=g.fs.filter(f=>selMap.has(f.id)).length;
        return `<button type="button" data-sm="tab" data-sv="${esc(g.tag)}" class="seg !py-1 !px-2.5 !text-[11px] ${gFlt==g.tag?'on':''}">${esc(g.lbl)} (${sc}/${g.fs.length})</button>`;
      }).join('');
    }
    let anyMulti=false;
    const visGroups=groups
      .map((g,gi)=>({...g,gi,fs:qf?g.fs.filter(f=>f.name.toLowerCase().includes(qf)):g.fs}))
      .filter(g=>(gFlt=='ALL'||g.tag==gFlt)&&g.fs.length);
    list.innerHTML=visGroups.length?visGroups.map(g=>{
      const gAll=g.fs.every(f=>selMap.has(f.id));
      return `<div>
        <div class="flex items-center justify-between gap-2 px-1 mb-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400"><span>${esc(g.lbl)}</span> <span>(${g.fs.length})</span></p>
          ${g.fs.length>1?`<button type="button" data-sm="grp" data-sv="${g.gi}" class="text-[11px] text-sky-300 hover:underline font-semibold">${gAll?(en?'Unselect group':'ដកក្រុមនេះ'):(en?'Select group':'ជ្រើសក្រុមនេះ')}</button>`:''}
        </div>
        <div class="space-y-1.5">${g.fs.map(f=>{
          const on=selMap.has(f.id),sub=selMap.get(f.id),loadedLs=lessonMap[f.id]??MD_LCACHE[f.id]?.ls,ls=loadedLs||[];
          const hasMulti=loadedLs?loadedLs.length>=2:(f.lc>=2);
          if(hasMulti)anyMulti=true;
          const subIdxs=sub!=null&&ls.length>=2?parseSubIndices(sub,ls.length):null;
          const subLbl=subIdxs?(subIdxs.length+'/'+ls.length):(en?'Lessons':'មេរៀន');
          return `<div class="flex items-center gap-1.5">
            <button type="button" data-sm="tog" data-sv="${f.id}" class="rchip !py-2 !px-2.5 flex-1 min-w-0${on?' on':''}">
              <span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[11px] ${on?'bg-blue-600 text-white font-bold':'border border-slate-500/60 text-transparent'}">✓</span>
              <span class="min-w-0 flex-1">
                <span class="block text-xs font-semibold leading-snug break-words">${esc(f.name)}</span>
                ${on&&subIdxs?`<span class="block text-[10.5px] text-sky-400 mt-0.5 truncate">📖 ${esc(subIdxs.map(i=>ls[i]?.title||'').filter(Boolean).join(' + '))}</span>`:''}
              </span>
            </button>
            ${on&&hasMulti?`<button type="button" data-sm="sub" data-sv="${f.id}" class="seg !py-2 !px-2.5 !text-[11px] shrink-0${subIdxs?' on':''}" title="${en?'Pick specific lessons inside this file':'ជ្រើសមេរៀនជាក់លាក់ក្នុងឯកសារនេះ'}">📖 ${esc(subLbl)}</button>`:''}
          </div>`;
        }).join('')}</div>
      </div>`;
    }).join(''):`<p class="text-xs text-slate-400 text-center py-6">${en?'No matching files':'មិនមានឯកសារត្រូវគ្នាទេ'}</p>`;
    list.scrollTop=stTop;
    const subEl=m.querySelector('#sm-sub');
    if(subEl)subEl.textContent=anyMulti?(en?'Pick 1 or multiple files — tap 📖 for specific lessons':'ជ្រើស ១ ឬច្រើនឯកសារ — ចុច 📖 ដើម្បីរើសមេរៀនក្នុងឯកសារ'):(en?'Select 1 or multiple files':'ជ្រើស ១ ឬច្រើនឯកសារក្នុងពេលតែមួយ');
    const cnt=m.querySelector('#sm-cnt');
    if(cnt){
      const allFull=selMap.size===files.length&&[...selMap.values()].every(v=>v==null);
      cnt.textContent=allFull?(en?`All ${files.length} files`:`ឯកសារទាំងអស់ (${files.length})`):(en?`Selected ${selMap.size}/${files.length}`:`បានជ្រើស ${selMap.size}/${files.length} ឯកសារ`);
    }
    const ok=m.querySelector('#sm-ok');if(ok)ok.disabled=selMap.size===0;
  };

  const qInp=m.querySelector('#sm-q');
  if(qInp)qInp.oninput=e=>{qFlt=e.target.value;paint()};

  m.onclick=async e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-sm]');if(!b)return;
    const act=b.dataset.sm,v=b.dataset.sv;
    if(act=='close'){m.remove();return}
    if(act=='tab'){gFlt=v||'ALL';paint();return}
    if(act=='tog'){
      if(selMap.has(v))selMap.delete(v);
      else{
        selMap.set(v,null);
        if(!lessonMap[v])getFileLessons(k,v).then(ls=>{lessonMap[v]=ls;if($('#src-m'))paint()});
      }
      paint();return;
    }
    if(act=='grp'){
      const g=groups[+v];if(!g)return;
      const gAll=g.fs.every(f=>selMap.has(f.id));
      g.fs.forEach(f=>{
        if(gAll)selMap.delete(f.id);
        else{
          if(!selMap.has(f.id))selMap.set(f.id,null);
          if(!lessonMap[f.id])getFileLessons(k,f.id).then(ls=>{lessonMap[f.id]=ls;if($('#src-m'))paint()});
        }
      });
      paint();return;
    }
    if(act=='sub'){
      const fObj=files.find(x=>x.id==v);
      const ls=lessonMap[v]||await getFileLessons(k,v);
      lessonMap[v]=ls;
      if(ls.length<2)return toast(en?'This file has only 1 lesson':'ឯកសារនេះមានតែ ១ មេរៀនទេ');
      openLessonModal(ls,selMap.get(v),fObj?.name||'',nextSub=>{
        selMap.set(v,nextSub);
        if($('#src-m'))paint();
      });
      return;
    }
    if(act=='all'){files.forEach(f=>selMap.set(f.id,null));paint();return}
    if(act=='clr'){selMap.clear();paint();return}
    if(act=='ok'){
      if(!selMap.size)return toast(en?'Select at least 1 file':'សូមជ្រើសយ៉ាងតិច ១ ឯកសារ');
      const allFull=selMap.size===files.length&&[...selMap.values()].every(v=>v==null);
      const encoded=encodeMultiSrc(k,{all:allFull,map:selMap});
      m.remove();
      onConfirm(encoded);
    }
  };
  paint();
  document.body.appendChild(m);
  Promise.all(files.filter(f=>selMap.has(f.id)).map(async f=>{lessonMap[f.id]=await getFileLessons(k,f.id)})).then(()=>{if($('#src-m'))paint()});
}
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#src-m')&&!$('#lp-m'))$('#src-m').remove()});

function mountMultiSrcPicker(k,host,lpHost,initVal,onChange){
  if(!host)return {getVal:()=>'all',getTopic:()=>''};
  let curVal=String(initVal||'all');
  let singleLes=null;

  const syncLp=(ao=false)=>{
    if(!lpHost)return;
    const sum=summarizeMultiSrc(k,curVal);
    if(sum.singleId){
      const passSub=sum.singleSub==null?'all':sum.singleSub;
      renderLessonPicker(k,sum.singleId,lpHost,passSub,(s,ls)=>{
        singleLes=ls;
        const next=s!=null?(sum.singleId+'::'+s):sum.singleId;
        if(next!==curVal){
          curVal=next;
          drawBtn();
          if(onChange)onChange(curVal,getTopic());
        }
      },ao);
    }else{
      singleLes=null;
      lpHost.innerHTML='';lpHost.classList.add('hide');
    }
  };
  const getTopic=()=>{
    if(singleLes?.title)return singleLes.title;
    return summarizeMultiSrc(k,curVal).autoTopic||'';
  };
  const drawBtn=()=>{
    const sum=summarizeMultiSrc(k,curVal);
    const ic=sum.all?'📚':sum.count===1?'📄':'📚';
    const chipsHtml=(!sum.all&&sum.items.length>1)?`<div class="flex flex-wrap gap-1.5 mt-1.5">${sum.items.map(it=>`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-400/30 max-w-full"><span class="truncate max-w-[11rem]">${esc(it.cleanNm)}${it.lesTitle?' · '+esc(it.lesTitle.slice(0,16)):''}</span><button type="button" data-ms-rm="${it.id}" class="opacity-70 hover:opacity-100 leading-none px-0.5" aria-label="ដកចេញ">✕</button></span>`).join('')}</div>`:'';
    host.innerHTML=`<button type="button" data-ms-open="1" class="inp flex items-center justify-between gap-2 text-left cursor-pointer hover:border-blue-400/60 transition" style="min-height:42px">
      <span class="min-w-0 flex-1">
        <span class="block text-sm font-medium truncate">${ic} ${esc(sum.title)}</span>
        ${sum.count===1&&sum.sub?`<span class="block text-[11px] text-sky-400 truncate mt-0.5">${esc(sum.sub)}</span>`:''}
      </span>
      <span class="flex items-center gap-1.5 shrink-0">
        ${!sum.all&&sum.count>1?`<span class="px-1.5 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-500/20 text-blue-400">${sum.count}</span>`:''}
        <i class="fa-solid fa-chevron-down text-xs text-slate-400"></i>
      </span>
    </button>${chipsHtml}`;
  };
  host.onclick=e=>{
    const rmBtn=e.target.closest('[data-ms-rm]');
    if(rmBtn){
      const rmId=rmBtn.dataset.msRm,st=parseMultiSrc(k,curVal);
      st.map.delete(rmId);
      curVal=st.map.size?encodeMultiSrc(k,{all:false,map:st.map}):'all';
      drawBtn();syncLp(false);
      if(onChange)onChange(curVal,getTopic());
      return;
    }
    if(!e.target.closest('[data-ms-open]'))return;
    openMultiSrcModal(k,curVal,nextVal=>{
      curVal=nextVal;
      drawBtn();
      syncLp(false);
      if(onChange)onChange(curVal,getTopic());
    });
  };
  drawBtn();
  syncLp(false);
  return {getVal:()=>curVal,getTopic};
}
async function getRel(k,q,max=8000,tag='',only=''){
  await readPending(k,only);
  const d=sd(k),docs=[];
  if(!only&&d.notes.trim())docs.push(['កំណត់ត្រា',d.notes.slice(0,6000)]);
  for(const f of d.files.filter(f=>rd(f)&&(!tag||f.tag==tag)&&(!only||f.id==only)).slice(-25)){try{let t=TXT[f.id];if(t==null){const r=await getDoc(txtRef(k,f.id));t=TXT[f.id]=r.exists()?r.data().t:''}if(t)docs.push([f.tag+': '+f.name,t])}catch(e){}}
  const ALL=[];docs.forEach(([n,t])=>{t.split(/(?=--- ទំព័រ \d+ ---)/).forEach(sg=>{const pg=+((sg.match(/^--- ទំព័រ (\d+) ---/)||[])[1]||0);for(let i=0;i<sg.length;i+=900)ALL.push({n,pg,t:sg.slice(i,i+900),i})})});
  const qn=(q||'').replace(/[០-៩]/g,d=>'០១២៣៤៥៦៧៨៩'.indexOf(d)),pm=qn.match(/(?:ទំព័រ|pages?)\s*(\d+)\s*(?:[-–—~]|ដល់|to)\s*(\d+)/i)||qn.match(/(?:ទំព័រ|page)\s*(\d+)()/i);
  let ch=ALL;if(pm){const a=+pm[1],b=+(pm[2]||pm[1]),inr=ALL.filter(c=>c.pg>=a&&c.pg<=b);if(inr.length)ch=inr}
  const g=x=>{const a=x.replace(/\s+/g,'').toLowerCase(),m=new Set;for(let i=0;i<a.length-2;i++)m.add(a.slice(i,i+3));return m},qs=g(q||'');
  ch.forEach(c=>{if(!qs.size){c.s=Math.random()-c.i/1e5;return}let n=0;g(c.t).forEach(x=>{if(qs.has(x))n++});c.s=n});
  ch.sort((a,b)=>b.s-a.s);let o='';const used=new Set;
  for(const c of ch){if(o.length+c.t.length>max)break;o+='['+c.n+(c.pg?' · ទំព័រ '+c.pg:'')+']\n'+c.t+'\n\n';used.add(c.n)}
  LASTSRC=[...used];return o;
}
async function getSrc(k,v,q){
  LASTSRC=[];
  if(!v)return'';if(v=='notes')return sd(k).notes;
  const vs=String(v);
  if(vs.includes('|')){
    const parts=vs.split('|').map(x=>x.trim()).filter(Boolean);
    const docs=[],used=[];
    for(const part of parts){
      const [fid,sub]=splitSrcVal(part);
      const f=sd(k).files.find(x=>x.id==fid);if(!f)continue;
      if(sub!=null){
        const ls=await getFileLessons(k,fid),joined=joinPickedLessons(ls,sub);
        if(joined){
          const label=f.tag+': '+f.name+' — '+joined.title;
          docs.push([label,joined.text]);used.push(label);continue;
        }
      }
      await readPending(k,fid);
      let t=TXT[fid];
      if(t==null){try{const r=await getDoc(txtRef(k,fid));t=TXT[fid]=r.exists()?(r.data().t||''):''}catch(e){t=''}}
      if(t){const label=f.tag+': '+f.name;docs.push([label,t]);used.push(label)}
    }
    LASTSRC=used;
    if(!docs.length)return '';
    const max=9000,per=Math.max(1200,Math.floor(max/docs.length));
    let out='';
    for(const [label,text] of docs){
      out+=text.length<=per?('['+label+']\n'+text+'\n\n'):sliceRelText(label,text,q,per);
    }
    return out.slice(0,max+1500);
  }
  if(vs.includes('::')){
    const [fid,sub]=vs.split('::');
    const f=sd(k).files.find(x=>x.id==fid);
    const ls=await getFileLessons(k,fid),joined=joinPickedLessons(ls,sub);
    if(joined){
      const label=(f?f.tag+': '+f.name+' — ':'')+joined.title;
      LASTSRC=[label];
      if(joined.text.length<=9000)return '['+label+']\n'+joined.text;
      return sliceRelText(label,joined.text,q,9000);
    }
    v=fid;
  }
  if(v&&v!='all'&&v!='notes'){const f=sd(k).files.find(x=>x.id==v);if(f)LASTSRC=[f.tag+': '+f.name]}
  if(v=='all')return getRel(k,q,9000);
  if(v=='all-old'){const d=sd(k);let o=d.notes.trim()?'[កំណត់ត្រា]\n'+d.notes.slice(0,3000)+'\n\n':'';for(const f of d.files.filter(f=>f.n).slice(-6)){try{const r=await getDoc(txtRef(k,f.id));if(r.exists())o+=`[${f.tag}: ${f.name}]\n`+r.data().t.slice(0,3500)+'\n\n'}catch(e){}}return o}
  return getRel(k,q,9000,'',v);
}

// Distinguish a real lesson-topic filter (e.g. "កាំជ្រួច", "អេឡិចត្រូលីត") from a worksheet title/label (e.g. "QCM + 🍕", "ត្រៀម Dy Rithy")
function topicMatchesSrc(fullText,q){
  const raw=String(q||'').trim();
  if(!raw||!fullText)return false;
  const cleaned=raw
    .replace(/\b(?:qcm|mcq|tf|fill|match|quiz|test|exam|sheet|worksheet|pisa|bacii|all)\b/gi,'')
    .replace(/(?:សំណួរ|លំហាត់|តេស្ត|សន្លឹក|ត្រៀម|រំលឹក|ហាត់|ចម្លើយ)/g,'')
    .replace(/[^\w\u1780-\u17FF]+/g,' ').trim();
  const toks=cleaned.split(/\s+/).map(w=>w.toLowerCase()).filter(w=>w.length>=3);
  if(!toks.length)return false;
  const low=String(fullText).toLowerCase();
  return toks.some(t=>low.includes(t));
}
// Load the COMPLETE selected source text (all chapters, lessons & PISA sections — NEVER truncated to 9k by a worksheet title like "QCM + 🍕"!)
async function getFullSrcText(k,v,q=''){
  LASTSRC=[];
  if(!v)return '';
  if(v=='notes')return String(sd(k).notes||'').trim();
  const vs=String(v);
  const loadFid=async fid=>{
    await readPending(k,fid);
    let t=TXT[fid];
    if(t==null){try{const r=await getDoc(txtRef(k,fid));t=TXT[fid]=r.exists()?(r.data().t||''):''}catch(e){t=''}}
    return String(t||'').trim();
  };
  const parts=[];
  if(vs=='all'){
    const d=sd(k);
    if(d.notes?.trim())parts.push('[កំណត់ត្រា]\n'+d.notes.trim().slice(0,8000));
    const fs=d.files.filter(f=>rd(f)).slice(-20);
    for(const f of fs){
      const t=await loadFid(f.id);
      if(t){parts.push(`[${f.tag}: ${f.name}]\n`+t);LASTSRC.push(f.tag+': '+f.name)}
    }
  }else if(vs.includes('|')){
    for(const item of vs.split('|').map(x=>x.trim()).filter(Boolean)){
      const [fid,sub]=splitSrcVal(item);
      const f=sd(k).files.find(x=>x.id==fid);if(!f)continue;
      if(sub!=null){
        const ls=await getFileLessons(k,fid),joined=joinPickedLessons(ls,sub);
        if(joined?.text){const lbl=f.tag+': '+f.name+' — '+joined.title;parts.push(`[${lbl}]\n`+joined.text);LASTSRC.push(lbl);continue}
      }
      const t=await loadFid(fid);
      if(t){parts.push(`[${f.tag}: ${f.name}]\n`+t);LASTSRC.push(f.tag+': '+f.name)}
    }
  }else if(vs.includes('::')){
    const [fid,sub]=vs.split('::');
    const f=sd(k).files.find(x=>x.id==fid);
    const ls=await getFileLessons(k,fid),joined=joinPickedLessons(ls,sub);
    if(joined?.text){const lbl=(f?f.tag+': '+f.name+' — ':'')+joined.title;LASTSRC=[lbl];parts.push(`[${lbl}]\n`+joined.text)}
    else{const t=await loadFid(fid);if(t){if(f)LASTSRC=[f.tag+': '+f.name];parts.push(t)}}
  }else{
    const f=sd(k).files.find(x=>x.id==vs);
    const t=await loadFid(vs);
    if(t){if(f)LASTSRC=[f.tag+': '+f.name];parts.push(`[${f?f.tag+': '+f.name:'ឯកសារ'}]\n`+t)}
  }
  const full=parts.join('\n\n').slice(0,120000);
  // Only filter by topic if q actually matches keywords inside the file AND the file is long (>12k); otherwise return 100% of the file!
  if(full.length>12000&&topicMatchesSrc(full,q)){
    const blocks=partitionSrcText(full,Math.min(12,Math.ceil(full.length/3200)),4500);
    const qlow=String(q||'').toLowerCase().replace(/[^\w\u1780-\u17FF]+/g,' ').trim().split(/\s+/).filter(w=>w.length>=3);
    const hits=blocks.filter(b=>{const bl=b.toLowerCase();return qlow.some(w=>bl.includes(w))});
    const joined=hits.join('\n\n');
    if(joined.length>=1600)return joined.slice(0,36000);
  }
  return full;
}
// Partition full source text into non-overlapping contiguous sections so EVERY parallel batch covers a DIFFERENT part of the file!
function partitionSrcText(text,nParts=3,maxChunk=7800){
  text=String(text||'').trim();
  if(!text)return [];
  let blocks=text.split(/\n(?=#{1,3}\s+|--- ទំព័រ \d+ ---|\[(?:មេរៀន|កិច្ចការផ្ទះ|វិញ្ញាសា|រូបមន្ត|កំណត់ត្រា))/).map(s=>s.trim()).filter(Boolean);
  if(blocks.length<=1)blocks=text.split(/\n\n+/).map(s=>s.trim()).filter(Boolean);
  const units=[];
  for(const b of blocks){
    if(b.length<=maxChunk){units.push(b);continue}
    for(const p of b.split(/\n\n+/)){
      const s=p.trim();if(!s)continue;
      if(s.length<=maxChunk)units.push(s);
      else for(let i=0;i<s.length;i+=maxChunk)units.push(s.slice(i,i+maxChunk));
    }
  }
  const target=Math.min(units.length,Math.max(1,nParts,Math.ceil(text.length/maxChunk)));
  if(text.length<2200||units.length<=1)return [text.slice(0,maxChunk)];
  const ideal=text.length/target;
  const chunks=[];let cur=[],curLen=0;
  for(let idx=0;idx<units.length;idx++){
    const u=units[idx],remU=units.length-idx,remC=target-chunks.length;
    if(cur.length&&(curLen+u.length>maxChunk||(curLen>=ideal*0.82&&remC>1))&&remU>=remC){
      chunks.push(cur.join('\n\n'));cur=[];curLen=0;
    }
    cur.push(u);curLen+=u.length+2;
  }
  if(cur.length)chunks.push(cur.join('\n\n'));
  return chunks.length?chunks:[text.slice(0,maxChunk)];
}
const QUIZ_ANGLES=[
  'STYLE MIX FOR THIS BATCH: Blend (1) real-world / PISA applied scenarios from the excerpt, (2) "Why / cause-and-effect" reasoning questions, (3) concrete example/reaction classification, and (4) at most 2 concise definition questions.',
  'STYLE MIX FOR THIS BATCH: Blend (1) short applied mini-calculation / formula-application questions using numbers or relationships from the excerpt, (2) "Which statement is INCORRECT / EXCEPT" conceptual trap questions, (3) condition & comparison questions, and (4) real-world application.',
  'STYLE MIX FOR THIS BATCH: Blend (1) real-world / experimental / PISA situational questions (everyday phenomena, medicine, fireworks, industry, lab reactions in the excerpt), (2) predicting what happens when a variable/condition changes, and (3) identifying the correct chemical/physical mechanism.',
  'STYLE MIX FOR THIS BATCH: Blend (1) tricky BacII diagnostic comparisons between two related concepts, (2) identifying specific examples/substances/formulas in context, and (3) multi-step reasoning — NEVER repeat simple recall questions.'
];
const mkSrcBatcher=(fullText,totalItems,perMax=15)=>{
  const estBatches=Math.max(1,Math.ceil(totalItems/Math.max(4,perMax)));
  const chunks=partitionSrcText(fullText,Math.min(8,estBatches),7800);
  return {
    chunks,
    pick(rot){
      if(!chunks.length)return '';
      return chunks[rot%chunks.length];
    },
    angle(rot){
      const pass=Math.floor(rot/Math.max(1,chunks.length));
      return QUIZ_ANGLES[pass%QUIZ_ANGLES.length];
    }
  };
};

// Models often write chemistry like \mathrm{ZnCl_2_{(aq)}} (a double subscript that KaTeX refuses and shows as red source code), use \ce{} (not installed),
// or stop in the middle of a formula when the answer hits the token limit. These repairs make the maths render instead of showing code.
const MQRE='\\$\\$[\\s\\S]+?\\$\\$|\\$[^$\\n]+?\\$|\\\\\\([\\s\\S]+?\\\\\\)|\\\\\\[[\\s\\S]+?\\\\\\]';
// The AI often forgets the $…$ around a formula and writes Fe^{2+}, H_{2}O_{2}, E^{\circ}_{cell}, g mol^{-1} or \rightarrow as plain text. Wrap such runs so they render as maths.
const SCR=String.raw`[_^]\{(?:[^{}]|\{[^{}]*\})*\}`,BR=String.raw`\{(?:[^{}]|\{[^{}]*\})*\}`;
const BARE=new RegExp(String.raw`(?<![A-Za-z0-9\\$_^{}])(?:(?:\d*[A-Z][a-z]?|\d+(?=[_^]\{)|[a-z]{1,4}(?=[_^]\{)|[(\[])(?:${SCR})*(?:(?:[A-Z][a-z]?|[()\[\]])(?:${SCR})*)*|\\(?:d?frac\s*${BR}\s*${BR}|sqrt\s*${BR}|(?:rightleftharpoons|longrightarrow|leftrightarrow|rightarrow|Rightarrow|Delta|times|cdot|circ|pm|approx|leq|geq|neq|mu|lambda|alpha|beta|gamma|omega|Omega|theta|pi|sigma|infty)(?![A-Za-z])))`,'g');
function wrapBare(s){
  if(!/[_^]\{|\\[a-zA-Z]/.test(s)||/\$|\\[(\[]/.test(s))return s;
  const cnt=(t,c)=>t.split(c).length-1;
  return s.replace(BARE,m=>{
    if(m[0]=='\\')return '$'+m+'$';
    let pre='',post='';
    for(let g=0;g<6;g++){ // a bracket that opens or closes outside the run belongs to the sentence, not to the formula
      if(m.endsWith(')')&&cnt(m,'(')<cnt(m,')')){post=')'+post;m=m.slice(0,-1)}
      else if(m.endsWith(']')&&cnt(m,'[')<cnt(m,']')){post=']'+post;m=m.slice(0,-1)}
      else if(m[0]=='('&&cnt(m,'(')>cnt(m,')')){pre+='(';m=m.slice(1)}
      else if(m[0]=='['&&cnt(m,'[')>cnt(m,']')){pre+='[';m=m.slice(1)}
      else break;
    }
    if(!/[_^]\{/.test(m))return pre+m+post;
    const core=m.replace(new RegExp(SCR,'g'),'').replace(/^\d+/,''),t0=m.replace(/^\d+/,''),ups=(core.match(/[A-Z]/g)||[]).length;
    const chem=ups>=2?/^(?:[A-Z][a-z]?|[()\[\]])+$/.test(core):/^[A-Z][a-z]?\^\{\d*[+\-]+\}(?:_\{[^{}]*\})?$/.test(t0)||/^(?:H|O|N|F|Cl|Br|I)_\{\d+\}$/.test(t0);
    const unit=/^(?:mol|kg|mg|cm|dm|mm|km|min|atm)$/.test(core);
    return pre+'$'+(chem||unit?'\\mathrm{'+fixTexIn(m)+'}':fixTexIn(m).replace(/\^\{\\circ\}([CF])$/,'^{\\circ}\\mathrm{$1}'))+'$'+post;
  });
}
function fixTexIn(s){
  // KaTeX refuses ^ and _ inside \text{…}: "\text{g mol^{-1}}" turns the whole formula red → move the script out: \text{g mol}^{-1}
  s=s.replace(/\\(text|textrm|textbf|textit|mbox)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g,(m,cmd,c)=>{
    if(!/(?<!\\)[_^]/.test(c))return m;
    const re=/(?<!\\)([_^])\s*(\{(?:[^{}]|\{[^{}]*\})*\}|[A-Za-z0-9+\-])/g,seg=t=>(t=t.replace(/(?<!\\)[_^]/g,''))?'\\'+cmd+'{'+t+'}':'';
    let o='',last=0,x;
    while((x=re.exec(c))){o+=seg(c.slice(last,x.index).replace(/\s+$/,''))+x[1]+(x[2][0]=='{'?x[2]:'{'+x[2]+'}');last=re.lastIndex}
    o+=seg(c.slice(last));
    return /^[_^]/.test(o)?'{}'+o:o;
  });
  s=s.replace(/\\ce\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g,(_,c)=>'\\mathrm{'+c.replace(/<=>/g,'\\rightleftharpoons ').replace(/->/g,'\\rightarrow ').replace(/([A-Za-z)\]])(\d+)/g,'$1_{$2}')+'}');
  for(let i=0;i<4;i++){
    const n=s.replace(/_\s*(?:\{([^{}]*)\}|([A-Za-z0-9]))\s*_\s*(?:\{([^{}]*)\}|([A-Za-z0-9]))/g,(_,a,b,c,d)=>'_{'+(a??b)+(c??d)+'}').replace(/\^\s*(?:\{([^{}]*)\}|([A-Za-z0-9+\-]))\s*\^\s*(?:\{([^{}]*)\}|([A-Za-z0-9+\-]))/g,(_,a,b,c,d)=>'^{'+(a??b)+(c??d)+'}');
    if(n==s)break;s=n;
  }
  let o=0,c=0;for(const ch of s.replace(/\\[{}]/g,''))ch=='{'?o++:ch=='}'&&c++;
  while(o>c){s+='}';c++}
  while(c>o){const i=s.lastIndexOf('}');if(i<0)break;s=s.slice(0,i)+s.slice(i+1);c--}
  // Render Chemistry physical states (s), (l), (g), (aq) upright in KaTeX so (l) never looks like italic (1)
  s=s.replace(/(?<=\}|[A-Za-z0-9+\-])\((aq|s|l|g)\)/g,'\\mathrm{($1)}');
  // Wrap bare Khmer text inside math formulas with \text{...} so KaTeX keeps it in text mode
  s=s.replace(/\\(?:text|textrm|textbf|textit|mbox|mathrm)\s*\{(?:[^{}]|\{[^{}]*\})*\}|([\u1780-\u17FF]+(?:[ \u200B-\u200D]*[\u1780-\u17FF]+)*)/g,(m,kh)=>kh?'\\text{'+kh+'}':m);
  return s;
}
function fixTex(t,dropTail){
  t=String(t??'');if(!/[\\$]|[_^]\{/.test(t))return t;
  const _F=[];
  t=t.replace(/```[\s\S]*?```/g,b=>{_F.push(b);return 'FQX'+(_F.length-1)+'XQF'});
  const _rest=s=>_F.length?s.replace(/FQX(\d+)XQF/g,(_,j)=>_F[j]):s;
  const re=new RegExp(MQRE,'g');let out='',i=0,m,stop=false;
  const tail=(s,last)=>{ // text outside any finished formula: a formula opener left here belongs to a formula that was cut off
    const j=s.search(/\$\$|\\\[|\\\(/);if(j>=0&&dropTail){stop=true;return wrapBare(s.slice(0,j))}
    const d=s.indexOf('$');if(d>=0&&!/\$\$/.test(s)){if(last&&dropTail){stop=true;return wrapBare(s.slice(0,d))}return wrapBare(s.slice(0,d)+s.slice(d+1))}
    return wrapBare(s);
  };
  while((m=re.exec(t))){
    out+=tail(t.slice(i,m.index),false);if(stop)return _rest(out.trimEnd());
    const x=m[0];out+=x.startsWith('$$')?'$$'+fixTexIn(x.slice(2,-2))+'$$':x.startsWith('\\[')?'\\['+fixTexIn(x.slice(2,-2))+'\\]':x.startsWith('\\(')?'\\('+fixTexIn(x.slice(2,-2))+'\\)':'$'+fixTexIn(x.slice(1,-1))+'$';
    i=m.index+x.length;
  }
  out+=tail(t.slice(i),true);
  return _rest(stop?out.trimEnd():out);
}
const FOOT='📚 ឯកសារដែល AI បានអាន៖';
const TT=(a,b)=>isEN()?b:a;
// Removes inline source citations such as (តាមឯកសារ «IMG_1.jpg») from an AI answer. The "📚 …" footer is kept (keep=true) or dropped (keep=false).
function cleanAI(t,keep=true){
  t=noTH(t);const i=t.indexOf('\n\n'+FOOT),foot=i>=0?t.slice(i):'';let b=i>=0?t.slice(0,i):t;
  b=b.replace(/[ \t]*[(（][^()（）\n]*?ឯកសារ[^()（）\n]*?«[^»\n]*»[^()（）\n]*[)）]/g,'')
     .replace(/[ \t]*[(（][^()（）\n]*?ឯកសារ[^()（）\n]*?\.(?:jpe?g|png|gif|webp|bmp|heic|pdf|docx?|txt|md)\b[^()（）\n]*[)）]/gi,'')
     .replace(/[ \t]*(?:តាម|ពី|យោងតាម)ឯកសារ\s*«[^»\n]*»(?:[ \t]*ទំព័រ[ \t]*[0-9០-៩]+(?:[ \t]*[-–][ \t]*[0-9០-៩]+)?)?/g,'');
  return fixTex(stripEnParen(b.trimEnd(),view),true)+(keep?foot:'');
}
const fixKhVowels=s=>String(s||'').replace(/(^|[\s«"'(\[{,;:])[-–—](?=[\u17B6-\u17D3])/g,'$1\u25CC');
function fmtLineBreaks(raw){
  // Cleanly breaks cramped inline Khmer/English sub-parts (plain or **bold**), numbered steps, bold term labels, callouts & conclusions without breaking score tags like (២), (៣)។
  let res=String(raw||'').split('\n').map(line=>{
    const tr=line.trim();
    if(!tr||/^\|/.test(tr)||/^#{1,6}\s/.test(tr))return line;
    let s=line;
    // 1) Break before inline Khmer sub-parts (ខ. គ. ឃ. ង. ច. ឆ. or ក.) — supports plain, **ខ. ពាក្យ** and **ខ.** ពាក្យ
    s=s.replace(/([?？។៕!៖:.)»])\s+((?:\*\*)?[ខគឃងចឆ]\.(?:\*\*)?\s+)/g,'$1\n\n$2');
    s=s.replace(/([?？។៕!៖:.])\s+((?:\*\*)?ក\.(?:\*\*)?\s+)/g,'$1\n\n$2');
    // 2) Break before inline numbered steps (២. ៣. ៤. ... / 2. 3. 4. ...) and (១. / 1.) — supports plain & **bold**
    s=s.replace(/([?？។៕!៖:.)»])\s+((?:\*\*)?(?:[២-៩]|[១][០-៩]|[2-9]|1[0-9])\.(?:\*\*)?\s+(?=[^\s\d]))/g,'$1\n\n$2');
    s=s.replace(/([?？។៕!៖:])\s+((?:\*\*)?[១1]\.(?:\*\*)?\s+(?=[^\s\d]))/g,'$1\n\n$2');
    // 3) Break before inline Khmer explanation/example/callout/conclusion lead-ins (plain or **bold** / *italic*)
    s=s.replace(/([។៕?!»)])\s+(?=(?:\*\*|\*)?(?:(?:ការប្រយ័ត្ន(?:ប្រឡង)?|ការប្រុងប្រយ័ត្ន|ប្រយ័ត្ន|ចំណាំ(?:សំខាន់)?|សម្គាល់|គន្លឹះ(?:ប្រឡង)?|ផ្ទៀងផ្ទាត់|សន្និដ្ឋាន|ចម្លើយចុងក្រោយ|ចម្លើយ|ការពន្យល់|ឧទាហរណ៍|ហេតុផល|បម្រាប់|វិធីដោះស្រាយ)\s*៖|(?:ជំហានទី|វិធីទី|ករណីទី)\s*[០-៩0-9]|(?:ដូចនេះ|ដូច្នេះ)\s*,?\s*(?:ចម្លើយ|យើង(?:បាន|ទទួលបាន)|សន្និដ្ឋាន)|ចម្លើយត្រឹមត្រូវគឺ))/g,'$1\n\n');
    // 4) Break before inline bold labeled clauses after a sentence end (e.g. "។ **កូដុង៖**")
    s=s.replace(/([។៕?!»)])\s+(?=\*\*[^*\n]{2,48}[:：៖]\*\*)/g,'$1\n\n');
    // 5) Break before inline English sub-parts (b. c. d. e.) after ? or .
    s=s.replace(/([?.!])\s+((?:\*\*)?[b-f]\.(?:\*\*)?\s+)/g,'$1\n\n$2');
    // 6) Break inline bullet symbols (• ▪ ▸) appearing mid-line
    s=s.replace(/([^\n\s])\s+([•▪▸]\s+)/g,'$1\n- ');
    // 7) Break inline parenthesized numbered lists ONLY when (១)/(1) AND (២)/(2) both precede actual text (never end-of-phrase score tags like "(២),")
    const hasOne=/\([១1]\)\s+[^\s,;،។.)]/.test(s),hasTwo=/\([២2]\)\s+[^\s,;،។.)]/.test(s);
    if(hasOne&&hasTwo){
      s=s.replace(/(៖|:)\s*(?=\([១-៩0-9]{1,2}\)\s+[^\s,;،។.)])/g,'$1\n- ');
      s=s.replace(/[,;،]?\s*(?:និង\s+)?(?=(?:\([២-៩2-9]\)|\([១1][០-៩0-9]\))\s+[^\s,;،។.)])/g,'\n- ');
      s=s.replace(/([^\n])\s+(?=\([១1]\)\s+[^\s,;،។.)])/g,'$1\n- ');
    }
    // 8) Break long comma-separated labeled aspects after "រួមមាន៖ / គឺ៖ / មាន៖" (skip short score-tag lists)
    if(s.length>140&&/(?:រួមមាន|គឺ|មាន)\s*៖/.test(s)&&(s.match(/\)\s*[,;،]/g)||[]).length>=2&&!/\([០-៩0-9.]+\s*(?:ពិន្ទុ|pts?)?\)\s*[,;،]/i.test(s)){
      s=s.replace(/(រួមមាន\s*៖|គឺ\s*៖|មាន\s*៖)\s*/,'$1\n- ');
      s=s.replace(/\)\s*[,;،]\s*(?:និង\s*)?(?=[^\s(),;،]{2,})/g,')\n- ');
    }
    return s;
  }).join('\n');
  // Ensure clean blank lines before Markdown headings, horizontal rules, បម្រាប់ & ដូចនេះ/ដូច្នេះ/សន្និដ្ឋាន conclusions
  res=res.replace(/([។៕?!»)$])\s+(?=(?:\*\*|\*)?(?:[⇒→✓✔👉]\s*)?(?:ដូចនេះ|ដូច្នេះ|សន្និដ្ឋាន|ចម្លើយចុងក្រោយ)(?!ហើយ))/g,'$1\n\n');
  res=res.replace(/([^\n])\n([ \t]*(?:[-*•]\s+)?(?:\*\*|\*)?(?:[⇒→✓✔👉]\s*)?(?:ដូចនេះ|ដូច្នេះ|សន្និដ្ឋាន|ចម្លើយចុងក្រោយ|បម្រាប់)(?!ហើយ))/g,'$1\n\n$2');
  res=res.replace(/([^\n])\n(#{1,6}\s+)/g,'$1\n\n$2');
  res=res.replace(/([^\n])\n(\s*-{3,}\s*)(?:\n|$)/g,'$1\n\n$2\n\n');
  return res.replace(/^\s*[-*•]\s*$/gm,'').replace(/\n{3,}/g,'\n\n');
}
