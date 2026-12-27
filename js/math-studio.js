// ---------- CAMBODIAN MATH VARIATION TABLE (តារាងអថេរភាព) & 2D FUNCTION GRAPH SVG RENDERERS ----------
let _VUID=0;
// Convert user expression into clean KaTeX preview (e.g. (x^2+1)/(x-1) -> \frac{x^{2}+1}{x-1})
function exprToTex(raw){
  let s=String(raw||'').trim().replace(/^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*/i,'');
  if(!s)return '';
  // Normalize Unicode math symbols & superscripts so KaTeX NEVER throws on ², ³, −, ×, √, π
  const supMap={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
  s=s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,m=>'^('+[...m].map(c=>supMap[c]||'').join('')+')')
    .replace(/[−–—]/g,'-')
    .replace(/[×·]/g,'*')
    .replace(/÷/g,'/')
    .replace(/√\s*\(/g,'sqrt(').replace(/√([a-zA-Z0-9]+)/g,'sqrt($1)')
    .replace(/π/g,'pi')
    .replace(/\*\*/g,'^')
    .replace(/\*/g,' \\cdot ')
    .replace(/\be\^\(([^()]+)\)/g,'e^{$1}')
    .replace(/\be\^(-?[a-zA-Z0-9_.]+)/g,'e^{$1}')
    .replace(/\^\(([^()]+)\)/g,'^{$1}')
    .replace(/\^(-?[a-zA-Z0-9_.]+)/g,'^{$1}')
    .replace(/\bsqrt\(([^()]+)\)/gi,'\\sqrt{$1}')
    .replace(/\babs\(([^()]+)\)/gi,'|$1|')
    .replace(/\b(sin|cos|tan|ln|log)\b/gi,'\\$1')
    .replace(/\bpi\b/gi,'\\pi');
  // Pretty-print simple top-level or parenthesized fractions a/b
  s=s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g,'\\frac{$1}{$2}')
     .replace(/\(([^()]+)\)\s*\/\s*([a-zA-Z0-9^{}\\]+)/g,'\\frac{$1}{$2}')
     .replace(/([a-zA-Z0-9^{}\\]+)\s*\/\s*\(([^()]+)\)/g,'\\frac{$1}{$2}');
  return s;
}

function renderVarTableHTML(raw){
  try{
    const uid=++_VUID,rows={};
    for(const ln of String(raw||'').split(/\r?\n/)){
      const m=ln.match(/^\s*(x|f''|f'|y''|y'|f|y)\s*[:：=]\s*(.+)$/i);
      if(!m)continue;
      const k=m[1].toLowerCase().replace(/^y/,'f');
      // Preserve BOTH standalone `||` double bars AND inline split-limit cells `| -inf || +inf |` (zero leaked placeholders!)
      let safeRow=m[2];
      if(k!=='f'){
        safeRow=safeRow
          .replace(/([+-]|0)\s*\|\|/g,'$1 | ||')
          .replace(/\|\|\s*([+-]|0)/g,'|| | $1')
          .replace(/\|\|/g,'__DBAR__');
      }else{
        safeRow=safeRow
          .replace(/([^|\s][^|]*?)\s*\|\|\s*([^|\s][^|]*)/g,'$1__SPLIT__$2')
          .replace(/\|\|/g,'__DBAR__');
      }
      const parts=safeRow.split('|').map(s=>s.trim());
      rows[k]=parts.map(v=>v==='__DBAR__'?'||':v.replace(/__DBAR__/g,'||').replace(/__SPLIT__/g,' || '));
    }
    let xs=rows['x'];if(!xs||xs.length<2)return '';
    let d1=rows["f'"]||[],fx=rows['f']||[];

    const isArr=v=>/^(\/|\\|↗|↘|↑|↓|up|down|inc|dec)$/i.test(String(v||'').trim());
    const isUp=v=>/^(\/|↗|↑|up|inc)$/i.test(String(v||'').trim());
    const isBar=v=>String(v||'').trim()==='||';

    // Smart auto-alignment when AI writes compact x (e.g. 4 pts: -inf | -1 | 1 | +inf) and compact f' (5 cells: + | 0 | - | 0 | +) alongside full 7-cell f
    const maxLen=Math.max(xs.length,d1.length,fx.length);
    const hasEmptyX=xs.some(v=>v==='');
    if(!hasEmptyX&&xs.length>=2&&maxLen>xs.length&&2*xs.length-1>=maxLen){
      const expX=[];
      xs.forEach((v,i)=>{if(i>0)expX.push('');expX.push(v)});
      xs=expX;
    }
    const cols=Math.max(xs.length,d1.length,fx.length);
    // Align f' if it omits leading/trailing blank columns (length === cols - 2, starts & ends with + or -)
    if(d1.length&&d1.length===cols-2&&/^[+-]$/.test(d1[0])&&/^[+-]$/.test(d1[d1.length-1])){
      d1=['',...d1,''];
    }
    // Pad shorter rows to exact column count
    while(xs.length<cols)xs.push('');
    if(d1.length)while(d1.length<cols)d1.push('');
    if(fx.length)while(fx.length<cols)fx.push('');

    const fmtTok=v=>{
      if(!v||v==='||')return '';
      const t=String(v).trim();
      if(/^\$.*\$$/.test(t))return t;
      if(/^-\s*(?:inf(?:inity)?|∞)$/i.test(t))return '$-\\infty$';
      if(/^\+?\s*(?:inf(?:inity)?|∞)$/i.test(t))return '$+\\infty$';
      if(/^[-+]?\d+(?:[./]\d+)?$|^[a-zA-Z0-9_^{}\\()+-/]+$/.test(t)&&!/^[a-zA-Z]{4,}$/.test(t))return '$'+t+'$';
      return esc(t);
    };

    const xRow=xs.map(v=>isBar(v)?'<td class="vt-bar"></td>':`<td>${fmtTok(v)}</td>`).join('');
    const d1Row=d1.length?`<tr class="vt-d1"><th>$f'(x)$</th>${xs.map((_,i)=>{
      const v=(d1[i]||'').trim();
      if(isBar(v))return '<td class="vt-bar"></td>';
      if(v==='0')return '<td class="vt-z"><b>0</b></td>';
      if(v==='+'||v==='-')return `<td><span class="${v==='+'?'vt-sgn-p':'vt-sgn-m'}">${v}</span></td>`;
      return `<td>${fmtTok(v)}</td>`;
    }).join('')}</tr>`:'';
    const fxRow=fx.length?`<tr><th>$f(x)$</th>${xs.map((_,i)=>{
      const v=(fx[i]||'').trim();
      if(isBar(v))return '<td class="vt-bar"></td>';
      if(v.includes('||')){
        const [L,R]=v.split('||').map(s=>s.trim());
        const lUp=i>0&&isArr(fx[i-1])?isUp(fx[i-1]):null;
        const rUp=i+1<fx.length&&isArr(fx[i+1])?isUp(fx[i+1]):null;
        const lCls=lUp===true?'vt-val-hi':lUp===false?'vt-val-lo':'vt-val-mid';
        const rCls=rUp===false?'vt-val-hi':rUp===true?'vt-val-lo':'vt-val-mid';
        return `<td class="vt-fx"><div class="vt-split"><span class="${lCls}">${fmtTok(L)}</span><span class="${rCls}">${fmtTok(R)}</span></div></td>`;
      }
      if(isArr(v)){
        const up=isUp(v),mid=`vta_${uid}_${i}`;
        const y1=up?56:10,y2=up?10:56;
        return `<td class="vt-fx"><svg class="vt-arr" viewBox="0 0 84 66" preserveAspectRatio="none"><defs><marker id="${mid}" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto"><path d="M0,0.5 L6.5,3.5 L0,6.5 Z" fill="#38bdf8"/></marker></defs><line x1="7" y1="${y1}" x2="75" y2="${y2}" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" marker-end="url(#${mid})"/></svg></td>`;
      }
      const prevUp=i>0&&isArr(fx[i-1])?isUp(fx[i-1]):null;
      const nextUp=i+1<fx.length&&isArr(fx[i+1])?isUp(fx[i+1]):null;
      let cls='vt-val-mid';
      if(prevUp===true||nextUp===false)cls='vt-val-hi';
      else if(prevUp===false||nextUp===true)cls='vt-val-lo';
      return `<td class="vt-fx"><span class="${cls}">${fmtTok(v)}</span></td>`;
    }).join('')}</tr>`:'';
    return `<div class="vt-wrap noen" data-vtitle="តារាងអថេរភាពនៃ f(x)"><div class="vt-hd"><span class="vt-ht"><i class="fa-solid fa-table-cells"></i>តារាងអថេរភាពនៃ f(x)</span><button type="button" data-vzoom="1" class="vz-btn no-print"><i class="fa-solid fa-up-right-and-down-left-from-center"></i>ពង្រីក</button></div><div class="vt-sc"><div class="vt-frame"><table class="vt-tbl"><tbody><tr class="vt-x"><th>$x$</th>${xRow}</tr>${d1Row}${fxRow}</tbody></table></div></div></div>`;
  }catch(e){return ''}
}

function normMathExpr(raw){
  let s=String(raw||'').trim()
    .replace(/^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*/i,'')
    .replace(/²/g,'^2').replace(/³/g,'^3').replace(/⁴/g,'^4')
    .replace(/√\s*\(/g,'sqrt(').replace(/√([a-zA-Z0-9]+)/g,'sqrt($1)')
    .replace(/π/g,'pi')
    .replace(/[−–—]/g,'-')
    .replace(/[×·]/g,'*')
    .replace(/÷/g,'/')
    .replace(/\s+/g,'')
    .replace(/e\^(\([^)]+\)|[-+]?[a-zA-Z0-9_.]+)/g,'exp($1)')
    .replace(/\^/g,'**');
  // Safe implicit multiplication: 2x -> 2*x, 2( -> 2*(, )( -> )*(, )x -> )*x, x( -> x*(, 2sin -> 2*sin, xln -> x*ln
  s=s.replace(/(\d)(?=[xX(]|sin|cos|tan|abs|sqrt|exp|ln|log|pi)/gi,'$1*');
  s=s.replace(/\)(?=[0-9xX(]|sin|cos|tan|abs|sqrt|exp|ln|log|pi)/gi,')*');
  s=s.replace(/([xX])(?=\(|sin|cos|tan|abs|sqrt|exp|ln|log)/gi,'$1*');
  return s;
}
function compileMathFn(expr){
  try{
    const s=normMathExpr(expr);
    if(!s||/[^0-9xX+\-*/().,\sA-Za-z]/.test(s))return null;
    if(/\b(window|document|eval|Function|fetch|import|globalThis|constructor|proto|this|return)\b/i.test(s))return null;
    return new Function('x','const {sin,cos,tan,abs,sqrt,exp,log,pow,PI,E}=Math;const ln=Math.log,log10=Math.log10,pi=PI,e=E;return ('+s+');');
  }catch(e){return null}
}
function safeEvalFn(expr,x){
  try{
    const fn=typeof expr=='function'?expr:compileMathFn(expr);
    if(!fn)return NaN;
    const y=fn(x);
    return Number.isFinite(y)?y:NaN;
  }catch(e){return NaN}
}

function parseGraphJSON(raw){
  if(raw&&typeof raw=='object')return raw;
  let s=String(raw||'').trim();
  if(!s)return null;
  // Normalize smart quotes, Unicode minus/pi, and invalid JSON backslash escapes (e.g. \pi, \frac inside labels)
  const fixEsc=str=>str
    .replace(/[“”]/g,'"').replace(/[‘’]/g,"'")
    .replace(/\\(?!["\\/bfnrtu])/g,'\\\\')
    .replace(/,\s*([}\]])/g,'$1');
  if(s.includes('{')){
    const start=s.indexOf('{'),end=s.lastIndexOf('}');
    const body=fixEsc(end>start?s.slice(start,end+1):s.slice(start));
    try{const o=JSON.parse(body);if(o&&o.fn)return o}catch(e){}
    try{const o=JSON.parse(body.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g,'$1"$2":'));if(o&&o.fn)return o}catch(e){}
    // Stage 3: Safe JS-object evaluator for AI JSON containing math expressions like 2*pi-2.25, 3/2, Math.PI, or single quotes
    if(!/\b(window|document|eval|Function|fetch|import|globalThis|constructor|proto|__proto__|prototype|this|return|alert|localStorage|sessionStorage|XMLHttpRequest)\b/i.test(body)&&!/[;=`]/.test(body)){
      try{
        const evalBody=body.replace(/π/g,'pi').replace(/−/g,'-');
        const o=new Function('const {sin,cos,tan,abs,sqrt,exp,log,pow,PI,E}=Math;const ln=Math.log,log10=Math.log10,pi=PI,e=E;return ('+evalBody+');')();
        if(o&&typeof o=='object'&&o.fn)return o;
      }catch(e){}
    }
    // Stage 4: Ultimate field-by-field regex salvage (even if JSON was truncated or had a broken label!)
    const fm=body.match(/"?fn"?\s*:\s*["']([^"'\n]+)["']/i);
    if(fm){
      const cfg={fn:fm[1].replace(/\\\\/g,'\\').trim()};
      for(const k of ['xmin','xmax','ymin','ymax']){
        const km=body.match(new RegExp(`"?${k}"?\\s*:\\s*([-+0-9.*/()\\s]+)`,"i"));
        if(km){const v=safeEvalFn(km[1],0);if(Number.isFinite(v))cfg[k]=v}
      }
      for(const k of ['va','ha']){
        const am=body.match(new RegExp(`"?${k}"?\\s*:\\s*\\[([^\\]]*)\\]`,"i"));
        if(am)cfg[k]=am[1].split(',').map(x=>safeEvalFn(x,0)).filter(Number.isFinite);
      }
      const om=body.match(/"?oa"?\s*:\s*["']([^"'\n]*)["']/i);
      if(om&&om[1].trim())cfg.oa=om[1].trim();
      const tm=body.match(/"?tangents"?\s*:\s*\[([\s\S]*?)\]/i);
      if(tm){
        const tgs=[];
        for(const x0m of tm[1].matchAll(/"?x0"?\s*:\s*([-+0-9.*/()a-zA-Z\s]+)/gi)){
          const xv=safeEvalFn(x0m[1],0);
          if(Number.isFinite(xv))tgs.push({x0:xv,label:'(T)'});
        }
        if(tgs.length)cfg.tangents=tgs;
      }
      const pm=body.match(/"?pts"?\s*:\s*\[([\s\S]*?)\]\s*(?:,|}|$)/i);
      if(pm){
        const pts=[];
        for(const p of pm[1].matchAll(/\[\s*([^,\]]+)\s*,\s*([^,\]]+)(?:\s*,\s*["']([^"'\]]*)["'])?\s*\]/g)){
          const px=safeEvalFn(p[1],0),py=safeEvalFn(p[2],0);
          if(Number.isFinite(px)&&Number.isFinite(py))pts.push([px,py,p[3]||'']);
        }
        if(pts.length)cfg.pts=pts;
      }
      return cfg;
    }
  }
  const cfg={};
  for(const ln of s.split(/\r?\n/)){
    const m=ln.match(/^\s*([a-zA-Z_]+)\s*[:=]\s*(.+)$/);
    if(!m)continue;
    const k=m[1].toLowerCase(),v=m[2].trim().replace(/^["']|["']$/g,'');
    if(['xmin','xmax','ymin','ymax'].includes(k))cfg[k]=+v;
    else if(['va','ha'].includes(k))cfg[k]=v.replace(/[\[\]]/g,'').split(',').map(Number).filter(Number.isFinite);
    else cfg[k]=v;
  }
  return cfg.fn?cfg:null;
}

function renderGraphSVG(raw){
  try{
    const cfg=parseGraphJSON(raw);
    if(!cfg||!cfg.fn)return '';
    const fnC=compileMathFn(cfg.fn);
    if(!fnC)return '';
    const xmin=Number.isFinite(+cfg.xmin)?+cfg.xmin:-5,xmax=Number.isFinite(+cfg.xmax)?+cfg.xmax:5;
    const ymin=Number.isFinite(+cfg.ymin)?+cfg.ymin:-4,ymax=Number.isFinite(+cfg.ymax)?+cfg.ymax:6;
    if(xmax<=xmin||ymax<=ymin)return '';
    const uid=++_VUID,cid='fgc_'+uid,axId='fgax_'+uid;
    const W=460,H=320,P=32,pw=W-P*2,ph=H-P*2;
    const sx=x=>P+(x-xmin)/(xmax-xmin)*pw;
    const sy=y=>P+(ymax-y)/(ymax-ymin)*ph;
    const niceStep=span=>{
      const r=span/8;
      if(r<=0.5)return 0.5;
      if(r<=1)return 1;
      if(r<=2)return 2;
      if(r<=5)return 5;
      return Math.ceil(r/5)*5;
    };
    const stepX=niceStep(xmax-xmin),stepY=niceStep(ymax-ymin);
    const fmtN=v=>Math.abs(v-Math.round(v))<1e-6?String(Math.round(v)):String(+v.toFixed(1));
    let bg='',plot='',ov='';
    const yAxisX=xmin<=0&&xmax>=0?sx(0):P;
    const xAxisY=ymin<=0&&ymax>=0?sy(0):H-P;
    for(let gx=Math.ceil(xmin/stepX)*stepX;gx<=xmax+1e-9;gx+=stepX){
      const px=sx(gx);
      bg+=`<line x1="${px.toFixed(1)}" y1="${P}" x2="${px.toFixed(1)}" y2="${H-P}" stroke="var(--g-grid)" stroke-width="1"/>`;
      if(Math.abs(gx)>1e-6){
        bg+=`<line x1="${px.toFixed(1)}" y1="${(xAxisY-3).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(xAxisY+3).toFixed(1)}" stroke="var(--g-axis)" stroke-width="1.1"/>`;
        bg+=`<text x="${px.toFixed(1)}" y="${Math.min(H-8,xAxisY+14).toFixed(1)}" font-size="9.5" fill="var(--g-tick)" text-anchor="middle">${fmtN(gx)}</text>`;
      }
    }
    for(let gy=Math.ceil(ymin/stepY)*stepY;gy<=ymax+1e-9;gy+=stepY){
      const py=sy(gy);
      bg+=`<line x1="${P}" y1="${py.toFixed(1)}" x2="${W-P}" y2="${py.toFixed(1)}" stroke="var(--g-grid)" stroke-width="1"/>`;
      if(Math.abs(gy)>1e-6){
        bg+=`<line x1="${(yAxisX-3).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(yAxisX+3).toFixed(1)}" y2="${py.toFixed(1)}" stroke="var(--g-axis)" stroke-width="1.1"/>`;
        bg+=`<text x="${Math.max(24,yAxisX-7).toFixed(1)}" y="${(py+3.2).toFixed(1)}" font-size="9.5" fill="var(--g-tick)" text-anchor="end">${fmtN(gy)}</text>`;
      }
    }
    if(ymin<=0&&ymax>=0){
      bg+=`<line x1="${P}" y1="${xAxisY.toFixed(1)}" x2="${W-P+6}" y2="${xAxisY.toFixed(1)}" stroke="var(--g-axis)" stroke-width="1.6" marker-end="url(#${axId})"/>`;
      bg+=`<text x="${W-P+5}" y="${(xAxisY-7).toFixed(1)}" font-size="11.5" font-weight="800" font-style="italic" fill="var(--g-lbl)" text-anchor="end">x</text>`;
    }
    if(xmin<=0&&xmax>=0){
      bg+=`<line x1="${yAxisX.toFixed(1)}" y1="${H-P}" x2="${yAxisX.toFixed(1)}" y2="${P-6}" stroke="var(--g-axis)" stroke-width="1.6" marker-end="url(#${axId})"/>`;
      bg+=`<text x="${(yAxisX+9).toFixed(1)}" y="${P+6}" font-size="11.5" font-weight="800" font-style="italic" fill="var(--g-lbl)">y</text>`;
    }
    if(xmin<=0&&xmax>=0&&ymin<=0&&ymax>=0){
      bg+=`<text x="${(yAxisX-6).toFixed(1)}" y="${(xAxisY+13).toFixed(1)}" font-size="10" font-weight="700" fill="var(--g-tick)" text-anchor="end">O</text>`;
    }

    const vas=(Array.isArray(cfg.va)?cfg.va:[]).map(Number).filter(Number.isFinite);
    const has=(Array.isArray(cfg.ha)?cfg.ha:[]).map(Number).filter(Number.isFinite);
    const hasOa=!!(cfg.oa&&String(cfg.oa).trim());
    const totAsym=vas.length+has.length+(hasOa?1:0);
    let asymIdx=0;
    const asymLbl=()=>totAsym<=1?'(d)':`(d${'₁₂₃₄'[asymIdx-1]||asymIdx})`;
    vas.forEach(a=>{
      if(a<=xmin||a>=xmax)return;
      asymIdx++;const px=sx(a);
      plot+=`<line x1="${px.toFixed(1)}" y1="${P}" x2="${px.toFixed(1)}" y2="${H-P}" stroke="var(--g-asym)" stroke-width="1.6" stroke-dasharray="6,4"/>`;
      ov+=`<text x="${Math.min(W-P-18,px+5).toFixed(1)}" y="${P+14}" font-size="10.5" font-weight="700" fill="var(--g-asym)">${asymLbl()}</text>`;
    });
    has.forEach(b=>{
      if(b<=ymin||b>=ymax)return;
      asymIdx++;const py=sy(b);
      plot+=`<line x1="${P}" y1="${py.toFixed(1)}" x2="${W-P}" y2="${py.toFixed(1)}" stroke="var(--g-asym)" stroke-width="1.6" stroke-dasharray="6,4"/>`;
      ov+=`<text x="${W-P-26}" y="${Math.max(P+13,py-6).toFixed(1)}" font-size="10.5" font-weight="700" fill="var(--g-asym)">${asymLbl()}</text>`;
    });
    if(hasOa){
      const oaFn=compileMathFn(cfg.oa);
      if(oaFn){
        const yL=safeEvalFn(oaFn,xmin),yR=safeEvalFn(oaFn,xmax);
        if(Number.isFinite(yL)&&Number.isFinite(yR)){
          asymIdx++;
          plot+=`<line x1="${sx(xmin).toFixed(1)}" y1="${sy(yL).toFixed(1)}" x2="${sx(xmax).toFixed(1)}" y2="${sy(yR).toFixed(1)}" stroke="var(--g-asym)" stroke-width="1.6" stroke-dasharray="6,4"/>`;
          const xm=xmin+(xmax-xmin)*0.78,ym=safeEvalFn(oaFn,xm);
          if(Number.isFinite(ym)&&ym>ymin+0.4&&ym<ymax-0.4)ov+=`<text x="${sx(xm).toFixed(1)}" y="${(sy(ym)-6).toFixed(1)}" font-size="10.5" font-weight="700" fill="var(--g-asym)">${asymLbl()}</text>`;
        }
      }
    }

    const tangList=[];
    if(Array.isArray(cfg.tangents))tangList.push(...cfg.tangents);
    if(cfg.tan)tangList.push(typeof cfg.tan=='string'?{expr:cfg.tan,label:'(T)'}:cfg.tan);
    let hasTan=false;
    tangList.forEach((tg,ti)=>{
      let tFn=null,lbl=tg?.label||(tangList.length<=1?'(T)':`(T${ti+1})`);
      if(tg&&typeof tg=='object'&&Number.isFinite(+tg.x0)){
        const x0=+tg.x0,y0=safeEvalFn(fnC,x0),h=1e-4,m=(safeEvalFn(fnC,x0+h)-safeEvalFn(fnC,x0-h))/(2*h);
        if(Number.isFinite(y0)&&Number.isFinite(m))tFn=x=>m*(x-x0)+y0;
      }else if(tg?.expr||typeof tg=='string'){
        tFn=compileMathFn(typeof tg=='string'?tg:tg.expr);
      }
      if(!tFn)return;
      const yL=safeEvalFn(tFn,xmin),yR=safeEvalFn(tFn,xmax);
      if(!Number.isFinite(yL)||!Number.isFinite(yR))return;
      hasTan=true;
      plot+=`<line x1="${sx(xmin).toFixed(1)}" y1="${sy(yL).toFixed(1)}" x2="${sx(xmax).toFixed(1)}" y2="${sy(yR).toFixed(1)}" stroke="var(--g-tan)" stroke-width="1.7" stroke-dasharray="5,4"/>`;
      const lx=Number.isFinite(+tg?.x0)?(+tg.x0+(xmax-xmin)*0.07):(xmin+(xmax-xmin)*0.62);
      const ly=safeEvalFn(tFn,lx);
      if(Number.isFinite(ly)&&ly>ymin+0.3&&ly<ymax-0.3)ov+=`<text x="${sx(lx).toFixed(1)}" y="${(sy(ly)-6).toFixed(1)}" font-size="10.5" font-weight="800" fill="var(--g-tan)">${esc(lbl)}</text>`;
    });

    const N=420,dx=(xmax-xmin)/N,ySpan=ymax-ymin;
    let d='',pen=false,prevY=null,cLblPt=null;
    for(let i=0;i<=N;i++){
      const xv=xmin+i*dx,yv=safeEvalFn(fnC,xv);
      const nearVA=vas.some(a=>Math.abs(xv-a)<dx*1.1);
      if(!Number.isFinite(yv)||nearVA||yv<ymin-ySpan*0.6||yv>ymax+ySpan*0.6){pen=false;prevY=null;continue}
      if(prevY!=null&&Math.abs(yv-prevY)>ySpan*0.6){pen=false}
      const px=sx(xv),py=sy(yv);
      d+=(pen?'L':'M')+px.toFixed(1)+','+py.toFixed(1)+' ';
      if(i>N*0.68&&i<N*0.86&&yv>ymin+ySpan*0.14&&yv<ymax-ySpan*0.16&&!cLblPt)cLblPt=[px,py];
      pen=true;prevY=yv;
    }
    if(d)plot+=`<path d="${d}" fill="none" stroke="var(--g-curve)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(cLblPt)ov+=`<text x="${cLblPt[0].toFixed(1)}" y="${Math.max(P+14,cLblPt[1]-10).toFixed(1)}" font-size="11.5" font-weight="800" fill="var(--g-curve)">(C)</text>`;

    const cleanSvgLbl=v=>plainTex(String(v||'').replace(/^\$+|\$+$/g,'')).slice(0,22);
    if(Array.isArray(cfg.pts)){
      cfg.pts.forEach(pt=>{
        let x,y,lbl='';
        if(Array.isArray(pt)&&pt.length>=2){x=typeof pt[0]=='number'?pt[0]:safeEvalFn(pt[0],0);y=typeof pt[1]=='number'?pt[1]:safeEvalFn(pt[1],0);lbl=pt[2]||''}
        else if(pt&&typeof pt=='object'){x=typeof pt.x=='number'?pt.x:safeEvalFn(pt.x,0);y=typeof pt.y=='number'?pt.y:safeEvalFn(pt.y,0);lbl=pt.label||pt.name||''}
        else return;
        if(!Number.isFinite(x)||!Number.isFinite(y))return;
        const px=sx(x),py=sy(y);
        if(px<P+2||px>W-P-2||py<P+2||py>H-P-2)return;
        ov+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="var(--g-pt)" stroke="var(--g-pt-ring)" stroke-width="1.6"/>`;
        const cl=cleanSvgLbl(lbl);
        if(cl){
          const lx=px>W-P-40?px-10:px+7,anch=px>W-P-40?'end':'start',ly=py<P+20?py+14:py-7;
          ov+=`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anch}" font-size="10.5" font-weight="800" fill="var(--g-lbl)">${esc(cl)}</text>`;
        }
      });
    }
    const cleanExprDisp=String(cfg.title||('y = '+String(cfg.fn).replace(/\*\*/g,'^').replace(/\*/g,'')));
    const leg=`<span class="fg-leg"><i style="background:var(--g-curve)"></i>(C) ${esc(cleanExprDisp)}</span>`
      +(totAsym?`<span class="fg-leg" style="color:var(--g-asym)"><i style="background:var(--g-asym)"></i>អាស៊ីមតូត</span>`:'')
      +(hasTan?`<span class="fg-leg" style="color:var(--g-tan)"><i style="background:var(--g-tan)"></i>បន្ទាត់ប៉ះ (T)</span>`:'');
    return `<div class="fg-wrap noen" data-vtitle="ក្រាបតំណាងអនុគមន៍"><div class="fg-hd"><span class="fg-ht"><i class="fa-solid fa-chart-line"></i>ក្រាបតំណាងអនុគមន៍ / រូបភាព</span><button type="button" data-vzoom="1" class="vz-btn no-print"><i class="fa-solid fa-up-right-and-down-left-from-center"></i>ពង្រីក</button></div><svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${cid}"><rect x="${P}" y="${P}" width="${pw}" height="${ph}"/></clipPath><marker id="${axId}" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto"><path d="M0,0.5 L6.5,3.5 L0,6.5 Z" fill="var(--g-axis)"/></marker></defs>${bg}<g clip-path="url(#${cid})">${plot}</g>${ov}</svg><div class="fg-cap">${leg}</div></div>`;
  }catch(e){return ''}
}

