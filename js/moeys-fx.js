// ---------- OFFICIAL MoEYS BACII SCIENCE-TRACK SUITE (v58) ----------
const MOEYS_CFG={
  math:{pts:125,dur:150,km:'គណិតវិទ្យា',en:'Mathematics',parts:[
    {t:'លីមីត និងភាពជាប់',pts:15,d:'Calculate 2 BacII limits (0/0 trigonometric/algebraic or ∞/∞)'},
    {t:'ចំនួនកុំផ្លិច',pts:15,d:'Complex equation, modulus/argument, trigonometric form & geometric interpretation'},
    {t:'ប្រូបាប៊ីលីតេ',pts:15,d:'Combinatorics & probability problem with urns/cards/balls (no calculator numbers)'},
    {t:'សមីការឌីផេរ៉ង់ស្យែល',pts:15,d:'Solve 1st or 2nd order linear differential equation with initial condition'},
    {t:'អាំងតេក្រាលកំណត់',pts:15,d:'Evaluate definite integrals (substitution / integration by parts) and area'},
    {t:'កោនិក ឬ ធរណីមាត្រក្នុងលំហ',pts:20,d:'Parabola/Ellipse/Hyperbola or 3D vectors, plane & line distance'},
    {t:'សិក្សាអនុគមន៍ និងសង់ក្រាប',pts:30,d:'Full BacII function study: domain, limits/asymptotes, derivative, variation table (include ```variation), curve graph (include ```graph), tangent & area'}
  ]},
  khm:{pts:75,dur:90,km:'អក្សរសាស្ត្រខ្មែរ',en:'Khmer Literature',parts:[
    {t:'អំណាន និងវេយ្យាករណ៍ (ផ្នែកទី១)',pts:25,d:'Short Khmer literary passage + 3 structured comprehension, vocabulary, and grammar questions totaling 25 points'},
    {t:'សំណេរតែងសេចក្តី (ផ្នែកទី២)',pts:50,d:'One official BacII Khmer essay prompt (ប្រធានពន្យល់ / ពិភាក្សា / ប្រៀបធៀប) worth 50 points with complete MoEYS essay outline & model rubric (សេចក្តីផ្តើម 7 · តួសេចក្តី 30 · សេចក្តីបញ្ចប់ 7 · អក្ខរាវិរុទ្ធ 6)'}
  ]},
  phys:{pts:75,dur:90,km:'រូបវិទ្យា',en:'Physics',parts:[
    {t:'ទែម៉ូឌីណាមិច និងទ្រឹស្តីស៊ីនេទិចឧស្ម័ន',pts:15,d:'Ideal gas law, internal energy, work, Carnot heat engine efficiency with clean non-calculator numbers'},
    {t:'រលក និងសូរ',pts:15,d:'Wave equation, standing waves, wavelength/frequency, or Doppler/interference problem'},
    {t:'ចរន្តឆ្លាស់ (សៀគ្វី RLC)',pts:15,d:'Series RLC impedance, resonance, phase angle, effective current & power factor'},
    {t:'អេឡិចត្រូម៉ាញេទិច និងអាំងឌុចស្យុង',pts:15,d:'Magnetic force, Faraday-Lenz induction, self-inductance, or transformer'},
    {t:'រូបវិទ្យាទំនើប ឬ សំណួរទ្រឹស្តីបាក់ឌុប',pts:15,d:'Photoelectric effect, Bohr atom, or core MoEYS laws/definitions with symbol units'}
  ]},
  chem:{pts:75,dur:90,km:'គីមីវិទ្យា',en:'Chemistry',parts:[
    {t:'ស៊ីនេទិចគីមី និងកាតាលីករ',pts:15,d:'Reaction rate, average/instantaneous rate, factors affecting rate, catalysis'},
    {t:'អាស៊ីត-បាស pH និងលំនឹងគីមី',pts:15,d:'Strong/weak acid-base pH, Ka/Kb, buffer or titration equivalence point'},
    {t:'អុកស៊ីដូរ៉េដុកម្ម និងថ្មពិលអេឡិចត្រូគីមី',pts:15,d:'Half-equations, E°cell spontaneity, redox titration or galvanic cell'},
    {t:'គីមីសរីរាង្គ (អេស្ទែ · អាល់កុល · អាស៊ីតកាបុកស៊ីលិច)',pts:15,d:'Esterification yield, saponification, combustion/formula determination'},
    {t:'សមីការគីមី និងលក្ខណៈសមាសធាតុ',pts:15,d:'Balancing key MoEYS equations, precipitates/ions, and stoichiometric mole calculation'}
  ]},
  bio:{pts:75,dur:90,km:'ជីវវិទ្យា',en:'Biology',parts:[
    {t:'ប្រព័ន្ធប្រសាទ ឬ ប្រព័ន្ធអង់ដូគ្រីន',pts:15,d:'MoEYS textbook theory on neurons, synapse, hormones, and feedback control'},
    {t:'អាស៊ីតនុយក្លេអ៊ិច (ADN និង ARN)',pts:15,d:'Structure, replication, transcription & comparison of DNA/RNA'},
    {t:'ការសំដែងចេញនៃសែន និងសំយោគប្រូតេអ៊ីន',pts:15,d:'Codons, translation steps, mutations and genetic expression'},
    {t:'លំហាត់គណនាសេនេទិច (ADN / M / LH)',pts:15,d:'BacII genetics calculation using M (total nucleotides) and LH = 2A + 3G, gene length, mRNA & amino acids'},
    {t:'បច្ចេកវិទ្យាជីវៈ ឬ ការវិវត្ត',pts:15,d:'Recombinant DNA, cloning, PCR or Darwinian evolution & evidence'}
  ]},
  hist:{pts:50,dur:60,km:'ប្រវត្តិវិទ្យា',en:'History',parts:[
    {t:'សម័យអាណាព្យាបាលបារាំង និងឯករាជ្យជាតិ',pts:10,d:'Key dates, treaties, and royal crusade for independence'},
    {t:'សង្គមរាស្ត្រនិយម (១៩៥៥–១៩៧០)',pts:10,d:'National Congress, neutrality policy, and socio-economic achievements'},
    {t:'សាធារណរដ្ឋខ្មែរ (១៩៧០–១៩៧៥)',pts:10,d:'March 18 1970 coup causes, civil war, and socio-economic collapse'},
    {t:'កម្ពុជាប្រជាធិបតេយ្យ (១៩៧៥–១៩៧៩)',pts:10,d:'Khmer Rouge regime policies, S-21, consequences, and Jan 7 1979 liberation'},
    {t:'ប្រវត្តិសាស្ត្រពិភពលោក ឬ សន្តិភាពកម្ពុជា',pts:10,d:'Paris Peace Agreements 1991, Win-Win policy, or Cold War/UN'}
  ]},
  geo:{pts:50,dur:60,km:'ភូមិវិទ្យា',en:'Geography',parts:[
    {t:'ប្រជាសាស្ត្រ និងកំណើនប្រជាជន',pts:10,d:'Population distribution, demographic trends, and urbanization'},
    {t:'កសិកម្ម និងធនធានធម្មជាតិកម្ពុជា',pts:10,d:'Rice agriculture, Tonle Sap fisheries, forestry & water resources'},
    {t:'ឧស្សាហកម្ម និងទេសចរណ៍',pts:10,d:'Garment sector, SEZs, cultural/eco-tourism & economic growth'},
    {t:'គមនាគមន៍ និងពាណិជ្ជកម្ម',pts:10,d:'Transport networks, ports, ASEAN trade integration'},
    {t:'សេដ្ឋកិច្ចតំបន់ និងពិភពលោក',pts:10,d:'ASEAN economies, globalization, or sustainable development'}
  ]},
  earth:{pts:50,dur:60,km:'ផែនដីវិទ្យា',en:'Earth Science',parts:[
    {t:'ធនធានរ៉ែ និងការកំណត់លក្ខណៈរ៉ែ',pts:10,d:'Mineral properties (Mohs hardness, streak, luster) & uses'},
    {t:'សិលា និងវដ្តសិលា',pts:10,d:'Igneous, sedimentary, metamorphic rocks & rock cycle'},
    {t:'ធាតុអាកាស បរិយាកាស និងការប្រែប្រួលអាកាសធាតុ',pts:10,d:'Atmospheric layers, greenhouse effect, climate change'},
    {t:'ទឹកលើផែនដី និងសំណឹក-កំណក',pts:10,d:'Weathering, soil formation, erosion & deposition'},
    {t:'តារាសាស្ត្រ និងប្រព័ន្ធព្រះអាទិត្យ',pts:10,d:'Earth movements, eclipses, planets & universe'}
  ]},
  civ:{pts:50,dur:60,km:'សីលធម៌-ពលរដ្ឋវិជ្ជា',en:'Civics & Morality',parts:[
    {t:'សីលធម៌បុគ្គល និងគ្រួសារ',pts:10,d:'Moral values, duties, respect, and family harmony'},
    {t:'សិទ្ធិ និងកាតព្វកិច្ចពលរដ្ឋ',pts:10,d:'Constitutional rights, civic duties, rule of law'},
    {t:'លទ្ធិប្រជាធិបតេយ្យ និងរដ្ឋធម្មនុញ្ញ',pts:10,d:'Separation of powers, elections, governance in Cambodia'},
    {t:'សង្គមស៊ីវិល និងការអភិវឌ្ឍសហគមន៍',pts:10,d:'Solidarity, anti-corruption, social justice'},
    {t:'ច្បាប់ និងសិទ្ធិមនុស្ស',pts:10,d:'Human rights principles, gender equality, youth responsibility'}
  ]}
};