// Full-Screen Visual Expand / Zoom Modal (works from Graph tab, AI Tutor, Worksheets & Practice Room)
function openVisualZoom(wrapEl){
  if(!wrapEl)return;
  if(wrapEl.id==='mg-canvas'&&MG.res){openInteractiveGraphZoom();return}
  let m=$('#vz-m');if(m)m.remove();
  const title=wrapEl.dataset.vtitle||'ក្រាប / តារាងអថេរភាព';
  const hasSvg=!!wrapEl.querySelector('svg')&&wrapEl.classList.contains('fg-wrap');
  let sc=1,tx=0,ty=0;
  m=document.createElement('div');m.id='vz-m';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  m.innerHTML=`<div class="wtop">
    <div class="min-w-0 flex-1"><b class="block text-sm truncate">${esc(title)}</b><span id="vz-pct" class="text-[11px] text-slate-400">100%</span></div>
    <button type="button" data-vz="out" class="wib" aria-label="បង្រួម"><i class="fa-solid fa-magnifying-glass-minus text-xs"></i></button>
    <button type="button" data-vz="rst" class="wib text-xs font-bold" aria-label="100%">1:1</button>
    <button type="button" data-vz="in" class="wib" aria-label="ពង្រីក"><i class="fa-solid fa-magnifying-glass-plus text-xs"></i></button>
    ${hasSvg?'<button type="button" data-vz="png" class="btn btn-sec !min-h-[34px] !py-1 !px-2.5 text-xs"><i class="fa-solid fa-download text-sky-400"></i>PNG</button>':''}
    <button type="button" data-vz="close" class="wib" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button>
  </div>
  <div class="vz-body"><div class="vz-stage"></div><span class="mg-hint-ov no-print">${isEN()?'Drag to move · Pinch or scroll to zoom':'អូសដើម្បីផ្លាស់ទី · ទាញម្រាមដៃ ឬរំកិលដើម្បីពង្រីក'}</span></div>`;
  const body=m.querySelector('.vz-body'),stage=m.querySelector('.vz-stage');
  const clone=wrapEl.cloneNode(true);
  clone.querySelectorAll('.vz-btn,.mg-hint-ov').forEach(b=>b.remove());
  stage.appendChild(clone);
  const applyZ=()=>{
    stage.style.transform=`translate3d(${tx}px,${ty}px,0) scale(${sc})`;
    const p=m.querySelector('#vz-pct');if(p)p.textContent=Math.round(sc*100)+'%';
  };
  // Smooth 1-finger drag-to-pan + 2-finger pinch-to-zoom + wheel zoom
  const pts=new Map();
  let drag0=null,pinch0=null;
  const dist2=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  const mid2=()=>{const [a,b]=[...pts.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  body.onpointerdown=e=>{
    if(e.button&&e.button!==0)return;
    body.setPointerCapture?.(e.pointerId);
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){
      body.classList.add('drag');
      drag0={x:e.clientX,y:e.clientY,tx,ty};
      pinch0=null;
    }else if(pts.size===2){
      drag0=null;
      const md=mid2();
      pinch0={d:Math.max(10,dist2()),sc,tx,ty,mx:md.x,my:md.y};
    }
  };
  body.onpointermove=e=>{
    if(!pts.has(e.pointerId))return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&pinch0){
      const d=Math.max(10,dist2()),md=mid2();
      sc=Math.max(0.5,Math.min(4,+(pinch0.sc*(d/pinch0.d)).toFixed(3)));
      tx=pinch0.tx+(md.x-pinch0.mx);
      ty=pinch0.ty+(md.y-pinch0.my);
      applyZ();
    }else if(pts.size===1&&drag0){
      tx=drag0.tx+(e.clientX-drag0.x);
      ty=drag0.ty+(e.clientY-drag0.y);
      applyZ();
    }
  };
  const endP=e=>{
    pts.delete(e.pointerId);
    if(pts.size<2)pinch0=null;
    if(pts.size===1){
      const [p]=[...pts.values()];
      drag0={x:p.x,y:p.y,tx,ty};
    }else if(pts.size===0){
      drag0=null;body.classList.remove('drag');
    }
  };
  body.onpointerup=endP;body.onpointercancel=endP;
  body.onwheel=e=>{
    e.preventDefault();
    const f=e.deltaY>0?0.88:1.14;
    sc=Math.max(0.5,Math.min(4,+(sc*f).toFixed(3)));
    applyZ();
  };
  body.ondblclick=()=>{sc=1;tx=0;ty=0;applyZ()};
  m.onclick=e=>{
    const b=e.target.closest('[data-vz]');if(!b)return;
    const a=b.dataset.vz;
    if(a=='close'){m.remove();return}
    if(a=='in'){sc=Math.min(4,+(sc+0.25).toFixed(2));applyZ()}
    else if(a=='out'){sc=Math.max(0.5,+(sc-0.25).toFixed(2));applyZ()}
    else if(a=='rst'){sc=1;tx=0;ty=0;applyZ()}
    else if(a=='png'){
      const svg=clone.querySelector('svg');if(!svg)return;
      const cs=getComputedStyle(clone);
      let s=new XMLSerializer().serializeToString(svg);
      ['--g-bg','--g-frame','--g-grid','--g-axis','--g-tick','--g-curve','--g-asym','--g-tan','--g-pt','--g-pt-ring','--g-lbl'].forEach(v=>{
        const val=cs.getPropertyValue(v).trim()||'#38bdf8';
        s=s.split(`var(${v})`).join(val);
      });
      const bgCol=cs.getPropertyValue('--g-bg').trim()||'#0a1524';
      const img=new Image();
      img.onload=()=>{
        const c=document.createElement('canvas');c.width=1380;c.height=960;
        const ctx=c.getContext('2d');ctx.fillStyle=bgCol;ctx.fillRect(0,0,c.width,c.height);
        ctx.drawImage(img,0,0,c.width,c.height);
        const aEl=document.createElement('a');aEl.download='NGS-HUB-Graph.png';aEl.href=c.toDataURL('image/png');aEl.click();
        toast('បានទាញយករូបក្រាប PNG ✓');
      };
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
    }
  };
  document.body.appendChild(m);
}