function moeysEstScore(avgFn){
  const core=[['math',125],['khm',75],['phys',75],['chem',75],['bio',75]];
  const elecPcts=['hist','geo','earth','civ'].map(k=>avgFn(k)).filter(v=>v!=null);
  const elecAvg=elecPcts.length?elecPcts.reduce((a,b)=>a+b,0)/elecPcts.length:null;
  let wSum=0,wMax=0;
  for(const [k,mx] of core){
    const p=avgFn(k);
    if(p!=null){wSum+=mx*(p/100);wMax+=mx}
  }
  if(elecAvg!=null){wSum+=50*(elecAvg/100);wMax+=50}
  if(!wMax)return null;
  const basePct=wSum/wMax;
  let total=0;
  for(const [k,mx] of core){const p=avgFn(k);total+=mx*(p!=null?p/100:basePct)}
  total+=50*(elecAvg!=null?elecAvg/100:basePct);
  const pts=Math.min(475,Math.round(total));
  const g=pts>=427?'A 🌟':pts>=380?'B 🔥':pts>=332?'C 💪':pts>=285?'D':pts>=237?'E':'F';
  return {pts,g};
}

// Distribute official MoEYS total points (125 / 75 / 50) in clean multiples of 5 across ONLY the student's uploaded lessons
function allocMoeysPts(totalPts,units,k){
  const n=Math.max(1,units.length);
  const steps=Math.round(totalPts/5); // 25 for 125, 15 for 75, 10 for 50
  const base=Math.floor(steps/n);
  let rem=steps-base*n;
  const pts=Array(n).fill(base*5);
  // Give remainder multiples of 5 to heavier exam units first (e.g. Function Study in Math, or last parts)
  const order=units.map((u,i)=>({i,w:(k=='math'&&/សិក្សាអនុគមន៍|សង់ក្រាប|អថេរភាព/.test(u.t)?3:(u.chars||0)/1e5)})).sort((a,b)=>b.w-a.w||b.i-a.i);
  for(let r=0;r<rem;r++)pts[order[r%n].i]+=5;
  return pts;
}

async function buildMoeysPlan(k,srcVal){
  const mc=MOEYS_CFG[k];if(!mc)return [];
  const allFiles=sd(k).files.filter(rd);
  if(!allFiles.length)return [];
  const st=parseMultiSrc(k,srcVal);
  const pickedFiles=st.all?allFiles:allFiles.filter(f=>st.map.has(f.id));
  if(!pickedFiles.length)return [];

  // Khmer (75 pts: Reading/Grammar 25 + Essay 50) & English (50 pts: 4 official sections) keep official MoEYS section structure, strictly sourced ONLY from uploaded files!
  if(k=='khm'||k=='eng'){
    const srcEnc=st.all?pickedFiles.map(f=>f.id).join('|'):srcVal;
    const names=pickedFiles.map(f=>f.name.replace(/\.(md|txt)$/i,''));
    const srcNote=names.slice(0,3).join(' · ')+(names.length>3?` (+${names.length-3})`:'');
    return mc.parts.map(p=>({t:p.t,pts:p.pts,d:p.d,src:srcEnc,srcLabel:srcNote,strictSrc:true}));
  }

  // Expand picked files into concrete uploaded lesson units (respecting multi-lesson .md sub-selections)
  const rawUnits=[];
  for(const f of pickedFiles){
    const cleanNm=f.name.replace(/\.(md|txt)$/i,'');
    const sub=st.all?null:st.map.get(f.id);
    const ls=await getFileLessons(k,f.id);
    if(ls.length>=2){
      const idxs=sub!=null?parseSubIndices(sub,ls.length):null;
      if(idxs&&idxs.length){
        idxs.forEach(idx=>{
          const l=ls[idx];
          if(l)rawUnits.push({t:stripInlineTex(l.title),src:f.id+'::'+idx,chars:l.chars||0});
        });
        continue;
      }
      // If user picked only 1-2 multi-lesson files, expand their individual lessons cleanly
      if(pickedFiles.length<=2){
        ls.forEach((l,idx)=>rawUnits.push({t:stripInlineTex(l.title),src:f.id+'::'+idx,chars:l.chars||0}));
        continue;
      }
    }
    rawUnits.push({t:stripInlineTex(cleanNm),src:f.id,chars:f.n||0});
  }
  if(!rawUnits.length)return [];

  // Build final exam parts strictly from uploaded lessons (1 file -> 4 progressive parts; 2-7 -> 1 per lesson; >maxParts -> grouped cleanly)
  const maxParts=k=='math'?7:5;
  let units=[];
  if(rawUnits.length===1){
    const u=rawUnits[0],splitN=k=='math'?4:3;
    const levels=[
      ['មូលដ្ឋាន និងនិយមន័យ/គណនាដំបូង','Part 1 (Foundational concept & direct application from this uploaded lesson)'],
      ['អនុវត្តកម្រិតមធ្យម','Part 2 (Standard BacII application & multi-step calculation from this uploaded lesson)'],
      ['វិភាគ និងដោះស្រាយកម្រិតខ្ពស់','Part 3 (Deep BacII multi-part problem strictly from this uploaded lesson)'],
      ['សំយោគកម្រិតប្រឡងបាក់ឌុប','Part 4 (Advanced BacII synthesis problem strictly from this uploaded lesson)']
    ];
    for(let i=0;i<splitN;i++){
      units.push({t:`${u.t} (${levels[i][0]})`,src:u.src,chars:u.chars,d:levels[i][1]});
    }
  }else if(rawUnits.length<=maxParts){
    units=rawUnits.map(u=>({...u,d:`Create 1 authentic BacII exam problem strictly testing ONLY the uploaded lesson "${u.t}"`}));
  }else{
    // Group >maxParts uploaded lessons evenly into maxParts slots so every uploaded lesson is covered without exceeding official MoEYS exam length
    const buckets=Array.from({length:maxParts},()=>[]);
    rawUnits.forEach((u,i)=>buckets[Math.floor(i*maxParts/rawUnits.length)].push(u));
    units=buckets.filter(b=>b.length).map(b=>{
      const title=b.map(x=>x.t).join(' + ');
      return {
        t:title.slice(0,85),
        src:b.map(x=>x.src).join('|'),
        chars:b.reduce((a,x)=>a+(x.chars||0),0),
        d:`Create 1 authentic BacII exam problem strictly testing ONLY these uploaded lessons: ${b.map(x=>x.t).join(', ')}`
      };
    });
  }

  const ptsArr=allocMoeysPts(mc.pts,units,k);
  return units.map((u,i)=>({...u,pts:ptsArr[i],strictSrc:true}));
}