// Full-Screen LIVE Interactive Math Graph (Real Mathematical Pan, Pinch-to-Zoom, Scroll-to-Zoom, Layer Toggles & Tangent Slider)
function openInteractiveGraphZoom(){
  const res=MG.res;if(!res)return;
  if(!MG.vp)MG.vp={...res.defVp};
  let m=$('#vz-m');if(m)m.remove();
  const en=isEN();
  m=document.createElement('div');m.id='vz-m';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
  let ro=null;
  const fitAspect=(vp,w,h)=>{
    if(!w||!h)return vp;
    const cx=(vp.xmin+vp.xmax)/2,cy=(vp.ymin+vp.ymax)/2;
    const xSpan=Math.max(1.2,vp.xmax-vp.xmin);
    const ySpan=Math.max(1.2,Math.min(120,xSpan*(h/w)));
    return {xmin:+(cx-xSpan/2).toFixed(3),xmax:+(cx+xSpan/2).toFixed(3),ymin:+(cy-ySpan/2).toFixed(3),ymax:+(cy+ySpan/2).toFixed(3)};
  };
  const closeModal=()=>{
    try{ro?.disconnect()}catch(e){}
    // Restore comfortable landscape aspect ratio for the inline card around the same center & x-span
    if(MG.vp)MG.vp=fitAspect(MG.vp,520,360);
    m.remove();
    paintMgStudyOut();
  };
  let firstFit=true;
  const paintModal=()=>{
    try{ro?.disconnect()}catch(e){}
    const L=MG.layers,vp=MG.vp;
    const xSpan=Math.max(0.5,vp.xmax-vp.xmin);
    const tanMin=+(vp.xmin+xSpan*0.05).toFixed(2),tanMax=+(vp.xmax-xSpan*0.05).toFixed(2);
    const tog=(id,km,enL)=>`<button type="button" data-vz="tog" data-vv="${id}" class="mg-tog !py-1 !px-2 !text-[11px]${L[id]?' on':''}"><span class="mg-chk">✓</span><span>${en?enL:km}</span></button>`;
    m.innerHTML=`<div class="wtop">
      <div class="min-w-0 flex-1"><b class="block text-sm truncate">${en?'Graph (Cf)':'ក្រាបតំណាងអនុគមន៍ (Cf)'}</b><span class="text-[11px] text-slate-400 block truncate">f(x) = ${esc(res.expr)}</span></div>
      <button type="button" data-vz="in" class="wib" title="ពង្រីក" aria-label="ពង្រីក"><i class="fa-solid fa-plus text-xs"></i></button>
      <button type="button" data-vz="out" class="wib" title="បង្រួម" aria-label="បង្រួម"><i class="fa-solid fa-minus text-xs"></i></button>
      <button type="button" data-vz="fit" class="wib" title="សមល្មម" aria-label="Fit"><i class="fa-solid fa-expand text-xs"></i></button>
      <button type="button" data-vz="home" class="wib" title="ដើមវិញ" aria-label="Home"><i class="fa-solid fa-house text-xs"></i></button>
      <button type="button" data-vz="png" class="wib" title="PNG" aria-label="PNG"><i class="fa-solid fa-download text-sky-400 text-xs"></i></button>
      <button type="button" data-vz="close" class="wib" aria-label="បិទ"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="vz-gwrap">
      <div class="flex flex-wrap items-center gap-1.5">
        ${tog('asym','អាស៊ីមតូត','Asymptotes')}
        ${tog('pts','ចំណុចពិសេស','Special points')}
        ${tog('grid','ក្រឡា','Grid')}
        ${tog('pi','មាត្រដ្ឋាន π','π scale')}
        ${tog('tan','បន្ទាត់ប៉ះ','Tangent')}
      </div>
      ${L.tan?`<div class="mg-tanbox !py-2 !px-3">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="font-bold text-amber-400">$x_0 =$</span>
          <input id="vz-tx" type="number" step="0.1" value="${MG.tanX}" class="inp !py-1 !px-2 text-center font-mono text-xs" style="width:4.2rem">
          <input id="vz-ts" type="range" min="${tanMin}" max="${tanMax}" step="0.05" value="${Math.max(tanMin,Math.min(tanMax,MG.tanX))}" class="mg-range flex-1 min-w-[100px]">
          <span id="vz-teq" class="font-bold text-amber-300 text-xs">$T:\\; ${fmtTanEqTex(res,MG.tanX)}$</span>
        </div>
      </div>`:''}
      <div id="vz-gcan" class="mg-canvas fg-wrap vz-gcanvas !p-0 !m-0 !max-w-none">
        <span class="mg-hint-ov no-print">${en?'Drag to pan · Pinch or scroll to zoom':'អូសដើម្បីផ្លាស់ទី · ទាញម្រាមដៃ ឬរំកិលដើម្បីពង្រីក'}</span>
      </div>
    </div>`;
    rm(m);
    const can=m.querySelector('#vz-gcan');
    const renderFull=()=>{
      if(!can)return;
      const w=Math.max(240,Math.round(can.clientWidth||window.innerWidth-20));
      const h=Math.max(240,Math.round(can.clientHeight||window.innerHeight-180));
      if(firstFit){MG.vp=fitAspect(MG.vp,w,h);firstFit=false}
      const curSvg=can.querySelector('svg');
      const tmp=document.createElement('div');
      tmp.innerHTML=renderInteractiveGraphSVG(res,MG.vp,MG.layers,MG.tanX,{W:w,H:h,P:0});
      if(curSvg&&tmp.firstChild)curSvg.replaceWith(tmp.firstChild);
      else if(tmp.firstChild)can.insertBefore(tmp.firstChild,can.firstChild);
    };
    renderFull();
    wireInteractiveGraph(can,m.querySelector('#vz-ts'),m.querySelector('#vz-tx'),m.querySelector('#vz-teq'),true);
    if(typeof ResizeObserver!=='undefined'&&can){
      ro=new ResizeObserver(()=>{if($('#vz-m')===m)renderFull()});
      ro.observe(can);
    }
  };
  m.onclick=e=>{
    const b=e.target.closest('[data-vz]');if(!b)return;
    const a=b.dataset.vz,vp=MG.vp,cx=(vp.xmin+vp.xmax)/2,cy=(vp.ymin+vp.ymax)/2;
    const can=m.querySelector('#vz-gcan'),cw=can?.clientWidth||520,ch=can?.clientHeight||360;
    if(a=='close'){closeModal();return}
    if(a=='tog'){MG.layers[b.dataset.vv]=!MG.layers[b.dataset.vv];paintModal();return}
    if(a=='in'){
      const rx=Math.max(0.6,(vp.xmax-vp.xmin)/2*0.75),ry=Math.max(0.6,(vp.ymax-vp.ymin)/2*0.75);
      MG.vp={xmin:+(cx-rx).toFixed(3),xmax:+(cx+rx).toFixed(3),ymin:+(cy-ry).toFixed(3),ymax:+(cy+ry).toFixed(3)};
      paintModal();return;
    }
    if(a=='out'){
      const rx=Math.min(60,(vp.xmax-vp.xmin)/2*1.35),ry=Math.min(60,(vp.ymax-vp.ymin)/2*1.35);
      MG.vp={xmin:+(cx-rx).toFixed(3),xmax:+(cx+rx).toFixed(3),ymin:+(cy-ry).toFixed(3),ymax:+(cy+ry).toFixed(3)};
      paintModal();return;
    }
    if(a=='fit'){MG.vp=fitAspect({...res.defVp},cw,ch);paintModal();return}
    if(a=='home'){MG.vp=fitAspect({xmin:-5,xmax:5,ymin:-5,ymax:5},cw,ch);paintModal();return}
    if(a=='png'){
      const svg=can?.querySelector('svg');if(!svg)return;
      const cs=getComputedStyle(can);
      let s=new XMLSerializer().serializeToString(svg);
      ['--g-bg','--g-frame','--g-grid','--g-axis','--g-tick','--g-curve','--g-asym','--g-tan','--g-pt','--g-pt-ring','--g-lbl'].forEach(v=>{
        const val=cs.getPropertyValue(v).trim()||'#38bdf8';
        s=s.split(`var(${v})`).join(val);
      });
      const bgCol=cs.getPropertyValue('--g-bg').trim()||'#0a1524';
      const vb=(svg.getAttribute('viewBox')||'0 0 520 360').split(/\s+/).map(Number);
      const sw0=vb[2]||520,sh0=vb[3]||360,scale=Math.min(3,1800/Math.max(sw0,sh0));
      const img=new Image();
      img.onload=()=>{
        const c=document.createElement('canvas');c.width=Math.round(sw0*scale);c.height=Math.round(sh0*scale);
        const ctx=c.getContext('2d');ctx.fillStyle=bgCol;ctx.fillRect(0,0,c.width,c.height);
        ctx.drawImage(img,0,0,c.width,c.height);
        const aEl=document.createElement('a');aEl.download='NGS-HUB-Graph.png';aEl.href=c.toDataURL('image/png');aEl.click();
        toast('បានទាញយករូបក្រាប PNG ✓');
      };
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
    }
  };
  document.body.appendChild(m);
  paintModal();
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-vzoom]');
  if(!b)return;
  const wrap=b.closest('.vt-wrap,.fg-wrap');
  if(wrap){e.stopPropagation();openVisualZoom(wrap)}
});
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#vz-m'))$('#vz-m').remove()});

// ---------- MATH FUNCTION STUDY & INTERACTIVE GRAPH STUDIO (Clean, Full 9-Section Offline + AI, Zero Examples) ----------
const MG={
  expr:'',hist:[''],hIdx:0,
  ivLo:'',ivHi:'',ivLoInc:false,ivHiInc:false,ivOpen:false,kbdOpen:false,
  subTab:'rep',analyzed:false,res:null,decMode:false,cellFlip:{},
  layers:{asym:true,pts:true,grid:true,pi:false,tan:false},
  vp:null,tanX:0,
  busy:false,photo:null,aiRes:null
};
const MG_KEYS=[
  ['x²','x^2'],['x³','x^3'],['xⁿ','^'],['( )','()'],['/','/'],
  ['√','sqrt()'],['eˣ','e^x'],['ln','ln()'],['sin','sin()'],['cos','cos()'],['tan','tan()'],['|x|','abs()'],['π','pi']
];
const MG_IVS=[
  ['ដែនកំណត់ធម្មជាតិ','Natural domain','',false,'',false],
  ['[0, +∞)','[0, +∞)','0',true,'',false],
  ['(0, +∞)','(0, +∞)','0',false,'',false],
  ['[0, 2π]','[0, 2π]','0',true,'2pi',true],
  ['[-π, π]','[-π, π]','-pi',true,'pi',true],
  ['(-π/2, π/2)','(-π/2, π/2)','-pi/2',false,'pi/2',false],
  ['[-3, 3]','[-3, 3]','-3',true,'3',true]
];

function parseBoundVal(s){
  const t=String(s??'').trim();
  if(!t||/^[+-]?\s*(?:inf(?:inity)?|∞)$/i.test(t))return null;
  const v=safeEvalFn(t,0);
  return Number.isFinite(v)?v:null;
}

// Convert numeric value to clean exact fraction / pi multiple in LaTeX
function toFracTex(v,forceDec=false){
  if(!Number.isFinite(v))return '';
  if(Math.abs(v)<1e-4)return '0';
  if(forceDec){
    const s=Math.abs(v-Math.round(v))<1e-4?String(Math.round(v)):v.toFixed(2).replace(/\.?0+$/,'');
    return s==='-0'?'0':s;
  }
  if(Math.abs(v-Math.round(v))<1e-3)return String(Math.round(v));
  // Check simple multiples of pi (e.g. pi/2, -pi, 2pi)
  const piR=v/Math.PI;
  if(Math.abs(piR)>0.1&&Math.abs(piR)<12){
    for(const den of [1,2,3,4,6]){
      const num=Math.round(piR*den);
      if(num!==0&&Math.abs(piR-num/den)<2e-3){
        const sg=num<0?'-':'',an=Math.abs(num);
        const g=(a,b)=>b?g(b,a%b):a,d=g(an,den),n2=an/d,d2=den/d;
        if(d2===1)return sg+(n2===1?'\\pi':n2+'\\pi');
        return `${sg}\\frac{${n2===1?'':n2}\\pi}{${d2}}`;
      }
    }
  }
  // Check exact small rational fractions (denominators 2..24)
  for(const den of [2,3,4,5,6,7,8,9,10,12,15,16,20,24]){
    const num=Math.round(v*den);
    if(Math.abs(v-num/den)<1.5e-3){
      const sg=num<0?'-':'',an=Math.abs(num);
      const gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(an,den),n2=an/g,d2=den/g;
      return d2===1?sg+n2:`${sg}\\frac{${n2}}{${d2}}`;
    }
  }
  return v.toFixed(2).replace(/\.?0+$/,'');
}
function fmtCleanVal(v){return toFracTex(v,false)}

// Lightweight Symbolic AST Parser & Differentiator for clean f'(x) and f''(x)
function symDiffExpr(rawExpr,order=1){
  try{
    const s=normMathExpr(rawExpr).replace(/\*\*/g,'^');
    if(!s||s.length>90)return '';
    // Tokenize
    const toks=[];let i=0;
    while(i<s.length){
      const c=s[i];
      if(/\s/.test(c)){i++;continue}
      if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;toks.push({t:'n',v:parseFloat(s.slice(i,j))});i=j;continue}
      if(/[a-zA-Z]/.test(c)){let j=i;while(j<s.length&&/[a-zA-Z0-9]/.test(s[j]))j++;const w=s.slice(i,j).toLowerCase();toks.push({t:w==='x'?'x':(w==='pi'||w==='e'?'c':'f'),v:w});i=j;continue}
      if('+-*/^()'.includes(c)){toks.push({t:c,v:c});i++;continue}
      return '';
    }
    let pos=0;
    const peek=()=>toks[pos],eat=()=>toks[pos++];
    const pExpr=()=>{
      let n=pTerm();
      while(peek()&&(peek().t==='+'||peek().t==='-')){const op=eat().t;n={k:op,a:n,b:pTerm()}}
      return n;
    };
    const pTerm=()=>{
      let n=pPow();
      while(peek()&&(peek().t==='*'||peek().t==='/')){const op=eat().t;n={k:op,a:n,b:pPow()}}
      return n;
    };
    const pPow=()=>{
      let n=pUnary();
      if(peek()&&peek().t==='^'){eat();n={k:'^',a:n,b:pUnary()}}
      return n;
    };
    const pUnary=()=>{
      if(peek()&&peek().t==='+'){eat();return pUnary()}
      if(peek()&&peek().t==='-'){eat();return {k:'neg',a:pUnary()}}
      return pAtom();
    };
    const pAtom=()=>{
      const tk=eat();if(!tk)throw 0;
      if(tk.t==='n')return {k:'n',v:tk.v};
      if(tk.t==='x')return {k:'x'};
      if(tk.t==='c')return {k:'c',v:tk.v};
      if(tk.t==='f'){
        if(peek()&&peek().t==='('){eat();const arg=pExpr();if(!peek()||peek().t!==')')throw 0;eat();return {k:'fn',f:tk.v,a:arg}}
        throw 0;
      }
      if(tk.t==='('){const n=pExpr();if(!peek()||peek().t!==')')throw 0;eat();return n}
      throw 0;
    };
    let ast=pExpr();if(pos!==toks.length)return '';

    const N=v=>({k:'n',v}),eq0=n=>n.k==='n'&&Math.abs(n.v)<1e-9,eq1=n=>n.k==='n'&&Math.abs(n.v-1)<1e-9;
    const simp=n=>{
      if(!n||n.k==='n'||n.k==='x'||n.k==='c')return n;
      if(n.k==='neg'){const a=simp(n.a);if(a.k==='n')return N(-a.v);if(a.k==='neg')return a.a;return {k:'neg',a}}
      if(n.k==='fn')return {k:'fn',f:n.f,a:simp(n.a)};
      const a=simp(n.a),b=simp(n.b);
      if(n.k==='+'){
        if(eq0(a))return b;if(eq0(b))return a;
        if(a.k==='n'&&b.k==='n')return N(a.v+b.v);
        if(b.k==='neg')return simp({k:'-',a,b:b.a});
        return {k:'+',a,b};
      }
      if(n.k==='-'){
        if(eq0(b))return a;if(eq0(a))return simp({k:'neg',a:b});
        if(a.k==='n'&&b.k==='n')return N(a.v-b.v);
        if(b.k==='neg')return simp({k:'+',a,b:b.a});
        return {k:'-',a,b};
      }
      if(n.k==='*'){
        if(eq0(a)||eq0(b))return N(0);
        if(eq1(a))return b;if(eq1(b))return a;
        if(a.k==='n'&&Math.abs(a.v+1)<1e-9)return simp({k:'neg',a:b});
        if(b.k==='n'&&Math.abs(b.v+1)<1e-9)return simp({k:'neg',a});
        if(a.k==='n'&&b.k==='n')return N(a.v*b.v);
        if(b.k==='n'&&a.k!=='n')return simp({k:'*',a:b,b:a});
        if(a.k==='n'&&b.k==='*'&&b.a.k==='n')return simp({k:'*',a:N(a.v*b.a.v),b:b.b});
        if(a.k==='neg')return simp({k:'neg',a:{k:'*',a:a.a,b}});
        if(b.k==='neg')return simp({k:'neg',a:{k:'*',a,b:b.a}});
        return {k:'*',a,b};
      }
      if(n.k==='/'){
        if(eq0(a))return N(0);if(eq1(b))return a;
        if(a.k==='n'&&b.k==='n'&&b.v!==0&&Number.isInteger(a.v/b.v))return N(a.v/b.v);
        return {k:'/',a,b};
      }
      if(n.k==='^'){
        if(eq0(b))return N(1);if(eq1(b))return a;if(eq0(a))return N(0);
        if(a.k==='n'&&b.k==='n')return N(Math.pow(a.v,b.v));
        return {k:'^',a,b};
      }
      return n;
    };
    const diff=n=>{
      if(n.k==='n'||n.k==='c')return N(0);
      if(n.k==='x')return N(1);
      if(n.k==='neg')return simp({k:'neg',a:diff(n.a)});
      if(n.k==='+'||n.k==='-')return simp({k:n.k,a:diff(n.a),b:diff(n.b)});
      if(n.k==='*')return simp({k:'+',a:{k:'*',a:diff(n.a),b:n.b},b:{k:'*',a:n.a,b:diff(n.b)}});
      if(n.k==='/')return simp({k:'/',a:{k:'-',a:{k:'*',a:diff(n.a),b:n.b},b:{k:'*',a:n.a,b:diff(n.b)}},b:{k:'^',a:n.b,b:N(2)}});
      if(n.k==='^'){
        if(n.b.k==='n')return simp({k:'*',a:{k:'*',a:N(n.b.v),b:{k:'^',a:n.a,b:N(n.b.v-1)}},b:diff(n.a)});
        if(n.a.k==='c'&&n.a.v==='e')return simp({k:'*',a:n,b:diff(n.b)});
        throw 0;
      }
      if(n.k==='fn'){
        const u=n.a,du=diff(u);
        if(n.f==='exp')return simp({k:'*',a:{k:'fn',f:'exp',a:u},b:du});
        if(n.f==='ln'||n.f==='log')return simp({k:'/',a:du,b:u});
        if(n.f==='sqrt')return simp({k:'/',a:du,b:{k:'*',a:N(2),b:{k:'fn',f:'sqrt',a:u}}});
        if(n.f==='sin')return simp({k:'*',a:{k:'fn',f:'cos',a:u},b:du});
        if(n.f==='cos')return simp({k:'neg',a:{k:'*',a:{k:'fn',f:'sin',a:u},b:du}});
        if(n.f==='tan')return simp({k:'/',a:du,b:{k:'^',a:{k:'fn',f:'cos',a:u},b:N(2)}});
        throw 0;
      }
      throw 0;
    };
    const prec=n=>!n?9:n.k==='+'||n.k==='-'?1:n.k==='neg'?2:n.k==='*'||n.k==='/'?3:n.k==='^'?4:5;
    const toTex=n=>{
      if(n.k==='n')return toFracTex(n.v,false);
      if(n.k==='x')return 'x';
      if(n.k==='c')return n.v==='pi'?'\\pi':'e';
      if(n.k==='neg'){const s=toTex(n.a);return prec(n.a)<3?`-(${s})`:`-${s}`}
      if(n.k==='+'||n.k==='-'){
        const l=toTex(n.a),r=toTex(n.b);
        return `${l} ${n.k} ${prec(n.b)<=1&&n.k==='-'?`(${r})`:r}`;
      }
      if(n.k==='*'){
        const la=toTex(n.a),rb=toTex(n.b);
        const l=prec(n.a)<3?`(${la})`:la,r=prec(n.b)<3?`(${rb})`:rb;
        if(n.a.k==='n'&&(n.b.k==='x'||n.b.k==='^'||n.b.k==='fn'))return `${l}${r}`;
        return `${l} \\cdot ${r}`;
      }
      if(n.k==='/')return `\\frac{${toTex(n.a)}}{${toTex(n.b)}}`;
      if(n.k==='^'){
        const b=toTex(n.a),e=toTex(n.b);
        return `${prec(n.a)<4?`(${b})`:b}^{${e}}`;
      }
      if(n.k==='fn'){
        const a=toTex(n.a);
        if(n.f==='exp')return `e^{${a}}`;
        if(n.f==='sqrt')return `\\sqrt{${a}}`;
        if(n.f==='ln'||n.f==='log')return `\\ln(${a})`;
        return `\\${n.f}(${a})`;
      }
      return '';
    };
    let cur=simp(ast);
    for(let k=0;k<order;k++)cur=simp(diff(cur));
    const tex=toTex(cur);
    return tex&&tex.length<=135?tex:'';
  }catch(e){return ''}
}

// Complete 9-Section Instant Offline Function Analyzer
function analyzeFunctionFull(expr,ivLoStr='',ivLoInc=false,ivHiStr='',ivHiInc=false){
  const fn=compileMathFn(expr);if(!fn)return null;
  const d1=x=>{const h=1e-4;return (safeEvalFn(fn,x+h)-safeEvalFn(fn,x-h))/(2*h)};
  const d2=x=>{const h=1e-3;return (safeEvalFn(fn,x+h)-2*safeEvalFn(fn,x)+safeEvalFn(fn,x-h))/(h*h)};
  const snap=x=>{
    if(Math.abs(x)<1e-3)return 0;
    if(Math.abs(x-Math.round(x))<0.025)return Math.round(x);
    for(const den of [2,3,4]){const n=Math.round(x*den);if(Math.abs(x-n/den)<0.02)return n/den}
    const piR=x/Math.PI;
    for(const den of [1,2,3,4]){const n=Math.round(piR*den);if(n!==0&&Math.abs(piR-n/den)<0.02)return (n/den)*Math.PI}
    return +x.toFixed(2);
  };
  const customLo=parseBoundVal(ivLoStr),customHi=parseBoundVal(ivHiStr);
  if(customLo!==null&&customHi!==null&&customHi<=customLo)return null;

  const scanL=customLo!==null?customLo:-12,scanR=customHi!==null?customHi:12;
  const N=900,dx=(scanR-scanL)/N;

  // 1) Natural Domain bounds + Vertical Asymptotes
  let domStart=null,domEnd=null,domStartClosed=false,domEndClosed=false;
  const vas=[];
  if(customLo===null&&!Number.isFinite(safeEvalFn(fn,-80))){
    for(let i=0;i<=N;i++){
      const x=scanL+i*dx;
      if(Number.isFinite(safeEvalFn(fn,x))){
        domStart=snap(x);
        domStartClosed=Number.isFinite(safeEvalFn(fn,domStart))&&Math.abs(safeEvalFn(fn,domStart))<1e5;
        break;
      }
    }
  }
  if(customHi===null&&!Number.isFinite(safeEvalFn(fn,80))){
    for(let i=N;i>=0;i--){
      const x=scanL+i*dx;
      if(Number.isFinite(safeEvalFn(fn,x))){
        domEnd=snap(x);
        domEndClosed=Number.isFinite(safeEvalFn(fn,domEnd))&&Math.abs(safeEvalFn(fn,domEnd))<1e5;
        break;
      }
    }
  }
  const effLo=customLo!==null?(domStart!==null?Math.max(customLo,domStart):customLo):domStart;
  const effHi=customHi!==null?(domEnd!==null?Math.min(customHi,domEnd):customHi):domEnd;
  const effLoInc=customLo!==null&&(domStart===null||customLo>=domStart)?ivLoInc:domStartClosed;
  const effHiInc=customHi!==null&&(domEnd===null||customHi<=domEnd)?ivHiInc:domEndClosed;

  const sL=effLo!==null?effLo:-10,sR=effHi!==null?effHi:10,sDx=(sR-sL)/N;
  for(let i=1;i<N;i++){
    const x1=sL+(i-1)*sDx,x2=sL+i*sDx,y1=safeEvalFn(fn,x1),y2=safeEvalFn(fn,x2);
    const bad1=!Number.isFinite(y1)||Math.abs(y1)>1e6,bad2=!Number.isFinite(y2)||Math.abs(y2)>1e6;
    if(bad1!==bad2){
      const a=snap((x1+x2)/2);
      if((effLo===null||a>effLo+0.08)&&(effHi===null||a<effHi-0.08)&&!vas.some(v=>Math.abs(v-a)<0.18))vas.push(a);
    }else if(!bad1&&!bad2&&Math.sign(y1)!==Math.sign(y2)&&Math.abs(y1)>14&&Math.abs(y2)>14){
      let lo=x1,hi=x2;
      for(let k=0;k<18;k++){const mid=(lo+hi)/2,ym=safeEvalFn(fn,mid);if(!Number.isFinite(ym)){lo=hi=mid;break}if(Math.sign(ym)===Math.sign(y1))lo=mid;else hi=mid}
      const a=snap((lo+hi)/2);
      if((effLo===null||a>effLo+0.08)&&(effHi===null||a<effHi-0.08)&&!vas.some(v=>Math.abs(v-a)<0.18))vas.push(a);
    }
  }
  vas.sort((a,b)=>a-b);

  // Build domain intervals & LaTeX
  const loStr=effLo!==null?toFracTex(effLo):'-\\infty';
  const hiStr=effHi!==null?toFracTex(effHi):'+\\infty';
  const loBrk=effLo!==null&&effLoInc?'[':'(',hiBrk=effHi!==null&&effHiInc?']':')';
  const domSegs=[];
  let curB=effLo,curBrk=loBrk;
  for(const v of vas){
    domSegs.push([curB,v,curBrk,')']);
    curB=v;curBrk='(';
  }
  domSegs.push([curB,effHi,curBrk,hiBrk]);
  const fmtInt=([a,b,lb,rb])=>`${lb}${a===null?'-\\infty':toFracTex(a)},\\, ${b===null?'+\\infty':toFracTex(b)}${rb}`;
  const domUnion=domSegs.map(fmtInt).join(' \\cup ');
  const domTex=(effLo===null&&effHi===null)
    ?(vas.length?`\\mathbb{R} \\setminus \\{${vas.map(v=>toFracTex(v)).join(',\\, ')}\\} = ${domUnion}`:'\\mathbb{R} = (-\\infty,\\, +\\infty)')
    :domUnion;

  // 2) Parity & Periodicity (only on symmetric/unbounded domains)
  let parity='none',periodTex='';
  if(effLo===null&&effHi===null){
    const testXs=[0.37,0.83,1.41,2.17,3.05,4.22].filter(x=>!vas.some(v=>Math.abs(v-x)<0.15||Math.abs(v+x)<0.15));
    let allEv=testXs.length>=3,allOd=testXs.length>=3;
    for(const x of testXs){
      const y1=safeEvalFn(fn,x),y2=safeEvalFn(fn,-x);
      if(!Number.isFinite(y1)||!Number.isFinite(y2)){allEv=allOd=false;break}
      if(Math.abs(y1-y2)>1e-3*Math.max(1,Math.abs(y1)))allEv=false;
      if(Math.abs(y1+y2)>1e-3*Math.max(1,Math.abs(y1)))allOd=false;
    }
    if(allEv)parity='even';else if(allOd)parity='odd';
    for(const [T,lbl] of [[Math.PI/2,'\\frac{\\pi}{2}'],[Math.PI,'\\pi'],[2*Math.PI,'2\\pi'],[4*Math.PI,'4\\pi']]){
      const pts=[0.23,0.71,1.33,2.05];
      let ok=true,nonConst=false,y0=safeEvalFn(fn,pts[0]);
      for(const x of pts){
        const a=safeEvalFn(fn,x),b=safeEvalFn(fn,x+T);
        if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a-b)>1e-3*Math.max(1,Math.abs(a))){ok=false;break}
        if(Math.abs(a-y0)>1e-2)nonConst=true;
      }
      if(ok&&nonConst){periodTex=lbl;break}
    }
  }

  // 3) Boundary Limits & 4) Asymptotes + Relative Position
  const limits=[];
  const classifyInfLim=sign=>{
    const x1=sign*400,x2=sign*1200,y1=safeEvalFn(fn,x1),y2=safeEvalFn(fn,x2);
    if(!Number.isFinite(y1)||!Number.isFinite(y2))return {type:'none',tex:'\\text{គ្មាន}'};
    if(Math.abs(y2-y1)<0.015&&Math.abs(y2)<500){
      const L=snap(y2);
      return {type:'finite',val:L,tex:toFracTex(L)};
    }
    if(Math.abs(y2)>Math.abs(y1)*1.05&&Math.abs(y2)>30)return {type:'inf',val:y2>0?Infinity:-Infinity,tex:y2>0?'+\\infty':'-\\infty'};
    // Oscillating (e.g. sin x)
    const y3=safeEvalFn(fn,sign*850);
    if(Math.abs(y3-y2)>0.3&&Math.abs(y2)<20)return {type:'osc',tex:'\\text{គ្មាន (លំយោល)}'};
    return {type:'inf',val:y2>0?Infinity:-Infinity,tex:y2>0?'+\\infty':'-\\infty'};
  };
  let limNegInf=null,limPosInf=null;
  if(effLo===null){
    limNegInf=classifyInfLim(-1);
    limits.push({at:'-\\infty',tex:limNegInf.tex,val:limNegInf.val});
  }else{
    const y=effLoInc?safeEvalFn(fn,effLo):safeEvalFn(fn,effLo+1e-4);
    const lTex=!Number.isFinite(y)||Math.abs(y)>80?(y<0?'-\\infty':'+\\infty'):toFracTex(snap(y));
    limits.push({at:`${toFracTex(effLo)}^{+}`,tex:lTex,val:y});
  }
  const vaDetails=[];
  for(const a of vas){
    const yL=safeEvalFn(fn,a-1e-4),yR=safeEvalFn(fn,a+1e-4);
    const tL=Number.isFinite(yL)&&Math.abs(yL)<80?toFracTex(snap(yL)):(yL<0?'-\\infty':'+\\infty');
    const tR=Number.isFinite(yR)&&Math.abs(yR)<80?toFracTex(snap(yR)):(yR<0?'-\\infty':'+\\infty');
    limits.push({at:`${toFracTex(a)}^{-}`,tex:tL,val:yL});
    limits.push({at:`${toFracTex(a)}^{+}`,tex:tR,val:yR});
    vaDetails.push({a,aTex:toFracTex(a),tL,tR});
  }
  if(effHi===null){
    limPosInf=classifyInfLim(1);
    limits.push({at:'+\\infty',tex:limPosInf.tex,val:limPosInf.val});
  }else{
    const y=effHiInc?safeEvalFn(fn,effHi):safeEvalFn(fn,effHi-1e-4);
    const rTex=!Number.isFinite(y)||Math.abs(y)>80?(y<0?'-\\infty':'+\\infty'):toFracTex(snap(y));
    limits.push({at:`${toFracTex(effHi)}^{-}`,tex:rTex,val:y});
  }

  // Horizontal & Oblique asymptotes + relative position
  const has=[],haDetails=[];
  if(limNegInf?.type==='finite')has.push(limNegInf.val);
  if(limPosInf?.type==='finite'&&!has.some(v=>Math.abs(v-limPosInf.val)<0.05))has.push(limPosInf.val);
  const relPosOf=asymFn=>{
    const out=[];
    for(const [a,b] of domSegs){
      const lo=a===null?(b===null?-8:b-5):a+0.15,hi=b===null?(a===null?8:a+5):b-0.15;
      if(hi<=lo)continue;
      const mid=(lo+hi)/2,diffV=safeEvalFn(fn,mid)-asymFn(mid);
      if(Number.isFinite(diffV)&&Math.abs(diffV)>1e-4){
        out.push({intTex:fmtInt([a,b,'(',')']),pos:diffV>0?'above':'below'});
      }
    }
    return out;
  };
  for(const b of has){
    const atNeg=limNegInf?.type==='finite'&&Math.abs(limNegInf.val-b)<0.05;
    const atPos=limPosInf?.type==='finite'&&Math.abs(limPosInf.val-b)<0.05;
    haDetails.push({b,bTex:toFracTex(b),atNeg,atPos,rel:relPosOf(()=>b)});
  }
  let oa='',oaTex='',oaDetail=null;
  const checkOA=sign=>{
    const x1=sign*600,x2=sign*1400,y1=safeEvalFn(fn,x1),y2=safeEvalFn(fn,x2);
    if(!Number.isFinite(y1)||!Number.isFinite(y2))return null;
    const m=(y2-y1)/(x2-x1);
    if(!Number.isFinite(m)||Math.abs(m)<0.04||Math.abs(m)>40)return null;
    const b1=y1-m*x1,b2=y2-m*x2;
    if(Math.abs(b2-b1)>0.05||Math.abs(b2)>200)return null;
    return {a:snap(m),b:snap(b2)};
  };
  const oaNeg=effLo===null?checkOA(-1):null,oaPos=effHi===null?checkOA(1):null;
  const oaPick=oaPos||oaNeg;
  if(oaPick){
    const a=oaPick.a,b=oaPick.b;
    oa=`${a}*x+(${b})`;
    const aS=a===1?'x':a===-1?'-x':`${toFracTex(a)}x`;
    const bS=b===0?'':b>0?` + ${toFracTex(b)}`:` - ${toFracTex(Math.abs(b))}`;
    oaTex=`y = ${aS}${bS}`;
    const both=oaNeg&&oaPos&&Math.abs(oaNeg.a-oaPos.a)<0.05&&Math.abs(oaNeg.b-oaPos.b)<0.05;
    oaDetail={a,b,tex:oaTex,atNeg:!!oaNeg,atPos:!!oaPos,both,rel:relPosOf(x=>a*x+b)};
  }

  // 5) Extrema & Monotonicity (f'(x))
  const extrema=[];
  for(let i=2;i<N-1;i++){
    const x1=sL+(i-1)*sDx,x2=sL+i*sDx;
    if(vas.some(v=>Math.abs(x1-v)<sDx*3||Math.abs(x2-v)<sDx*3))continue;
    const g1=d1(x1),g2=d1(x2);
    if(Number.isFinite(g1)&&Number.isFinite(g2)&&g1*g2<0&&Math.abs(g1)<300&&Math.abs(g2)<300){
      let lo=x1,hi=x2;
      for(let k=0;k<20;k++){const mid=(lo+hi)/2,gm=d1(mid);if(gm*g1<=0)hi=mid;else lo=mid}
      const rx=snap((lo+hi)/2),ry=safeEvalFn(fn,rx);
      if(Number.isFinite(ry)&&!extrema.some(e=>Math.abs(e.x-rx)<0.12))extrema.push({x:rx,y:ry,kind:g1>0?'max':'min'});
    }
  }
  extrema.sort((a,b)=>a.x-b.x);

  const crits=[...vas.map(v=>({x:v,ty:'va'})),...extrema.map(e=>({x:e.x,ty:'ex',y:e.y,kind:e.kind}))].sort((a,b)=>a.x-b.x);
  const segBounds=[effLo,...crits.map(c=>c.x),effHi];
  const incInts=[],decInts=[];
  const testMid=(a,b)=>a===null&&b===null?0:a===null?b-1.5:b===null?a+1.5:(a+b)/2;
  for(let i=0;i<segBounds.length-1;i++){
    const a=segBounds[i],b=segBounds[i+1],g=d1(testMid(a,b));
    if(!Number.isFinite(g))continue;
    const iStr=`(${a===null?'-\\infty':toFracTex(a)},\\, ${b===null?'+\\infty':toFracTex(b)})`;
    if(g>1e-5)incInts.push(iStr);else if(g<-1e-5)decInts.push(iStr);
  }

  // 6) Variation Table raw string
  const xCells=[loStr],d1Cells=[''],fCells=[];
  const leftEndVal=effLo===null?(limNegInf?.tex||'-inf'):limits[0].tex;
  const rightEndVal=effHi===null?(limPosInf?.tex||'+inf'):limits[limits.length-1].tex;
  fCells.push(leftEndVal);
  for(let i=0;i<segBounds.length-1;i++){
    const g=d1(testMid(segBounds[i],segBounds[i+1]));
    const sg=Number.isFinite(g)?(g>=0?'+':'-'):'+';
    xCells.push('');d1Cells.push(sg);fCells.push(sg==='+'?'/':'\\');
    if(i<crits.length){
      const c=crits[i];
      xCells.push(toFracTex(c.x));
      if(c.ty==='va'){
        const vd=vaDetails.find(u=>Math.abs(u.a-c.x)<0.05);
        d1Cells.push('||');
        fCells.push(`${vd?.tL||'-\\infty'} || ${vd?.tR||'+\\infty'}`);
      }else{
        d1Cells.push('0');
        fCells.push(toFracTex(c.y));
      }
    }
  }
  xCells.push(hiStr);d1Cells.push('');fCells.push(rightEndVal);
  const vtRaw=`x: ${xCells.join(' | ')}\nf': ${d1Cells.join(' | ')}\nf: ${fCells.join(' | ')}`;

  // 7) 2nd Derivative, Concavity & Inflection Points
  const inflections=[];
  for(let i=3;i<N-2;i++){
    const x1=sL+(i-1)*sDx,x2=sL+i*sDx;
    if(vas.some(v=>Math.abs(x1-v)<sDx*4||Math.abs(x2-v)<sDx*4))continue;
    const c1=d2(x1),c2=d2(x2);
    if(Number.isFinite(c1)&&Number.isFinite(c2)&&c1*c2<0&&Math.abs(c1)<250&&Math.abs(c2)<250){
      let lo=x1,hi=x2;
      for(let k=0;k<18;k++){const mid=(lo+hi)/2,cm=d2(mid);if(cm*c1<=0)hi=mid;else lo=mid}
      const rx=snap((lo+hi)/2),ry=safeEvalFn(fn,rx);
      if(Number.isFinite(ry)&&!inflections.some(p=>Math.abs(p.x-rx)<0.15))inflections.push({x:rx,y:ry});
    }
  }
  inflections.sort((a,b)=>a.x-b.x);
  const c2Pts=[...vas,...inflections.map(p=>p.x)].sort((a,b)=>a-b);
  const c2Bounds=[effLo,...c2Pts,effHi];
  const concUp=[],concDn=[];
  for(let i=0;i<c2Bounds.length-1;i++){
    const a=c2Bounds[i],b=c2Bounds[i+1],cv=d2(testMid(a,b));
    if(!Number.isFinite(cv)||Math.abs(cv)<1e-4)continue;
    const iStr=`(${a===null?'-\\infty':toFracTex(a)},\\, ${b===null?'+\\infty':toFracTex(b)})`;
    if(cv>0)concUp.push(iStr);else concDn.push(iStr);
  }

  // 8) Intercepts (Ox roots + Oy) & Value Table
  const roots=[];
  for(let i=1;i<N;i++){
    const x1=sL+(i-1)*sDx,x2=sL+i*sDx;
    if(vas.some(v=>Math.abs(x1-v)<sDx*2.5||Math.abs(x2-v)<sDx*2.5))continue;
    const y1=safeEvalFn(fn,x1),y2=safeEvalFn(fn,x2);
    if(!Number.isFinite(y1)||!Number.isFinite(y2))continue;
    if(Math.abs(y1)<1e-3){
      const rx=snap(x1);if(!roots.some(r=>Math.abs(r-rx)<0.12))roots.push(rx);
    }else if(y1*y2<0&&Math.abs(y1)<50&&Math.abs(y2)<50){
      let lo=x1,hi=x2;
      for(let k=0;k<22;k++){const mid=(lo+hi)/2,ym=safeEvalFn(fn,mid);if(ym*y1<=0)hi=mid;else lo=mid}
      const rx=snap((lo+hi)/2);
      if(Math.abs(safeEvalFn(fn,rx))<0.05&&!roots.some(r=>Math.abs(r-rx)<0.12))roots.push(rx);
    }
  }
  roots.sort((a,b)=>a-b);
  const hasOy=(effLo===null||0>=effLo)&&(effHi===null||0<=effHi)&&!vas.some(v=>Math.abs(v)<0.05);
  const y0Val=hasOy?safeEvalFn(fn,0):NaN;

  // Value Table rows (nice integer grid + poles/extrema around center)
  const vSet=new Set();
  const cX=extrema.length?Math.round((extrema[0].x+extrema[extrema.length-1].x)/2):(vas.length?Math.round(vas[0]):0);
  const vLo=effLo!==null?Math.ceil(effLo):cX-4,vHi=effHi!==null?Math.floor(effHi):cX+4;
  for(let xi=vLo;xi<=Math.min(vHi,vLo+10);xi++)vSet.add(xi);
  vas.forEach(v=>{if(v>=vLo-2&&v<=vHi+2)vSet.add(v)});
  extrema.forEach(e=>{if(e.x>=vLo-2&&e.x<=vHi+2)vSet.add(e.x)});
  const valTable=[...vSet].sort((a,b)=>a-b).slice(0,11).map(x=>{
    const isPole=vas.some(v=>Math.abs(v-x)<1e-3);
    const y=isPole?NaN:safeEvalFn(fn,x);
    return {x,xTex:toFracTex(x),y,undef:isPole||!Number.isFinite(y),frac:isPole||!Number.isFinite(y)?'\\varnothing':toFracTex(y,false),dec:isPole||!Number.isFinite(y)?'\\varnothing':toFracTex(y,true)};
  });

  // 9) Smart default viewport
  const fitXmin=effLo!==null?Math.max(-20,effLo-0.6):Math.min(-4,...extrema.map(e=>e.x-2.5),...vas.map(v=>v-3));
  const fitXmax=effHi!==null?Math.min(20,effHi+0.6):Math.max(4,...extrema.map(e=>e.x+2.5),...vas.map(v=>v+3));
  const ys=[];
  for(let i=0;i<=180;i++){
    const x=fitXmin+(fitXmax-fitXmin)*i/180;
    if(vas.some(v=>Math.abs(x-v)<0.18))continue;
    const y=safeEvalFn(fn,x);
    if(Number.isFinite(y)&&Math.abs(y)<30)ys.push(y);
  }
  extrema.forEach(e=>{if(Math.abs(e.y)<30)ys.push(e.y)});
  has.forEach(h=>{if(Math.abs(h)<30)ys.push(h)});
  let fitYmin=-4,fitYmax=6;
  if(ys.length){
    ys.sort((a,b)=>a-b);
    const lo=ys[Math.floor(ys.length*0.05)],hi=ys[Math.floor(ys.length*0.95)];
    const pad=Math.max(1.4,(hi-lo)*0.25);
    fitYmin=Math.max(-20,Math.floor(Math.min(lo-pad,-1.5)));
    fitYmax=Math.min(20,Math.ceil(Math.max(hi+pad,2.5)));
    if(fitYmax-fitYmin<4){fitYmin-=2;fitYmax+=2}
  }

  return {
    expr,fn,d1,tex:exprToTex(expr),
    f1Tex:symDiffExpr(expr,1),f2Tex:symDiffExpr(expr,2),
    effLo,effHi,effLoInc,effHiInc,domTex,domSegs,
    parity,periodTex,limits,vaDetails,vas,has,haDetails,oa,oaTex,oaDetail,
    extrema,incInts,decInts,vtRaw,inflections,concUp,concDn,
    roots,y0Val,valTable,
    defVp:{xmin:+fitXmin.toFixed(2),xmax:+fitXmax.toFixed(2),ymin:fitYmin,ymax:fitYmax}
  };
}