A.moeysopen=()=>{
  const k=view,mc=MOEYS_CFG[k],en=isEN();if(!mc)return;
  let m=$('#moeys-m');if(m)m.remove();
  let curPlan=[],curSrc='all';
  m=document.createElement('div');m.id='moeys-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div class="min-w-0">
        <h3 class="font-bold text-sm text-amber-400"><i class="fa-solid fa-landmark mr-1.5"></i>${en?`Official MoEYS Paper · ${mc.en}`:`វិញ្ញាសាពេញលេញតាមទម្រង់ក្រសួង · ${mc.km}`}</h3>
        <p class="text-[11px] text-slate-400 mt-0.5">${en?`${mc.pts} pts · ${mc.dur} min · Uses ONLY your uploaded lessons`:`ពិន្ទុសរុប ${mc.pts} · រយៈពេល ${mc.dur} នាទី · ប្រើតែមេរៀនដែលអ្នកមានប៉ុណ្ណោះ`}</p>
      </div>
      <button type="button" data-mo="close" class="ib" aria-label="បិទ">✕</button>
    </div>
    <div class="flex-1 overflow-y-auto p-4 space-y-3">
      <div>
        <p class="text-xs text-slate-400 mb-1">${en?'Lesson source':'ប្រភពមេរៀន'}</p>
        <div id="mo-src"></div>
        <div id="mo-lp" class="hide mt-1.5"></div>
      </div>
      <input id="mo-top" class="inp text-sm" placeholder="${en?'Optional focus topic inside selected lessons':'ប្រធានបទផ្តោតក្នុងមេរៀនដែលបានជ្រើស'}">
      <div id="mo-bp" class="glass-soft p-3 space-y-1.5">
        <p class="text-xs text-slate-400 animate-pulse">${en?'Reading your uploaded lessons…':'កំពុងពិនិត្យមេរៀនដែលអ្នកបានផ្ទុកឡើង…'}</p>
      </div>
    </div>
    <div class="p-3.5 border-t border-slate-700/50 flex items-center justify-end gap-2">
      <button type="button" data-mo="close" class="btn btn-sec text-xs">${en?'Cancel':'បោះបង់'}</button>
      <button type="button" id="mo-go" data-mo="go" class="btn text-xs"><i class="fa-solid fa-wand-magic-sparkles"></i>${en?'Generate MoEYS Paper':'បង្កើតវិញ្ញាសាផ្លូវការ'}</button>
    </div>
  </div>`;
  document.body.appendChild(m);

  const paintPlan=async sv=>{
    curSrc=sv||'all';
    const bp=m.querySelector('#mo-bp'),goBtn=m.querySelector('#mo-go');
    if(!bp)return;
    const plan=await buildMoeysPlan(k,curSrc);
    if(!$('#moeys-m')||curSrc!==(sv||'all'))return;
    curPlan=plan;
    if(!plan.length){
      if(goBtn)goBtn.disabled=true;
      bp.innerHTML=`<div class="text-center py-3 space-y-1">
        <p class="text-xs font-bold text-amber-400">⚠ ${en?'No uploaded lessons found':'មិនទាន់មានឯកសារមេរៀនទេ'}</p>
        <p class="text-[11px] text-slate-400">${en?'Upload your .md or .txt lessons in the Files tab first. MoEYS Paper will NEVER invent un-uploaded lessons.':'សូមផ្ទុកឡើងឯកសារ .md ឬ .txt ក្នុងផ្ទាំង «ឯកសារ» ជាមុនសិន។ ប្រព័ន្ធនឹងមិនបង្កើតមេរៀនដែលអ្នកមិនទាន់ផ្ទុកឡើងឡើយ។'}</p>
      </div>`;
      return;
    }
    if(goBtn)goBtn.disabled=false;
    const tot=plan.reduce((a,p)=>a+(+p.pts||0),0);
    bp.innerHTML=`<div class="flex items-center justify-between gap-2 flex-wrap">
        <p class="text-xs font-bold text-sky-400">📋 ${en?'Your Uploaded-Lesson Blueprint':'រចនាសម្ព័ន្ធតាមមេរៀនដែលអ្នកមាន'} (${tot} ${en?'pts':'ពិន្ទុ'})</p>
        <span class="text-[10.5px] font-semibold text-emerald-400">🔒 ${en?'Uploaded only':'តែមេរៀនដែលមាន'}</span>
      </div>
      ${plan.map((p,i)=>`<div class="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-700/35 last:border-0">
        <span class="min-w-0 flex-1 truncate"><b class="text-slate-300">${i+1}.</b> ${esc(p.t)}${p.srcLabel?`<span class="block text-[10.5px] text-slate-400 truncate">${esc(p.srcLabel)}</span>`:''}</span>
        <span class="moeys-pts shrink-0">${p.pts} ${en?'pts':'ពិន្ទុ'}</span>
      </div>`).join('')}
      ${mc.bonus?`<p class="text-[11px] text-emerald-400 pt-1">💡 ${en?'Official MoEYS bonus rule: score above 25 adds up to +25 bonus points to your 475 total.':'របបពិន្ទុផ្លូវការ៖ ពិន្ទុលើស ២៥ ត្រូវបូកបន្ថែមរហូតដល់ +២៥ ពិន្ទុចូលពិន្ទុសរុប ៤៧៥។'}</p>`:''}`;
  };

  const pick=mountMultiSrcPicker(k,m.querySelector('#mo-src'),m.querySelector('#mo-lp'),'all',v=>{paintPlan(v)});
  paintPlan('all');

  m.onclick=e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-mo]');if(!b)return;
    if(b.dataset.mo=='close'){m.remove();return}
    if(b.dataset.mo=='go'){
      if(!curPlan.length)return toast(en?'Upload at least 1 lesson file first':'សូមផ្ទុកឡើងឯកសារមេរៀនយ៉ាងតិច ១ ជាមុនសិន');
      const sv=pick.getVal()||'all',tp=(m.querySelector('#mo-top')?.value||'').trim();
      const lbl=tp||(sv!='all'?pick.getTopic():'');
      const planCopy=curPlan.map(x=>({...x}));
      m.remove();
      runMoeysPaper(k,{src:sv,top:tp,lbl,plan:planCopy});
    }
  };
};
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#moeys-m'))$('#moeys-m').remove()});

async function runMoeysPaper(k,cfg){
  const mc=MOEYS_CFG[k];if(!mc||needNet())return;
  if(GENQ[k]&&Date.now()-GENQ[k]<6e5)return toast('កំពុងបង្កើត… សូមរង់ចាំបន្តិច');
  const top=String(cfg.top||'').trim(),lbl=String(cfg.lbl||top||'').trim(),src=cfg.src||'all';
  const parts=(Array.isArray(cfg.plan)&&cfg.plan.length)?cfg.plan:await buildMoeysPlan(k,src);
  if(!parts.length)return toast('សូមផ្ទុកឡើងឯកសារមេរៀន (.md / .txt) ជាមុនសិន — ប្រព័ន្ធប្រើតែមេរៀនដែលអ្នកមានប៉ុណ្ណោះ');
  const pl=k=='eng'?'a. b. c.':'ក. ខ. គ.',sci=SCI.has(k);
  const N=parts.length;
  GENQ[k]=Date.now();
  const job=jobStart({
    k,title:`🏛 វិញ្ញាសា MoEYS (${mc.pts}ពិន្ទុ)`+(lbl?' · '+lbl.slice(0,18):''),total:N,estSec:Math.max(35,N*14),
    step:'🧠 AI កំពុងគិតជ្រៅ និងរៀបចំវិញ្ញាសាពីមេរៀនរបស់អ្នក…',
    onCancel:()=>{GENQ[k]=0;if(view==k&&tab=='quiz'&&$('#qz'))$('#qz').innerHTML=''}
  });
  const here=()=>view==k&&tab=='quiz'&&$('#qz');
  
  const out=[],prevQs=[];
  try{
    for(let i=0;i<parts.length;i++){
      if(job.cancelled)break;
      const p=parts[i];
      jobStep(job,i,`🧠 ផ្នែកទី ${i+1}/${N}៖ ${p.t} (${p.pts} ពិន្ទុ)…`);
      const cx=await getSrc(k,p.src||src,top);
      if(job.cancelled)break;
      if(!cx||cx.trim().length<25)continue; // STRICT: never invent questions if no uploaded text exists for this part!
      const isFuncStudy=k=='math'&&/សិក្សាអនុគមន៍|សង់ក្រាប|អថេរភាព|អាស៊ីមតូត/.test(p.t+' '+cx.slice(0,1500));
      const mathVis=isFuncStudy?' Because this uploaded lesson covers Function Study, include a ```variation table block and a ```graph JSON block in the solution.':'';
      const avoidLine=prevQs.length?(' Do NOT repeat or duplicate these earlier problems in this exam: '+prevQs.join(' | ').slice(0,1200)+'.'):'';
      const promptSys=sys(k)+` You are the Chief National Examiner of Cambodia's MoEYS Grade 12 BacII (${mc.en}, Science Track, ${mc.pts} points, ${mc.dur} minutes, NO CALCULATOR allowed).
STRICT UPLOADED-LESSON-ONLY RULE (CRITICAL): You MUST write this exam problem STRICTLY and EXCLUSIVELY using the uploaded lesson material provided below. NEVER invent, mix in, or test ANY chapter, formula, theorem, or topic that is NOT present in the provided uploaded lesson text!
Write Part ${i+1} of ${N}: "${p.t}" worth EXACTLY ${p.pts} points. Requirement: ${p.d}. Use clean numbers solvable WITHOUT a calculator.${mathVis}${avoidLine} Output ONLY 1 complete exam problem block (no JSON wrapper, no extra chatter) in this exact format:
Q: <complete official exam problem strictly from the uploaded lesson with clear sub-parts each on its own line starting with ${pl}>
PTS: ${p.pts}
LINES: <6 to 10>
HINT: <direct solving clue for THIS problem — exact formula/law || first step to start, WITHOUT revealing the answer; NEVER say check/review the lesson; plain Unicode math ONLY, ZERO LaTeX>
RUBRIC: <concise MoEYS marking scheme summing strictly to ${p.pts} pts — put each sub-part on its own line in format: ក. (X ពិន្ទុ)៖ ជំហាន១ (២) · ជំហាន២ (៣)>
ANS: <complete step-by-step official model solution matching the rubric>
WHY: <one short sentence explaining the key lesson concept tested>
Replace each <…> with real content. `+(k=='eng'?'Write in clear English.':'Write 100% pure Khmer (NO English words in brackets; only standard math/chem symbols and SI units).')+' '+(sci?MATHF+' ':'')+'HINT RULE: In HINT: lines ONLY, NEVER use LaTeX ($, $$, \\frac, \\sqrt, \\mathrm, \\times) — write plain Unicode math only (×, ÷, √(...), ², ³, 10⁵ Pa, →, ⇌, Δ, π; for Physics pressure use 1 atm = 10⁵ Pa), use || for a clean 2-line break when helpful, and NEVER tell the student to check back or review the lesson. '+LQ(k);
      const promptUser=`Generate Official MoEYS BacII Part ${i+1}/${N}: "${p.t}" (${p.pts} points)${top?` focusing on: ${top}`:''}.\nSTRICTLY USE ONLY THIS UPLOADED LESSON MATERIAL (do not add any un-uploaded chapters):\n"""${cx.slice(0,8200)}"""`;
      const r=await ask([{role:'system',content:promptSys},{role:'user',content:promptUser}],false,false,t=>parseWs(t,k).length>0,job.sig,{effort:'high',deep:1,mt:4800});
      if(job.cancelled)break;
      const parsed=parseWs(r,k)[0];
      if(parsed){
        parsed.pts=p.pts;
        parsed.sec=sci?'ex':'q';
        out.push(parsed);
        prevQs.push(String(parsed.q||'').replace(/\s+/g,' ').slice(0,95));
        jobStep(job,i+1,`✓ បានផ្នែកទី ${i+1}/${N} (${p.pts} ពិន្ទុ)`);
      }
    }
  }finally{
    GENQ[k]=0;endProg();
  }
  if(job.cancelled)return;
  if(!out.length){
    jobFail(job,'មិនអាចបង្កើតវិញ្ញាសាផ្លូវការបានទេ '+(ERR||''));
    if(here())$('#qz').innerHTML='<p class="text-sm text-amber-300">មិនអាចបង្កើតវិញ្ញាសាផ្លូវការបានទេ '+esc(ERR||'សូមពិនិត្យឯកសារមេរៀនដែលបានផ្ទុកឡើង')+'</p>';
    return;
  }
  // Re-normalize points to exact MoEYS total if any part was skipped
  let totPts=out.reduce((a,x)=>a+(+x.pts||0),0);
  if(totPts!==mc.pts&&out.length<parts.length&&k!='khm'&&k!='eng'){
    const adj=allocMoeysPts(mc.pts,out.map(x=>({t:x.q||''})),k);
    out.forEach((x,i)=>{x.pts=adj[i]});
    totPts=mc.pts;
  }
  const id=NID();await qsLoad(k);
  const title=dname(`វិញ្ញាសា MoEYS (${totPts} ពិន្ទុ)`+(lbl?' · '+lbl:''));
  QSETS[k].unshift({id,t:title,d:today(),qs:out.map(slimQ),ws:1,lk:1,moeys:1,maxPts:totPts,durMin:mc.dur});
  await qsSave(k);
  if(here()){
    $('#qz').innerHTML=`<div class="glass-soft p-4 text-center space-y-2.5 border border-amber-400/35">
      <p class="font-bold text-amber-400">🏛 ✅ វិញ្ញាសាផ្លូវការ MoEYS រួចរាល់ (${totPts} ពិន្ទុ · ${mc.dur} នាទី)</p>
      <p class="text-xs text-slate-400">${out.length} ផ្នែក · ប្រើតែមេរៀនដែលអ្នកបានផ្ទុកឡើង · មានអត្រាកំណែផ្លូវការ</p>
      <div class="flex flex-wrap gap-2 justify-center pt-1">
        <button data-a="wsopen" data-v="${id}" class="btn"><i class="fa-solid fa-pen-to-square"></i>ធ្វើវិញ្ញាសាពេញអេក្រង់</button>
        <button data-a="qsprint" data-v="${id}|1" class="btn btn-sec"><i class="fa-solid fa-print"></i>PDF (មានចម្លើយ)</button>
        <button data-a="qsprint" data-v="${id}|0" class="btn btn-sec">PDF (គ្មានចម្លើយ)</button>
      </div>
    </div>`;
    drawQS();
  }
  jobDone(job,`${totPts} ពិន្ទុ · ${out.length} ផ្នែក`,()=>jobGoTab(k,'quiz',()=>{drawQS();A.wsopen(id)}));
}

A.kheopen=()=>{
  let m=$('#khe-m');if(m)m.remove();
  const en=uiLang()=='en',d=sd('khm');
  d.essays=Array.isArray(d.essays)?d.essays:[];
  let eType='ពន្យល់',busy=false,curDoc=null;
  const types=[['ពន្យល់','ប្រធានពន្យល់'],['ពិភាក្សា','ប្រធានពិភាក្សា'],['ប្រៀបធៀប','ប្រធានប្រៀបធៀប']];
  m=document.createElement('div');m.id='khe-m';m.className='fixed inset-0 z-50 ovbg flex items-center justify-center p-3';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="glass w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-700/50">
      <div class="min-w-0">
        <h3 class="font-bold text-sm text-rose-400"><i class="fa-solid fa-feather-pointed mr-1.5"></i>${en?'Khmer Essay Studio (MoEYS 50-pt Rubric)':'ស្ទូឌីយោតែងសេចក្តី (អត្រាកំណែ MoEYS ៥០ ពិន្ទុ)'}</h3>
        <p class="text-[11px] text-slate-400 mt-0.5">សេចក្តីផ្តើម ៧ · តួសេចក្តី ៣០ · សេចក្តីបញ្ចប់ ៧ · អក្ខរាវិរុទ្ធ ៦ = ៥០ ពិន្ទុ</p>
      </div>
      <button type="button" data-ke="close" class="ib" aria-label="បិទ">✕</button>
    </div>
    <div class="flex-1 overflow-y-auto p-4 space-y-3">
      <div class="flex flex-wrap items-center gap-1.5">
        ${types.map(([v,lbl])=>`<button type="button" data-ke="tp" data-kv="${v}" class="seg !py-1.5 !px-3 !text-xs ${eType==v?'on':''}">${lbl}</button>`).join('')}
        <button type="button" id="ke-gen" data-ke="gen" class="btn btn-sec !min-h-[34px] !py-1 !px-3 text-xs ml-auto"><i class="fa-solid fa-wand-magic-sparkles text-amber-400"></i>បង្កើតប្រធានគំរូ</button>
      </div>
      <div>
        <label class="block text-xs text-slate-400 mb-1">ប្រធានតែងសេចក្តី</label>
        <textarea id="ke-pr" rows="2" class="inp text-sm" placeholder="វាយប្រធានតែងសេចក្តី ឬចុច «បង្កើតប្រធានគំរូ»…"></textarea>
      </div>
      <div>
        <label class="block text-xs text-slate-400 mb-1">សំណេរតែងសេចក្តីរបស់អ្នក (វាយ ឬចម្លងបិទភ្ជាប់នៅទីនេះ)</label>
        <textarea id="ke-body" rows="7" class="inp text-sm leading-relaxed" placeholder="សរសេរ ឬបិទភ្ជាប់សេចក្តីផ្តើម តួសេចក្តី និងសេចក្តីបញ្ចប់នៅទីនេះ…"></textarea>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button type="button" id="ke-out" data-ke="outline" class="btn btn-sec text-xs"><i class="fa-solid fa-list-ol text-sky-400"></i>សុំគម្រោងតែងសេចក្តី MoEYS</button>
        <button type="button" id="ke-grd" data-ke="grade" class="btn text-xs"><i class="fa-solid fa-award"></i>កែ និងដាក់ពិន្ទុ (/ ៥០ ពិន្ទុ)</button>
      </div>
      <div id="ke-res" class="hide glass-soft p-3.5 space-y-2.5"></div>
      <div id="ke-hist"></div>
    </div>
  </div>`;
  document.body.appendChild(m);

  const openCurAiv=(docObj,autoPrint=false)=>{
    if(!docObj)return;
    openAivDoc({
      k:'khm',
      title:docObj.kind=='outline'?`គម្រោងតែងសេចក្តី · ប្រធាន${docObj.tp||eType}`:`លទ្ធផលកែតែងសេចក្តី · ប្រធាន${docObj.tp||eType}`,
      sub:`អក្សរសាស្ត្រខ្មែរ · ថ្នាក់ ${CLS()||'12NGS-B'} · ${docObj.d||today()}`,
      badge:docObj.sc&&docObj.sc!=='—'?`ពិន្ទុ៖ ${docObj.sc} / ៥០ ពិន្ទុ`:'',
      promptText:docObj.p,
      bodyMd:docObj.fb,
      copyText:`ប្រធានតែងសេចក្តី៖ ${docObj.p}\n\n${docObj.fb}`,
      autoPrint
    });
  };
  const showDocCard=docObj=>{
    curDoc=docObj;
    const res=m.querySelector('#ke-res');if(!res)return;
    res.classList.remove('hide');
    const hdrTxt=docObj.kind=='outline'?'📋 គម្រោងតែងសេចក្តី MoEYS':`🏆 លទ្ធផលតែងសេចក្តី៖ ${esc(docObj.sc||'—')} / ៥០ ពិន្ទុ`;
    const hdrCol=docObj.kind=='outline'?'text-sky-400':'text-emerald-400';
    res.innerHTML=`<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-700/40">
      <b class="text-xs sm:text-sm ${hdrCol}">${hdrTxt}</b>
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" data-ke="viewcur" class="btn btn-sec !min-h-[32px] !py-1 !px-2.5 text-xs"><i class="fa-solid fa-expand text-sky-400"></i>បើកមើលធំ</button>
        <button type="button" data-ke="copycur" class="btn btn-sec !min-h-[32px] !py-1 !px-2.5 text-xs"><i class="fa-solid fa-copy text-slate-300"></i>ចម្លង</button>
        <button type="button" data-ke="pdfcur" class="btn !min-h-[32px] !py-1 !px-2.5 text-xs"><i class="fa-solid fa-file-pdf"></i>PDF</button>
      </div>
    </div>
    <div class="md text-sm max-h-[42vh] overflow-y-auto pr-1">${md(docObj.fb)}</div>`;
    rm(res);res.scrollIntoView({behavior:'smooth',block:'nearest'});
  };
  const paintHist=()=>{
    const hBox=m.querySelector('#ke-hist'),L=sd('khm').essays||[];if(!hBox)return;
    hBox.innerHTML=L.length?`<details class="glass-soft p-3"><summary class="cursor-pointer text-xs font-bold">📂 គម្រោង និងសំណេរដែលបានរក្សាទុក (${L.length})</summary><div class="space-y-2 mt-2">${L.slice(0,12).map(e=>`<div class="p-2.5 rounded-xl bg-black/10 text-xs space-y-1.5"><div class="flex items-center justify-between gap-2"><b class="truncate">${e.kind=='outline'?'📋 ':'🏆 '}${esc(e.p)}</b>${e.sc&&e.sc!=='—'?`<span class="moeys-pts shrink-0">${esc(e.sc)}/50</span>`:`<span class="text-[10.5px] text-sky-400 font-semibold shrink-0">គម្រោង</span>`}</div><div class="flex flex-wrap gap-3 text-[11px]"><button type="button" data-ke="viewh" data-kv="${e.id}" class="text-sky-400 hover:underline"><i class="fa-solid fa-expand mr-1"></i>បើកមើលធំ</button><button type="button" data-ke="copyh" data-kv="${e.id}" class="text-slate-300 hover:underline"><i class="fa-solid fa-copy mr-1"></i>ចម្លង</button><button type="button" data-ke="pdfh" data-kv="${e.id}" class="text-emerald-400 hover:underline"><i class="fa-solid fa-file-pdf mr-1"></i>PDF</button><button type="button" data-ke="delh" data-kv="${e.id}" class="text-red-400 hover:underline ml-auto">លុប</button></div></div>`).join('')}</div></details>`:'';
  };
  paintHist();

  m.onclick=async e=>{
    if(e.target===m){m.remove();return}
    const b=e.target.closest('[data-ke]');if(!b)return;
    const act=b.dataset.ke,v=b.dataset.kv;
    if(act=='close'){m.remove();return}
    if(act=='tp'){eType=v;m.querySelectorAll('[data-ke="tp"]').forEach(x=>x.classList.toggle('on',x.dataset.kv==v));return}
    if(act=='viewcur'){openCurAiv(curDoc,false);return}
    if(act=='pdfcur'){openCurAiv(curDoc,true);return}
    if(act=='copycur'&&curDoc){navigator.clipboard?.writeText(`ប្រធានតែងសេចក្តី៖ ${curDoc.p}\n\n${curDoc.fb}`).then(()=>toast('បានចម្លងអត្ថបទ ✓'));return}
    if(act=='viewh'||act=='pdfh'||act=='copyh'){
      const it=(sd('khm').essays||[]).find(x=>x.id==v);if(!it)return;
      if(act=='copyh'){navigator.clipboard?.writeText(`ប្រធានតែងសេចក្តី៖ ${it.p}\n\n${it.fb}`).then(()=>toast('បានចម្លងអត្ថបទ ✓'));return}
      openCurAiv(it,act=='pdfh');return;
    }
    if(act=='delh'){sd('khm').essays=(sd('khm').essays||[]).filter(x=>x.id!=v);await save('khm');paintHist();return}
    if(busy||needNet())return;
    if(act=='gen'){
      busy=true;b.disabled=true;
      const ctx=await getSrc('khm','all','តែងសេចក្តី '+eType);
      const r=await ask([{role:'system',content:sys('khm')+` Generate ONE authentic Cambodian Grade 12 MoEYS Khmer essay prompt of type «ប្រធាន${eType}» (referencing standard Grade 12 Khmer literature works or social/moral themes). Output ONLY the prompt sentence in 100% pure Khmer — NO intro words, NO English in parentheses.`},{role:'user',content:`បង្កើតប្រធានតែងសេចក្តីបែប «ប្រធាន${eType}» ១ សម្រាប់ត្រៀមប្រឡងបាក់ឌុប។`+(ctx?`\nឯកសារមេរៀន៖\n"""${ctx.slice(0,4000)}"""`:'')}],false,false,null,undefined,{effort:'high',deep:1,mt:800});
      busy=false;b.disabled=false;
      if(r){m.querySelector('#ke-pr').value=ux(r.trim());toast('បានបង្កើតប្រធានគំរូ ✓')}
      return;
    }
    const pr=(m.querySelector('#ke-pr')?.value||'').trim();
    if(!pr)return toast('សូមវាយ ឬបង្កើតប្រធានតែងសេចក្តីជាមុនសិន');
    if(act=='outline'){
      busy=true;b.disabled=true;
      const res=m.querySelector('#ke-res');res.classList.remove('hide');res.innerHTML='<p class="text-xs text-slate-400 animate-pulse">🧠 កំពុងរៀបចំគម្រោងតែងសេចក្តី…</p>';
      const ctx=await getSrc('khm','all',pr);
      const r=await ask([{role:'system',content:sys('khm')+` You are a Grade 12 Cambodian Khmer Literature examiner. Write a complete, structured essay outline (គម្រោងតែងសេចក្តី) for this «ប្រធាន${eType}» in 100% pure Khmer (NO English words or English keywords in parentheses; NO greeting or self-introduction sentence like "ក្នុងនាមជា…"). Start DIRECTLY with:\n### ១. សេចក្តីផ្តើម (៧ ពិន្ទុ)\n- **លំនាំបញ្ហា៖** ...\n- **ចំណូលបញ្ហា៖** ...\n- **ចំណោទបញ្ហា៖** ...\n### ២. តួសេចក្តី (៣០ ពិន្ទុ)\n- **ឃ្លាភ្ជាប់សេចក្តី៖** ...\n- **ពន្យល់ពាក្យគន្លឹះ៖** ...\n- **ពន្យល់ន័យប្រធាន៖** ...\n- **បកស្រាយប្រធាន និងឧទាហរណ៍** (ភ្ជាប់អក្សរសិល្ប៍ខ្មែរដូចជា ទុំទាវ កុលាបប៉ៃលិន ផ្កាស្រពោន ព្រះអាទិត្យថ្មីរះលើផែនដីចាស់ រាមកេរ្តិ៍ និងសង្គមជាក់ស្តែង${eType=='ពិភាក្សា'?' — មតិស្រប មតិផ្ទុយ មតិសំយោគ':''})\n### ៣. សេចក្តីបញ្ចប់ (៧ ពិន្ទុ)\n- **វាយតម្លៃប្រធាន៖** ...\n- **មតិផ្ទាល់ខ្លួន៖** ...`},{role:'user',content:'ប្រធាន៖ '+pr+(ctx?`\nឯកសារមេរៀន៖\n"""${ctx.slice(0,4500)}"""`:'')}],false,false,null,undefined,{effort:'high',deep:1,mt:3600});
      busy=false;b.disabled=false;
      if(!r){res.innerHTML='<p class="text-xs text-amber-300">មិនអាចបង្កើតគម្រោងបានទេ</p>';return}
      const cleanBody=ux(r.trim());
      const it={id:NID(),kind:'outline',tp:eType,p:pr.slice(0,180),sc:'—',fb:cleanBody,d:today()};
      sd('khm').essays=[it,...(sd('khm').essays||[])].slice(0,25);
      await save('khm');paintHist();
      showDocCard(it);
      return;
    }
    if(act=='grade'){
      const essay=(m.querySelector('#ke-body')?.value||'').trim();
      if(!essay)return toast('សូមវាយ ឬបិទភ្ជាប់សំណេរតែងសេចក្តីរបស់អ្នកជាមុនសិន');
      busy=true;b.disabled=true;
      const res=m.querySelector('#ke-res');res.classList.remove('hide');res.innerHTML='<p class="text-xs text-slate-400 animate-pulse">🧠 កំពុងកែ និងដាក់ពិន្ទុតាមអត្រាកំណែ (៥០ ពិន្ទុ)…</p>';
      const r=await ask([{role:'system',content:sys('khm')+` You are an official Grade 12 Cambodian Khmer Literature examiner grading a student essay of type «ប្រធាន${eType}» strictly out of 50 points. Output in 100% pure Khmer (NO English words in parentheses, NO greeting/intro sentence) with these exact sections:\nFIRST LINE: SCORE: <number 0-50>/50\n### 📊 តារាងពិន្ទុតាមអត្រាកំណែ (សរុប ៥០ ពិន្ទុ)\n- **សេចក្តីផ្តើម (លំនាំ · ចំណូល · ចំណោទ)៖** X / ៧ ពិន្ទុ\n- **តួសេចក្តី (ពន្យល់ពាក្យ · បកស្រាយ · ឧទាហរណ៍អក្សរសិល្ប៍/សង្គម)៖** X / ៣០ ពិន្ទុ\n- **សេចក្តីបញ្ចប់ (វាយតម្លៃ · មតិផ្ទាល់ខ្លួន)៖** X / ៧ ពិន្ទុ\n- **អក្ខរាវិរុទ្ធ និងរចនាបថសរសេរ៖** X / ៦ ពិន្ទុ\n### ✅ ចំណុចខ្លាំង\n### 🔧 ចំណុចត្រូវកែលម្អ និងកំហុសអក្ខរាវិរុទ្ធ\n### 💡 យោបល់ដើម្បីឡើងដល់ ៤៥+/៥០ ពិន្ទុ`},{role:'user',content:'ប្រធាន៖ '+pr+'\n\nសំណេររបស់សិស្ស៖\n"""'+essay.slice(0,10000)+'"""'}],false,false,null,undefined,{effort:'high',deep:1,mt:3800});
      busy=false;b.disabled=false;
      if(!r){res.innerHTML='<p class="text-xs text-amber-300">មិនអាចកែសំណេរបានទេ</p>';return}
      const sm=r.match(/SCORE\s*[:：]\s*([\d.]+)/i),sc=sm?Math.min(50,Math.max(0,+sm[1])):null;
      const bodyMd=ux(r.replace(/^\s*SCORE\s*[:：][^\n]*\n?/im,'').trim());
      const it={id:NID(),kind:'grade',tp:eType,p:pr.slice(0,180),sc:sc!=null?String(sc):'—',fb:bodyMd,d:today()};
      sd('khm').essays=[it,...(sd('khm').essays||[])].slice(0,25);
      await save('khm');paintHist();
      showDocCard(it);
    }
  };
};
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#khe-m')&&!$('#aiv'))$('#khe-m').remove()});

// ---------- STUDIO ACOUSTIC SOUND ENGINE, SPRING MOTION & TACTILE EFFECTS (v51) ----------
const REDUCED_MOTION=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let LAST_PT={x:window.innerWidth/2,y:window.innerHeight/2},FX_COMBO=0;

// Studio-Crafted Web Audio Acoustic UI Synthesizer (warm low-pass master bus + compressor, 100% offline, toggleable)
const SFX=(()=>{
  let ctx=null,bus=null,nBuf=null,on=true;
  try{on=localStorage.getItem('ngs-sfx')!=='0'}catch(e){}
  const getBus=()=>{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    if(!ctx){
      ctx=new AC();
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4800;lp.Q.value=0.6;
      const comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=4;comp.attack.value=0.003;comp.release.value=0.12;
      const master=ctx.createGain();master.gain.value=0.88;
      lp.connect(comp);comp.connect(master);master.connect(ctx.destination);
      bus=lp;
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    return {c:ctx,out:bus};
  };
  const noiseTick=(dur=0.014,freq=1900,vol=0.022,delay=0)=>{
    const b=getBus();if(!b)return;
    const {c,out}=b;
    if(!nBuf){
      const len=Math.floor(c.sampleRate*0.04);
      nBuf=c.createBuffer(1,len,c.sampleRate);
      const d=nBuf.getChannelData(0);
      for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(len*0.24));
    }
    const t0=c.currentTime+delay,src=c.createBufferSource();src.buffer=nBuf;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=1.8;
    const g=c.createGain();g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    src.connect(bp);bp.connect(g);g.connect(out);
    src.start(t0);src.stop(t0+dur+0.01);
  };
  const voice=(f1,f2,dur,vol=0.04,type='sine',delay=0,ov=0)=>{
    const b=getBus();if(!b)return;
    const {c,out}=b,t0=c.currentTime+delay;
    const o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(f1,t0);
    if(f2&&f2!==f1)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.linearRampToValueAtTime(vol,t0+0.006);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g);g.connect(out);o.start(t0);o.stop(t0+dur+0.02);
    if(ov>0){
      const o2=c.createOscillator(),g2=c.createGain();
      o2.type='sine';o2.frequency.setValueAtTime(f1*2,t0);
      if(f2&&f2!==f1)o2.frequency.exponentialRampToValueAtTime(f2*2,t0+dur*0.75);
      g2.gain.setValueAtTime(0.0001,t0);
      g2.gain.linearRampToValueAtTime(vol*ov,t0+0.005);
      g2.gain.exponentialRampToValueAtTime(0.0001,t0+dur*0.75);
      o2.connect(g2);g2.connect(out);o2.start(t0);o2.stop(t0+dur*0.8+0.02);
    }
  };
  const syncUI=(anim=false)=>{
    ['#sfx','#sfx2'].forEach(sel=>{
      const b=$(sel);if(!b)return;
      b.classList.toggle('muted',!on);
      const ic=b.querySelector('[data-sfxicon]');
      if(ic){
        ic.className='fa-solid '+(on?'fa-volume-high':'fa-volume-xmark')+' text-xs';
        if(anim){ic.classList.remove('sfx-pop');void ic.offsetWidth;ic.classList.add('sfx-pop')}
      }
    });
  };
  return {
    isOn:()=>on,
    sync:()=>syncUI(false),
    toggle(){
      on=!on;
      try{localStorage.setItem('ngs-sfx',on?'1':'0')}catch(e){}
      syncUI(true);
      if(on)this.play('pop');
      toast(on?'🔊 បើកសំឡេងបែបផែន ✓':'🔇 បិទសំឡេងបែបផែន');
    },
    play(kind,combo=1){
      if(!on)return;
      try{
        if(kind==='tap'){
          // Tactile Apple-style acoustic micro-click
          noiseTick(0.012,2100,0.016);
          voice(620,480,0.022,0.016,'sine');
        }else if(kind==='nav'){
          // Airy, silky navigation transition tick
          voice(392,523.25,0.068,0.022,'sine',0,0.22);
        }else if(kind==='pop'){
          // Crisp warm glass pluck for toggles & theme switches
          voice(440,587.33,0.08,0.032,'sine',0,0.28);
        }else if(kind==='flip'){
          // Soft card brush + marimba harmonic
          noiseTick(0.026,1450,0.018);
          voice(392,523.25,0.075,0.026,'triangle',0.01,0.18);
        }else if(kind==='ok'){
          // Pitch-climbing warm acoustic marimba dyad
          const mult=Math.pow(1.045,Math.min(5,Math.max(0,combo-1)));
          voice(523.25*mult,523.25*mult,0.11,0.042,'sine',0,0.25);
          voice(659.25*mult,783.99*mult,0.18,0.044,'sine',0.055,0.3);
        }else if(kind==='bad'){
          // Gentle muted felt double-thud (non-jarring)
          voice(196,164,0.09,0.032,'triangle',0);
          voice(164,142,0.11,0.026,'sine',0.075);
        }else if(kind==='done'){
          // Clean Rhodes confirmation fifth
          voice(587.33,587.33,0.14,0.036,'sine',0,0.28);
          voice(880,880,0.24,0.042,'sine',0.085,0.25);
        }else if(kind==='win'){
          // Velvety studio major-9th arpeggio
          [523.25,659.25,783.99,987.77,1174.66].forEach((f,i)=>voice(f,f,0.34,0.032,'sine',i*0.062,0.22));
        }
      }catch(e){}
    }
  };
})();
SFX.sync();
if($('#sfx'))$('#sfx').onclick=()=>SFX.toggle();
if($('#sfx2'))$('#sfx2').onclick=()=>SFX.toggle();