// Interactive SVG Graph Renderer (supports Drag-to-Pan, Wheel Zoom, Layer Checkboxes, pi-Scale & Live Tangent Slider)
function renderInteractiveGraphSVG(res,vp,layers,tanX,dims=null){
  const {xmin,xmax,ymin,ymax}=vp;
  const W=Math.max(240,Math.round(dims?.W||520)),H=Math.max(220,Math.round(dims?.H||360));
  const P=Number.isFinite(dims?.P)?dims.P:28,pw=W-P*2,ph=H-P*2;
  const sx=x=>P+(x-xmin)/(xmax-xmin)*pw;
  const sy=y=>P+(ymax-y)/(ymax-ymin)*ph;
  const uid=++_VUID,cid='igc_'+uid,axId='igax_'+uid;
  const niceStep=(span,px)=>{
    const target=Math.max(4,Math.round(px/56)),raw=span/target;
    const pow=Math.pow(10,Math.floor(Math.log10(Math.max(1e-6,raw)))),n=raw/pow;
    const base=n<=1?1:n<=2?2:n<=5?5:10;
    return +(base*pow).toPrecision(6);
  };
  const stepX=layers.pi?(xmax-xmin>14?Math.PI:Math.PI/2):niceStep(xmax-xmin,pw);
  const stepY=niceStep(ymax-ymin,ph);
  const fmtX=v=>{
    if(!layers.pi)return Math.abs(v-Math.round(v))<1e-6?String(Math.round(v)):String(+v.toFixed(2));
    const k=Math.round(v/(Math.PI/2));
    if(k===0)return '0';
    if(k%2===0){const m=k/2;return m===1?'π':m===-1?'-π':`${m}π`}
    return k===1?'π/2':k===-1?'-π/2':`${k}π/2`;
  };
  const fmtY=v=>Math.abs(v-Math.round(v))<1e-6?String(Math.round(v)):String(+v.toFixed(2));
  const yAxisX=xmin<=0&&xmax>=0?sx(0):(xmin>0?P+2:W-P-2);
  const xAxisY=ymin<=0&&ymax>=0?sy(0):(ymin>0?H-P-2:P+2);
  const showXAxis=ymin<=0&&ymax>=0,showYAxis=xmin<=0&&xmax>=0;
  let bg='',plot='',ov='';

  // Grid + Ticks (edge-to-edge when P=0, labels safely clamped inside frame)
  const gxStart=Math.ceil(xmin/stepX)*stepX,gyStart=Math.ceil(ymin/stepY)*stepY;
  const xLblY=showXAxis?Math.max(14,Math.min(H-8,xAxisY+15)):(H-8);
  const yLblX=showYAxis?Math.max(28,Math.min(W-8,yAxisX-7)):28;
  for(let gx=gxStart;gx<=xmax+1e-9;gx+=stepX){
    const px=sx(gx);
    if(layers.grid)bg+=`<line x1="${px.toFixed(1)}" y1="${P}" x2="${px.toFixed(1)}" y2="${H-P}" stroke="var(--g-grid)" stroke-width="1"/>`;
    if(Math.abs(gx)>1e-4&&px>14&&px<W-14){
      if(showXAxis)bg+=`<line x1="${px.toFixed(1)}" y1="${(xAxisY-3.5).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(xAxisY+3.5).toFixed(1)}" stroke="var(--g-axis)" stroke-width="1.2"/>`;
      bg+=`<text x="${px.toFixed(1)}" y="${xLblY.toFixed(1)}" font-size="10" fill="var(--g-tick)" text-anchor="middle">${fmtX(gx)}</text>`;
    }
  }
  for(let gy=gyStart;gy<=ymax+1e-9;gy+=stepY){
    const py=sy(gy);
    if(layers.grid)bg+=`<line x1="${P}" y1="${py.toFixed(1)}" x2="${W-P}" y2="${py.toFixed(1)}" stroke="var(--g-grid)" stroke-width="1"/>`;
    if(Math.abs(gy)>1e-4&&py>14&&py<H-14){
      if(showYAxis)bg+=`<line x1="${(yAxisX-3.5).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(yAxisX+3.5).toFixed(1)}" y2="${py.toFixed(1)}" stroke="var(--g-axis)" stroke-width="1.2"/>`;
      bg+=`<text x="${yLblX.toFixed(1)}" y="${(py+3.5).toFixed(1)}" font-size="10" fill="var(--g-tick)" text-anchor="end">${fmtY(gy)}</text>`;
    }
  }
  // Axes + Origin (arrowheads stay cleanly inside [8..W-8] / [8..H-8] even at P=0)
  if(showXAxis){
    const xEnd=P>8?W-P+6:W-6;
    bg+=`<line x1="${P}" y1="${xAxisY.toFixed(1)}" x2="${xEnd}" y2="${xAxisY.toFixed(1)}" stroke="var(--g-axis)" stroke-width="1.6" marker-end="url(#${axId})"/>`;
    bg+=`<text x="${xEnd-4}" y="${Math.max(14,xAxisY-8).toFixed(1)}" font-size="12" font-weight="800" font-style="italic" fill="var(--g-lbl)" text-anchor="end">x</text>`;
  }
  if(showYAxis){
    const yEnd=P>8?P-6:6;
    bg+=`<line x1="${yAxisX.toFixed(1)}" y1="${H-P}" x2="${yAxisX.toFixed(1)}" y2="${yEnd}" stroke="var(--g-axis)" stroke-width="1.6" marker-end="url(#${axId})"/>`;
    bg+=`<text x="${Math.min(W-14,yAxisX+10).toFixed(1)}" y="${yEnd+12}" font-size="12" font-weight="800" font-style="italic" fill="var(--g-lbl)">y</text>`;
  }
  if(showXAxis&&showYAxis){
    bg+=`<text x="${Math.max(14,yAxisX-6).toFixed(1)}" y="${Math.min(H-8,xAxisY+14).toFixed(1)}" font-size="10.5" font-weight="700" fill="var(--g-tick)" text-anchor="end">O</text>`;
  }

  // Asymptotes (x = a in red, y = b in amber, oblique y = ax+b in purple)
  if(layers.asym){
    res.vas.forEach(a=>{
      if(a<=xmin||a>=xmax)return;
      const px=sx(a);
      plot+=`<line x1="${px.toFixed(1)}" y1="${P}" x2="${px.toFixed(1)}" y2="${H-P}" stroke="#f43f5e" stroke-width="1.7" stroke-dasharray="6,4"/>`;
      ov+=`<text x="${Math.min(W-P-44,Math.max(P+6,px+6)).toFixed(1)}" y="${P+20}" font-size="11" font-weight="700" fill="#f43f5e">x = ${plainTex(toFracTex(a))}</text>`;
    });
    res.has.forEach(b=>{
      if(b<=ymin||b>=ymax)return;
      const py=sy(b);
      plot+=`<line x1="${P}" y1="${py.toFixed(1)}" x2="${W-P}" y2="${py.toFixed(1)}" stroke="#f59e0b" stroke-width="1.7" stroke-dasharray="6,4"/>`;
      ov+=`<text x="${W-P-10}" y="${Math.max(P+16,py-6).toFixed(1)}" font-size="11" font-weight="700" fill="#f59e0b" text-anchor="end">y = ${plainTex(toFracTex(b))}</text>`;
    });
    if(res.oaDetail){
      const {a,b,tex}=res.oaDetail;
      const yL=a*xmin+b,yR=a*xmax+b;
      plot+=`<line x1="${sx(xmin).toFixed(1)}" y1="${sy(yL).toFixed(1)}" x2="${sx(xmax).toFixed(1)}" y2="${sy(yR).toFixed(1)}" stroke="#a855f7" stroke-width="1.7" stroke-dasharray="6,4"/>`;
      const xm=xmin+(xmax-xmin)*0.74,ym=a*xm+b;
      if(ym>ymin+0.4&&ym<ymax-0.4)ov+=`<text x="${sx(xm).toFixed(1)}" y="${(sy(ym)-8).toFixed(1)}" font-size="11" font-weight="700" fill="#a855f7">${esc(plainTex(tex))}</text>`;
    }
  }

  // Curve (Cf) clipped strictly to study interval & viewport
  const N=Math.max(480,Math.round(pw*1.2)),cL=res.effLo!==null?Math.max(xmin,res.effLo):xmin,cR=res.effHi!==null?Math.min(xmax,res.effHi):xmax;
  if(cR>cL){
    const dx=(cR-cL)/N,ySpan=ymax-ymin;
    let d='',pen=false,prevY=null;
    for(let i=0;i<=N;i++){
      const xv=cL+i*dx,yv=safeEvalFn(res.fn,xv);
      const nearVA=res.vas.some(a=>Math.abs(xv-a)<dx*1.15);
      if(!Number.isFinite(yv)||nearVA||yv<ymin-ySpan*0.6||yv>ymax+ySpan*0.6){pen=false;prevY=null;continue}
      if(prevY!=null&&Math.abs(yv-prevY)>ySpan*0.6)pen=false;
      d+=(pen?'L':'M')+sx(xv).toFixed(1)+','+sy(yv).toFixed(1)+' ';
      pen=true;prevY=yv;
    }
    if(d)plot+=`<path d="${d}" fill="none" stroke="var(--g-curve)" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // Interactive Tangent Line (yellow)
  if(layers.tan&&Number.isFinite(tanX)){
    const y0=safeEvalFn(res.fn,tanX),m=res.d1(tanX);
    if(Number.isFinite(y0)&&Number.isFinite(m)&&Math.abs(m)<250){
      const yL=m*(xmin-tanX)+y0,yR=m*(xmax-tanX)+y0;
      plot+=`<line x1="${sx(xmin).toFixed(1)}" y1="${sy(yL).toFixed(1)}" x2="${sx(xmax).toFixed(1)}" y2="${sy(yR).toFixed(1)}" stroke="#facc15" stroke-width="2"/>`;
      const px=sx(tanX),py=sy(y0);
      if(px>=P&&px<=W-P&&py>=P&&py<=H-P)ov+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.8" fill="#facc15" stroke="var(--g-pt-ring)" stroke-width="1.8"/>`;
    }
  }

  // Special Points: filled dots for extrema, hollow dots for intercepts, with (x, y) coordinates
  if(layers.pts){
    const drawn=[];
    const putPt=(x,y,hollow)=>{
      if(!Number.isFinite(x)||!Number.isFinite(y))return;
      if(drawn.some(([dx,dy])=>Math.hypot(dx-x,dy-y)<0.18))return;
      const px=sx(x),py=sy(y);
      if(px<P+3||px>W-P-3||py<P+3||py>H-P-3)return;
      drawn.push([x,y]);
      if(hollow)ov+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.4" fill="var(--g-bg)" stroke="var(--g-lbl)" stroke-width="2"/>`;
      else ov+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.4" fill="var(--g-lbl)" stroke="var(--g-pt-ring)" stroke-width="1.5"/>`;
      const lbl=`(${plainTex(toFracTex(x))}, ${plainTex(toFracTex(y))})`;
      const lx=px>W-P-66?px-8:px+8,anch=px>W-P-66?'end':'start',ly=py<P+22?py+15:py-8;
      ov+=`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anch}" font-size="10.5" font-weight="700" fill="var(--g-lbl)">${esc(lbl)}</text>`;
    };
    res.extrema.forEach(e=>putPt(e.x,e.y,false));
    if(Number.isFinite(res.y0Val))putPt(0,res.y0Val,true);
    res.roots.forEach(r=>putPt(r,0,true));
  }

  return `<svg id="mg-isvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${cid}"><rect x="${P}" y="${P}" width="${pw}" height="${ph}"/></clipPath><marker id="${axId}" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto"><path d="M0,0.5 L6.5,3.5 L0,6.5 Z" fill="var(--g-axis)"/></marker></defs>${bg}<g clip-path="url(#${cid})">${plot}</g>${ov}</svg>`;
}