// 1. Tactile Touch Ripple + Micro-Click Sound
document.addEventListener('pointerdown',e=>{
  LAST_PT={x:e.clientX,y:e.clientY};
  const el=e.target.closest('.btn,.tab,.qo,.gqo,.rchip,.seg,.chip,button.glass,.sc,#nav button,#bnav button');
  if(!el||el.disabled||el.classList.contains('sc-ro'))return;
  if(!el.matches('.qo,.gqo,#sfx,#sfx2,#thm,#thm2,#nav button,#bnav button,[data-a="flip"],[data-a="cyes"],[data-a="cno"]'))SFX.play('tap');
  if(REDUCED_MOTION())return;
  const r=el.getBoundingClientRect(),sz=Math.max(r.width,r.height);
  if(sz<=0)return;
  el.classList.add('rpl-host');
  const ink=document.createElement('span');
  ink.className='rpl-ink';
  ink.style.width=ink.style.height=sz+'px';
  ink.style.left=(e.clientX-r.left-sz/2)+'px';
  ink.style.top=(e.clientY-r.top-sz/2)+'px';
  el.appendChild(ink);
  setTimeout(()=>ink.remove(),470);
},{passive:true});

// 2. Specular Pointer Spotlight Sheen on Glass Cards (desktop hover, rAF-throttled)
let _spotRaf=0,_spotE=null,_spotCard=null;
document.addEventListener('pointermove',e=>{
  if(REDUCED_MOTION()||e.pointerType=='touch')return;
  _spotE=e;
  if(_spotRaf)return;
  _spotRaf=requestAnimationFrame(()=>{
    _spotRaf=0;
    const ev=_spotE;_spotE=null;
    if(!ev)return;
    const card=ev.target?.closest?.('.glass');
    if(!card)return;
    const r=card.getBoundingClientRect();
    if(card!==_spotCard){_spotCard=card;card.classList.add('spot')}
    card.style.setProperty('--mx',(ev.clientX-r.left)+'px');
    card.style.setProperty('--my',(ev.clientY-r.top)+'px');
  });
},{passive:true});

// 3. Restrained, Executive Correct-Answer Glass Pill (+1 / 3x streak) + Subtle Haptic
function popPlusOne(){
  FX_COMBO++;
  SFX.play('ok',FX_COMBO);
  try{navigator.vibrate?.(FX_COMBO>=3?[10,14,10]:10)}catch(e){}
  if(REDUCED_MOTION())return;
  const x=Math.max(56,Math.min(window.innerWidth-56,LAST_PT.x||window.innerWidth/2));
  const y=Math.max(76,Math.min(window.innerHeight-76,LAST_PT.y||window.innerHeight/2));
  const d=document.createElement('div');
  d.className='step-pill'+(FX_COMBO>=3?' streak':'');
  d.textContent=FX_COMBO>=3?`${FX_COMBO}×`:'+1';
  d.style.left=x+'px';d.style.top=y+'px';
  document.body.appendChild(d);
  setTimeout(()=>d.remove(),680);
}

// 4. Smooth Tabular Number Count-Up (Countdown, Streak, Report Minutes, Score)
function animNums(root){
  if(REDUCED_MOTION()||!root)return;
  root.querySelectorAll('[data-count]').forEach(el=>{
    const target=Math.max(0,Math.floor(+el.dataset.count||0));
    if(target<=0){el.textContent='0';return}
    const dur=Math.min(560,Math.max(220,target*6)),t0=performance.now();
    const step=now=>{
      const p=Math.min(1,(now-t0)/dur),ease=1-Math.pow(1-p,3);
      el.textContent=String(Math.round(target*ease));
      if(p<1)requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// 5. Atmospheric Aurora Completion Sweep + Luminous Micro-Motes (Refined, Mature)
function burstConfetti(){
  SFX.play('win');
  try{navigator.vibrate?.([12,24,14])}catch(e){}
  if(REDUCED_MOTION())return;
  const old=$('#ngs-conf');if(old)old.remove();
  const cv=document.createElement('canvas');
  cv.id='ngs-conf';
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';
  document.body.appendChild(cv);
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const W=window.innerWidth,H=window.innerHeight;
  cv.width=W*dpr;cv.height=H*dpr;
  const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  const isL=document.documentElement.classList.contains('light');
  const cols=isL?['rgba(37,99,235,','rgba(16,185,129,','rgba(99,102,241,']:['rgba(96,165,250,','rgba(52,211,153,','rgba(129,140,248,'];
  const ps=Array.from({length:36},(_,i)=>({
    x:W*(0.12+Math.random()*0.76),y:H*0.20+Math.random()*50,
    vx:(Math.random()-0.5)*2.8,vy:-2.2-Math.random()*3.0,
    r:1.5+Math.random()*2.3,col:cols[i%cols.length],a:0.82
  }));
  const t0=performance.now();
  function frame(now){
    const dt=now-t0;
    ctx.clearRect(0,0,W,H);
    const ga=Math.max(0,1-dt/980)*(isL?0.13:0.20);
    if(ga>0.005){
      const gr=ctx.createRadialGradient(W/2,0,10,W/2,0,Math.max(W*0.58,280));
      gr.addColorStop(0,`rgba(16,185,129,${ga})`);
      gr.addColorStop(0.5,`rgba(59,130,246,${ga*0.6})`);
      gr.addColorStop(1,'rgba(59,130,246,0)');
      ctx.fillStyle=gr;ctx.fillRect(0,0,W,H*0.48);
    }
    let alive=0;
    for(const p of ps){
      p.x+=p.vx;p.y+=p.vy;p.vy+=0.075;p.vx*=0.986;
      if(dt>460)p.a=Math.max(0,p.a-0.02);
      if(p.a<=0.01)continue;
      alive++;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.col+p.a.toFixed(3)+')';ctx.fill();
    }
    if((alive||ga>0.005)&&dt<1550)requestAnimationFrame(frame);
    else cv.remove();
  }
  requestAnimationFrame(frame);
}

// ---------- APP BOOTSTRAPPER (runs after all split JS files are loaded) ----------
let _AUTH_GEN=0,_MIG_TIMERS=[];
window.__startNGSApp=()=>{
  try{
    const sp=new URLSearchParams(location.search);
    if(sp.get('practice')==='1'||sp.get('p')==='1'||sp.get('gq')){
      WANT_PR=true;
      setTimeout(()=>{if(!$('#gqv'))openPracticeHub()},0);
    }
  }catch(e){}
  onAuthStateChanged(auth,async u=>{
    const gen=++_AUTH_GEN;
    _MIG_TIMERS.forEach(clearTimeout);_MIG_TIMERS=[];
    U=u;
    if(!u){
      if(typeof AC!=='undefined')AC={k:null,s:0};
      if(typeof _pubTs!=='undefined'){_pubTs=0;_pubPts=null;_pubP=null}
      if(typeof _prSyncP!=='undefined')_prSyncP=null;
      if(typeof _prWriteT!=='undefined')Object.keys(_prWriteT).forEach(k=>{clearTimeout(_prWriteT[k]);delete _prWriteT[k]});
      if(typeof _seenSetCache!=='undefined')_seenSetCache={};
      if(typeof _noticeP!=='undefined')_noticeP=null;
      if(typeof _noticeSeenT!=='undefined'&&_noticeSeenT){clearTimeout(_noticeSeenT);_noticeSeenT=0}
      D={};chat={};MY={};BADK.clear();AIQ=null;NOTES=null;NOTES_CLS='';NOTESTS=0;PR_PROG={};PR_MULTI=null;PR_CLOUD_TS=0;Object.keys(AITH).forEach(k=>delete AITH[k]);Object.keys(SHC).forEach(k=>delete SHC[k]);Object.keys(VSHC).forEach(k=>delete VSHC[k]);HSC.ts=0;if(TM){clearInterval(TM.iv);TM=null}
      if(WANT_PR||$('#gqv')){
        WANT_PR=false;
        if(!$('#gqv'))openPracticeHub();
        return;
      }
      $('#auth').classList.remove('hide');$('#app').classList.add('hide');
      return;
    }
    $('#pauth-msg')?.classList.add('hide');
    $('#auth').classList.add('hide');$('#app').classList.remove('hide');
    try{
      const [subSnap,stN]=await Promise.all([
        getDocs(collection(db,'users',u.uid,'subjects')),
        streak(),
        myLoad()
      ]);
      if(gen!==_AUTH_GEN||!U||U.uid!==u.uid)return;
      subSnap.forEach(d=>{
        D[d.id]={...sd(d.id),...d.data()};
        D[d.id].files=(D[d.id].files||[]).map(f=>f.tag=='សៀវភៅគោល'?{...f,tag:'មេរៀន'}:f);
        if(hwArch(D[d.id])){const sid=d.id;_MIG_TIMERS.push(setTimeout(()=>{if(U?.uid===u.uid)save(sid)},3000))}
        if(D[d.id].cards?.length){
          let ch=0;
          D[d.id].cards=D[d.id].cards.map(c=>{const f=unang(c.f),b=unang(c.b);if(f===c.f&&b===c.b)return c;ch++;return{...c,f,b}});
          if(ch){const sid=d.id;_MIG_TIMERS.push(setTimeout(()=>{if(U?.uid===u.uid)save(sid)},2500))}
        }
      });
      streakN=stN;
    }catch(e){if(gen!==_AUTH_GEN)return;toast('មិនអាចផ្ទុកទិន្នន័យ៖ '+(e.code||''))}
    if(gen!==_AUTH_GEN||!U||U.uid!==u.uid)return;
    prCloudSync(true).catch(()=>{});
    applyClass();pbtn();syncPub(true);
    if(ME.profile?.lang&&!lsGet('ngslang'))lsSet('ngslang',ME.profile.lang);
    updLngBtn();
    if(ME.profile?.name&&CLS())go('dash');
    else{go('profile');toast(ME.profile?.name?'សូមបញ្ចូលថ្នាក់រៀនរបស់អ្នកជាមុនសិន 👋':'សូមស្វាគមន៍! សូមកំណត់ឈ្មោះ និងថ្នាក់រៀនរបស់អ្នកជាមុនសិន 👋')}
    applyGlobalLang();
    checkShareInbox();
    if(WANT_PR||$('#gqv')){WANT_PR=false;openPracticeHub()}
    else if(typeof nyMaybeAutoOpen==='function'&&ME.profile?.name&&CLS())nyMaybeAutoOpen();
  });
};

// ---------- HAPPY NEW YEAR 2027 SURPRISE POPUP (v182) ----------
const NY_KEY='ngs-ny2027-seen';
const nyInWindow=()=>{
  const now=Date.now();
  return now>=Date.parse('2026-12-30T00:00:00Z')&&now<=Date.parse('2027-01-16T23:59:59Z');
};
let NY_RAF=0,NY_T1=0,NY_T2=0,NY_SUP_D;
const nyCanTransDisp=()=>{
  if(NY_SUP_D!==undefined)return NY_SUP_D;
  if(!window.CSS?.supports?.('transition-behavior','allow-discrete')||!document.body)return false;
  const p=document.createElement('div');
  p.style.cssText='transition:display 1s allow-discrete !important;display:block;';
  document.body.appendChild(p);getComputedStyle(p).display;p.style.display='none';
  NY_SUP_D=getComputedStyle(p).display==='block';p.remove();return NY_SUP_D;
};
const nyCloseTop=async d=>{
  if(!d||!d.open)return;
  if(!(window.CSS?.supports?.('overlay','auto')&&nyCanTransDisp())){
    d.setAttribute('data-closing','');
    const anims=d.getAnimations?d.getAnimations({subtree:true}):[];
    if(anims.length)await Promise.race([Promise.allSettled(anims.map(a=>a.finished)),new Promise(r=>setTimeout(r,360))]);
    if(!d.hasAttribute('data-closing'))return;
    d.removeAttribute('data-closing');
  }
  if(d.open)d.close();
};
const nyStopFx=()=>{
  if(NY_RAF){cancelAnimationFrame(NY_RAF);NY_RAF=0}
  if(NY_T1){clearTimeout(NY_T1);NY_T1=0}
  if(NY_T2){clearTimeout(NY_T2);NY_T2=0}
  const cv=$('#ny-dlg .ny-fx');
  if(cv){const ctx=cv.getContext?.('2d');if(ctx)ctx.clearRect(0,0,cv.width,cv.height);cv.remove()}
};
const nyBurst=(dlg,waves=2)=>{
  if(!dlg||!dlg.open||REDUCED_MOTION())return;
  let cv=dlg.querySelector('.ny-fx');
  if(!cv){
    cv=document.createElement('canvas');
    cv.className='ny-fx no-print';
    cv.setAttribute('aria-hidden','true');
    dlg.appendChild(cv);
  }
  const ctx=cv.getContext?.('2d');
  if(!ctx)return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  let w=window.innerWidth,h=window.innerHeight;
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const cols=['#fde047','#fbbf24','#fb7185','#f43f5e','#38bdf8','#a78bfa','#34d399','#fff7ed'];
  const parts=[];
  const addConfetti=(cx,cy,n)=>{
    for(let i=0;i<n;i++){
      const ang=-Math.PI/2+(Math.random()-.5)*1.55;
      const spd=6+Math.random()*9;
      parts.push({k:'c',x:cx,y:cy,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-2,g:.22+Math.random()*.08,sz:5+Math.random()*6,rot:Math.random()*6.28,vr:(Math.random()-.5)*.26,col:cols[i%cols.length],life:1,dec:.0065+Math.random()*.005});
    }
  };
  const addBurst=(cx,cy,n)=>{
    for(let i=0;i<n;i++){
      const ang=(Math.PI*2*i)/n+(Math.random()-.5)*.14;
      const spd=2.2+Math.random()*4.8;
      parts.push({k:'s',x:cx,y:cy,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,g:.055,sz:2.2+Math.random()*2,col:cols[Math.floor(Math.random()*cols.length)],life:1,dec:.014+Math.random()*.008});
    }
  };
  addConfetti(w/2,h*.48,68);
  addBurst(w*.22,h*.24,22);
  addBurst(w*.78,h*.22,22);
  if(waves>1){
    NY_T2=setTimeout(()=>{
      if(!dlg.open||REDUCED_MOTION())return;
      addBurst(w*.5,h*.18,26);
      addConfetti(w*.26,h*.52,26);
      addConfetti(w*.74,h*.52,26);
    },520);
  }
  const t0=performance.now();
  const maxMs=4200;
  const tick=now=>{
    if(!dlg.open||now-t0>maxMs){nyStopFx();return}
    ctx.clearRect(0,0,w,h);
    let alive=0;
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];
      p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;
      p.vx*=.99;p.life-=p.dec;
      if(p.life<=0||p.y>h+24){parts.splice(i,1);continue}
      alive++;
      ctx.globalAlpha=Math.max(0,p.life);
      ctx.fillStyle=p.col;
      if(p.k==='c'){
        p.rot+=p.vr;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
        ctx.fillRect(-p.sz/2,-p.sz*.32,p.sz,p.sz*.64);
        ctx.restore();
      }else{
        ctx.beginPath();ctx.arc(p.x,p.y,p.sz,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    if(alive>0||now-t0<700)NY_RAF=requestAnimationFrame(tick);
    else nyStopFx();
  };
  if(NY_RAF)cancelAnimationFrame(NY_RAF);
  NY_RAF=requestAnimationFrame(tick);
};
window.openNYSurprise=function(isAuto){
  const existing=$('#ny-dlg');
  if(existing){
    if(existing.open)return;
    existing.remove();
  }
  nyStopFx();
  const en=uiLang()=='en';
  const rawName=ME?.profile?.name?dname(ME.profile.name):'';
  const name=esc(rawName);
  const yearTxt=en?'2027':'២០២៧';
  const greeting=name
    ?(en?`Wishing <strong>${name}</strong> a bright and unforgettable 2027!`:`សូមជូនពរ <strong>${name}</strong> ក្នុងឆ្នាំថ្មី ២០២៧ នេះ!`)
    :(en?'Wishing every NGS student a bright and unforgettable 2027!':'សូមជូនពរសិស្សានុសិស្ស NGS ទាំងអស់ក្នុងឆ្នាំថ្មី ២០២៧ នេះ!');
  const wishes=en
    ?['🎯 Ace Grade A','💪 Good Health','✨ Endless Luck']
    :['🎯 ប្រឡងជាប់និទ្ទេស A','💪 សុខភាពល្អបរិបូរណ៍','✨ សំណាងល្អជានិច្ច'];
  const d=document.createElement('dialog');
  d.id='ny-dlg';
  d.className='ny-dlg no-print';
  d.setAttribute('closedby','any');
  d.setAttribute('aria-labelledby','ny-title');
  d.innerHTML=`<div class="ny-card">
    <button type="button" class="ny-x" data-ny="close" aria-label="${en?'Close':'បិទ'}"><i class="fa-solid fa-xmark"></i></button>
    <div class="ny-stage1">
      <span class="ny-year-pill">✦ ${yearTxt} ✦</span>
      <h1 id="ny-title" class="ny-title">${en?'New Year Surprise!':'កាដូឆ្នាំថ្មី ២០២៧!'}</h1>
      <p class="ny-sub">${en?'You received a special gift from NGS-HUB':'អ្នកទទួលបានកាដូពិសេសមួយពី NGS-HUB'}</p>
      <div class="ny-box-wrap">
        <div class="ny-halo" aria-hidden="true"></div>
        <span class="ny-spark s1" aria-hidden="true">✨</span>
        <span class="ny-spark s2" aria-hidden="true">🎆</span>
        <span class="ny-spark s3" aria-hidden="true">⭐</span>
        <span class="ny-spark s4" aria-hidden="true">✨</span>
        <button type="button" class="ny-box" data-ny="open" autofocus aria-label="${en?'Open New Year gift box':'បើកប្រអប់កាដូឆ្នាំថ្មី'}">
          <span class="ny-box-lid">
            <span class="ny-bow"><span class="ny-bow-knot"></span></span>
          </span>
          <span class="ny-box-body"></span>
        </button>
      </div>
      <button type="button" class="ny-tap-hint" data-ny="open">🎁 <span>${en?'Tap to open your gift':'ចុចដើម្បីបើកកាដូ'}</span></button>
    </div>
    <div class="ny-stage2" hidden>
      <div class="ny-big-ic" aria-hidden="true">🎉</div>
      <div><span class="ny-year-pill">✦ ${yearTxt} ✦</span></div>
      <h2 class="ny-title">${en?'Happy New Year 2027!':'សួស្តីឆ្នាំថ្មី ២០២៧!'}</h2>
      <p class="ny-msg">${greeting}<br>${en?'May this new year bring you joy, sharp focus, restful nights, strong health, and proud Grade A success on your national exam. Keep believing in yourself — you have got this!':'សូមឱ្យឆ្នាំថ្មីនេះនាំមកនូវសុភមង្គល កម្លាំងកាយចិត្តមាំមួន ប្រាជ្ញាភ្លឺថ្លា ការសម្រាកគ្រប់គ្រាន់ និងជោគជ័យនិទ្ទេស A ក្នុងការប្រឡងបាក់ឌុប។ ជឿជាក់លើខ្លួនឯង — អ្នកពិតជាអាចធ្វើបាន!'}</p>
      <div class="ny-wishes">${wishes.map(w=>`<span class="ny-wpill">${w}</span>`).join('')}</div>
      <p class="ny-sign">${en?'— With cheers from NGS-HUB 💛':'— ដោយសេចក្តីស្រឡាញ់ពី NGS-HUB 💛'}</p>
      <div class="ny-actions">
        <button type="button" class="ny-btn ny-btn-sec" data-ny="fx">✨ <span>${en?'Celebrate':'បាញ់កាំជ្រួច'}</span></button>
        <button type="button" class="ny-btn ny-btn-main" data-ny="close">${en?'Close':'បិទ'}</button>
      </div>
    </div>
  </div>`;
  let opened=false;
  const doOpen=()=>{
    if(opened)return;
    opened=true;
    lsSet(NY_KEY,'1');
    const card=d.querySelector('.ny-card');
    const s1=d.querySelector('.ny-stage1');
    const s2=d.querySelector('.ny-stage2');
    card?.classList.add('opening');
    if(typeof SFX!=='undefined')SFX.play('win');
    const reveal=()=>{
      if(!d.open)return;
      if(s1)s1.hidden=true;
      if(s2){s2.hidden=false;s2.classList.add('reveal')}
      const h2=s2?.querySelector('h2');
      if(h2){h2.id='ny-title-open';d.setAttribute('aria-labelledby','ny-title-open')}
      s2?.querySelector('[data-ny="close"]')?.focus({preventScroll:true});
      nyBurst(d,2);
    };
    if(REDUCED_MOTION())reveal();
    else NY_T1=setTimeout(reveal,320);
  };
  d.addEventListener('click',e=>{
    const btn=e.target.closest?.('[data-ny]');
    if(!btn)return;
    const act=btn.dataset.ny;
    if(act==='open')doOpen();
    else if(act==='fx'){if(typeof SFX!=='undefined')SFX.play('win');nyBurst(d,2)}
    else if(act==='close'){lsSet(NY_KEY,'1');nyCloseTop(d)}
  });
  d.addEventListener('keydown',e=>{
    if(e.key==='Escape')e.stopPropagation();
  });
  d.addEventListener('cancel',e=>{
    e.preventDefault();
    lsSet(NY_KEY,'1');
    nyCloseTop(d);
  });
  if(!('closedBy' in HTMLDialogElement.prototype)){
    const outside=ev=>{
      const r=d.getBoundingClientRect();
      return ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom;
    };
    let pressedOut=false;
    d.addEventListener('pointerdown',ev=>{pressedOut=outside(ev)});
    d.addEventListener('pointerup',ev=>{if(pressedOut&&outside(ev)){lsSet(NY_KEY,'1');nyCloseTop(d)}});
  }
  d.addEventListener('close',()=>{
    nyStopFx();
    d.returnValue='';
    lsSet(NY_KEY,'1');
    setTimeout(()=>{if(!d.open)d.remove()},40);
  });
  document.body.appendChild(d);
  if(isAuto)lsSet(NY_KEY,'1');
  try{d.showModal()}catch(err){d.setAttribute('open','')}
};
function nyMaybeAutoOpen(){
  if(!nyInWindow()||lsGet(NY_KEY)==='1')return;
  setTimeout(()=>{
    if($('#app')?.classList.contains('hide')||$('#gqv')||$('#qzv')||$('#aiv')||$('#ngs-calc-dlg')?.open||$('#ny-dlg')?.open)return;
    window.openNYSurprise(true);
  },650);
}
A.nySurprise=()=>window.openNYSurprise(false);