function fmtTanEqTex(res,x0){
  if(!res||!Number.isFinite(x0))return '';
  const y0=safeEvalFn(res.fn,x0),m=res.d1(x0);
  if(!Number.isFinite(y0)||!Number.isFinite(m)||Math.abs(m)>250)return '\\text{មិនកំណត់}';
  const b=y0-m*x0;
  const m0=Math.abs(m)<1e-3,b0=Math.abs(b)<1e-3;
  if(m0)return `y = ${toFracTex(b)}`;
  const mS=Math.abs(m-1)<1e-3?'x':Math.abs(m+1)<1e-3?'-x':`${toFracTex(m)}x`;
  const bS=b0?'':b>0?` + ${toFracTex(b)}`:` - ${toFracTex(Math.abs(b))}`;
  return `y = ${mS}${bS}`;
}

function mgPushHist(v){
  if(MG.hist[MG.hIdx]===v)return;
  MG.hist=MG.hist.slice(0,MG.hIdx+1);
  MG.hist.push(v);
  if(MG.hist.length>30)MG.hist.shift();
  MG.hIdx=MG.hist.length-1;
}

function paintMgTexPreview(){
  const ex=($('#mg-fn')?.value||'').trim();
  const pv=$('#mg-prev'),st=$('#mg-valid');
  if(!ex){
    pv?.classList.add('hide');if(pv)pv.innerHTML='';
    if(st)st.innerHTML='';
    return;
  }
  const ok=!!compileMathFn(ex);
  if(st)st.innerHTML=ok?`<span class="mg-badge-ok"><i class="fa-solid fa-check"></i>${isEN()?'Valid':'ត្រឹមត្រូវ'}</span>`:`<span class="mg-badge-bad"><i class="fa-solid fa-xmark"></i>${isEN()?'Check syntax':'ពិនិត្យរូបមន្ត'}</span>`;
  if(pv){
    pv.classList.remove('hide');
    pv.innerHTML=`$f(x) = ${exprToTex(ex)}$`;
    rm(pv);
  }
}

function mgIntervalLabel(){
  const en=isEN();
  if(!MG.ivLo&&!MG.ivHi)return en?'Natural domain':'ដែនកំណត់ធម្មជាតិ';
  return `${MG.ivLo&&MG.ivLoInc?'[':'('}${MG.ivLo||'-∞'}, ${MG.ivHi||'+∞'}${MG.ivHi&&MG.ivHiInc?']':')'}`;
}

function mathGraph(){
  const en=isEN(),d=sd('math');
  d.graphs=Array.isArray(d.graphs)?d.graphs:[];
  const hist=d.graphs;
  const canUndo=MG.hIdx>0,canRedo=MG.hIdx<MG.hist.length-1;
  $('#pane').innerHTML=`<div class="space-y-3.5">
    <div class="glass-soft p-3.5 sm:p-4 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wide">${en?'Function':'អនុគមន៍'}</span>
        <div id="mg-valid"></div>
      </div>
      <div id="mg-prev" class="hide px-3.5 py-2.5 rounded-xl bg-blue-500/8 border border-blue-500/20 overflow-x-auto text-base font-semibold text-center"></div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-bold text-sky-400 shrink-0 font-mono">f(x) =</span>
        <input id="mg-fn" class="inp flex-1 min-w-0 font-mono text-sm" value="${esc(MG.expr)}" placeholder="${en?'Enter function…':'វាយអនុគមន៍…'}" autocomplete="off" autocapitalize="off" spellcheck="false">
      </div>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <label class="mg-tool cursor-pointer" title="${en?'Scan photo':'ស្កេនរូបលំហាត់'}"><i class="fa-solid fa-camera text-sky-400"></i><span>${en?'Scan':'ស្កេន'}</span><input id="mg-ph" type="file" accept="image/*" class="hide"></label>
          <button type="button" data-a="mgkbd" class="mg-tool${MG.kbdOpen?' on':''}" title="${en?'Math keys':'គ្រាប់ចុចគណិត'}"><i class="fa-solid fa-keyboard"></i></button>
          <button type="button" data-a="mgundo" class="mg-tool" ${canUndo?'':'disabled'} title="Undo"><i class="fa-solid fa-rotate-left"></i></button>
          <button type="button" data-a="mgredo" class="mg-tool" ${canRedo?'':'disabled'} title="Redo"><i class="fa-solid fa-rotate-right"></i></button>
        </div>
        <button type="button" data-a="mgclr" class="mg-tool text-red-400" title="${en?'Clear':'សម្អាត'}"><i class="fa-solid fa-trash"></i></button>
      </div>
      <div id="mg-kbd" class="${MG.kbdOpen?'':'hide'} mg-kbar">${MG_KEYS.map(([lbl,ins],i)=>`<button type="button" data-a="mgkey" data-v="${i}" class="mg-key">${lbl}</button>`).join('')}</div>
      <div id="mg-phbox" class="${MG.photo?'':'hide'} flex items-center gap-2 p-2 rounded-xl bg-black/10">
        ${MG.photo?`<img src="${MG.photo}" class="h-12 w-12 object-cover rounded-lg border border-slate-600"><span class="text-xs text-slate-300 flex-1">${en?'Photo attached — tap AI to solve':'បានភ្ជាប់រូបលំហាត់ — ចុច AI ដើម្បីដោះស្រាយ'}</span><button type="button" data-a="mgrmph" class="ib text-xs">✕</button>`:''}
      </div>
      <details class="rounded-xl border border-slate-700/35 bg-black/5 px-3 py-2" ${MG.ivOpen?'open':''}>
        <summary class="cursor-pointer text-xs font-semibold text-slate-400 select-none flex items-center justify-between gap-2">
          <span>${en?'Study Interval':'ចន្លោះសិក្សា'}</span>
          <span class="text-[11px] font-bold text-sky-400">${esc(mgIntervalLabel())}</span>
        </summary>
        <div class="mt-2.5 space-y-2.5">
          <div class="flex items-center gap-1.5">
            <button type="button" data-a="mgbrk" data-v="lo" class="mg-brk" title="ប្តូរវង់ក្រចក">${MG.ivLoInc?'[':'('}</button>
            <input id="mg-iv1" class="inp flex-1 min-w-0 text-center text-xs py-1.5 font-mono" value="${esc(MG.ivLo)}" placeholder="-∞">
            <span class="text-slate-400 font-bold">,</span>
            <input id="mg-iv2" class="inp flex-1 min-w-0 text-center text-xs py-1.5 font-mono" value="${esc(MG.ivHi)}" placeholder="+∞">
            <button type="button" data-a="mgbrk" data-v="hi" class="mg-brk" title="ប្តូរវង់ក្រចក">${MG.ivHiInc?']':')'}</button>
            <button type="button" data-a="mgivclr" class="mg-tool" title="សម្អាត">✕</button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${MG_IVS.map(([km,enL,lo,loI,hi,hiI],i)=>{
              const act=MG.ivLo===lo&&MG.ivHi===hi&&MG.ivLoInc===loI&&MG.ivHiInc===hiI;
              return `<button type="button" data-a="mgiv" data-v="${i}" class="chip !text-[11px] !py-1 !px-2.5 ${act?'bg-blue-600/25 text-blue-300 border-blue-400/50 font-bold':''}">${esc(en?enL:km)}</button>`;
            }).join('')}
          </div>
        </div>
      </details>
      <div class="flex gap-2">
        <button type="button" data-a="mgstudy" class="btn flex-1 text-xs sm:text-sm py-2.5"><i class="fa-solid fa-play"></i>${en?'Study Function':'សិក្សាអនុគមន៍'}</button>
        <button type="button" data-a="mggo" class="btn btn-sec text-xs sm:text-sm px-3.5"><i class="fa-solid fa-chart-line text-sky-400"></i>${en?'Graph':'ក្រាប'}</button>
        <button type="button" id="mg-ai-btn" data-a="mgai" class="btn btn-sec text-xs sm:text-sm px-3" ${MG.busy?'disabled':''} title="${en?'AI Full BacII Solution':'ដំណោះស្រាយលម្អិតដោយ AI'}"><i class="fa-solid ${MG.busy?'fa-spinner fa-spin':'fa-wand-magic-sparkles text-amber-400'}"></i>AI</button>
      </div>
    </div>
    <div id="mg-out"></div>
    <div id="mg-ai-out" class="${MG.aiRes?'':'hide'}"></div>
    ${hist.length?`<details class="glass-soft p-3"><summary class="cursor-pointer text-xs font-bold">📂 ${en?'Saved AI Function Studies':'ដំណោះស្រាយ AI ដែលបានរក្សាទុក'} (${hist.length})</summary><div class="space-y-2 mt-2">${hist.slice(0,15).map(it=>`<div class="p-2.5 rounded-xl bg-black/10 text-xs space-y-1.5"><div class="flex items-center justify-between gap-2"><b class="truncate">📈 ${esc(it.t)}</b><span class="text-[10.5px] text-slate-400 shrink-0">${esc(it.d||'')}</span></div><div class="flex flex-wrap gap-3 text-[11px]"><button type="button" data-a="mgview" data-v="${it.id}" class="text-sky-400 hover:underline"><i class="fa-solid fa-expand mr-1"></i>បើកមើលធំ (A4)</button><button type="button" data-a="mgcp" data-v="${it.id}" class="text-slate-300 hover:underline"><i class="fa-solid fa-copy mr-1"></i>ចម្លង</button><button type="button" data-a="mgpdf" data-v="${it.id}" class="text-emerald-400 hover:underline"><i class="fa-solid fa-file-pdf mr-1"></i>PDF</button><button type="button" data-a="mgdel" data-v="${it.id}" class="text-red-400 hover:underline ml-auto">លុប</button></div></div>`).join('')}</div></details>`:''}
  </div>`;
  const phInp=$('#mg-ph');
  if(phInp)phInp.onchange=async e=>{
    const f=e.target.files?.[0];if(!f)return;
    const u=await shrink(f,1500,.84);
    if(u){MG.photo=u;mathGraph()}
  };
  const fnInp=$('#mg-fn');
  if(fnInp){
    fnInp.oninput=()=>{MG.expr=fnInp.value;paintMgTexPreview()};
    fnInp.onchange=()=>{mgPushHist(fnInp.value.trim())};
    fnInp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();A.mgstudy()}};
  }
  const iv1=$('#mg-iv1'),iv2=$('#mg-iv2');
  if(iv1)iv1.oninput=()=>{MG.ivLo=iv1.value.trim()};
  if(iv2)iv2.oninput=()=>{MG.ivHi=iv2.value.trim()};
  paintMgTexPreview();
  paintMgStudyOut();
  paintMathGraphAI();
}

function renderMgGraphCard(res){
  const en=isEN(),L=MG.layers,vp=MG.vp||res.defVp;
  const xSpan=Math.max(0.5,vp.xmax-vp.xmin);
  const tanMin=+(vp.xmin+xSpan*0.05).toFixed(2),tanMax=+(vp.xmax-xSpan*0.05).toFixed(2);
  const tanEq=L.tan?fmtTanEqTex(res,MG.tanX):'';
  const tog=(id,km,enL)=>`<button type="button" data-a="mgtog" data-v="${id}" class="mg-tog${L[id]?' on':''}"><span class="mg-chk">✓</span><span>${en?enL:km}</span></button>`;
  return `<div class="space-y-3">
    <div class="flex flex-wrap gap-1.5">
      ${tog('asym','អាស៊ីមតូត','Asymptotes')}
      ${tog('pts','ចំណុចពិសេស','Special points')}
      ${tog('grid','ក្រឡា','Grid')}
      ${tog('pi','មាត្រដ្ឋាន π','π scale')}
      ${tog('tan','បន្ទាត់ប៉ះ','Tangent')}
    </div>
    <div class="flex flex-wrap items-center gap-1.5">
      <button type="button" data-a="mgvp" data-v="in" class="mg-tool" title="ពង្រីក"><i class="fa-solid fa-plus"></i></button>
      <button type="button" data-a="mgvp" data-v="out" class="mg-tool" title="បង្រួម"><i class="fa-solid fa-minus"></i></button>
      <button type="button" data-a="mgvp" data-v="fit" class="mg-tool" title="សមល្មម"><i class="fa-solid fa-expand"></i></button>
      <button type="button" data-a="mgvp" data-v="home" class="mg-tool" title="ដើមវិញ"><i class="fa-solid fa-house"></i></button>
      <button type="button" data-a="mgbig" class="mg-tool" title="មើលពេញអេក្រង់"><i class="fa-solid fa-up-right-and-down-left-from-center"></i></button>
      <button type="button" data-a="mgpng" class="mg-tool" title="ទាញយក PNG"><i class="fa-solid fa-download"></i></button>
    </div>
    ${L.tan?`<div class="mg-tanbox space-y-2">
      <div class="flex flex-wrap items-center gap-2.5 text-xs">
        <span class="font-bold text-amber-400">${en?'Tangent at':'បន្ទាត់ប៉ះត្រង់'} $x_0 =$</span>
        <input id="mg-tx" type="number" step="0.1" value="${MG.tanX}" class="inp !py-1 !px-2 text-center font-mono text-xs" style="width:4.5rem">
        <input id="mg-ts" type="range" min="${tanMin}" max="${tanMax}" step="0.05" value="${Math.max(tanMin,Math.min(tanMax,MG.tanX))}" class="mg-range flex-1 min-w-[120px]">
      </div>
      <div id="mg-teq" class="text-sm font-bold text-amber-300 overflow-x-auto">$T:\\; ${tanEq}$</div>
    </div>`:''}
    <div id="mg-canvas" class="mg-canvas fg-wrap !p-0 !m-0 !max-w-none" data-vtitle="ក្រាបតំណាងអនុគមន៍ (Cf)">
      ${renderInteractiveGraphSVG(res,vp,L,MG.tanX)}
      <span class="mg-hint-ov no-print">${en?'Drag to pan · Scroll to zoom':'អូសដើម្បីផ្លាស់ទី · រំកិលដើម្បីពង្រីក'}</span>
    </div>
    <div class="mg-legbar">
      <span><i class="ln" style="background:var(--g-curve,#38bdf8)"></i>ក្រាប (Cf)</span>
      ${L.asym&&res.vas.length?'<span><i class="ln" style="background:#f43f5e"></i>អាស៊ីមតូតឈរ</span>':''}
      ${L.asym&&res.oaDetail?'<span><i class="ln" style="background:#a855f7"></i>អាស៊ីមតូតទ្រេត</span>':''}
      ${L.asym&&res.has.length?'<span><i class="ln" style="background:#f59e0b"></i>អាស៊ីមតូតដេក</span>':''}
      ${L.pts?'<span><i class="dt" style="background:var(--text)"></i>បរមា</span><span><i class="dt" style="border:2px solid var(--text)"></i>ចំណុចប្រសព្វអ័ក្ស</span>':''}
      ${L.tan?'<span><i class="ln" style="background:#facc15"></i>បន្ទាត់ប៉ះ</span>':''}
    </div>
  </div>`;
}

function wireInteractiveGraph(wrapEl=null,tsEl=null,txEl=null,teqEl=null,fullBleed=false){
  const res=MG.res,wrap=wrapEl||$('#mg-canvas');if(!res||!wrap)return;
  const refreshSvg=()=>{
    const curSvg=wrap.querySelector('svg');
    const dims=fullBleed?{W:Math.max(240,Math.round(wrap.clientWidth||520)),H:Math.max(240,Math.round(wrap.clientHeight||360)),P:0}:null;
    const tmp=document.createElement('div');
    tmp.innerHTML=renderInteractiveGraphSVG(res,MG.vp,MG.layers,MG.tanX,dims);
    if(curSvg&&tmp.firstChild)curSvg.replaceWith(tmp.firstChild);
  };
  const pts=new Map();
  let drag=null,pinch=null;
  const dist2=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  const mid2=()=>{const [a,b]=[...pts.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  wrap.onpointerdown=e=>{
    if(e.button&&e.button!==0)return;
    wrap.setPointerCapture?.(e.pointerId);
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){
      wrap.classList.add('drag');
      drag={x:e.clientX,y:e.clientY,vp:{...MG.vp}};
      pinch=null;
    }else if(pts.size===2){
      drag=null;
      const md=mid2();
      pinch={d:Math.max(12,dist2()),mx:md.x,my:md.y,vp:{...MG.vp}};
    }
  };
  wrap.onpointermove=e=>{
    if(!pts.has(e.pointerId))return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const r=wrap.getBoundingClientRect();if(r.width<=0||r.height<=0)return;
    if(pts.size===2&&pinch){
      const d=Math.max(12,dist2()),md=mid2();
      const ratio=pinch.d/d;
      const cx0=(pinch.vp.xmin+pinch.vp.xmax)/2,cy0=(pinch.vp.ymin+pinch.vp.ymax)/2;
      const rx=Math.max(0.6,Math.min(60,(pinch.vp.xmax-pinch.vp.xmin)/2*ratio));
      const ry=Math.max(0.6,Math.min(60,(pinch.vp.ymax-pinch.vp.ymin)/2*ratio));
      const panX=(md.x-pinch.mx)/r.width*(rx*2);
      const panY=(md.y-pinch.my)/r.height*(ry*2);
      MG.vp={xmin:+(cx0-rx-panX).toFixed(3),xmax:+(cx0+rx-panX).toFixed(3),ymin:+(cy0-ry+panY).toFixed(3),ymax:+(cy0+ry+panY).toFixed(3)};
      refreshSvg();
    }else if(pts.size===1&&drag){
      const dx=(e.clientX-drag.x)/r.width*(drag.vp.xmax-drag.vp.xmin);
      const dy=(e.clientY-drag.y)/r.height*(drag.vp.ymax-drag.vp.ymin);
      MG.vp={xmin:+(drag.vp.xmin-dx).toFixed(3),xmax:+(drag.vp.xmax-dx).toFixed(3),ymin:+(drag.vp.ymin+dy).toFixed(3),ymax:+(drag.vp.ymax+dy).toFixed(3)};
      refreshSvg();
    }
  };
  const endD=e=>{
    pts.delete(e.pointerId);
    if(pts.size<2)pinch=null;
    if(pts.size===1){
      const [p]=[...pts.values()];
      drag={x:p.x,y:p.y,vp:{...MG.vp}};
    }else if(pts.size===0){
      drag=null;wrap.classList.remove('drag');
    }
  };
  wrap.onpointerup=endD;wrap.onpointercancel=endD;
  wrap.onwheel=e=>{
    e.preventDefault();
    const f=e.deltaY>0?1.15:0.87,vp=MG.vp;
    const cx=(vp.xmin+vp.xmax)/2,cy=(vp.ymin+vp.ymax)/2;
    const rx=Math.max(0.6,Math.min(60,(vp.xmax-vp.xmin)/2*f));
    const ry=Math.max(0.6,Math.min(60,(vp.ymax-vp.ymin)/2*f));
    MG.vp={xmin:+(cx-rx).toFixed(3),xmax:+(cx+rx).toFixed(3),ymin:+(cy-ry).toFixed(3),ymax:+(cy+ry).toFixed(3)};
    refreshSvg();
  };
  const ts=tsEl||$('#mg-ts'),tx=txEl||$('#mg-tx'),teq=teqEl||$('#mg-teq');
  const updTan=nv=>{
    if(!Number.isFinite(nv))return;
    MG.tanX=+nv.toFixed(2);
    if(ts&&document.activeElement!==ts)ts.value=MG.tanX;
    if(tx&&document.activeElement!==tx)tx.value=MG.tanX;
    if(teq){teq.innerHTML=`$T:\\; ${fmtTanEqTex(res,MG.tanX)}$`;rm(teq)}
    refreshSvg();
  };
  if(ts)ts.oninput=()=>updTan(+ts.value);
  if(tx)tx.oninput=()=>{const v=parseFloat(tx.value);if(Number.isFinite(v))updTan(v)};
}

function paintMgStudyOut(){
  const box=$('#mg-out');if(!box)return;
  if(!MG.analyzed||!MG.res){box.innerHTML='';return}
  const en=isEN(),r=MG.res,kh=n=>String(n).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
  const tabsHTML=`<div class="flex items-center justify-between gap-2 flex-wrap">
    <div class="inline-flex p-1 rounded-xl bg-slate-800/45 border border-slate-700/40 gap-1">
      <button type="button" data-a="mgsub" data-v="rep" class="seg !border-0 !py-1.5 !px-3 text-xs ${MG.subTab=='rep'?'on':'!bg-transparent'}">${en?'Report':'របាយការណ៍'}</button>
      <button type="button" data-a="mgsub" data-v="vt" class="seg !border-0 !py-1.5 !px-3 text-xs ${MG.subTab=='vt'?'on':'!bg-transparent'}">${en?'Variation Table':'តារាងអថេរភាព'}</button>
      <button type="button" data-a="mgsub" data-v="gr" class="seg !border-0 !py-1.5 !px-3 text-xs ${MG.subTab=='gr'?'on':'!bg-transparent'}">${en?'Graph':'ក្រាប'}</button>
    </div>
    <button type="button" data-a="mglivepdf" class="chip !text-xs !py-1.5 !px-3 text-emerald-400 border-emerald-500/35"><i class="fa-solid fa-file-pdf mr-1"></i>${en?'Save PDF':'រក្សាទុក PDF'}</button>
  </div>`;

  if(MG.subTab=='vt'){
    box.innerHTML=`<div class="space-y-3">${tabsHTML}${renderVarTableHTML(r.vtRaw)}</div>`;
    rm(box);return;
  }
  if(MG.subTab=='gr'){
    box.innerHTML=`<div class="space-y-3">${tabsHTML}<div class="mg-sec">${renderMgGraphCard(r)}</div></div>`;
    rm(box);wireInteractiveGraph();return;
  }

  // ---- FULL 9-SECTION REPORT VIEW ----
  const secList=[
    ['១','ដែនកំណត់','Domain'],['២','ភាពគូ/សេស និងខួប','Parity & Period'],['៣','លីមីតនៅចុងដែនកំណត់','Limits'],
    ['៤','អាស៊ីមតូត និងទីតាំងធៀប','Asymptotes'],['៥','ដេរីវេទី១ និងអថេរភាព','1st Derivative'],['៦','តារាងអថេរភាព','Variation Table'],
    ['៧','ដេរីវេទី២ និងភាពប៉ោង','2nd Derivative'],['៨','ចំណុចប្រសព្វ និងតារាងតម្លៃ','Intercepts & Values'],['៩','ក្រាប (Cf)','Graph (Cf)']
  ];
  const jumpBar=`<div class="mg-jump">${secList.map(([num,km,enL],idx)=>`<button type="button" data-a="mgjmp" data-v="${idx+1}" class="mg-jchip"><i>${num}</i><span>${en?enL:km}</span></button>`).join('')}</div>`;

  // Section 2: Parity & Period
  const parTxt=r.parity=='even'?'អនុគមន៍គូ ($f(-x) = f(x)$ · ក្រាបឆ្លុះតាមអ័ក្ស $Oy$)។':r.parity=='odd'?'អនុគមន៍សេស ($f(-x) = -f(x)$ · ក្រាបឆ្លុះតាមគល់ $O$)។':'អនុគមន៍មិនគូ មិនសេស។';
  const perTxt=r.periodTex?`អនុគមន៍ខួប មានខួប $T = ${r.periodTex}$។`:'មិនមែនជាអនុគមន៍ខួប។';

  // Section 3: Limits
  const limHTML=r.limits.map(l=>`<div class="mg-line">$\\displaystyle\\lim_{x \\to ${l.at}} f(x) = ${l.tex}$</div>`).join('');

  // Section 4: Asymptotes & Relative Position
  let asymHTML='';
  r.vaDetails.forEach(v=>{
    asymHTML+=`<div class="mg-line"><span class="mg-pill va">ឈរ</span>$x = ${v.aTex}$<div class="mt-1 text-xs opacity-90">$\\displaystyle\\lim_{x\\to ${v.aTex}^{-}} f(x) = ${v.tL} \\qquad \\lim_{x\\to ${v.aTex}^{+}} f(x) = ${v.tR}$</div></div>`;
  });
  r.haDetails.forEach(h=>{
    const where=h.atNeg&&h.atPos?'ត្រង់ $-\\infty$ និង $+\\infty$':h.atPos?'ត្រង់ $+\\infty$':'ត្រង់ $-\\infty$';
    const rel=h.rel.map(x=>`$${x.intTex}$ : $(C_f)$ ${x.pos=='above'?'នៅខាងលើ':'នៅខាងក្រោម'}`).join(' &nbsp;·&nbsp; ');
    asymHTML+=`<div class="mg-line"><span class="mg-pill ha">ដេក</span>$y = ${h.bTex}$ <span class="text-xs opacity-75 ml-1">${where}</span>${rel?`<div class="mt-1 text-xs opacity-90">${rel}</div>`:''}</div>`;
  });
  if(r.oaDetail){
    const o=r.oaDetail,where=o.both?'ត្រង់ $-\\infty$ និង $+\\infty$':o.atPos?'ត្រង់ $+\\infty$':'ត្រង់ $-\\infty$';
    const rel=o.rel.map(x=>`$${x.intTex}$ : $(C_f)$ ${x.pos=='above'?'នៅខាងលើ':'នៅខាងក្រោម'}`).join(' &nbsp;·&nbsp; ');
    asymHTML+=`<div class="mg-line"><span class="mg-pill oa">ទ្រេត</span>$${o.tex}$ <span class="text-xs opacity-75 ml-1">${where}</span>${rel?`<div class="mt-1 text-xs opacity-90">${rel}</div>`:''}</div>`;
  }
  if(!asymHTML)asymHTML='<p class="text-xs text-slate-400">គ្មានអាស៊ីមតូត។</p>';

  // Section 5: 1st Derivative & Extrema
  const extCards=r.extrema.length?`<div class="mg-subgrid">${r.extrema.map(e=>`<div class="mg-subcard"><div class="mg-subcard-k">${e.kind=='max'?'អតិបរមាធៀប':'អប្បបរមាធៀប'}</div><div class="mg-subcard-v">$f(${toFracTex(e.x)}) = ${toFracTex(e.y)}$</div></div>`).join('')}</div>`:'<p class="text-xs text-slate-400 mt-1">គ្មានចំណុចបរមាធៀបក្នុងចន្លោះសិក្សា។</p>';

  // Section 7: 2nd Derivative & Concavity
  const infTxt=r.inflections.length?r.inflections.map(p=>`$I\\left(${toFracTex(p.x)},\\, ${toFracTex(p.y)}\\right)$`).join(' · '):'គ្មានចំណុចរបត់។';

  // Section 8: Intercepts & Interactive Value Table
  const oxTxt=r.roots.length?r.roots.map(x=>`$(${toFracTex(x)},\\, 0)$`).join(' · '):'គ្មាន';
  const oyTxt=Number.isFinite(r.y0Val)?`$(0,\\, ${toFracTex(r.y0Val)})$`:'គ្មាន';
  const vtCells=r.valTable.map((row,idx)=>{
    const useDec=MG.cellFlip[idx]?!MG.decMode:MG.decMode;
    return `<td class="${row.undef?'':'mg-vcell'}" ${row.undef?'':`data-a="mgvcell" data-v="${idx}"`} title="${row.undef?'':'ចុចដើម្បីប្តូរប្រភាគ / ទសភាគ'}">$${useDec?row.dec:row.frac}$</td>`;
  }).join('');

  box.innerHTML=`<div class="space-y-3">
    ${tabsHTML}
    ${jumpBar}
    <section id="mg-s1" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">១</span><h4 class="mg-sec-t">${en?'Domain':'ដែនកំណត់'}</h4></div><div class="mg-eqbox">$D_f = ${r.domTex}$</div></section>
    <section id="mg-s2" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">២</span><h4 class="mg-sec-t">${en?'Parity & Periodicity':'ភាពគូ/សេស និងខួប'}</h4></div><div class="mg-line">${parTxt}</div><div class="mg-line">${perTxt}</div></section>
    <section id="mg-s3" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">៣</span><h4 class="mg-sec-t">${en?'Limits at Domain Boundaries':'លីមីតនៅចុងដែនកំណត់'}</h4></div>${limHTML}</section>
    <section id="mg-s4" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">៤</span><h4 class="mg-sec-t">${en?'Asymptotes & Relative Position':'អាស៊ីមតូត និងទីតាំងធៀប'}</h4></div>${asymHTML}</section>
    <section id="mg-s5" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">៥</span><h4 class="mg-sec-t">${en?'1st Derivative & Monotonicity':'ដេរីវេទី១ និងអថេរភាព'}</h4></div>
      ${r.f1Tex?`<div class="mg-eqbox mb-2">$f'(x) = ${r.f1Tex}$</div>`:''}
      ${r.incInts.length?`<div class="mg-line">$f'(x) > 0$ លើ $${r.incInts.join(' \\cup ')}$ <span class="mg-pill up">↗ កើន</span></div>`:''}
      ${r.decInts.length?`<div class="mg-line">$f'(x) < 0$ លើ $${r.decInts.join(' \\cup ')}$ <span class="mg-pill dn">↘ ចុះ</span></div>`:''}
      ${extCards}
    </section>
    <section id="mg-s6" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">៦</span><h4 class="mg-sec-t">${en?'Variation Table':'តារាងអថេរភាព'}</h4></div>${renderVarTableHTML(r.vtRaw)}</section>
    <section id="mg-s7" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">៧</span><h4 class="mg-sec-t">${en?'2nd Derivative & Concavity':'ដេរីវេទី២ និងភាពប៉ោង'}</h4></div>
      ${r.f2Tex?`<div class="mg-eqbox mb-2">$f''(x) = ${r.f2Tex}$</div>`:''}
      ${r.concDn.length?`<div class="mg-line">$f''(x) < 0$ លើ $${r.concDn.join(' \\cup ')}$ <span class="mg-pill dn">ប៉ោង (∩)</span></div>`:''}
      ${r.concUp.length?`<div class="mg-line">$f''(x) > 0$ លើ $${r.concUp.join(' \\cup ')}$ <span class="mg-pill up">ផត (∪)</span></div>`:''}
      <div class="mg-line">${r.inflections.length?'ចំណុចរបត់៖ '+infTxt:infTxt}</div>
    </section>
    <section id="mg-s8" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">៨</span><h4 class="mg-sec-t">${en?'Intercepts & Value Table':'ចំណុចប្រសព្វ និងតារាងតម្លៃ'}</h4></div>
      <div class="mg-subgrid mb-3">
        <div class="mg-subcard"><div class="mg-subcard-k">ប្រសព្វអ័ក្ស $(Ox)$</div><div class="mg-subcard-v">${oxTxt}</div></div>
        <div class="mg-subcard"><div class="mg-subcard-k">ប្រសព្វអ័ក្ស $(Oy)$</div><div class="mg-subcard-v">${oyTxt}</div></div>
      </div>
      <div class="flex items-center justify-between gap-2 mb-2">
        <span class="text-xs font-bold text-slate-400">${en?'Table of values':'តារាងតម្លៃ'}</span>
        <button type="button" data-a="mgdec" class="chip !text-[11px] !py-1 !px-2.5">${MG.decMode?(en?'Show fractions':'បង្ហាញជាប្រភាគ'):(en?'Show decimals':'បង្ហាញជាទសភាគ')}</button>
      </div>
      <div class="mg-vtbl-sc"><table class="mg-vtbl"><tbody>
        <tr><th>$x$</th>${r.valTable.map(row=>`<td>$${row.xTex}$</td>`).join('')}</tr>
        <tr><th>$f(x)$</th>${vtCells}</tr>
      </tbody></table></div>
      <p class="text-[11px] text-slate-400 mt-1.5">${en?'Tap any f(x) cell to switch between fraction and decimal.':'ចុចលើតម្លៃ f(x) ដើម្បីប្តូររវាងប្រភាគ និងទសភាគ។'}</p>
    </section>
    <section id="mg-s9" class="mg-sec"><div class="mg-sec-h"><span class="mg-num">៩</span><h4 class="mg-sec-t">${en?'Graph (Cf)':'ក្រាប (Cf)'}</h4></div>${renderMgGraphCard(r)}</section>
  </div>`;
  rm(box);
  wireInteractiveGraph();
}

function paintMathGraphAI(){
  const box=$('#mg-ai-out');if(!box||!MG.aiRes)return;
  const it=MG.aiRes;
  box.classList.remove('hide');
  box.innerHTML=`<div class="glass-soft p-3.5 sm:p-4 space-y-2.5 border border-sky-400/35">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-700/40">
      <div class="min-w-0">
        <b class="block text-xs sm:text-sm text-sky-400">🧠 ដំណោះស្រាយសិក្សាអនុគមន៍ពេញលេញ (AI)</b>
        <span class="block text-[11px] text-slate-400 truncate">${esc(it.t)}</span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" data-a="mgviewcur" class="btn btn-sec !min-h-[32px] !py-1 !px-2.5 text-xs"><i class="fa-solid fa-expand text-sky-400"></i>បើកមើលធំ (A4)</button>
        <button type="button" data-a="mgcpcur" class="btn btn-sec !min-h-[32px] !py-1 !px-2.5 text-xs"><i class="fa-solid fa-copy text-slate-300"></i>ចម្លង</button>
        <button type="button" data-a="mgpdfcur" class="btn !min-h-[32px] !py-1 !px-2.5 text-xs"><i class="fa-solid fa-file-pdf"></i>PDF</button>
      </div>
    </div>
    <div class="md text-sm">${md(it.md)}</div>
  </div>`;
  rm(box);
}

const runMgAnalyze=(targetTab='rep')=>{
  const ex=($('#mg-fn')?.value||'').trim();
  if(!ex)return toast('សូមវាយអនុគមន៍ f(x) ជាមុនសិន');
  MG.expr=ex;mgPushHist(ex);
  MG.ivLo=($('#mg-iv1')?.value??MG.ivLo).trim();
  MG.ivHi=($('#mg-iv2')?.value??MG.ivHi).trim();
  const r=analyzeFunctionFull(ex,MG.ivLo,MG.ivLoInc,MG.ivHi,MG.ivHiInc);
  if(!r)return toast('មិនអាចវិភាគរូបមន្តនេះបានទេ — សូមពិនិត្យវង់ក្រចក ឬចន្លោះសិក្សា');
  MG.res=r;MG.analyzed=true;MG.subTab=targetTab;MG.vp={...r.defVp};MG.cellFlip={};
  MG.tanX=Number.isFinite(r.y0Val)?0:(r.extrema[0]?r.extrema[0].x:+(+((r.defVp.xmin+r.defVp.xmax)/2).toFixed(1)));
  paintMgStudyOut();
  $('#mg-out')?.scrollIntoView({behavior:'smooth',block:'nearest'});
};

A.mgrmph=()=>{MG.photo=null;mathGraph()};
A.mgkbd=()=>{MG.kbdOpen=!MG.kbdOpen;$('#mg-kbd')?.classList.toggle('hide',!MG.kbdOpen);document.querySelector('[data-a="mgkbd"]')?.classList.toggle('on',MG.kbdOpen)};
A.mgclr=()=>{MG.expr='';MG.analyzed=false;MG.res=null;MG.vp=null;MG.cellFlip={};mgPushHist('');mathGraph();$('#mg-fn')?.focus()};
A.mgundo=()=>{if(MG.hIdx>0){MG.hIdx--;MG.expr=MG.hist[MG.hIdx]||'';mathGraph()}};
A.mgredo=()=>{if(MG.hIdx<MG.hist.length-1){MG.hIdx++;MG.expr=MG.hist[MG.hIdx]||'';mathGraph()}};
A.mgkey=i=>{
  const k=MG_KEYS[+i],inp=$('#mg-fn');if(!k||!inp)return;
  const ins=k[1],s=inp.selectionStart??inp.value.length,e=inp.selectionEnd??inp.value.length;
  inp.value=inp.value.slice(0,s)+ins+inp.value.slice(e);
  const pos=ins.endsWith('()')?s+ins.length-1:s+ins.length;
  MG.expr=inp.value;mgPushHist(MG.expr);
  inp.focus();inp.setSelectionRange(pos,pos);
  paintMgTexPreview();
};
A.mgbrk=w=>{
  MG.ivOpen=true;
  if(w=='lo')MG.ivLoInc=!MG.ivLoInc;else MG.ivHiInc=!MG.ivHiInc;
  mathGraph();
};
A.mgivclr=()=>{MG.ivLo='';MG.ivHi='';MG.ivLoInc=false;MG.ivHiInc=false;MG.ivOpen=true;mathGraph()};
A.mgiv=i=>{
  const p=MG_IVS[+i];if(!p)return;
  MG.ivLo=p[2];MG.ivLoInc=p[3];MG.ivHi=p[4];MG.ivHiInc=p[5];MG.ivOpen=true;
  mathGraph();
  if(MG.expr.trim())runMgAnalyze(MG.subTab||'rep');
};
A.mgstudy=()=>runMgAnalyze('rep');
A.mggo=()=>runMgAnalyze('gr');
A.mgsub=v=>{MG.subTab=v;paintMgStudyOut()};
A.mgjmp=n=>{$(`#mg-s${n}`)?.scrollIntoView({behavior:'smooth',block:'start'})};
A.mgdec=()=>{MG.decMode=!MG.decMode;MG.cellFlip={};paintMgStudyOut()};
A.mgvcell=i=>{MG.cellFlip[+i]=!MG.cellFlip[+i];paintMgStudyOut()};
A.mgtog=id=>{MG.layers[id]=!MG.layers[id];paintMgStudyOut()};
A.mgvp=v=>{
  if(!MG.res||!MG.vp)return;
  const vp=MG.vp,cx=(vp.xmin+vp.xmax)/2,cy=(vp.ymin+vp.ymax)/2;
  if(v=='in'){
    const rx=Math.max(0.6,(vp.xmax-vp.xmin)/2*0.75),ry=Math.max(0.6,(vp.ymax-vp.ymin)/2*0.75);
    MG.vp={xmin:+(cx-rx).toFixed(2),xmax:+(cx+rx).toFixed(2),ymin:+(cy-ry).toFixed(2),ymax:+(cy+ry).toFixed(2)};
  }else if(v=='out'){
    const rx=Math.min(50,(vp.xmax-vp.xmin)/2*1.35),ry=Math.min(50,(vp.ymax-vp.ymin)/2*1.35);
    MG.vp={xmin:+(cx-rx).toFixed(2),xmax:+(cx+rx).toFixed(2),ymin:+(cy-ry).toFixed(2),ymax:+(cy+ry).toFixed(2)};
  }else if(v=='fit'){
    MG.vp={...MG.res.defVp};
  }else if(v=='home'){
    MG.vp={xmin:-5,xmax:5,ymin:-4,ymax:6};
  }
  paintMgStudyOut();
};
A.mgbig=()=>{if(MG.res)openInteractiveGraphZoom()};
A.mgpng=()=>{
  const wrap=$('#mg-canvas'),svg=wrap?.querySelector('svg');if(!svg)return;
  const cs=getComputedStyle(wrap);
  let s=new XMLSerializer().serializeToString(svg);
  ['--g-bg','--g-frame','--g-grid','--g-axis','--g-tick','--g-curve','--g-asym','--g-tan','--g-pt','--g-pt-ring','--g-lbl'].forEach(v=>{
    const val=cs.getPropertyValue(v).trim()||'#38bdf8';
    s=s.split(`var(${v})`).join(val);
  });
  const bgCol=cs.getPropertyValue('--g-bg').trim()||'#0a1524';
  const img=new Image();
  img.onload=()=>{
    const c=document.createElement('canvas');c.width=1560;c.height=1080;
    const ctx=c.getContext('2d');ctx.fillStyle=bgCol;ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(img,0,0,c.width,c.height);
    const aEl=document.createElement('a');aEl.download='NGS-HUB-Graph.png';aEl.href=c.toDataURL('image/png');aEl.click();
    toast('បានទាញយករូបក្រាប PNG ✓');
  };
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
};

A.mglivepdf=()=>{
  const r=MG.res;if(!r)return;
  const vp=MG.vp||r.defVp;
  const gJson=JSON.stringify({
    fn:r.expr,xmin:vp.xmin,xmax:vp.xmax,ymin:vp.ymin,ymax:vp.ymax,
    va:r.vas,ha:r.has,oa:r.oa,
    tangents:MG.layers.tan?[{x0:MG.tanX,label:'(T)'}]:[],
    pts:[...r.extrema.map((e,i)=>[e.x,e.y,'ABCDEF'[i]||'P']),...(Number.isFinite(r.y0Val)?[[0,r.y0Val,'Oy']]:[])],
    title:`f(x) = ${r.expr}`
  });
  const parTxt=r.parity=='even'?'អនុគមន៍គូ ($f(-x)=f(x)$)':r.parity=='odd'?'អនុគមន៍សេស ($f(-x)=-f(x)$)':'អនុគមន៍មិនគូ មិនសេស';
  const asymLines=[
    ...r.vaDetails.map(v=>`- **អាស៊ីមតូតឈរ៖** $x = ${v.aTex}$`),
    ...r.haDetails.map(h=>`- **អាស៊ីមតូតដេក៖** $y = ${h.bTex}$`),
    ...(r.oaDetail?[`- **អាស៊ីមតូតទ្រេត៖** $${r.oaDetail.tex}$`]:[])
  ];
  const valMd=`| $x$ | ${r.valTable.map(v=>'$'+v.xTex+'$').join(' | ')} |\n| --- | ${r.valTable.map(()=>'---').join(' | ')} |\n| $f(x)$ | ${r.valTable.map(v=>'$'+(MG.decMode?v.dec:v.frac)+'$').join(' | ')} |`;
  const bodyMd=`## ១. ដែនកំណត់
$$D_f = ${r.domTex}$$

## ២. ភាពគូ/សេស និងខួប
- ${parTxt}
- ${r.periodTex?`មានខួប $T = ${r.periodTex}$`:'មិនមែនជាអនុគមន៍ខួប'}

## ៣. លីមីតនៅចុងដែនកំណត់
${r.limits.map(l=>`- $\\lim_{x\\to ${l.at}} f(x) = ${l.tex}$`).join('\n')}

## ៤. អាស៊ីមតូត
${asymLines.length?asymLines.join('\n'):'- គ្មានអាស៊ីមតូត'}

## ៥. ដេរីវេទី១ និងអថេរភាព
${r.f1Tex?`$$f'(x) = ${r.f1Tex}$$\n`:''}${r.incInts.length?`- $f'(x) > 0$ លើ $${r.incInts.join(' \\cup ')}$ (អនុគមន៍កើន)\n`:''}${r.decInts.length?`- $f'(x) < 0$ លើ $${r.decInts.join(' \\cup ')}$ (អនុគមន៍ចុះ)\n`:''}${r.extrema.length?r.extrema.map(e=>`- **${e.kind=='max'?'អតិបរមាធៀប':'អប្បបរមាធៀប'}៖** $f(${toFracTex(e.x)}) = ${toFracTex(e.y)}$`).join('\n'):'- គ្មានចំណុចបរមាធៀប'}

## ៦. តារាងអថេរភាព
\`\`\`variation
${r.vtRaw}
\`\`\`

## ៧. ដេរីវេទី២ និងភាពប៉ោង
${r.f2Tex?`$$f''(x) = ${r.f2Tex}$$\n`:''}${r.concDn.length?`- $f''(x) < 0$ លើ $${r.concDn.join(' \\cup ')}$ (ប៉ោង $\\cap$)\n`:''}${r.concUp.length?`- $f''(x) > 0$ លើ $${r.concUp.join(' \\cup ')}$ (ផត $\\cup$)\n`:''}- **ចំណុចរបត់៖** ${r.inflections.length?r.inflections.map(p=>`$I(${toFracTex(p.x)}, ${toFracTex(p.y)})$`).join(' · '):'គ្មាន'}

## ៨. ចំណុចប្រសព្វ និងតារាងតម្លៃ
- **ប្រសព្វអ័ក្ស $(Ox)$៖** ${r.roots.length?r.roots.map(x=>`$(${toFracTex(x)}, 0)$`).join(' · '):'គ្មាន'}
- **ប្រសព្វអ័ក្ស $(Oy)$៖** ${Number.isFinite(r.y0Val)?`$(0, ${toFracTex(r.y0Val)})$`:'គ្មាន'}

${valMd}

## ៩. ក្រាបតំណាងអនុគមន៍ $(C_f)$
\`\`\`graph
${gJson}
\`\`\``;
  openAivDoc({k:'math',title:'សិក្សាអនុគមន៍ និងសង់ក្រាប',heroTag:'គណិតវិទ្យា ថ្នាក់ទី១២',heroEq:`$f(x) = ${r.tex}$`,bodyMd,copyText:bodyMd});
};

A.mgai=async()=>{
  if(MG.busy||needNet())return;
  const ex=($('#mg-fn')?.value||'').trim();
  if(!ex&&!MG.photo)return toast('សូមវាយអនុគមន៍ f(x) ឬស្កេនរូបលំហាត់ជាមុនសិន');
  if(ex)MG.expr=ex;
  MG.busy=true;
  const btn=$('#mg-ai-btn');if(btn){btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>'}
  const job=jobStart({k:'math',title:'📈 សិក្សាអនុគមន៍'+(ex?' · '+ex.slice(0,20):''),total:1,estSec:24,step:'🧠 AI កំពុងសិក្សាអនុគមន៍ តារាងអថេរភាព និងសង់ក្រាប…',onCancel:()=>{MG.busy=false;if(view=='math'&&tab=='graph')mathGraph()}});
  const ivNote=(MG.ivLo||MG.ivHi)?` Study strictly on the interval ${mgIntervalLabel()}.`:'';
  const sysP=sys('math')+` You are Cambodia's Grade 12 MoEYS BacII Mathematics Chief Examiner. Solve this Function Study (សិក្សាអនុគមន៍ និងសង់ក្រាប) completely in 100% pure Khmer (NO English words in brackets; NO greeting, NO "សួស្តី...", NO intro sentence).${ivNote} Start IMMEDIATELY with "## ១. ដែនកំណត់នៃអនុគមន៍" and use "## " Markdown headings for every main step:
## ១. ដែនកំណត់នៃអនុគមន៍
## ២. លីមីតនៅចុងដែនកំណត់ និងអាស៊ីមតូត
## ៣. ដេរីវេទី១ និងសញ្ញាដេរីវេ
## ៤. តារាងអថេរភាពនៃ $f(x)$
MUST include a \`\`\`variation fenced code block with exact aligned columns:
\`\`\`variation
x: -inf |  | -1 |  | 1 |  | +inf
f':  | + | 0 | - | 0 | + |
f: -inf | / | 3 | \\ | -1 | / | +inf
\`\`\`
(Use || for vertical asymptotes, -inf || +inf for split limits at asymptotes, / for increasing, \\ for decreasing.)
## ៥. ចំណុចប្រសព្វអ័ក្ស ចំណុចរបត់ និងបន្ទាត់ប៉ះ $(T)$
## ៦. ក្រាបតំណាងអនុគមន៍ $(C)$
MUST include a \`\`\`graph fenced code block (NEVER use \`\`\`json; use ONLY plain decimal numbers in coordinates — NEVER write pi, fractions, or backslashes inside the JSON):
\`\`\`graph
{"fn":"x^3 - 3*x + 1","xmin":-4,"xmax":4,"ymin":-3,"ymax":5,"va":[],"ha":[],"oa":"","tangents":[{"x0":0,"label":"(T)"}],"pts":[[-1,3,"A"],[1,-1,"B"],[0,1,"I"]]}
\`\`\`
Verify every derivative, limit, extremum, and tangent carefully. Keep steps concise, clean, and well-spaced for A4 printing.`;
  let uContent;
  if(MG.photo){
    uContent=[{type:'text',text:`សូមអានលំហាត់សិក្សាអនុគមន៍ក្នុងរូបនេះ ហើយដោះស្រាយពេញលេញតាមទម្រង់បាក់ឌុបដោយប្រើចំណងជើង ## ១. ដល់ ## ៦. ព្រមទាំងភ្ជាប់ \`\`\`variation និង \`\`\`graph (ហាមសរសេរពាក្យសួស្តី)។${ex?'\nអនុគមន៍បន្ថែម៖ f(x) = '+ex:''}`},{type:'image_url',image_url:{url:MG.photo}}];
  }else{
    uContent=`សូមសិក្សាអនុគមន៍ និងសង់ក្រាបនៃអនុគមន៍ $f(x) = ${ex}$ ពេញលេញតាមទម្រង់ប្រឡងបាក់ឌុប${(MG.ivLo||MG.ivHi)?` លើចន្លោះ ${mgIntervalLabel()}`:''} ដោយប្រើចំណងជើង ## ១. ដល់ ## ៦. ព្រមទាំងភ្ជាប់ \`\`\`variation និង \`\`\`graph (ហាមសរសេរពាក្យសួស្តី ឬសេចក្តីផ្តើម)។`;
  }
  let r='';
  try{
    r=await ask([{role:'system',content:sysP},{role:'user',content:uContent}],false,!!MG.photo,null,job.sig,{effort:'high',deep:1,mt:5600});
  }finally{
    MG.busy=false;endProg();
  }
  if(job.cancelled)return;
  if(!r){jobFail(job,'មិនអាចសិក្សាអនុគមន៍បានទេ '+(ERR||''));if(view=='math'&&tab=='graph')mathGraph();return}
  let cleanMd=ux(r.trim())
    .replace(/^(?:សួស្តី[^\n]*|នេះគឺជាដំណោះស្រាយ[^\n]*)\n+/i,'')
    .replace(/^(?!#)(?:[*_]{0,2})([១-៩]\.\s*(?:ដែនកំណត់|លីមីត|ដេរីវេ|តារាងអថេរភាព|ចំណុចប្រសព្វ|ចំណុចពិសេស|បន្ទាត់ប៉ះ|ក្រាបតំណាង)[^\n]*?)(?:[*_]{0,2})$/gm,'## $1')
    .trim();
  if(ex&&compileMathFn(ex)){
    const info=analyzeFunctionFull(ex,MG.ivLo,MG.ivLoInc,MG.ivHi,MG.ivHiInc);
    if(info){
      const hasVar=/```(?:variation|var)\b/i.test(cleanMd)||(/^\s*x\s*[:：]/m.test(cleanMd)&&/^\s*f['’]?\s*[:：]/m.test(cleanMd));
      const hasGr=/```(?:graph|plot)\b/i.test(cleanMd)||/"fn"\s*:/.test(cleanMd);
      if(!hasVar)cleanMd+=`\n\n## តារាងអថេរភាពនៃ $f(x)$\n\`\`\`variation\n${info.vtRaw}\n\`\`\``;
      if(!hasGr){
        const vp=info.defVp;
        const gJ=JSON.stringify({fn:ex,xmin:vp.xmin,xmax:vp.xmax,ymin:vp.ymin,ymax:vp.ymax,va:info.vas,ha:info.has,oa:info.oa,pts:info.extrema.map((e,i)=>[e.x,e.y,'ABCDEF'[i]||'P']),title:`f(x) = ${ex}`});
        cleanMd+=`\n\n## ក្រាបតំណាងអនុគមន៍ $(C)$\n\`\`\`graph\n${gJ}\n\`\`\``;
      }
    }
  }
  const it={id:NID(),t:ex?`f(x) = ${ex}`:'សិក្សាអនុគមន៍ពីរូបភាព',expr:ex||'',md:cleanMd,d:today()};
  MG.aiRes=it;MG.photo=null;
  const dm=sd('math');dm.graphs=[it,...(dm.graphs||[])].slice(0,15);
  await save('math');
  jobDone(job,'រួចរាល់ ✓',()=>jobGoTab('math','graph'));
  if(view=='math'&&tab=='graph'){mathGraph();$('#mg-ai-out')?.scrollIntoView({behavior:'smooth',block:'nearest'})}
};
const openMgDoc=(it,autoPrint=false)=>{
  if(!it)return;
  const ex=it.expr||(String(it.t||'').replace(/^f\(x\)\s*=\s*/i,'').trim());
  const cleanedBody=String(it.md||'')
    .replace(/^(?:សួស្តី[^\n]*|នេះគឺជាដំណោះស្រាយ[^\n]*)\n+/i,'')
    .replace(/^(?!#)(?:[*_]{0,2})([១-៩]\.\s*(?:ដែនកំណត់|លីមីត|ដេរីវេ|តារាងអថេរភាព|ចំណុចប្រសព្វ|ចំណុចពិសេស|បន្ទាត់ប៉ះ|ក្រាបតំណាង)[^\n]*?)(?:[*_]{0,2})$/gm,'## $1');
  openAivDoc({
    k:'math',
    title:'សិក្សាអនុគមន៍ និងសង់ក្រាប',
    heroTag:'គណិតវិទ្យា ថ្នាក់ទី១២',
    heroEq:ex&&!/រូបភាព/.test(ex)?`$f(x) = ${exprToTex(ex)}$`:'',
    bodyMd:cleanedBody,
    copyText:cleanedBody,
    autoPrint
  });
};
A.mgviewcur=()=>openMgDoc(MG.aiRes,false);
A.mgpdfcur=()=>openMgDoc(MG.aiRes,true);
A.mgcpcur=()=>{if(MG.aiRes)navigator.clipboard?.writeText(MG.aiRes.md).then(()=>toast('បានចម្លងដំណោះស្រាយ ✓'))};
A.mgview=id=>openMgDoc((sd('math').graphs||[]).find(x=>x.id==id),false);
A.mgpdf=id=>openMgDoc((sd('math').graphs||[]).find(x=>x.id==id),true);
A.mgcp=id=>{const it=(sd('math').graphs||[]).find(x=>x.id==id);if(it)navigator.clipboard?.writeText(it.md).then(()=>toast('បានចម្លងដំណោះស្រាយ ✓'))};
A.mgdel=async id=>{const d=sd('math');d.graphs=(d.graphs||[]).filter(x=>x.id!=id);await save('math');if(MG.aiRes?.id==id)MG.aiRes=null;mathGraph()};

