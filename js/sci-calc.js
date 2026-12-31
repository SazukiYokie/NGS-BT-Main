// ---------- SCIENTIFIC & STEM CALCULATOR (v177) ----------
// Grade 12 Cambodian MoEYS Curriculum (Math · Physics · Chemistry · Biology · Earth & Space)
// Zero eval / new Function · Textbook ×10ⁿ notation everywhere · Offline-ready · Pure API in window.NGSCalc
(()=>{
  const ROOT = typeof window !== 'undefined' ? window : globalThis;
  const HAS_DOM = typeof document !== 'undefined';

  // ---- Safe Host Helpers (fallback cleanly when running headless in Node) ----
  const hEsc = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const isEn = () => { try { return typeof uiLang === 'function' && uiLang() === 'en'; } catch (e) { return false; } };
  const notify = m => { try { if (typeof toast === 'function') toast(m); } catch (e) {} };

  // ---- Textbook ×10ⁿ Formatting (ZERO programmer e+ / e- notation anywhere user-visible) ----
  const SUP_MAP = { '-': '⁻', '+': '', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const UNSUP_MAP = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const toSup = n => String(n).replace(/[-+0-9]/g, c => SUP_MAP[c] ?? c);

  const trimNumStr = s => String(s).replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '').replace(/^-0$/, '0');

  function fmtMantExp(v, sig = 4) {
    if (!Number.isFinite(v) || v === 0) return { m: '0', e: 0 };
    const s = v < 0 ? '-' : '';
    const av = Math.abs(v);
    let e = Math.floor(Math.log10(av));
    let m = av / Math.pow(10, e);
    let ms = Number(m.toPrecision(sig));
    if (ms >= 10) { ms /= 10; e += 1; }
    if (ms < 1) { ms *= 10; e -= 1; }
    return { m: s + trimNumStr(ms.toPrecision(sig)), e };
  }

  // Convert a finite JS number to a fixed decimal string with `sig` significant digits (never emits e+/e-)
  function toPlainDigits(v, sig = 5) {
    if (!Number.isFinite(v) || v === 0) return '0';
    const av = Math.abs(v);
    const exp = Math.floor(Math.log10(av));
    const dec = Math.max(0, Math.min(14, sig - 1 - exp));
    const s = v.toFixed(dec);
    return dec > 0 ? trimNumStr(s) : s.replace(/^-0$/, '0');
  }

  // mode: 'plain' (Unicode × 10ⁿ) | 'SCI' | 'ENG' | 'expr' (×10^(n) for editable Calc input) | 'NORM'
  function fmtSciText(v, sig = 4, mode = 'plain') {
    if (v === '' || v == null || !Number.isFinite(v)) return '—';
    if (v === 0) return '0';
    const av = Math.abs(v);
    if (mode === 'SCI') {
      const { m, e } = fmtMantExp(v, sig);
      return e === 0 ? m : `${m} × 10${toSup(e)}`;
    }
    if (mode === 'ENG') {
      const exp3 = Math.floor(Math.log10(av) / 3) * 3;
      const mant = v / Math.pow(10, exp3);
      const ms = toPlainDigits(mant, sig);
      return exp3 === 0 ? ms : `${ms} × 10${toSup(exp3)}`;
    }
    if (mode === 'expr') {
      if (av >= 1e8 || av < 1e-4) {
        const { m, e } = fmtMantExp(v, sig);
        return e === 0 ? m : `${m}×10^(${e})`;
      }
      return toPlainDigits(v, sig);
    }
    // plain / NORM
    const hi = mode === 'NORM' ? 1e10 : 1e7;
    const lo = mode === 'NORM' ? 1e-6 : 1e-4;
    if (av >= hi || av < lo) {
      const { m, e } = fmtMantExp(v, sig);
      return e === 0 ? m : `${m} × 10${toSup(e)}`;
    }
    return toPlainDigits(v, sig);
  }

  // Format calculator output (editable ×10^(n) for input box, Unicode × 10ⁿ for display)
  function fmtCalc(v, mode = 'NORM') {
    if (v === '' || v == null || !Number.isFinite(v)) return '';
    if (v === 0) return '0';
    const av = Math.abs(v);
    if (mode === 'SCI') {
      const { m, e } = fmtMantExp(v, 6);
      return e === 0 ? m : `${m}×10^(${e})`;
    }
    if (mode === 'ENG') {
      const exp3 = Math.floor(Math.log10(av) / 3) * 3;
      const ms = toPlainDigits(v / Math.pow(10, exp3), 6);
      return exp3 === 0 ? ms : `${ms}×10^(${exp3})`;
    }
    if (av >= 1e10 || av < 1e-6) {
      const { m, e } = fmtMantExp(v, 7);
      return e === 0 ? m : `${m}×10^(${e})`;
    }
    return toPlainDigits(v, 10);
  }

  const fmtPlain = (v, sig = 5) => fmtSciText(v, sig, 'plain');
  const fmtDisp = (v, mode = 'NORM') => mode === 'SCI' ? fmtSciText(v, 6, 'SCI') : mode === 'ENG' ? fmtSciText(v, 6, 'ENG') : fmtSciText(v, 10, 'NORM');
  const fmtExpr = (v, sig = 6) => fmtSciText(v, sig, 'expr');

  // ---- Combinatorics & Factorial ----
  const fact = n => {
    if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n || n > 170) return NaN;
    let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
  };
  const nCr = (n, r) => {
    if (!Number.isFinite(n) || !Number.isFinite(r) || r < 0 || n < 0 || r > n || Math.floor(n) !== n || Math.floor(r) !== r) return NaN;
    r = Math.min(r, n - r); let res = 1; for (let i = 1; i <= r; i++) res = res * (n - r + i) / i; return Math.round(res);
  };
  const nPr = (n, r) => {
    if (!Number.isFinite(n) || !Number.isFinite(r) || r < 0 || n < 0 || r > n || Math.floor(n) !== n || Math.floor(r) !== r) return NaN;
    let res = 1; for (let i = 0; i < r; i++) res *= (n - i); return res;
  };

  // ---- Safe Recursive-Descent Expression Parser (no eval / new Function) ----
  function normalizeExpr(raw) {
    return String(raw ?? '')
      .replace(/⁴√/g, 'qtrt')
      .replace(/∛/g, 'cbrt')
      .replace(/√/g, 'sqrt')
      .replace(/10\s*([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, p) => '10^(' + p.replace(/./g, c => UNSUP_MAP[c] ?? c) + ')')
      .replace(/([0-9.xπe)])\s*([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, b, p) => b + '^(' + p.replace(/./g, c => UNSUP_MAP[c] ?? c) + ')')
      .replace(/×/g, '*')
      .replace(/·/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/–/g, '-')
      .replace(/π/g, 'pi')
      .replace(/\s+/g, '');
  }

  function tokenizeExpr(s, allowVars = false) {
    const toks = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/[\d.]/.test(ch)) {
        let num = ''; while (i < s.length && /[\d.]/.test(s[i])) num += s[i++];
        // Accept pasted scientific notation silently while outputting textbook ×10ⁿ
        if (i < s.length && (s[i] === 'E' || (s[i] === 'e' && /[+\-\d]/.test(s[i + 1] || '')))) {
          num += 'e'; i++;
          if (i < s.length && (s[i] === '+' || s[i] === '-')) num += s[i++];
          while (i < s.length && /\d/.test(s[i])) num += s[i++];
        }
        const v = Number(num); if (!Number.isFinite(v)) return null;
        toks.push({ t: 'num', v });
      } else if (/[a-zA-Z]/.test(ch)) {
        let id = ''; while (i < s.length && /[a-zA-Z]/.test(s[i])) id += s[i++];
        const lo = id.toLowerCase();
        if (lo === 'pi') toks.push({ t: 'num', v: Math.PI });
        else if (lo === 'e') toks.push({ t: 'num', v: Math.E });
        else if (lo === 'ans') toks.push({ t: 'var', v: 'ans' });
        else if (lo === 'm' || lo === 'mr') toks.push({ t: 'var', v: 'mem' });
        else if (allowVars && (lo === 'x' || lo === 't')) toks.push({ t: 'var', v: lo });
        else if (id === 'C' || lo === 'ncr') toks.push({ t: 'fn', v: 'ncr' });
        else if (id === 'P' || lo === 'npr') toks.push({ t: 'fn', v: 'npr' });
        else if (allowVars && /^e(x|t)$/.test(lo)) {
          toks.push({ t: 'num', v: Math.E });
          toks.push({ t: 'var', v: lo[1] });
        } else if (allowVars && lo.length === 2 && lo[0] === 'x' && lo[1] === 's') {
          toks.push({ t: 'var', v: 'x' });
        } else toks.push({ t: 'fn', v: lo });
      } else if ('+-*/^()!%,'.includes(ch)) {
        toks.push({ t: 'op', v: ch }); i++;
      } else return null;
    }
    // Insert implicit multiplication
    const out = [];
    for (let j = 0; j < toks.length; j++) {
      const cur = toks[j], prev = out[out.length - 1];
      if (prev) {
        const pv = prev.t === 'num' || prev.t === 'var' || (prev.t === 'op' && (prev.v === ')' || prev.v === '!' || prev.v === '%'));
        const cs = cur.t === 'num' || cur.t === 'var' || cur.t === 'fn' || (cur.t === 'op' && cur.v === '(');
        if (pv && cs) out.push({ t: 'op', v: '*' });
      }
      out.push(cur);
    }
    return out;
  }

  function evalTokens(out, opts = {}) {
    const deg = !!opts.deg;
    const vars = { ans: Number(opts.ans) || 0, mem: Number(opts.mem) || 0, ...(opts.vars || {}) };
    let pos = 0; const pk = () => out[pos], nx = () => out[pos++];
    const tr = x => deg ? x * Math.PI / 180 : x;
    const fr = x => deg ? x * 180 / Math.PI : x;
    const zeroTrig = v => (Math.abs(v) < 1e-15 ? 0 : v);
    const fnCall = (fn, a) => {
      const x = a[0];
      switch (fn) {
        case 'sin': return zeroTrig(Math.sin(tr(x)));
        case 'cos': return zeroTrig(Math.cos(tr(x)));
        case 'tan': {
          if (deg && Math.abs(((x - 90) % 180 + 180) % 180) < 1e-12) return NaN;
          const c = Math.cos(tr(x)); if (Math.abs(c) < 1e-15) return NaN;
          return zeroTrig(Math.sin(tr(x)) / c);
        }
        case 'cot': { const s = Math.sin(tr(x)); return Math.abs(s) < 1e-15 ? NaN : zeroTrig(Math.cos(tr(x)) / s); }
        case 'sec': { const c = Math.cos(tr(x)); return Math.abs(c) < 1e-15 ? NaN : 1 / c; }
        case 'csc': { const s = Math.sin(tr(x)); return Math.abs(s) < 1e-15 ? NaN : 1 / s; }
        case 'asin': return fr(Math.asin(x));
        case 'acos': return fr(Math.acos(x));
        case 'atan': return fr(Math.atan(x));
        case 'sinh': return Math.sinh(x);
        case 'cosh': return Math.cosh(x);
        case 'tanh': return Math.tanh(x);
        case 'asinh': return Math.asinh(x);
        case 'acosh': return Math.acosh(x);
        case 'atanh': return Math.atanh(x);
        case 'log': return Math.log10(x);
        case 'ln': return Math.log(x);
        case 'exp': return Math.exp(x);
        case 'sqrt': return Math.sqrt(x);
        case 'cbrt': return Math.cbrt(x);
        case 'qtrt': return x < 0 ? NaN : Math.pow(x, 0.25);
        case 'abs': return Math.abs(x);
        case 'floor': return Math.floor(x);
        case 'ceil': return Math.ceil(x);
        case 'ncr': return nCr(a[0], a[1]);
        case 'npr': return nPr(a[0], a[1]);
        default: return NaN;
      }
    };
    function add() { let v = mul(); while (pk()?.t === 'op' && (pk().v === '+' || pk().v === '-')) { const o = nx().v, r = mul(); v = o === '+' ? v + r : v - r; } return v; }
    function mul() { let v = un(); while (pk()?.t === 'op' && (pk().v === '*' || pk().v === '/')) { const o = nx().v, r = un(); v = o === '*' ? v * r : v / r; } return v; }
    function un() { if (pk()?.t === 'op' && pk().v === '+') { nx(); return un(); } if (pk()?.t === 'op' && pk().v === '-') { nx(); return -un(); } return pw(); }
    function pw() { let v = post(); if (pk()?.t === 'op' && pk().v === '^') { nx(); const r = un(); v = Math.pow(v, r); } return v; }
    function post() { let v = pri(); while (pk()?.t === 'op' && (pk().v === '!' || pk().v === '%')) { const o = nx().v; v = o === '!' ? fact(v) : v / 100; } return v; }
    function pri() {
      const tk = pk(); if (!tk) throw 0;
      if (tk.t === 'num') { nx(); return tk.v; }
      if (tk.t === 'var') { nx(); const vv = vars[tk.v]; if (!Number.isFinite(vv)) throw 0; return vv; }
      if (tk.t === 'fn') {
        const f = nx().v, args = [];
        if (pk()?.t === 'op' && pk().v === '(') {
          nx(); args.push(add());
          while (pk()?.t === 'op' && pk().v === ',') { nx(); args.push(add()); }
          if (pk()?.t === 'op' && pk().v === ')') nx();
        } else args.push(un());
        return fnCall(f, args);
      }
      if (tk.t === 'op' && tk.v === '(') { nx(); const v = add(); if (pk()?.t === 'op' && pk().v === ')') nx(); return v; }
      throw 0;
    }
    try {
      const val = add();
      if (pos < out.length || !Number.isFinite(val)) return { ok: false };
      // Preserve tiny scientific values (e.g. k_B = 1.38×10⁻²³, Kw = 10⁻¹⁴)! Only snap near-integer float drift.
      const clean = Object.is(val, -0) ? 0 : (Math.abs(val) > 1e-10 && Math.abs(val) < 1e15 && Math.abs(Math.round(val) - val) < 1e-12 * Math.max(1, Math.abs(val)) ? Math.round(val) : val);
      return { ok: true, val: clean };
    } catch (e) { return { ok: false }; }
  }

  function pcalcEval(raw, deg = true, ans = 0, mem = 0) {
    const s = normalizeExpr(raw);
    if (!s) return { ok: true, empty: true, val: '' };
    const toks = tokenizeExpr(s, false);
    if (!toks) return { ok: false };
    return evalTokens(toks, { deg, ans, mem });
  }

  function compileFn(raw, deg = false) {
    const s = normalizeExpr(raw);
    if (!s) return null;
    const toks = tokenizeExpr(s, true);
    if (!toks) return null;
    return (x, t = x) => {
      const r = evalTokens(toks, { deg, vars: { x, t } });
      return r.ok ? r.val : NaN;
    };
  }

  function parseNum(raw, fallback = NaN) {
    const s = String(raw ?? '').trim();
    if (!s) return fallback;
    const r = pcalcEval(s, true, 0, 0);
    return r.ok && !r.empty ? r.val : fallback;
  }

  // ---- EXACT TEXTBOOK CONSTANTS (Google Drive STUDY PDFs #5, #6, #8, #10) ----
  // [sym, display(×10ⁿ), calcExpr(no 'e'), unit, nameEN, nameKM, cat]
  const CONSTS = [
    // Physics
    ['g', '9.8', '9.8', 'm/s²', 'Earth gravity (std)', 'ទំនាញផែនដី', 'phys'],
    ['R', '8.31', '8.31', 'J/(mol·K)', 'Universal gas constant', 'ថេរសកលនៃឧស្ម័ន', 'phys'],
    ['k_B', '1.38 × 10⁻²³', '1.38×10^(-23)', 'J/K', 'Boltzmann constant', 'ថេរបុលស្មាន់', 'phys'],
    ['N_A', '6.022 × 10²³', '6.022×10^(23)', 'mol⁻¹', 'Avogadro constant', 'ចំនួនអាវ៉ូកាដ្រូ', 'phys'],
    ['V_mol', '22.4', '22.4', 'L/mol', 'Molar volume (STP)', 'មាឌម៉ូល (STP)', 'phys'],
    ['1 atm', '1.013 × 10⁵', '1.013×10^(5)', 'Pa', '1 atm in Pa', '1 atm ជា Pa', 'phys'],
    ['1 atm', '760', '760', 'mmHg', '1 atm in mmHg / Torr', '1 atm ជា mmHg/Torr', 'phys'],
    ['T₀', '273', '273', 'K', '0 °C in K (T = t + 273)', 'T(K) = t(°C) + 273', 'phys'],
    ['c_water', '4200', '4200', 'J/(kg·K)', 'Specific heat of water', 'កម្ដៅម៉ាសទឹក', 'phys'],
    ['1 cal', '4.2', '4.2', 'J', 'Calorie (KH curriculum)', 'កាឡូរី (កម្មវិធីខ្មែរ)', 'phys'],
    ['1 hp', '750', '750', 'W', '1 horsepower / 1 ch (KH)', '1 សេះ (1 ch = 750 W)', 'phys'],
    ['M(H₂)', '2', '2', 'g/mol', 'Molar mass H₂ (diatomic)', 'ម៉ាសម៉ូល H₂', 'phys'],
    ['M(He)', '4', '4', 'g/mol', 'Molar mass He (monatomic)', 'ម៉ាសម៉ូល He', 'phys'],
    ['M(N₂)', '28', '28', 'g/mol', 'Molar mass N₂ (diatomic)', 'ម៉ាសម៉ូល N₂', 'phys'],
    ['M(O₂)', '32', '32', 'g/mol', 'Molar mass O₂ (diatomic)', 'ម៉ាសម៉ូល O₂', 'phys'],
    ['γ (mono)', '5/3', '5/3', '', 'Heat ratio (He, Ne, Ar)', 'ផលធៀប γ ឧស្ម័នឯកអាតូម', 'phys'],
    ['γ (di)', '7/5', '7/5', '', 'Heat ratio (O₂, N₂, H₂)', 'ផលធៀប γ ឧស្ម័នទ្វេអាតូម', 'phys'],
    // Chemistry
    ['Kw (25°C)', '1 × 10⁻¹⁴', '1×10^(-14)', '', 'Water ion product 25°C', 'ផលគុណអ៊ីយ៉ុងទឹក 25°C', 'chem'],
    ['Kw (60°C)', '5.3 × 10⁻¹⁴', '5.3×10^(-14)', '', 'Water ion product 60°C', 'ផលគុណអ៊ីយ៉ុងទឹក 60°C', 'chem'],
    ['Kw (80°C)', '1.2 × 10⁻¹³', '1.2×10^(-13)', '', 'Water ion product 80°C', 'ផលគុណអ៊ីយ៉ុងទឹក 80°C', 'chem'],
    ['Kw (100°C)', '5.13 × 10⁻¹³', '5.13×10^(-13)', '', 'Water ion product 100°C', 'ផលគុណអ៊ីយ៉ុងទឹក 100°C', 'chem'],
    ['pKw (25°C)', '14', '14', '', 'pKw at 25°C', 'pKw នៅ 25°C', 'chem'],
    ['V_mol', '22.4', '22.4', 'L/mol', 'Molar volume (STP)', 'មាឌម៉ូល (STP)', 'chem'],
    ['R', '8.31', '8.31', 'J/(mol·K)', 'Gas constant', 'ថេរសកលនៃឧស្ម័ន', 'chem'],
    ['N_A', '6.022 × 10²³', '6.022×10^(23)', 'mol⁻¹', 'Avogadro number', 'ចំនួនអាវ៉ូកាដ្រូ', 'chem'],
    ['M(H₂O)', '18', '18', 'g/mol', 'Molar mass H₂O', 'ម៉ាសម៉ូល H₂O', 'chem'],
    ['M(CO₂)', '44', '44', 'g/mol', 'Molar mass CO₂', 'ម៉ាសម៉ូល CO₂', 'chem'],
    ['M(KOH)', '56', '56', 'g/mol', 'Molar mass KOH', 'ម៉ាសម៉ូល KOH', 'chem'],
    ['M(CS₂)', '76', '76', 'g/mol', 'Molar mass CS₂', 'ម៉ាសម៉ូល CS₂', 'chem'],
    ['M(Al(OH)₃)', '78', '78', 'g/mol', 'Molar mass Al(OH)₃', 'ម៉ាសម៉ូល Al(OH)₃', 'chem'],
    ['M(CaCO₃)', '100', '100', 'g/mol', 'Molar mass CaCO₃', 'ម៉ាសម៉ូល CaCO₃', 'chem'],
    ['M(CuCl₂)', '135', '135', 'g/mol', 'Molar mass CuCl₂', 'ម៉ាសម៉ូល CuCl₂', 'chem'],
    ['M(C₆H₅COONa)', '144', '144', 'g/mol', 'Molar mass Na benzoate', 'ម៉ាសម៉ូល C₆H₅COONa', 'chem'],
    ['M(BaSO₄)', '233', '233', 'g/mol', 'Molar mass BaSO₄', 'ម៉ាសម៉ូល BaSO₄', 'chem'],
    ['M(PbCl₂)', '278', '278', 'g/mol', 'Molar mass PbCl₂', 'ម៉ាសម៉ូល PbCl₂', 'chem'],
    // Biology
    ['l_turn', '3.4', '3.4', 'nm', 'DNA helix turn (10 bp)', 'ប្រវែង ១ រង្វេល ADN', 'bio'],
    ['l_bp', '0.34', '0.34', 'nm', 'DNA base-pair spacing', 'ចម្ងាយគូបាស ADN', 'bio'],
    ['d_ADN', '2', '2', 'nm', 'DNA helix diameter', 'អង្កត់ផ្ចិត ADN', 'bio'],
    ['m_DNA (2n)', '7.3 × 10⁻¹²', '7.3×10^(-12)', 'g', 'Human somatic DNA mass', 'ម៉ាស ADN កោសិកាលូតលាស់', 'bio'],
    ['m_DNA (n)', '3.65 × 10⁻¹²', '3.65×10^(-12)', 'g', 'Human gamete DNA mass', 'ម៉ាស ADN កាម៉ែត', 'bio'],
    ['M_nucl*', '300', '300', 'g/mol', 'Avg nucleotide mass (est.)', 'ម៉ាសមធ្យម ១ នុយក្លេអូទីត*', 'bio'],
    ['M_aa*', '110', '110', 'g/mol', 'Avg amino acid mass (est.)', 'ម៉ាសមធ្យមអាស៊ីតអាមីណេ*', 'bio'],
    // Earth / Astronomy (#10)
    ['G', '6.67 × 10⁻¹¹', '6.67×10^(-11)', 'N·m²/kg²', 'Newton gravitation const', 'ថេរទំនាញសកល', 'earth'],
    ['c', '3 × 10⁸', '3×10^(8)', 'm/s', 'Speed of light', 'ល្បឿនពន្លឺ', 'earth'],
    ['1 AU', '1.5 × 10⁸', '1.5×10^(8)', 'km', 'Astronomical Unit (150×10⁶ km)', 'ខ្នាតតារាសាស្ត្រ (AU)', 'earth'],
    ['1 AU', '8.3', '8.3', 'light-min', 'Earth–Sun light-time', 'ចម្ងាយពន្លឺ 1 AU', 'earth'],
    ['1 light-min', '1.8 × 10⁷', '1.8×10^(7)', 'km', '1 light-minute (18×10⁶ km)', '១ នាទីពន្លឺ', 'earth'],
    ['M_Earth', '5.97 × 10²⁴', '5.97×10^(24)', 'kg', 'Mass of Earth', 'ម៉ាសផែនដី', 'earth'],
    ['R_Earth', '6.37 × 10⁶', '6.37×10^(6)', 'm', 'Radius of Earth', 'កាំផែនដី', 'earth'],
    ['g_Earth', '9.81', '9.81', 'm/s²', 'Earth surface gravity', 'ទំនាញផ្ទៃផែនដី', 'earth'],
    ['ε_Earth', '23.5', '23.5', '°', 'Earth axial tilt (23°27′)', 'លំអៀងអ័ក្សផែនដី', 'earth'],
    ['φ_PP', '11.5', '11.5', '° N', 'Phnom Penh latitude', 'រយៈទទឹងភ្នំពេញ', 'earth']
  ];

  // ---- EXACT DRIVE ATOMIC MASSES (Ch.2 table + nonmetals from #8) ----
  const ATOMIC_MASS = {
    H: 1, Li: 7, Be: 9, C: 12, N: 14, O: 16, F: 19, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5,
    K: 39, Ca: 40, Ti: 48, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 59, Cu: 64, Zn: 65, Br: 80, Rb: 85, Sr: 88,
    Pd: 106, Ag: 108, Cd: 112, Sn: 119, I: 127, Cs: 133, Ba: 137, Au: 197, Hg: 201, Pb: 207, Fr: 223
  };

  // ---- EXACT 10 REDOX COUPLES (#8 ch1_m12) ----
  const REDOX_COUPLES = [
    { id: 'H2O2_H2O', label: 'H₂O₂ / H₂O', ox: 'H₂O₂', red: 'H₂O', E: 1.77 },
    { id: 'MnO4_Mn2', label: 'MnO₄⁻ / Mn²⁺', ox: 'MnO₄⁻', red: 'Mn²⁺', E: 1.50 },
    { id: 'Cr2O7_Cr3', label: 'Cr₂O₇²⁻ / Cr³⁺', ox: 'Cr₂O₇²⁻', red: 'Cr³⁺', E: 1.33 },
    { id: 'Fe3_Fe2', label: 'Fe³⁺ / Fe²⁺', ox: 'Fe³⁺', red: 'Fe²⁺', E: 0.77 },
    { id: 'O2_H2O2', label: 'O₂ / H₂O₂', ox: 'O₂', red: 'H₂O₂', E: 0.68 },
    { id: 'I2_I', label: 'I₂ / I⁻', ox: 'I₂', red: 'I⁻', E: 0.54 },
    { id: 'Cu2_Cu', label: 'Cu²⁺ / Cu', ox: 'Cu²⁺', red: 'Cu', E: 0.34 },
    { id: 'H_H2', label: 'H⁺ / H₂', ox: 'H⁺', red: 'H₂', E: 0.00 },
    { id: 'CO2_H2C2O4', label: 'CO₂ / H₂C₂O₄', ox: 'CO₂', red: 'H₂C₂O₄', E: -0.49 },
    { id: 'Al3_Al', label: 'Al³⁺ / Al', ox: 'Al³⁺', red: 'Al', E: -1.66 }
  ];

  // ---- Kw(T) Presets (#8 ch3_m34) ----
  const KW_PRESETS = [
    { key: '25', label: '25°C', kw: 1e-14 },
    { key: '60', label: '60°C', kw: 5.3e-14 },
    { key: '80', label: '80°C', kw: 1.2e-13 },
    { key: '100', label: '100°C', kw: 5.13e-13 }
  ];

  // ---- Gas Presets (#5 L1) ----
  const GAS_PRESETS = [
    { id: 'He', label: 'He (4, mono)', M: 4, mono: true },
    { id: 'H2', label: 'H₂ (2, di)', M: 2, mono: false },
    { id: 'N2', label: 'N₂ (28, di)', M: 28, mono: false },
    { id: 'O2', label: 'O₂ (32, di)', M: 32, mono: false },
    { id: 'Ne', label: 'Ne (20, mono)', M: 20, mono: true },
    { id: 'Ar', label: 'Ar (40, mono)', M: 40, mono: true }
  ];

  // ---- Exact 64-Codon Table (#6 PDF p.9 — Arg keeps PDF spelling អាស៊ីនីន) ----
  const AA_KM = {
    Phe: 'ផេនីលអាឡានីន', Leu: 'ឡឺស៊ីន', Ile: 'អ៊ីសូឡឺស៊ីន', Met: 'មេត្យូនីន', Val: 'វ៉ាលីន',
    Ser: 'សេរីន', Pro: 'ប្រូលីន', Thr: 'ត្រេអូនីន', Ala: 'អាឡានីន', Tyr: 'ទីរ៉ូស៊ីន',
    Stop: 'កូដុងស្តុប', His: 'ហ៊ីស្ទីឌីន', Gln: 'គ្លុយតាមីន', Asn: 'អាស្ប៉ារ៉ាស៊ីន', Lys: 'លីស៊ីន',
    Asp: 'អាស៊ីតអាស្ប៉ាទិច', Glu: 'អាស៊ីតគ្លុយតាមិច', Cys: 'ស៊ីស្តេអ៊ីន', Trp: 'ទ្រីបតូផាន',
    Arg: 'អាស៊ីនីន', Gly: 'គ្លីស៊ីន'
  };
  const CODON_TABLE = {
    UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu', CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
    AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', AUG: 'Met', GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
    UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser', AGU: 'Ser', AGC: 'Ser',
    CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro', ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
    GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala', UAU: 'Tyr', UAC: 'Tyr', UAA: 'Stop', UAG: 'Stop',
    CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln', AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
    GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu', UGU: 'Cys', UGC: 'Cys', UGA: 'Stop', UGG: 'Trp',
    CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg', AGA: 'Arg', AGG: 'Arg',
    GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly'
  };

  // ---- Earth Ch.1 & Ch.2 Reference Tables (#6 & #10) ----
  const MOHS_SCALE = [
    [1, 'Talc', 'ថក', 'Scratched easily by fingernail', 'ក្រចកកោសបានងាយ'],
    [2, 'Gypsum', 'ម្នាងសិលា', 'Scratched by fingernail', 'ក្រចកកោសបាន'],
    [3, 'Calcite', 'កាល់ស៊ីត', 'Scratched by copper coin', 'កាក់ទង់ដែងកោសបាន'],
    [4, 'Fluorite', 'ភ្លុយអរីត', 'Scratched easily by steel knife', 'កាំបិតដែកកោសបានងាយ'],
    [5, 'Apatite', 'អាប៉ាទិត', 'Scratched by steel knife (hard)', 'កាំបិតដែកកោសបាន (ប្រឹង)'],
    [6, 'Feldspar', 'ផែលស្ប៉ាត', 'Scratches glass', 'កោសកញ្ចក់បាន'],
    [7, 'Quartz', 'ក្វាត', 'Scratches steel & glass easily', 'កោសដែក និងកញ្ចក់បានងាយ'],
    [8, 'Topaz', 'ពេជ្រពណ៌លឿង', 'Scratches quartz', 'កោសក្វាតបាន'],
    [9, 'Corundum', 'កូរានដិម', 'Scratches topaz', 'កោសតូប៉ាសបាន'],
    [10, 'Diamond', 'ពេជ្រ', 'Scratches all other minerals', 'កោសរ៉ែទាំងអស់បាន']
  ];
  const META_INDEX = [
    ['Garnet', 'ហ្គាណែត', '700°C – 1,200°C', '25 – 60 km'],
    ['Chlorite', 'ក្លរីត', '400°C', '4 – 32 km']
  ];
  const SOIL_SIZES = [
    ['Sand', 'ដីខ្សាច់', '0.05 – 2.0 mm', 'Coarse / គ្រើម'],
    ['Silt', 'ដីល្បាប់', '0.002 – 0.05 mm', 'Medium / ម៉ត់ល្មម'],
    ['Clay', 'ដីឥដ្ឋ', '< 0.002 mm', 'Fine, sticky / ម៉ត់ ស្អិត']
  ];
  const SOLAR_SYSTEM = [
    ['Moon', 'ព្រះច័ន្ទ', '—', '27d 8h', '27d 8h', '3,476', '3.34', '−170 to 134', '17%'],
    ['Mercury', 'ពុធ', '3.2 min', '58d 16h', '88d', '4,879', '5.43', '−173 to 427', '38%'],
    ['Venus', 'សុក្រ', '6.0 min', '243d (retro)', '224d 17h', '12,104', '5.24', '464', '91%'],
    ['Earth', 'ផែនដី', '8.3 min', '23h 56m', '365d 6h', '12,756', '5.52', '−13 to 37', '100%'],
    ['Mars', 'អង្គារ', '12.7 min', '24h 37m', '1y 322d', '6,794', '3.93', '−123 to 37', '38%'],
    ['Jupiter', 'ព្រហស្បតិ៍', '43.3 min', '9h 56m', '11y 313d', '142,984', '1.33', '−153', '236%'],
    ['Saturn', 'សៅរ៍', '1.3 hr', '10h 39m', '29y 155d', '120,536', '0.69', '−185', '92%'],
    ['Uranus', 'អ៊ុយរ៉ានុស', '2.7 hr', '17h 14m (retro)', '83y 274d', '51,118', '1.27', '−214', '89%'],
    ['Neptune*', 'ណិបទូន*', '4.2 hr', '16h 7m', '163y 265d', '49,528', '1.64', '−225', '112%'],
    ['Pluto', 'ព្លុយតូ (dwarf)', '5.5 hr', '6d 9h (retro)', '248y', '2,390', '2.05', '−236', '6%']
  ];

  // ---- EXACT DRIVE UNIT CONVERTERS (T=t+273, 1 cal=4.2 J, 1 hp=750 W, 1 atm=1.013×10⁵ Pa=760 mmHg) ----
  const NA_STD = 6.022e23;
  const R_STD = 8.31;
  const KB_STD = 1.38e-23;
  const G_STD = 6.67e-11;
  const C_LIGHT = 3e8;

  const UCATS = {
    temp: { en: 'Temp', km: 'សីតុណ្ហភាព', def: ['°C', 'K'], temp: 1, u: { '°C': ['°C'], K: ['K (t+273)'], '°F': ['°F (ext.)'] } },
    press: {
      en: 'Pressure', km: 'សម្ពាធ', def: ['atm', 'Pa'],
      u: { Pa: ['Pa', 1], kPa: ['kPa', 1e3], MPa: ['MPa', 1e6], bar: ['bar', 1e5], atm: ['atm', 101300], cmHg: ['cmHg', 101300 / 76], mmHg: ['mmHg / Torr', 101300 / 760] }
    },
    energy: {
      en: 'Energy', km: 'ថាមពល', def: ['cal', 'J'],
      u: { J: ['J', 1], kJ: ['kJ', 1e3], MJ: ['MJ', 1e6], cal: ['cal (4.2 J)', 4.2], kcal: ['kcal (4200 J)', 4200], kWh: ['kWh', 3.6e6] }
    },
    power: {
      en: 'Power', km: 'អានុភាព', def: ['hp', 'W'],
      u: { W: ['W', 1], kW: ['kW', 1e3], MW: ['MW', 1e6], GW: ['GW', 1e9], hp: ['hp / ch (750 W)', 750] }
    },
    vol: {
      en: 'Volume', km: 'មាឌ', def: ['L', 'm³'],
      u: { 'µL': ['µL', 1e-9], mL: ['mL (cm³)', 1e-6], L: ['L (dm³)', 1e-3], 'm³': ['m³', 1] }
    },
    length: {
      en: 'Length', km: 'ប្រវែង', def: ['nm', 'm'],
      u: { nm: ['nm', 1e-9], 'Å': ['Å', 1e-10], 'µm': ['µm', 1e-6], mm: ['mm', 1e-3], cm: ['cm', 1e-2], dm: ['dm', 0.1], m: ['m', 1], km: ['km', 1e3], 'light-min': ['light-min (18×10⁶ km)', 1.8e10], AU: ['AU (150×10⁶ km)', 1.5e11] }
    },
    mass: { en: 'Mass', km: 'ម៉ាស', def: ['g', 'kg'], u: { mg: ['mg', 1e-6], g: ['g', 1e-3], kg: ['kg', 1], t: ['t', 1e3] } },
    speed: { en: 'Speed', km: 'ល្បឿន', def: ['km/h', 'm/s'], u: { 'cm/s': ['cm/s', 0.01], 'm/s': ['m/s', 1], 'km/h': ['km/h', 1 / 3.6] } },
    mol: { en: 'Mol/Gas', km: 'ម៉ូល/ឧស្ម័ន', def: ['mol', 'L (STP)'], u: { mol: ['mol', 1], mmol: ['mmol', 1e-3], part: ['particles (N_A)', 1 / NA_STD], 'L (STP)': ['L (STP 22.4)', 1 / 22.4] } }
  };

  function convVal(cat, v, f, t) {
    if (!Number.isFinite(v)) return NaN;
    const c = UCATS[cat]; if (!c) return NaN;
    if (c.temp) {
      // Strictly T = t + 273 per Cambodian MoEYS curriculum (#5)
      const cels = f === '°C' ? v : f === 'K' ? v - 273 : (v - 32) * 5 / 9;
      return t === '°C' ? cels : t === 'K' ? cels + 273 : cels * 9 / 5 + 32;
    }
    if (!c.u[f] || !c.u[t]) return NaN;
    return v * c.u[f][1] / c.u[t][1];
  }

  // ---- PURE PHYSICS SOLVERS (#5) ----
  const toPa = (v, u) => convVal('press', v, u || 'Pa', 'Pa');
  const fromPa = (v, u) => convVal('press', v, 'Pa', u || 'Pa');
  const toM3 = (v, u) => convVal('vol', v, u || 'L', 'm³');
  const fromM3 = (v, u) => convVal('vol', v, 'm³', u || 'L');
  const toK = (v, u) => u === '°C' ? v + 273 : v;
  const fromK = (v, u) => u === '°C' ? v - 273 : v;

  function solveIdealGas({ solve, P, pU = 'atm', V, vU = 'L', n, T, tU = 'K', M = 0 }) {
    const Ppa = toPa(P, pU), Vm3 = toM3(V, vU), TK = toK(T, tU);
    let rP = Ppa, rV = Vm3, rn = n, rT = TK;
    if (solve === 'P') { if (!(Vm3 > 0 && n >= 0 && TK > 0)) return null; rP = n * R_STD * TK / Vm3; }
    else if (solve === 'V') { if (!(Ppa > 0 && n >= 0 && TK > 0)) return null; rV = n * R_STD * TK / Ppa; }
    else if (solve === 'n') { if (!(Ppa >= 0 && Vm3 >= 0 && TK > 0)) return null; rn = Ppa * Vm3 / (R_STD * TK); }
    else if (solve === 'T') { if (!(Ppa >= 0 && Vm3 >= 0 && n > 0)) return null; rT = Ppa * Vm3 / (n * R_STD); }
    else return null;
    const N = rn * NA_STD;
    const m = M > 0 ? rn * M : null;
    const rho = M > 0 && rT > 0 ? (rP * (M * 1e-3)) / (R_STD * rT) : null;
    return { P_Pa: rP, P_out: fromPa(rP, pU), pU, V_m3: rV, V_L: rV * 1000, V_out: fromM3(rV, vU), vU, n: rn, N, T_K: rT, T_C: rT - 273, m_g: m, rho };
  }

  function solveCombinedGas({ solve, P1, p1U = 'atm', V1, v1U = 'L', T1, t1U = '°C', P2, p2U = 'atm', V2, v2U = 'L', T2, t2U = '°C' }) {
    const p1 = toPa(P1, p1U), v1 = toM3(V1, v1U), t1 = toK(T1, t1U);
    const p2 = toPa(P2, p2U), v2 = toM3(V2, v2U), t2 = toK(T2, t2U);
    if (!(t1 > 0)) return null;
    if (solve === 'V2') {
      if (!(p1 >= 0 && v1 >= 0 && p2 > 0 && t2 > 0)) return null;
      const out = (p1 * v1 * t2) / (t1 * p2);
      return { val: fromM3(out, v2U), unit: v2U, V2_m3: out, V2_L: out * 1000, T1_K: t1, T2_K: t2 };
    }
    if (solve === 'P2') {
      if (!(p1 >= 0 && v1 >= 0 && v2 > 0 && t2 > 0)) return null;
      const out = (p1 * v1 * t2) / (t1 * v2);
      return { val: fromPa(out, p2U), unit: p2U, P2_Pa: out, T1_K: t1, T2_K: t2 };
    }
    if (solve === 'T2') {
      if (!(p1 > 0 && v1 > 0 && p2 >= 0 && v2 >= 0)) return null;
      const out = (p2 * v2 * t1) / (p1 * v1);
      return { val: fromK(out, t2U), unit: t2U, T2_K: out, T2_C: out - 273, T1_K: t1 };
    }
    return null;
  }

  function solveKinetic({ T, tU = 'K', M_g = 32, mono = false, n = 1, speeds = null }) {
    const TK = toK(T, tU); if (!(TK > 0 && M_g > 0)) return null;
    const Cv = (mono ? 1.5 : 2.5) * R_STD;
    const Cp = Cv + R_STD;
    const gamma = Cp / Cv;
    const Kav = 1.5 * KB_STD * TK;
    const Ktotal = n > 0 ? 1.5 * n * R_STD * TK : 0;
    const v_rms = Math.sqrt((3 * R_STD * TK) / (M_g * 1e-3));
    const m0 = (M_g * 1e-3) / NA_STD;
    let speedStats = null;
    if (Array.isArray(speeds) && speeds.length) {
      const valid = speeds.filter(Number.isFinite);
      if (valid.length) {
        const v_av = valid.reduce((a, b) => a + b, 0) / valid.length;
        const v2_av = valid.reduce((a, b) => a + b * b, 0) / valid.length;
        speedStats = { v_av, v2_av, v_rms: Math.sqrt(v2_av), count: valid.length };
      }
    }
    return { T_K: TK, Kav, Ktotal, v_rms, m0, Cv, Cp, gamma, speedStats };
  }

  function solveThermoProcess({ process, mono = true, n = 1, T1 = 300, T2 = 300, P1 = 101300, P2 = 101300, V1 = 0.002, V2 = 0.004 }) {
    const Cv = (mono ? 1.5 : 2.5) * R_STD;
    const gamma = (mono ? 5 / 3 : 7 / 5);
    let W = 0, dU = 0, Q = 0, Pavg = null;
    if (process === 'isobaric') {
      W = P1 * (V2 - V1);
      dU = (mono ? 1.5 : 2.5) * P1 * (V2 - V1);
      Q = dU + W;
    } else if (process === 'linear') {
      Pavg = (P1 + P2) / 2;
      W = Pavg * (V2 - V1);
      dU = (mono ? 1.5 : 2.5) * (P2 * V2 - P1 * V1);
      Q = dU + W;
    } else if (process === 'isothermal') {
      if (!(V1 > 0 && V2 > 0 && n >= 0 && T1 > 0)) return null;
      W = n * R_STD * T1 * Math.log(V2 / V1);
      dU = 0; Q = W;
    } else if (process === 'isochoric') {
      W = 0;
      dU = n * Cv * (T2 - T1);
      Q = dU;
    } else if (process === 'adiabatic') {
      Q = 0;
      dU = n * Cv * (T2 - T1);
      W = -dU;
    } else return null;
    return { W, dU, Q, Pavg, Cv, gamma };
  }

  function solveHeatEngine({ mode, Th, Tc, Qh, Qc, W, e, targetE, eRealFrac = 1, eM = 1, L_Jkg = 0, dT_cool = 0, c_cool = 4200, freq = 0, time_s = 1 }) {
    if (mode === 'carnot') {
      if (!(Th > 0 && Tc >= 0 && Tc < Th)) return null;
      const ec = 1 - Tc / Th;
      const er = ec * (eRealFrac || 1);
      const qh = Number.isFinite(Qh) && Qh > 0 ? Qh : (Number.isFinite(W) && W > 0 && er > 0 ? W / er : NaN);
      const w = Number.isFinite(qh) ? er * qh : NaN;
      const qc = Number.isFinite(qh) ? qh - w : NaN;
      const wu = Number.isFinite(w) ? w * (eM || 1) : NaN;
      const Ph = Number.isFinite(qh) && time_s > 0 ? qh / time_s : NaN;
      const Pc = Number.isFinite(qc) && time_s > 0 ? qc / time_s : NaN;
      const Pm = Number.isFinite(w) && time_s > 0 ? w / time_s : NaN;
      const Pu = Number.isFinite(wu) && time_s > 0 ? wu / time_s : NaN;
      const m_fuel = Number.isFinite(qh) && L_Jkg > 0 ? qh / L_Jkg : NaN;
      const m_cool_rate = Number.isFinite(Pc) && dT_cool > 0 && c_cool > 0 ? Pc / (c_cool * dT_cool) : NaN;
      const P_cyc = Number.isFinite(w) && freq > 0 ? w * freq : NaN;
      return { ec, er, e_total: er * (eM || 1), Qh: qh, Qc: qc, W: w, Wu: wu, Ph, Pc, Pm, Pu, Pu_hp: Number.isFinite(Pu) ? Pu / 750 : NaN, m_fuel, m_cool_rate, P_cyc };
    }
    if (mode === 'real') {
      let qh = Qh, qc = Qc, w = W, ef = e;
      if (Number.isFinite(qh) && Number.isFinite(qc)) { w = qh - qc; ef = qh > 0 ? w / qh : NaN; }
      else if (Number.isFinite(w) && Number.isFinite(ef) && ef > 0) { qh = w / ef; qc = qh - w; }
      else if (Number.isFinite(qh) && Number.isFinite(ef)) { w = ef * qh; qc = qh - w; }
      else if (Number.isFinite(qh) && Number.isFinite(w)) { qc = qh - w; ef = qh > 0 ? w / qh : NaN; }
      else return null;
      const wu = w * (eM || 1);
      const m_fuel = L_Jkg > 0 ? qh / L_Jkg : NaN;
      const P_cyc = freq > 0 ? w * freq : NaN;
      return { ec: ef, er: ef, e_total: ef * (eM || 1), Qh: qh, Qc: qc, W: w, Wu: wu, m_fuel, P_cyc, P_hp: Number.isFinite(P_cyc) ? P_cyc / 750 : NaN };
    }
    if (mode === 'raiseTh') {
      if (!(Tc > 0 && targetE > 0 && targetE < 1)) return null;
      const Th_new = Tc / (1 - targetE);
      const ec_old = Number.isFinite(Th) && Th > Tc ? 1 - Tc / Th : NaN;
      return { Th_new, Th_new_C: Th_new - 273, dTh: Number.isFinite(Th) ? Th_new - Th : NaN, ec_old };
    }
    return null;
  }

  function solveSeriesEngine({ T1, T2, T3, e1, e2 }) {
    if (Number.isFinite(T1) && Number.isFinite(T3) && T1 > 0 && T3 >= 0 && T3 < T1) {
      const et = (T1 - T3) / T1;
      const s1 = Number.isFinite(T2) && T2 > T3 && T2 < T1 ? 1 - T2 / T1 : NaN;
      const s2 = Number.isFinite(T2) && T2 > T3 && T2 < T1 ? 1 - T3 / T2 : NaN;
      return { e_total: et, e1: s1, e2: s2 };
    }
    if (Number.isFinite(e1) && Number.isFinite(e2)) {
      return { e_total: e1 + e2 - e1 * e2, e1, e2 };
    }
    return null;
  }

  function solveDieselCycle({ gamma = 1.4, TA, TB, TC, TD }) {
    if (!(gamma > 0 && TC !== TB && Number.isFinite(TA) && Number.isFinite(TD))) return null;
    const e = 1 - (1 / gamma) * ((TD - TA) / (TC - TB));
    return { e };
  }

  // ---- PURE CHEMISTRY SOLVERS (#8) ----
  function getIndicatorInfo(ph, en) {
    const H = ph < 3.1 ? (en ? 'Red' : 'ក្រហម') : ph > 4.4 ? (en ? 'Yellow' : 'លឿង') : (en ? 'Orange (transition)' : 'ទឹកក្រូច (ប្រែពណ៌)');
    const BBT = ph < 6.0 ? (en ? 'Yellow' : 'លឿង') : ph > 7.6 ? (en ? 'Blue' : 'ខៀវ') : (en ? 'Green (transition)' : 'បៃតង (ប្រែពណ៌)');
    const PPT = ph < 8.2 ? (en ? 'Colorless' : 'គ្មានពណ៌') : ph > 10.0 ? (en ? 'Pink' : 'ផ្កាឈូក') : (en ? 'Pale pink (transition)' : 'ផ្កាឈូកស្រាល (ប្រែពណ៌)');
    return { H, BBT, PPT };
  }

  function calcPHAdv({ mode = 'ph', val = 3, kw = 1e-14, k = 1, pHWeak = NaN }) {
    if (!(kw > 0) || !Number.isFinite(val)) return null;
    const pKw = -Math.log10(kw), pHNeu = pKw / 2;
    let ph, h, oh, weak = null;
    if (mode === 'ph') { ph = val; h = Math.pow(10, -ph); oh = kw / h; }
    else if (mode === 'poh') { ph = pKw - val; h = Math.pow(10, -ph); oh = kw / h; }
    else if (mode === 'h') { if (val <= 0) return null; h = val; ph = -Math.log10(h); oh = kw / h; }
    else if (mode === 'oh') { if (val <= 0) return null; oh = val; h = kw / oh; ph = -Math.log10(h); }
    else if (mode === 'strongA') { if (val <= 0) return null; h = k * val; ph = -Math.log10(h); oh = kw / h; }
    else if (mode === 'strongB') { if (val <= 0) return null; oh = k * val; h = kw / oh; ph = -Math.log10(h); }
    else if (mode === 'weakA') {
      if (!(val > 0 && Number.isFinite(pHWeak))) return null;
      ph = pHWeak; h = Math.pow(10, -ph); oh = kw / h;
      const rem = Math.max(0, val - h), alpha = Math.min(1, h / val);
      const Ka = rem > 0 ? (h * h) / rem : Infinity;
      weak = { type: 'acid', C: val, ion: h, rem, alphaPct: alpha * 100, Ka, pKa: Number.isFinite(Ka) && Ka > 0 ? -Math.log10(Ka) : NaN };
    } else if (mode === 'weakB') {
      if (!(val > 0 && Number.isFinite(pHWeak))) return null;
      ph = pHWeak; h = Math.pow(10, -ph); oh = kw / h;
      const rem = Math.max(0, val - oh), alpha = Math.min(1, oh / val);
      const Kb = rem > 0 ? (oh * oh) / rem : Infinity;
      weak = { type: 'base', C: val, ion: oh, rem, alphaPct: alpha * 100, Kb, pKb: Number.isFinite(Kb) && Kb > 0 ? -Math.log10(Kb) : NaN };
    } else return null;
    const poh = pKw - ph;
    const kind = Math.abs(ph - pHNeu) < 0.01 ? 'neutral' : ph < pHNeu ? 'acid' : 'base';
    return { ph, poh, h, oh, kw, pKw, pHNeu, kind, weak };
  }

  function calcDilution({ Ci, Vi, Vf, Cf, VH2O, type = 'acid', kw = 1e-14 }) {
    const pKw = -Math.log10(kw);
    if (!(Ci > 0 && Vi > 0)) return null;
    let vf = Vf, cf = Cf;
    if (Number.isFinite(VH2O) && VH2O >= 0 && !Number.isFinite(vf) && !Number.isFinite(cf)) vf = Vi + VH2O;
    if (Number.isFinite(vf) && vf > 0) cf = (Ci * Vi) / vf;
    else if (Number.isFinite(cf) && cf > 0) vf = (Ci * Vi) / cf;
    else return null;
    const vAdd = vf - Vi, x = vf / Vi;
    const pHi = type === 'acid' ? -Math.log10(Ci) : pKw + Math.log10(Ci);
    const pHf = type === 'acid' ? -Math.log10(cf) : pKw + Math.log10(cf);
    return { Ci, Vi, Cf: cf, Vf: vf, VH2O: vAdd, x, pHi, pHf, dPH: pHf - pHi };
  }

  function calcMixSame({ type = 'acid', C1, V1, k1 = 1, C2, V2, k2 = 1, kw = 1e-14 }) {
    const pKw = -Math.log10(kw);
    if (!(V1 >= 0 && V2 >= 0 && V1 + V2 > 0 && C1 >= 0 && C2 >= 0)) return null;
    const n1 = k1 * C1 * V1, n2 = k2 * C2 * V2, Vtot = V1 + V2;
    const conc = (n1 + n2) / Vtot;
    if (conc <= 0) return null;
    const ph = type === 'acid' ? -Math.log10(conc) : pKw + Math.log10(conc);
    return { conc, Vtot, ph, poh: pKw - ph, type };
  }

  function calcTitrationMix({ kA = 1, CA, VA, kB = 1, CB, VB, kw = 1e-14 }) {
    // Volumes in matching units (e.g. mL or L)
    const pKw = -Math.log10(kw);
    if (!(VA > 0 && VB > 0 && CA >= 0 && CB >= 0)) return null;
    const nH = kA * CA * VA, nOH = kB * CB * VB, Vtot = VA + VB;
    const diff = nH - nOH;
    if (Math.abs(diff) < 1e-12 * Math.max(1, nH, nOH)) {
      return { state: 'eq', nH, nOH, Vtot, ph: pKw / 2, poh: pKw / 2, remConc: 0, V_add: 0, addKind: 'none', CA_eq: (kB * CB * VB) / (kA * VA), CB_eq: (kA * CA * VA) / (kB * VB) };
    }
    if (diff > 0) {
      const rem = diff / Vtot, ph = -Math.log10(rem);
      const V_add = CB > 0 ? diff / (kB * CB) : NaN;
      return { state: 'acid', nH, nOH, Vtot, remConc: rem, ph, poh: pKw - ph, V_add, addKind: 'B' };
    }
    const rem = (-diff) / Vtot, poh = -Math.log10(rem), ph = pKw - poh;
    const V_add = CA > 0 ? (-diff) / (kA * CA) : NaN;
    return { state: 'base', nH, nOH, Vtot, remConc: rem, ph, poh, V_add, addKind: 'A' };
  }

  function parseFormula(raw) {
    // Convert Unicode subscripts ₀-₉ to ASCII digits
    const subMap = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
    const f = String(raw ?? '').trim().replace(/[₀-₉]/g, c => subMap[c] || c).replace(/\s+/g, '');
    if (!f) return { ok: false, err: 'Empty formula' };
    let i = 0;
    function parseGroup(expectedClose = null) {
      const counts = {};
      while (i < f.length) {
        if (f[i] === '(' || f[i] === '[') {
          const close = f[i] === '(' ? ')' : ']';
          i++;
          const inner = parseGroup(close);
          if (!inner.ok) return inner;
          if (f[i] !== close) return { ok: false, err: `Unclosed or mismatched '${close}'` };
          i++;
          let num = ''; while (i < f.length && /\d/.test(f[i])) num += f[i++];
          const mult = num ? Number(num) : 1;
          for (const [el, c] of Object.entries(inner.counts)) counts[el] = (counts[el] || 0) + c * mult;
        } else if (f[i] === ')' || f[i] === ']') {
          if (expectedClose === null) return { ok: false, err: `Unexpected '${f[i]}'` };
          break;
        } else if (/[A-Z]/.test(f[i])) {
          let el = f[i++];
          if (i < f.length && /[a-z]/.test(f[i])) el += f[i++];
          if (!(el in ATOMIC_MASS)) return { ok: false, err: `Unknown element: ${el}` };
          let num = ''; while (i < f.length && /\d/.test(f[i])) num += f[i++];
          const mult = num ? Number(num) : 1;
          counts[el] = (counts[el] || 0) + mult;
        } else {
          return { ok: false, err: `Invalid char: ${f[i]}` };
        }
      }
      return { ok: true, counts };
    }
    const res = parseGroup();
    if (!res.ok) return res;
    if (i < f.length) return { ok: false, err: 'Unexpected closing bracket' };
    let M = 0;
    for (const [el, c] of Object.entries(res.counts)) M += ATOMIC_MASS[el] * c;
    return { ok: true, M, counts: res.counts };
  }

  function calcICF({ a = 1, b = 1, c = 1, nA, nB, Vtot_L = 1, M_C = 0 }) {
    if (!(a > 0 && b > 0 && nA >= 0 && nB >= 0)) return null;
    const rA = nA / a, rB = nB / b;
    const x = Math.min(rA, rB);
    const lim = Math.abs(rA - rB) < 1e-12 * Math.max(1, rA, rB) ? 'stoich' : rA < rB ? 'A' : 'B';
    const remA = Math.max(0, nA - a * x), remB = Math.max(0, nB - b * x), formC = c * x;
    return {
      lim, x, remA, remB, formC,
      cA_rem: Vtot_L > 0 ? remA / Vtot_L : NaN,
      cB_rem: Vtot_L > 0 ? remB / Vtot_L : NaN,
      cC_form: Vtot_L > 0 ? formC / Vtot_L : NaN,
      mC_g: M_C > 0 ? formC * M_C : null
    };
  }

  function calcRedox(c1, c2, cat = null) {
    if (!c1 || !c2) return null;
    const high = c1.E >= c2.E ? c1 : c2;
    const low = c1.E >= c2.E ? c2 : c1;
    const Ecell = high.E - low.E;
    let catOk = null;
    if (cat && Number.isFinite(cat.E)) catOk = cat.E > low.E && cat.E < high.E;
    return {
      high, low, Ecell, same: c1.E === c2.E,
      rxn: c1.E === c2.E ? 'No net reaction (ΔE° = 0)' : `${high.ox} + ${low.red} → ${high.red} + ${low.ox}`,
      catOk
    };
  }

  function transformK(K, scale = 1, reverse = false) {
    if (!(K > 0) || !Number.isFinite(scale)) return null;
    const K2 = reverse ? 1 / Math.pow(K, scale) : Math.pow(K, scale);
    const dir = K2 >= 1e3 ? 'forward' : K2 <= 1e-3 ? 'reverse' : 'intermediate';
    return { K2, dir };
  }

  // General 1-variable ICE solver for common Grade 12 textbook stoichiometry patterns
  // Pattern: aA + bB ⇌ cC (+ dD)
  const ICE_PATTERNS = {
    '1_1_2': { label: 'A + B ⇌ 2C  (H₂+I₂⇌2HI)', a: 1, b: 1, c: 2, d: 0 },
    '2_1_2': { label: '2A + B ⇌ 2C  (2SO₂+O₂⇌2SO₃)', a: 2, b: 1, c: 2, d: 0 },
    '1_1_1_1': { label: 'A + B ⇌ C + D', a: 1, b: 1, c: 1, d: 1 },
    '1_0_2': { label: 'A ⇌ 2B  (N₂O₄⇌2NO₂)', a: 1, b: 0, c: 2, d: 0 },
    '2_0_2_1': { label: '2A ⇌ 2B + C  (2NOCl⇌2NO+Cl₂)', a: 2, b: 0, c: 2, d: 1 }
  };

  function solveICE({ pattern = '1_1_2', K, A0 = 0.5, B0 = 0.5, C0 = 0, D0 = 0 }) {
    const p = ICE_PATTERNS[pattern]; if (!p || !(K > 0)) return null;
    const { a, b, c, d } = p;
    const lo = -Math.min(c ? C0 / c : Infinity, d ? D0 / d : Infinity);
    const hi = Math.min(a ? A0 / a : Infinity, b ? B0 / b : Infinity);
    if (!(lo < hi)) return null;
    // Monotone f(x) = ln(products) - ln(reactants) - ln(K) (increasing with x!)
    const g = x => {
      const A = A0 - a * x, B = B0 - b * x, C = C0 + c * x, D = D0 + d * x;
      if ((a && A <= 0) || (b && B <= 0) || (c && C <= 0) || (d && D <= 0)) return NaN;
      return c * Math.log(C) + (d ? d * Math.log(D) : 0) - a * Math.log(A) - (b ? b * Math.log(B) : 0) - Math.log(K);
    };
    const eps = (hi - lo) * 1e-12;
    let L = lo + eps, R = hi - eps;
    for (let i = 0; i < 100; i++) {
      const M = (L + R) / 2;
      const gm = g(M);
      if (!Number.isFinite(gm)) break;
      if (Math.abs(gm) < 1e-13) { L = R = M; break; }
      if (gm < 0) L = M; else R = M;
    }
    const x = (L + R) / 2;
    const eq = { A: A0 - a * x, B: b ? B0 - b * x : null, C: C0 + c * x, D: d ? D0 + d * x : null };
    // Small-x approximation when C0=0, D0=0, K <= 1e-4
    let smallX = null;
    if (C0 === 0 && D0 === 0 && K <= 1e-4) {
      const lhs = Math.pow(A0, a) * (b ? Math.pow(B0, b) : 1);
      const rhsCoeff = Math.pow(c, c) * (d ? Math.pow(d, d) : 1);
      const deg = c + d;
      smallX = Math.pow((K * lhs) / rhsCoeff, 1 / deg);
    }
    // Optional extension: reaction quotient Q from initial concentrations
    let Q_ext = null;
    if (A0 > 0 && (!b || B0 > 0)) {
      const num = Math.pow(C0, c) * (d ? Math.pow(D0, d) : 1);
      const den = Math.pow(A0, a) * (b ? Math.pow(B0, b) : 1);
      Q_ext = num / den;
    }
    return { x, eq, smallX, pctA: A0 > 0 ? (a * x / A0) * 100 : null, Q_ext };
  }

  // ---- PURE MATH SOLVERS (#7) ----
  const fmtCpx = (re, im, sig = 5) => {
    const r = Math.abs(re) < 1e-12 ? 0 : re;
    const i = Math.abs(im) < 1e-12 ? 0 : im;
    if (i === 0) return fmtPlain(r, sig);
    const imAbs = Math.abs(i);
    const iStr = Math.abs(imAbs - 1) < 1e-12 ? 'i' : `${fmtPlain(imAbs, sig)}i`;
    if (r === 0) return i < 0 ? `−${iStr}` : iStr;
    return `${fmtPlain(r, sig)} ${i < 0 ? '−' : '+'} ${iStr}`;
  };

  function calcComplex({ a = 1, b = 0, c = 0, d = 0, n = 2, rotDeg = 60 }) {
    const r1 = Math.hypot(a, b);
    const arg1 = Math.atan2(b, a);
    const argDeg = arg1 * 180 / Math.PI;
    const q = a === 0 && b === 0 ? 'Origin' : b === 0 ? 'Real axis' : a === 0 ? 'Imag axis' : a > 0 && b > 0 ? 'Q1' : a < 0 && b > 0 ? 'Q2' : a < 0 && b < 0 ? 'Q3' : 'Q4';
    const add = { re: a + c, im: b + d };
    const sub = { re: a - c, im: b - d };
    const mul = { re: a * c - b * d, im: a * d + b * c };
    const d2 = c * c + d * d;
    const div = d2 > 0 ? { re: (a * c + b * d) / d2, im: (b * c - a * d) / d2 } : null;
    const conj = { re: a, im: -b };
    const nr0 = Math.round(n);
    const ni = Number.isFinite(nr0) ? Math.max(-20, Math.min(20, nr0)) : 1;
    const rn = Math.pow(r1, ni);
    const pow = { re: rn * Math.cos(ni * arg1), im: rn * Math.sin(ni * arg1), n: ni };
    // Algebraic square root √(a + bi)
    const sx = Math.sqrt(Math.max(0, (r1 + a) / 2));
    const sy = (b < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (r1 - a) / 2));
    const sqrt = { re: sx, im: sy };
    // n-th roots (for positive integer 2..8)
    const nr = Math.max(2, Math.min(8, Math.round(Math.abs(n)) || 2));
    const nRootR = Math.pow(r1, 1 / nr);
    const roots = [];
    for (let k = 0; k < nr; k++) {
      const ang = (arg1 + 2 * Math.PI * k) / nr;
      roots.push({ re: nRootR * Math.cos(ang), im: nRootR * Math.sin(ang), angDeg: ang * 180 / Math.PI });
    }
    // Rotation by rotDeg
    const rr = rotDeg * Math.PI / 180;
    const rot = { re: a * Math.cos(rr) - b * Math.sin(rr), im: a * Math.sin(rr) + b * Math.cos(rr) };
    return { r: r1, argRad: arg1, argDeg, quad: q, add, sub, mul, div, conj, pow, sqrt, roots, rot };
  }

  function powI(n) {
    if (!Number.isFinite(n)) return null;
    const k = Math.round(n);
    const r = ((k % 4) + 4) % 4;
    return { r, val: ['1', 'i', '−1', '−i'][r], n: k };
  }

  function solveQuad(a, b, c) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || a === 0) return null;
    const D = b * b - 4 * a * c;
    if (D >= 0) {
      const sq = Math.sqrt(D);
      return { D, real: true, x1: fmtPlain((-b + sq) / (2 * a)), x2: fmtPlain((-b - sq) / (2 * a)), r1: (-b + sq) / (2 * a), r2: (-b - sq) / (2 * a) };
    }
    const re = -b / (2 * a), im = Math.sqrt(-D) / (2 * a);
    return { D, real: false, x1: fmtCpx(re, im), x2: fmtCpx(re, -im), re, im };
  }

  function calcLimit(expr, target = '0') {
    const f = compileFn(expr, false);
    if (!f) return null;
    const ts = String(target).trim().toLowerCase();
    const isInf = ts === '+inf' || ts === 'inf' || ts === '+∞' || ts === '∞';
    const isNInf = ts === '-inf' || ts === '−inf' || ts === '-∞' || ts === '−∞';
    const cleanLim = v => (!Number.isFinite(v) ? (v > 0 ? '+∞' : v < 0 ? '−∞' : 'undef') : (Math.abs(v) < 1e-10 ? 0 : v));
    if (isInf || isNInf) {
      const sgn = isInf ? 1 : -1;
      const ys = [1e3, 1e4, 1e5, 1e6].map(h => f(sgn * h)).filter(Number.isFinite);
      if (!ys.length) return { mode: isInf ? '+∞' : '−∞', L: 'undef', hint: '' };
      const last = ys[ys.length - 1], prev = ys[ys.length - 2] ?? last;
      if ((Math.abs(last) > 1e9 && Math.abs(last) > Math.abs(prev) * 2) ||
          (ys.length >= 2 && Math.abs(last) >= 1e3 && Math.sign(last) === Math.sign(prev) && Math.abs(last) > Math.abs(prev) * 2.5)) {
        return { mode: isInf ? '+∞' : '−∞', L: last > 0 ? '+∞' : '−∞', inf: true };
      }
      const v = cleanLim(last);
      return { mode: isInf ? '+∞' : '−∞', L: v, stable: Math.abs(last - prev) < Math.max(1e-3, Math.abs(last) * 1e-3) };
    }
    const x0 = parseNum(target);
    if (!Number.isFinite(x0)) return null;
    const hs = [1e-4, 1e-5, 1e-6];
    const lm = hs.map(h => f(x0 - h)).filter(Number.isFinite);
    const lp = hs.map(h => f(x0 + h)).filter(Number.isFinite);
    const sideLim = arr => {
      if (!arr.length) return NaN;
      const last = arr[arr.length - 1], prev = arr[arr.length - 2] ?? last;
      if (arr.length >= 2 && Math.abs(last) >= 1e6 && Math.sign(last) === Math.sign(prev) && Math.abs(last) > Math.abs(prev) * 5) {
        return last > 0 ? '+∞' : '−∞';
      }
      return cleanLim(last);
    };
    const Lm = sideLim(lm);
    const Lp = sideLim(lp);
    const fx0 = f(x0);
    const bothFin = Number.isFinite(Lm) && Number.isFinite(Lp);
    const divMatch = bothFin && Math.abs(Lm - Lp) < Math.max(1e-3, Math.max(Math.abs(Lm), Math.abs(Lp)) * 1e-3);
    const sameInf = !bothFin && (Lm === '+∞' || Lm === '−∞') && Lm === Lp;
    const L = divMatch ? cleanLim((Lm + Lp) / 2) : sameInf ? Lm : null;
    // Detect indeterminate form hint for simple top/bottom fraction (top)/(bot)
    let indForm = '';
    const s = normalizeExpr(expr);
    const m = s.match(/^\((.+)\)\/\((.+)\)$/);
    if (m) {
      const fn = compileFn(m[1], false), fd = compileFn(m[2], false);
      if (fn && fd) {
        const nv = fn(x0), dv = fd(x0);
        if (Math.abs(nv) < 1e-8 && Math.abs(dv) < 1e-8) indForm = '0/0';
        else if (Math.abs(dv) < 1e-8) indForm = 'k/0';
      }
    } else if (sameInf || Lm === '+∞' || Lm === '−∞' || Lp === '+∞' || Lp === '−∞') indForm = 'k/0';
    else if (!Number.isFinite(fx0) && Number.isFinite(L)) indForm = '0/0';
    const cont = Number.isFinite(fx0) && Number.isFinite(L) && Math.abs(fx0 - L) < 1e-4 * Math.max(1, Math.abs(L));
    return { x0, Lm, Lp, L, fx0, exists: Number.isFinite(L), cont, indForm };
  }

  function calcIVT(expr, a, b, k = 0) {
    const f = compileFn(expr, false);
    if (!f || !Number.isFinite(a) || !Number.isFinite(b) || a === b) return null;
    const g = x => f(x) - k;
    const fa = f(a), fb = f(b), ga = fa - k, gb = fb - k;
    if (!Number.isFinite(ga) || !Number.isFinite(gb)) return null;
    const bracket = ga * gb < 0 || Math.abs(ga) < 1e-12 || Math.abs(gb) < 1e-12;
    let root = null;
    if (bracket) {
      let lo = a, hi = b, glo = ga;
      if (Math.abs(ga) < 1e-12) root = a;
      else if (Math.abs(gb) < 1e-12) root = b;
      else {
        for (let i = 0; i < 64; i++) {
          const mid = (lo + hi) / 2, gm = g(mid);
          if (!Number.isFinite(gm)) break;
          if (Math.abs(gm) < 1e-11 || Math.abs(hi - lo) < 1e-11) { root = mid; break; }
          if (glo * gm <= 0) hi = mid; else { lo = mid; glo = gm; }
        }
        if (root === null) root = (lo + hi) / 2;
      }
    }
    return { a, b, k, fa, fb, bracket, root };
  }

  function calcDeriv(expr, x0, scanA = -5, scanB = 5) {
    const f = compileFn(expr, false);
    if (!f || !Number.isFinite(x0)) return null;
    const h = 1e-5;
    const y0 = f(x0);
    const dL = (y0 - f(x0 - h)) / h;
    const dR = (f(x0 + h) - y0) / h;
    const diff = Number.isFinite(dL) && Number.isFinite(dR) && Math.abs(dL - dR) < Math.max(1e-2, Math.max(Math.abs(dL), Math.abs(dR)) * 1e-2);
    const d1 = diff ? (f(x0 + h) - f(x0 - h)) / (2 * h) : NaN;
    const h2 = 1e-4;
    const d2 = diff ? (f(x0 + h2) - 2 * y0 + f(x0 - h2)) / (h2 * h2) : NaN;
    const cleanD = v => (Number.isFinite(v) && Math.abs(v) < 1e-9 ? 0 : v);
    const m = cleanD(d1), y0c = cleanD(y0);
    const bT = Number.isFinite(m) && Number.isFinite(y0c) ? y0c - m * x0 : NaN;
    const fmtLine = (sl, ic) => !Number.isFinite(sl) ? '—' : `y = ${fmtPlain(sl, 4)}x ${ic < 0 ? '−' : '+'} ${fmtPlain(Math.abs(ic), 4)}`;
    const tangent = fmtLine(m, bT);
    const normal = Number.isFinite(m) && Math.abs(m) > 1e-10 ? fmtLine(-1 / m, y0c - (-1 / m) * x0) : (Math.abs(m) <= 1e-10 ? `x = ${fmtPlain(x0, 4)}` : '—');
    // Quick extrema scan on [scanA, scanB]
    const extrema = [];
    if (Number.isFinite(scanA) && Number.isFinite(scanB) && scanB > scanA) {
      const steps = 80, dx = (scanB - scanA) / steps;
      let prev = null;
      for (let i = 1; i < steps; i++) {
        const x = scanA + i * dx;
        const slope = (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
        if (!Number.isFinite(slope)) { prev = null; continue; }
        if (prev !== null && prev.s * slope < 0) {
          let lo = prev.x, hi = x;
          for (let j = 0; j < 32; j++) {
            const mid = (lo + hi) / 2;
            const sm = (f(mid + 1e-5) - f(mid - 1e-5)) / 2e-5;
            if (prev.s * sm <= 0) hi = mid; else lo = mid;
          }
          const xr = (lo + hi) / 2;
          extrema.push({ x: xr, y: f(xr), kind: prev.s > 0 ? 'max' : 'min' });
          if (extrema.length >= 6) break;
        }
        prev = { x, s: slope };
      }
    }
    return { x0, y0: y0c, dL: cleanD(dL), dR: cleanD(dR), diff, d1: m, d2: cleanD(d2), tangent, normal, extrema };
  }

  function calcVec3(u, v, w = [0, 0, 1]) {
    const sub = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const mag = a => Math.hypot(a[0], a[1], a[2]);
    const mu = mag(u), mv = mag(v);
    const dv = dot(u, v);
    const cv = cross(u, v), mcv = mag(cv);
    const angleRad = mu > 0 && mv > 0 ? Math.acos(Math.max(-1, Math.min(1, dv / (mu * mv)))) : NaN;
    const triple = dot(u, cross(v, w));
    const unitU = mu > 0 ? u.map(c => c / mu) : [0, 0, 0];
    return {
      add: add(u, v), subAB: sub(u, v), mid: add(u, v).map(c => c / 2),
      magU: mu, magV: mv, unitU, dirCos: unitU,
      dot: dv, angleRad, angleDeg: angleRad * 180 / Math.PI,
      cross: cv, magCross: mcv, triArea: mcv / 2,
      collinear: mcv < 1e-9, ortho: Math.abs(dv) < 1e-9,
      triple, volPara: Math.abs(triple), volTetra: Math.abs(triple) / 6, coplanar: Math.abs(triple) < 1e-9
    };
  }

  function calcPointPlaneDist(P, plane) {
    // plane: [a, b, c, d] for ax + by + cz + d = 0
    const den = Math.hypot(plane[0], plane[1], plane[2]);
    if (den === 0) return NaN;
    return Math.abs(plane[0] * P[0] + plane[1] * P[1] + plane[2] * P[2] + plane[3]) / den;
  }

  function calcSphere(A, B, C, D) {
    // x²+y²+z²+Ax+By+Cz+D=0
    const cx = -A / 2, cy = -B / 2, cz = -C / 2;
    const r2 = cx * cx + cy * cy + cz * cz - D;
    return { center: [cx, cy, cz], r2, R: r2 >= 0 ? Math.sqrt(r2) : NaN, valid: r2 > 0 };
  }

  function calcLinePlaneIntersect(P0, dir, plane) {
    // P(t) = P0 + t*dir; plane = [a,b,c,d]
    const den = plane[0] * dir[0] + plane[1] * dir[1] + plane[2] * dir[2];
    const num = -(plane[0] * P0[0] + plane[1] * P0[1] + plane[2] * P0[2] + plane[3]);
    if (Math.abs(den) < 1e-12) return { state: Math.abs(num) < 1e-12 ? 'contained' : 'parallel' };
    const t = num / den;
    return { state: 'point', t, M: [P0[0] + t * dir[0], P0[1] + t * dir[1], P0[2] + t * dir[2]] };
  }

  // ---- PURE BIOLOGY SOLVERS (#6) ----
  function calcDNAAdv({ mode = 'M', total = 2400, sub = 'pctA', subVal = 20, k = 1 }) {
    if (!(total > 0)) return null;
    let M;
    if (mode === 'M') M = total;
    else if (mode === 'bp' || mode === 'm') M = total * 2;
    else if (mode === 'L_nm') M = (total / 0.34) * 2;
    else if (mode === 'C') M = total * 20;
    else return null;
    const bp = M / 2, m = M / 2;
    let A = null, G = null;
    if (Number.isFinite(subVal) && subVal > 0) {
      if (sub === 'pctA' || sub === 'pctT') { if (subVal >= 50) return { err: '%A/%T ≥ 50%' }; A = M * subVal / 100; G = M * (50 - subVal) / 100; }
      else if (sub === 'pctG' || sub === 'pctC') { if (subVal >= 50) return { err: '%G/%C ≥ 50%' }; G = M * subVal / 100; A = M * (50 - subVal) / 100; }
      else if (sub === 'A' || sub === 'T') { if (subVal >= bp) return { err: 'A/T ≥ bp' }; A = subVal; G = bp - subVal; }
      else if (sub === 'G' || sub === 'C') { if (subVal >= bp) return { err: 'G/C ≥ bp' }; G = subVal; A = bp - subVal; }
    }
    const rk = Math.max(0, Math.min(30, Math.floor(k || 0)));
    const repMols = Math.pow(2, rk);
    const repNewNt = M * (repMols - 1);
    return {
      M, bp, m, L_nm: bp * 0.34, L_A: bp * 3.4, turns: M / 20,
      A, G, pA: A != null ? (A / M) * 100 : null, pG: G != null ? (G / M) * 100 : null,
      H: (A != null && G != null) ? (2 * A + 3 * G) : null,
      aaSynth: Math.max(0, Math.floor(m / 3) - 1),
      aaMature: Math.max(0, Math.floor(m / 3) - 2),
      massEst_u: M * 300,
      repK: rk, repMols, repNewNt,
      euTimeMin: bp / 5000, euTimeMax: bp / 500
    };
  }

  function translateSeq(raw, inputType = 'dna35') {
    const clean = String(raw || '').toUpperCase().replace(/[^AUCGT]/g, '');
    if (!clean) return { ok: false, err: 'Empty sequence' };
    const compDNA = { A: 'T', T: 'A', C: 'G', G: 'C' };
    const compRNA = { A: 'U', T: 'A', C: 'G', G: 'C' };
    const revRNA = { A: 'U', U: 'A', C: 'G', G: 'C' };
    let dna35 = '', dna53 = '', mrna = '';
    if (inputType === 'mrna') {
      if (/T/.test(clean)) return { ok: false, err: 'mRNA uses U, not T' };
      mrna = clean;
      dna35 = [...mrna].map(c => ({ A: 'T', U: 'A', C: 'G', G: 'C' }[c])).join('');
      dna53 = [...dna35].map(c => compDNA[c]).join('');
    } else if (inputType === 'dna35') {
      if (/U/.test(clean)) return { ok: false, err: 'DNA uses T, not U' };
      dna35 = clean;
      dna53 = [...dna35].map(c => compDNA[c]).join('');
      mrna = [...dna35].map(c => compRNA[c]).join('');
    } else {
      if (/U/.test(clean)) return { ok: false, err: 'DNA uses T, not U' };
      dna53 = clean;
      dna35 = [...dna53].map(c => compDNA[c]).join('');
      mrna = [...dna35].map(c => compRNA[c]).join('');
    }
    const codons = [], anticodons = [], aaChain = [];
    let stopped = false;
    for (let i = 0; i + 2 < mrna.length; i += 3) {
      const cod = mrna.slice(i, i + 3);
      const aa = CODON_TABLE[cod] || '?';
      codons.push(cod);
      if (aa === 'Stop') { anticodons.push('—'); stopped = true; aaChain.push({ cod, aa: 'Stop', km: AA_KM.Stop }); break; }
      anticodons.push([...cod].map(c => revRNA[c]).join(''));
      aaChain.push({ cod, aa, km: AA_KM[aa] || '?' });
    }
    const coding = aaChain.filter(x => x.aa !== 'Stop');
    const mature = coding.length > 0 && coding[0].aa === 'Met' ? coding.slice(1) : coding;
    return {
      ok: true, dna35, dna53, mrna, codons, anticodons, aaChain, stopped,
      synthCount: coding.length, matureCount: mature.length,
      peptideBonds: Math.max(0, coding.length - 1), h2oLost: Math.max(0, coding.length - 1),
      matureBonds: Math.max(0, mature.length - 1),
      startedMet: coding.length > 0 && coding[0].aa === 'Met',
      remBases: mrna.length % 3
    };
  }

  // ---- PURE EARTH & ASTRONOMY SOLVERS (#10 & #6) ----
  function calcSolarAltitude(latDeg, subsolarDeg) {
    if (!Number.isFinite(latDeg) || !Number.isFinite(subsolarDeg)) return null;
    const dPhi = Math.abs(latDeg - subsolarDeg);
    return { dPhi, h: 90 - dPhi };
  }
  const calcInferiorDist = A_deg => (Number.isFinite(A_deg) ? Math.sin(A_deg * Math.PI / 180) : NaN);
  function calcKepler(solve, val) {
    if (!(val > 0)) return null;
    if (solve === 'P') { const a = val; return { a, P: Math.sqrt(a * a * a) }; }
    const P = val; return { P, a: Math.cbrt(P * P) };
  }
  function calcGravity({ m1 = 5.97e24, m2 = 1, D = 6.37e6 }) {
    if (!(D > 0 && m1 >= 0 && m2 >= 0)) return null;
    const g = (G_STD * m1) / (D * D);
    const F = (G_STD * m1 * m2) / (D * D);
    return { F, g };
  }
  const calcMassEnergy = m_kg => (Number.isFinite(m_kg) && m_kg >= 0 ? m_kg * C_LIGHT * C_LIGHT : NaN);
  function convAstroDist(val, from = 'light-min') {
    if (!Number.isFinite(val)) return null;
    // Exact PDF conventions (#10): 1 AU = 8.3 light-min = 150×10⁶ km; 1 light-min = 18×10⁶ km
    let au, lm, km;
    if (from === 'light-min') { lm = val; au = val / 8.3; km = val * 18e6; }
    else if (from === 'AU') { au = val; lm = val * 8.3; km = val * 150e6; }
    else { km = val; lm = val / 18e6; au = val / 150e6; }
    return { lm, au, km };
  }

  // ---- Expose Pure API for Node Verification & Cross-Module Reuse ----
  const NGSCalc = {
    fmtSciText, fmtCalc, fmtPlain, fmtDisp, fmtExpr, toSup, parseNum, pcalcEval, compileFn,
    fact, nCr, nPr, convVal,
    CONSTS, UCATS, ATOMIC_MASS, REDOX_COUPLES, KW_PRESETS, GAS_PRESETS, CODON_TABLE, AA_KM,
    MOHS_SCALE, META_INDEX, SOIL_SIZES, SOLAR_SYSTEM, ICE_PATTERNS,
    solveIdealGas, solveCombinedGas, solveKinetic, solveThermoProcess, solveHeatEngine, solveSeriesEngine, solveDieselCycle,
    getIndicatorInfo, calcPHAdv, calcDilution, calcMixSame, calcTitrationMix, parseFormula, calcICF, calcRedox, transformK, solveICE,
    fmtCpx, calcComplex, powI, solveQuad, calcLimit, calcIVT, calcDeriv, calcVec3, calcPointPlaneDist, calcSphere, calcLinePlaneIntersect,
    calcDNAAdv, translateSeq,
    calcSolarAltitude, calcInferiorDist, calcKepler, calcGravity, calcMassEnergy, convAstroDist
  };
  ROOT.NGSCalc = NGSCalc;
  if (typeof module !== 'undefined' && module.exports) module.exports = NGSCalc;

  // Backward-compatible legacy exports
  ROOT.__pcalcEval = pcalcEval;
  ROOT.__pcalcMeta = { CONSTS, convVal, calcPH: v => calcPHAdv(v), calcDNA: v => calcDNAAdv(v) };

  // Stop here when loaded headless in Node.js (no DOM)
  if (!HAS_DOM) return;

  // ---- UI STATE & DIALOG ----
  const ICON_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="3.2" fill="#fff"/><rect x="6.5" y="5" width="11" height="4.2" rx="1.1" fill="#0b57d0"/><circle cx="8" cy="12.2" r="1.15" fill="#0b57d0"/><circle cx="12" cy="12.2" r="1.15" fill="#0b57d0"/><circle cx="16" cy="12.2" r="1.15" fill="#0b57d0"/><circle cx="8" cy="15.4" r="1.15" fill="#0b57d0"/><circle cx="12" cy="15.4" r="1.15" fill="#0b57d0"/><circle cx="16" cy="15.4" r="1.15" fill="#0b57d0"/><circle cx="8" cy="18.6" r="1.15" fill="#0b57d0"/><circle cx="12" cy="18.6" r="1.15" fill="#0b57d0"/><circle cx="16" cy="18.6" r="1.25" fill="#f59e0b"/></svg>';
  const HEADER_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><rect x="3.5" y="2" width="17" height="20" rx="3" fill="#0b57d0" stroke="#60a5fa" stroke-width="1"/><rect x="6.2" y="4.8" width="11.6" height="4" rx="1" fill="#dbeafe"/><circle cx="8" cy="12" r="1.1" fill="#dbeafe"/><circle cx="12" cy="12" r="1.1" fill="#dbeafe"/><circle cx="16" cy="12" r="1.1" fill="#dbeafe"/><circle cx="8" cy="15.2" r="1.1" fill="#dbeafe"/><circle cx="12" cy="15.2" r="1.1" fill="#dbeafe"/><circle cx="16" cy="15.2" r="1.1" fill="#dbeafe"/><circle cx="8" cy="18.4" r="1.1" fill="#dbeafe"/><circle cx="12" cy="18.4" r="1.1" fill="#dbeafe"/><circle cx="16" cy="18.4" r="1.15" fill="#f59e0b"/></svg>';

  const PC = {
    tab: 'calc', expr: '', deg: true, shift: false, fmtMode: 'NORM', ans: 0, mem: 0, justEq: false,
    showHist: false, hist: [],
    // Physics
    phSub: 'gas',
    igSolve: 'V', igP: '1', igPU: 'atm', igV: '32.8', igVU: 'L', igN: '1', igT: '127', igTU: '°C', igM: '28',
    cgSolve: 'V2', cgP1: '1', cgP1U: 'atm', cgV1: '500', cgV1U: 'm³', cgT1: '27', cgT1U: '°C', cgP2: '0.5', cgP2U: 'atm', cgV2: '900', cgV2U: 'm³', cgT2: '-3', cgT2U: '°C',
    kinT: '27', kinTU: '°C', kinGas: 'N2', kinN: '0.5', kinList: '500,600,700,800,900',
    thProc: 'isobaric', thMono: true, thN: '0.5', thT1: '300', thT2: '300', thP1: '1.013×10^(5)', thP2: '1.013×10^(5)', thV1: '0.002', thV2: '0.004',
    flSolve: 'dU', flU: 'J', flQ: '500', flQU: 'cal', flW: '-420', flWU: 'J', flDU: '2520',
    calM: '1', calC: '4200', calDT: '6', powW: '6000', powT: '1',
    heMode: 'carnot', heTh: '500', heTc: '400', heQh: '1000', heQc: '800', heW: '1250', heE: '0.24', heTargetE: '0.60', heRealF: '1', heEM: '1', heL: '4.4×10^(7)', heTime: '1', heFreq: '0', heDTc: '6',
    seT1: '600', seT2: '450', seT3: '300', dGam: '1.4', dTA: '300', dTB: '700', dTC: '1800', dTD: '800',
    // Chemistry
    chSub: 'ph',
    phMode: 'ph', phVal: '3', phKwKey: '25', phKwCustom: '1×10^(-14)', phK: '1', phWeakP: '2.5',
    dilCi: '6×10^(-3)', dilVi: '90', dilVf: '180', dilType: 'acid',
    mixType: 'acid', mixC1: '10^(-3.1)', mixV1: '20', mixK1: '1', mixC2: '10^(-2.3)', mixV2: '30', mixK2: '1',
    titKA: '1', titCA: '0.1', titVA: '20', titKB: '1', titCB: '0.1', titVB: '10',
    rtT1: '20', rtC1: '3×10^(-3)', rtT2: '60', rtC2: '6×10^(-3)', rtKind: 'prod', rtUnit: 'min',
    stA: '2', stB: '10', stVA: '5×10^(-3)',
    mmFormula: 'BaSO₄',
    icfA: '1', icfB: '1', icfC: '1', icfVA: '25', icfCA: '0.5', icfVB: '20', icfCB: '0.1', icfMC: '100',
    rdC1: 'MnO4_Mn2', rdC2: 'I2_I', rdCat: 'none',
    eqK: '4.0', eqScale: '1', eqRev: false,
    icePat: '1_1_2', iceK: '54', iceA0: '0.5', iceB0: '0.5', iceC0: '0', iceD0: '0',
    // Math
    maSub: 'cpx',
    cxA: '1', cxB: '√3', cxC: '1', cxD: '-1', cxN: '3', cxRot: '60', cxPowI: '2020', qA: '1', qB: '-3', qC: '5',
    limExpr: '(2x^2+x-3)/(x^3-2x^2+2x-1)', limX0: '1',
    ivtA: '0', ivtB: '5', ivtK: '11',
    derExpr: 'x^3-x^2+2', derX0: '1', derSA: '-3', derSB: '3',
    vAx: '1', vAy: '-2', vAz: '1', vBx: '3', vBy: '1', vBz: '-2', vCx: '0', vCy: '1', vCz: '2',
    plP: '3,3,2', plEq: '2,-3,6,5', sphEq: '-2,4,-6,10', lpP0: '2,4,5', lpD: '1,2,2', lpPl: '1,3,4,-19',
    // Biology
    biSub: 'dna',
    dnaMode: 'M', dnaTotal: '2400', dnaSub: 'pctA', dnaSubVal: '20', dnaK: '2',
    seqType: 'dna35', seqIn: 'TAC GCT TTC ATT',
    // Earth & Space
    eaSub: 'calc',
    solLat: '11.5', solSub: '0', infA: '46', kepSolve: 'P', kepVal: '5.2',
    grM1: '5.97×10^(24)', grM2: '1', grD: '6.37×10^(6)', mcM: '1',
    asVal: '43.3', asUnit: 'light-min',
    mohsA: '7', mohsB: '6',
    // Const & Units
    cCat: 'all', cSearch: '',
    uCat: 'temp', uFrom: '°C', uTo: 'K', uVal: '27'
  };
  try { const h = JSON.parse(localStorage.getItem('ngs-pcalc-hist') || '[]'); if (Array.isArray(h)) PC.hist = h.slice(0, 12); } catch (e) {}

  const TABS = [
    ['calc', 'fa-calculator', 'Calc', 'គណនា'],
    ['phys', 'fa-atom', 'Phys', 'រូប'],
    ['chem', 'fa-flask', 'Chem', 'គីមី'],
    ['math', 'fa-square-root-variable', 'Math', 'គណិត'],
    ['bio', 'fa-dna', 'Bio', 'ជីវ'],
    ['earth', 'fa-earth-asia', 'Earth', 'ផែនដី'],
    ['const', 'fa-book-open', 'Const', 'ថេរ'],
    ['units', 'fa-right-left', 'Units', 'ខ្នាត']
  ];

  // Keypad layout (5×8 exact layout preserved; ×10ˣ also available directly in utility bar!)
  function getKeys() {
    const s = PC.shift;
    return [
      ['deg', PC.deg ? 'DEG' : 'RAD', 'pck-deg'], ['Ans', 'Ans', 'pck-fn'], [s ? '×10^(' : 'π', s ? '×10ˣ' : 'π', s ? 'pck-fn alt' : 'pck-fn'], ['e', 'e', 'pck-fn'], ['DEL', '⌫', 'pck-fn'],
      [s ? 'sinh(' : 'sin(', s ? 'sinh' : 'sin', s ? 'pck-fn alt' : 'pck-fn'], [s ? 'cosh(' : 'cos(', s ? 'cosh' : 'cos', s ? 'pck-fn alt' : 'pck-fn'], [s ? 'tanh(' : 'tan(', s ? 'tanh' : 'tan', s ? 'pck-fn alt' : 'pck-fn'], [s ? '10^(' : 'log(', s ? '10ˣ' : 'log', s ? 'pck-fn alt' : 'pck-fn'], [s ? '2^(' : 'ln(', s ? '2ˣ' : 'ln', s ? 'pck-fn alt' : 'pck-fn'],
      [s ? 'asinh(' : 'asin(', s ? 'sinh⁻¹' : 'sin⁻¹', s ? 'pck-fn alt' : 'pck-fn'], [s ? 'acosh(' : 'acos(', s ? 'cosh⁻¹' : 'cos⁻¹', s ? 'pck-fn alt' : 'pck-fn'], [s ? 'atanh(' : 'atan(', s ? 'tanh⁻¹' : 'tan⁻¹', s ? 'pck-fn alt' : 'pck-fn'], ['exp(', 'eˣ', 'pck-fn'], [s ? 'ncr' : 'inv', s ? 'nCr' : '1/x', s ? 'pck-fn alt' : 'pck-fn'],
      [s ? '^3' : '^2', s ? 'x³' : 'x²', s ? 'pck-fn alt' : 'pck-fn'], ['^', 'xʸ', 'pck-fn'], [s ? 'cbrt(' : 'sqrt(', s ? '∛' : '√', s ? 'pck-fn alt' : 'pck-fn'], [s ? 'abs(' : '!', s ? '|x|' : 'x!', s ? 'pck-fn alt' : 'pck-fn'], [s ? ',' : '%', s ? ',' : '%', s ? 'pck-fn alt' : 'pck-fn'],
      ['7', '7', 'pck-num'], ['8', '8', 'pck-num'], ['9', '9', 'pck-num'], ['÷', '÷', 'pck-op'], ['C', 'C', 'pck-clr'],
      ['4', '4', 'pck-num'], ['5', '5', 'pck-num'], ['6', '6', 'pck-num'], ['×', '×', 'pck-op'], ['(', '(', 'pck-fn'],
      ['1', '1', 'pck-num'], ['2', '2', 'pck-num'], ['3', '3', 'pck-num'], ['−', '−', 'pck-op'], [')', ')', 'pck-fn'],
      ['0', '0', 'pck-num'], ['.', '.', 'pck-num'], ['+', '+', 'pck-op'], ['=', '=', 'pck-eq']
    ];
  }

  function ensureDlg() {
    let d = document.getElementById('ngs-calc-dlg');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'ngs-calc-dlg';
    d.className = 'pcalc-dlg';
    d.setAttribute('closedby', 'any');
    d.setAttribute('aria-labelledby', 'ngs-calc-title');
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let out = false;
      const isOut = e => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
      d.addEventListener('pointerdown', e => { out = isOut(e); });
      d.addEventListener('pointerup', e => { if (out && isOut(e)) d.close(); });
    }
    d.addEventListener('close', () => { d.returnValue = ''; });
    document.body.appendChild(d);
    return d;
  }

  // ---- Small UI Render Helpers ----
  const rcard = (lbl, val, exprVal, cls = '') => {
    const ok = exprVal != null && exprVal !== '—' && exprVal !== '';
    return `<button type="button" class="pcalc-rcard text-left ${cls}" ${ok ? `data-cv="${hEsc(String(exprVal))}" data-cl="${hEsc(`${lbl} = ${val}`)}"` : 'disabled'}><small>${hEsc(lbl)}</small><b>${hEsc(String(val))}</b></button>`;
  };
  const fld = (label, key, val, opts = {}) => `<label class="pcalc-fld"><span>${label}</span><input type="${opts.type || 'text'}" ${opts.inputmode ? `inputmode="${opts.inputmode}"` : ''} class="pcalc-inp font-mono" data-k="${key}" value="${hEsc(val)}" placeholder="${hEsc(opts.ph || '')}"></label>`;
  const sel = (label, key, val, items) => `<label class="pcalc-fld">${label ? `<span>${label}</span>` : ''}<select class="pcalc-inp text-xs" data-k="${key}">${items.map(([v, t]) => `<option value="${hEsc(v)}"${String(val) === String(v) ? ' selected' : ''}>${hEsc(t)}</option>`).join('')}</select></label>`;
  const pills = (attr, cur, items) => `<div class="pcalc-pills">${items.map(([k, l]) => `<button type="button" class="pcalc-pill${cur === k ? ' on' : ''}" data-${attr}="${k}">${l}</button>`).join('')}</div>`;
  const secHd = (t, note = '') => `<div class="pcalc-sechd"><span>${t}</span>${note ? `<small>${note}</small>` : ''}</div>`;

  function getActiveKw() {
    if (PC.phKwKey === 'custom') { const v = parseNum(PC.phKwCustom); return v > 0 ? v : 1e-14; }
    return (KW_PRESETS.find(p => p.key === PC.phKwKey) || KW_PRESETS[0]).kw;
  }

  // ---- TAB 1: CALC ----
  function histInner() {
    if (!PC.hist.length) return `<span class="text-[11px] text-slate-400">${isEn() ? 'No history yet' : 'មិនទាន់មានប្រវត្តិ'}</span>`;
    return PC.hist.map(h => `<button type="button" class="pcalc-hi" data-hi="${hEsc(h.r)}">${hEsc(h.e)} = <b>${hEsc(h.r)}</b></button>`).join('');
  }
  function renderCalcTab(en) {
    return `
      <div class="pcalc-disp">
        <div class="pcalc-meta">
          <span id="pcalc-ans" class="truncate">${(PC.mem ? `M=${hEsc(fmtDisp(PC.mem, 'NORM'))}  ` : '') + (PC.ans ? `Ans=${hEsc(fmtDisp(PC.ans, PC.fmtMode))}` : '')}</span>
          <div class="pcalc-badges shrink-0">
            <button type="button" id="pcalc-copy" class="pcalc-mini-btn" title="${en ? 'Copy' : 'ចម្លង'}" aria-label="${en ? 'Copy result' : 'ចម្លងលទ្ធផល'}"><i class="fa-solid fa-copy"></i></button>
            <button type="button" id="pcalc-fmt" class="pcalc-mini-btn${PC.fmtMode !== 'NORM' ? ' on' : ''}" title="NORM / SCI / ENG">${PC.fmtMode}</button>
            <span id="pcalc-mode" class="font-bold text-amber-400">${PC.deg ? 'DEG' : 'RAD'}</span>
          </div>
        </div>
        <input id="pcalc-in" type="text" inputmode="none" autocomplete="off" spellcheck="false" class="pcalc-in" value="${hEsc(PC.expr)}" placeholder="0" aria-label="${en ? 'Expression' : 'កន្សោមគណនា'}">
        <div id="pcalc-prev" class="pcalc-prev"></div>
      </div>
      <div class="pcalc-util pcalc-util7">
        <button type="button" data-pu="shift" class="pck-u${PC.shift ? ' on' : ''}">2nd</button>
        <button type="button" data-pu="exp10" class="pck-u pck-exp10" title="${en ? 'Scientific ×10^(n)' : 'ស្វ័យគុណ 10 ×10^(n)'}">×10ˣ</button>
        <button type="button" data-pu="mp" class="pck-u">M+</button>
        <button type="button" data-pu="mm" class="pck-u">M−</button>
        <button type="button" data-pu="mr" class="pck-u">MR</button>
        <button type="button" data-pu="mc" class="pck-u">MC</button>
        <button type="button" data-pu="hist" class="pck-u${PC.showHist ? ' on' : ''}" aria-label="${en ? 'History' : 'ប្រវត្តិ'}"><i class="fa-solid fa-clock-rotate-left"></i></button>
      </div>
      ${PC.showHist ? `<div id="pcalc-hist" class="pcalc-hist">${histInner()}</div>` : ''}
      <div class="pcalc-grid">
        ${getKeys().map(([v, lbl, cls]) => `<button type="button" data-pk="${v}" class="pck ${cls}"${v === 'DEL' ? ` aria-label="${en ? 'Backspace' : 'លុបមួយតួ'}"` : ''}>${lbl}</button>`).join('')}
      </div>`;
  }

  // ---- TAB 2: PHYSICS ----
  function renderPhysTab(en) {
    const subs = [['gas', en ? 'Gas / Kinetic' : 'ឧស្ម័ន / ស៊ីនេទិច'], ['thermo', en ? '1st Law / Q' : 'ច្បាប់ទី១ / កម្ដៅ'], ['engine', en ? 'Heat Engine' : 'ម៉ាស៊ីនកម្ដៅ']];
    const pUnits = [['atm', 'atm'], ['Pa', 'Pa'], ['kPa', 'kPa'], ['mmHg', 'mmHg'], ['cmHg', 'cmHg']];
    const vUnits = [['L', 'L (dm³)'], ['m³', 'm³'], ['mL', 'mL (cm³)']];
    const tUnits = [['°C', '°C'], ['K', 'K']];
    let inner = '';
    if (PC.phSub === 'gas') {
      const ig = solveIdealGas({ solve: PC.igSolve, P: parseNum(PC.igP), pU: PC.igPU, V: parseNum(PC.igV), vU: PC.igVU, n: parseNum(PC.igN), T: parseNum(PC.igT), tU: PC.igTU, M: parseNum(PC.igM, 0) });
      const cg = solveCombinedGas({ solve: PC.cgSolve, P1: parseNum(PC.cgP1), p1U: PC.cgP1U, V1: parseNum(PC.cgV1), v1U: PC.cgV1U, T1: parseNum(PC.cgT1), t1U: PC.cgT1U, P2: parseNum(PC.cgP2), p2U: PC.cgP2U, V2: parseNum(PC.cgV2), v2U: PC.cgV2U, T2: parseNum(PC.cgT2), t2U: PC.cgT2U });
      const gp = GAS_PRESETS.find(g => g.id === PC.kinGas) || GAS_PRESETS[2];
      const spArr = PC.kinList.split(/[,;\s]+/).map(Number).filter(Number.isFinite);
      const kin = solveKinetic({ T: parseNum(PC.kinT), tU: PC.kinTU, M_g: gp.M, mono: gp.mono, n: parseNum(PC.kinN, 1), speeds: spArr });
      inner = `
        <div class="pcalc-card">
          ${secHd('PV = nRT', 'R = 8.31 · T = t + 273')}
          <div class="pcalc-row2">
            ${sel(en ? 'Solve' : 'រក', 'igSolve', PC.igSolve, [['P', 'P'], ['V', 'V'], ['n', 'n'], ['T', 'T']])}
            ${fld('M (g/mol)', 'igM', PC.igM, { ph: '28' })}
          </div>
          <div class="pcalc-grid3">
            ${PC.igSolve !== 'P' ? `<div class="pcalc-combo">${fld('P', 'igP', PC.igP)}${sel('', 'igPU', PC.igPU, pUnits)}</div>` : sel('P unit', 'igPU', PC.igPU, pUnits)}
            ${PC.igSolve !== 'V' ? `<div class="pcalc-combo">${fld('V', 'igV', PC.igV)}${sel('', 'igVU', PC.igVU, vUnits)}</div>` : sel('V unit', 'igVU', PC.igVU, vUnits)}
            ${PC.igSolve !== 'n' ? fld('n (mol)', 'igN', PC.igN) : ''}
            ${PC.igSolve !== 'T' ? `<div class="pcalc-combo">${fld('T', 'igT', PC.igT)}${sel('', 'igTU', PC.igTU, tUnits)}</div>` : sel('T unit', 'igTU', PC.igTU, tUnits)}
          </div>
          ${ig ? `<div class="pcalc-resgrid">
            ${rcard(`P (${ig.pU})`, fmtPlain(ig.P_out, 5), fmtExpr(ig.P_out))}
            ${rcard(`V (${ig.vU})`, `${fmtPlain(ig.V_out, 5)} (${fmtPlain(ig.V_L, 4)} L)`, fmtExpr(ig.V_out))}
            ${rcard('n (mol)', fmtPlain(ig.n, 5), fmtExpr(ig.n))}
            ${rcard('T (K / °C)', `${fmtPlain(ig.T_K, 5)} K (${fmtPlain(ig.T_C, 4)}°C)`, fmtExpr(ig.T_K))}
            ${rcard('N (molecules)', fmtPlain(ig.N, 4), fmtExpr(ig.N))}
            ${ig.rho != null ? rcard('ρ (kg/m³)', fmtPlain(ig.rho, 4), fmtExpr(ig.rho)) : ''}
          </div>` : `<p class="pcalc-err">${en ? 'Enter valid positive values' : 'បញ្ចូលតម្លៃវិជ្ជមានត្រឹមត្រូវ'}</p>`}
        </div>
        <div class="pcalc-card">
          ${secHd('P₁V₁/T₁ = P₂V₂/T₂', en ? 'Combined gas' : 'ច្បាប់ឧស្ម័នរួម')}
          <div class="pcalc-row2">${sel(en ? 'Solve' : 'រក', 'cgSolve', PC.cgSolve, [['V2', 'V₂'], ['P2', 'P₂'], ['T2', 'T₂']])}</div>
          <div class="pcalc-grid3">
            <div class="pcalc-combo">${fld('P₁', 'cgP1', PC.cgP1)}${sel('', 'cgP1U', PC.cgP1U, pUnits)}</div>
            <div class="pcalc-combo">${fld('V₁', 'cgV1', PC.cgV1)}${sel('', 'cgV1U', PC.cgV1U, vUnits)}</div>
            <div class="pcalc-combo">${fld('T₁', 'cgT1', PC.cgT1)}${sel('', 'cgT1U', PC.cgT1U, tUnits)}</div>
            ${PC.cgSolve !== 'P2' ? `<div class="pcalc-combo">${fld('P₂', 'cgP2', PC.cgP2)}${sel('', 'cgP2U', PC.cgP2U, pUnits)}</div>` : sel('P₂ unit', 'cgP2U', PC.cgP2U, pUnits)}
            ${PC.cgSolve !== 'V2' ? `<div class="pcalc-combo">${fld('V₂', 'cgV2', PC.cgV2)}${sel('', 'cgV2U', PC.cgV2U, vUnits)}</div>` : sel('V₂ unit', 'cgV2U', PC.cgV2U, vUnits)}
            ${PC.cgSolve !== 'T2' ? `<div class="pcalc-combo">${fld('T₂', 'cgT2', PC.cgT2)}${sel('', 'cgT2U', PC.cgT2U, tUnits)}</div>` : sel('T₂ unit', 'cgT2U', PC.cgT2U, tUnits)}
          </div>
          ${cg ? `<div class="pcalc-resgrid">${rcard(PC.cgSolve === 'V2' ? `V₂ (${cg.unit})` : PC.cgSolve === 'P2' ? `P₂ (${cg.unit})` : `T₂ (${cg.unit})`, fmtPlain(cg.val, 5), fmtExpr(cg.val), 'pcalc-hi-card')}</div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Kinetic Theory' : 'ទ្រឹស្តីស៊ីនេទិច', 'K_av = ³⁄₂k_B T · v_rms')}
          <div class="pcalc-grid3">
            ${sel(en ? 'Gas' : 'ឧស្ម័ន', 'kinGas', PC.kinGas, GAS_PRESETS.map(g => [g.id, g.label]))}
            <div class="pcalc-combo">${fld('T', 'kinT', PC.kinT)}${sel('', 'kinTU', PC.kinTU, tUnits)}</div>
            ${fld('n (mol)', 'kinN', PC.kinN)}
          </div>
          ${fld(en ? 'Speeds vᵢ (m/s, comma-sep)' : 'ល្បឿន vᵢ (m/s, ញែកដោយក្បៀស)', 'kinList', PC.kinList)}
          ${kin ? `<div class="pcalc-resgrid">
            ${rcard('K_av (J)', fmtPlain(kin.Kav, 4), fmtExpr(kin.Kav))}
            ${rcard('v_rms (m/s)', fmtPlain(kin.v_rms, 5), fmtExpr(kin.v_rms))}
            ${rcard('K_total (J)', fmtPlain(kin.Ktotal, 5), fmtExpr(kin.Ktotal))}
            ${rcard(`γ / C_v / C_p`, `${fmtPlain(kin.gamma, 3)} | ${fmtPlain(kin.Cv, 3)} | ${fmtPlain(kin.Cp, 3)}`, fmtExpr(kin.gamma))}
            ${kin.speedStats ? rcard('v_av / v_rms (list)', `${fmtPlain(kin.speedStats.v_av, 4)} / ${fmtPlain(kin.speedStats.v_rms, 5)}`, fmtExpr(kin.speedStats.v_rms)) : ''}
          </div>` : ''}
        </div>`;
    } else if (PC.phSub === 'thermo') {
      const tp = solveThermoProcess({ process: PC.thProc, mono: PC.thMono, n: parseNum(PC.thN), T1: parseNum(PC.thT1), T2: parseNum(PC.thT2), P1: parseNum(PC.thP1), P2: parseNum(PC.thP2), V1: parseNum(PC.thV1), V2: parseNum(PC.thV2) });
      const qJ = convVal('energy', parseNum(PC.flQ), PC.flQU, 'J');
      const wJ = convVal('energy', parseNum(PC.flW), PC.flWU, 'J');
      const dUJ = qJ - wJ;
      const Qcal = parseNum(PC.calM) * parseNum(PC.calC) * parseNum(PC.calDT);
      const pw = parseNum(PC.powW) / Math.max(1e-9, parseNum(PC.powT, 1));
      inner = `
        <div class="pcalc-card">
          ${secHd('ΔU = Q − W', en ? 'Process Work / Heat' : 'លំនាំទែម៉ូឌីណាមិច')}
          <div class="pcalc-row2">
            ${sel(en ? 'Process' : 'លំនាំ', 'thProc', PC.thProc, [['isobaric', 'Isobaric (P=const)'], ['linear', 'Linear P (Trapezoid)'], ['isothermal', 'Isothermal (T=const)'], ['isochoric', 'Isochoric (V=const)'], ['adiabatic', 'Adiabatic (Q=0)']])}
            ${sel(en ? 'Gas type' : 'ប្រភេទ', 'thMono', PC.thMono ? '1' : '0', [['1', 'Monatomic (3R/2)'], ['0', 'Diatomic (5R/2)']])}
          </div>
          <div class="pcalc-grid3">
            ${['isothermal', 'isochoric', 'adiabatic'].includes(PC.thProc) ? fld('n (mol)', 'thN', PC.thN) : ''}
            ${['isothermal', 'isochoric', 'adiabatic'].includes(PC.thProc) ? fld('T₁ (K)', 'thT1', PC.thT1) : ''}
            ${['isochoric', 'adiabatic'].includes(PC.thProc) ? fld('T₂ (K)', 'thT2', PC.thT2) : ''}
            ${['isobaric', 'linear'].includes(PC.thProc) ? fld('P₁ (Pa)', 'thP1', PC.thP1) : ''}
            ${PC.thProc === 'linear' ? fld('P₂ (Pa)', 'thP2', PC.thP2) : ''}
            ${['isobaric', 'linear', 'isothermal'].includes(PC.thProc) ? fld('V₁ (m³)', 'thV1', PC.thV1) + fld('V₂ (m³)', 'thV2', PC.thV2) : ''}
          </div>
          ${tp ? `<div class="pcalc-resgrid">
            ${rcard('W (J)', fmtPlain(tp.W, 5), fmtExpr(tp.W))}
            ${rcard('ΔU (J)', fmtPlain(tp.dU, 5), fmtExpr(tp.dU))}
            ${rcard('Q (J)', fmtPlain(tp.Q, 5), fmtExpr(tp.Q))}
            ${tp.Pavg != null ? rcard('P_avg (Pa)', fmtPlain(tp.Pavg, 5), fmtExpr(tp.Pavg)) : ''}
          </div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Quick Balance: ΔU = Q − W' : 'គណនារហ័ស ΔU = Q − W', '1 cal = 4.2 J')}
          <div class="pcalc-row2">
            <div class="pcalc-combo">${fld('Q (+in/−out)', 'flQ', PC.flQ)}${sel('', 'flQU', PC.flQU, [['J', 'J'], ['kJ', 'kJ'], ['cal', 'cal'], ['kcal', 'kcal']])}</div>
            <div class="pcalc-combo">${fld('W (+by/−on)', 'flW', PC.flW)}${sel('', 'flWU', PC.flWU, [['J', 'J'], ['kJ', 'kJ'], ['cal', 'cal'], ['kcal', 'kcal']])}</div>
          </div>
          <div class="pcalc-resgrid">${rcard('ΔU (J)', fmtPlain(dUJ, 5), fmtExpr(dUJ), 'pcalc-hi-card')}${rcard('ΔU (cal)', fmtPlain(dUJ / 4.2, 5), fmtExpr(dUJ / 4.2))}</div>
        </div>
        <div class="pcalc-card">
          ${secHd('Q = mcΔT & P = W/t', 'c_water=4200 · 1 hp=750 W')}
          <div class="pcalc-grid3">${fld('m (kg)', 'calM', PC.calM)}${fld('c (J/kg·K)', 'calC', PC.calC)}${fld('ΔT (K)', 'calDT', PC.calDT)}</div>
          <div class="pcalc-resgrid">${rcard('Q (J)', fmtPlain(Qcal, 5), fmtExpr(Qcal))}${rcard('Q (kcal)', fmtPlain(Qcal / 4200, 5), fmtExpr(Qcal / 4200))}</div>
          <div class="pcalc-row2">${fld('W (J)', 'powW', PC.powW)}${fld('t (s)', 'powT', PC.powT)}</div>
          <div class="pcalc-resgrid">${rcard('P (W)', fmtPlain(pw, 5), fmtExpr(pw))}${rcard('P (hp / ch)', fmtPlain(pw / 750, 5), fmtExpr(pw / 750))}</div>
        </div>`;
    } else {
      const he = solveHeatEngine({
        mode: PC.heMode, Th: parseNum(PC.heTh), Tc: parseNum(PC.heTc), Qh: parseNum(PC.heQh), Qc: parseNum(PC.heQc),
        W: parseNum(PC.heW), e: parseNum(PC.heE), targetE: parseNum(PC.heTargetE), eRealFrac: parseNum(PC.heRealF, 1),
        eM: parseNum(PC.heEM, 1), L_Jkg: parseNum(PC.heL, 0), time_s: parseNum(PC.heTime, 1), freq: parseNum(PC.heFreq, 0), dT_cool: parseNum(PC.heDTc, 0)
      });
      const se = solveSeriesEngine({ T1: parseNum(PC.seT1), T2: parseNum(PC.seT2), T3: parseNum(PC.seT3) });
      const di = solveDieselCycle({ gamma: parseNum(PC.dGam, 1.4), TA: parseNum(PC.dTA), TB: parseNum(PC.dTB), TC: parseNum(PC.dTC), TD: parseNum(PC.dTD) });
      inner = `
        <div class="pcalc-card">
          ${secHd(en ? 'Carnot & Real Engine' : 'ម៉ាស៊ីនកាណូ & ជាក់ស្តែង', 'T in Kelvin (t+273)')}
          <div class="pcalc-row2">${sel(en ? 'Mode' : 'របៀប', 'heMode', PC.heMode, [['carnot', 'Carnot (T_h, T_c, Q_h)'], ['real', 'Real (W, e / Q_h, Q_c)'], ['raiseTh', "Raise T_h → e_c'"]])}</div>
          <div class="pcalc-grid3">
            ${PC.heMode !== 'real' ? fld('T_h (K)', 'heTh', PC.heTh) + fld('T_c (K)', 'heTc', PC.heTc) : ''}
            ${PC.heMode === 'raiseTh' ? fld("Target e_c'", 'heTargetE', PC.heTargetE) : fld('Q_h (J)', 'heQh', PC.heQh) + fld('W (J)', 'heW', PC.heW)}
            ${PC.heMode === 'real' ? fld('Q_c (J)', 'heQc', PC.heQc) + fld('e (0–1)', 'heE', PC.heE) : ''}
            ${PC.heMode === 'carnot' ? fld('e_real/e_c', 'heRealF', PC.heRealF) + fld('e_M', 'heEM', PC.heEM) + fld('Δt (s)', 'heTime', PC.heTime) + fld('ΔT_cool (K)', 'heDTc', PC.heDTc) : ''}
            ${PC.heMode !== 'raiseTh' ? fld('L (J/kg)', 'heL', PC.heL) : ''}
          </div>
          ${he && PC.heMode !== 'raiseTh' ? `<div class="pcalc-resgrid">
            ${rcard('e_c / e_real', `${fmtPlain(he.ec * 100, 4)}% / ${fmtPlain(he.er * 100, 4)}%`, fmtExpr(he.er), 'pcalc-hi-card')}
            ${rcard('W (J)', fmtPlain(he.W, 5), fmtExpr(he.W))}
            ${rcard('Q_h (J)', fmtPlain(he.Qh, 5), fmtExpr(he.Qh))}
            ${rcard('Q_c (J)', fmtPlain(he.Qc, 5), fmtExpr(he.Qc))}
            ${Number.isFinite(he.Pu_hp) ? rcard('P_u (W / hp)', `${fmtPlain(he.Pu, 4)} W / ${fmtPlain(he.Pu_hp, 4)} hp`, fmtExpr(he.Pu_hp)) : ''}
            ${Number.isFinite(he.m_cool_rate) ? rcard('m/Δt (kg/s)', fmtPlain(he.m_cool_rate, 4), fmtExpr(he.m_cool_rate)) : ''}
            ${Number.isFinite(he.m_fuel) ? rcard('Fuel m (kg)', fmtPlain(he.m_fuel, 4), fmtExpr(he.m_fuel)) : ''}
          </div>` : he && PC.heMode === 'raiseTh' ? `<div class="pcalc-resgrid">
            ${rcard("T_h' (K / °C)", `${fmtPlain(he.Th_new, 5)} K (${fmtPlain(he.Th_new_C, 4)}°C)`, fmtExpr(he.Th_new), 'pcalc-hi-card')}
            ${rcard('ΔT_h (K)', fmtPlain(he.dTh, 4), fmtExpr(he.dTh))}
          </div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Series 2-Stage Engine' : 'ម៉ាស៊ីន ២ ដំណាក់តគ្នា', 'e = (T₁−T₃)/T₁')}
          <div class="pcalc-grid3">${fld('T₁ (K)', 'seT1', PC.seT1)}${fld('T₂ (K)', 'seT2', PC.seT2)}${fld('T₃ (K)', 'seT3', PC.seT3)}</div>
          ${se ? `<div class="pcalc-resgrid">${rcard('e_total', `${fmtPlain(se.e_total * 100, 4)}%`, fmtExpr(se.e_total), 'pcalc-hi-card')}${Number.isFinite(se.e1) ? rcard('e₁ / e₂', `${fmtPlain(se.e1 * 100, 3)}% / ${fmtPlain(se.e2 * 100, 3)}%`, fmtExpr(se.e1)) : ''}</div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Diesel Cycle' : 'វដ្តឌីហ្សែល', '1 − (1/γ)(T_D−T_A)/(T_C−T_B)')}
          <div class="pcalc-grid3">${fld('γ', 'dGam', PC.dGam)}${fld('T_A', 'dTA', PC.dTA)}${fld('T_B', 'dTB', PC.dTB)}${fld('T_C', 'dTC', PC.dTC)}${fld('T_D', 'dTD', PC.dTD)}</div>
          ${di ? `<div class="pcalc-resgrid">${rcard('e_Diesel', `${fmtPlain(di.e * 100, 4)}%`, fmtExpr(di.e), 'pcalc-hi-card')}</div>` : ''}
        </div>`;
    }
    return `<div class="pcalc-panel">${pills('phsub', PC.phSub, subs)}${inner}</div>`;
  }

  // ---- TAB 3: CHEMISTRY ----
  function renderChemTab(en) {
    const subs = [['ph', 'pH / T'], ['mix', en ? 'Dilute/Titrate' : 'ពង្រាវ/អត្រាកម្ម'], ['rate', en ? 'Rate/Stoich' : 'ល្បឿន/M'], ['eq', en ? 'Redox / Eq' : 'រេដុក/លំនឹង']];
    const kw = getActiveKw();
    let inner = '';
    if (PC.chSub === 'ph') {
      const r = calcPHAdv({ mode: PC.phMode, val: parseNum(PC.phVal), kw, k: Number(PC.phK) || 1, pHWeak: parseNum(PC.phWeakP) });
      const ind = r ? getIndicatorInfo(r.ph, en) : null;
      const clsLbl = r ? (r.kind === 'acid' ? (en ? `Acidic (< ${fmtPlain(r.pHNeu, 3)})` : `អាស៊ីត (< ${fmtPlain(r.pHNeu, 3)})`) : r.kind === 'base' ? (en ? `Basic (> ${fmtPlain(r.pHNeu, 3)})` : `បាស (> ${fmtPlain(r.pHNeu, 3)})`) : (en ? `Neutral (= ${fmtPlain(r.pHNeu, 3)})` : `ណឺត (= ${fmtPlain(r.pHNeu, 3)})`)) : '';
      const clsCol = r ? (r.kind === 'acid' ? 'text-red-400' : r.kind === 'base' ? 'text-sky-400' : 'text-emerald-400') : '';
      inner = `
        <div class="pcalc-card">
          ${secHd('pH / pOH / Kw(T)', `Kw = ${fmtPlain(kw, 3)}`)}
          ${pills('kwk', PC.phKwKey, [...KW_PRESETS.map(p => [p.key, p.label]), ['custom', en ? 'Custom' : 'ផ្ទាល់']])}
          ${PC.phKwKey === 'custom' ? fld('Kw', 'phKwCustom', PC.phKwCustom, { ph: '1×10^(-14)' }) : ''}
          ${pills('phm', PC.phMode, [['ph', 'pH'], ['poh', 'pOH'], ['h', '[H₃O⁺]'], ['oh', '[OH⁻]'], ['strongA', 'Strong A'], ['strongB', 'Strong B'], ['weakA', 'Weak A'], ['weakB', 'Weak B']])}
          <div class="pcalc-row2">
            ${fld(PC.phMode === 'ph' ? 'pH' : PC.phMode === 'poh' ? 'pOH' : PC.phMode === 'h' ? '[H₃O⁺] (M)' : PC.phMode === 'oh' ? '[OH⁻] (M)' : 'C (mol/L)', 'phVal', PC.phVal, { ph: '3 or 2.5×10^(-4)' })}
            ${['strongA', 'strongB'].includes(PC.phMode) ? sel('k (H⁺/OH⁻)', 'phK', PC.phK, [['1', '1 (mono)'], ['2', '2 (di: H₂SO₄/Ba(OH)₂)']]) : ''}
            ${['weakA', 'weakB'].includes(PC.phMode) ? fld('pH', 'phWeakP', PC.phWeakP, { ph: '2.5' }) : ''}
          </div>
          ${r ? `<div class="text-center text-xs font-extrabold ${clsCol} py-0.5">${clsLbl} · pKw = ${fmtPlain(r.pKw, 4)}</div>
          <div class="pcalc-resgrid">
            ${rcard('pH', fmtPlain(r.ph, 4), fmtExpr(r.ph))}
            ${rcard('pOH', fmtPlain(r.poh, 4), fmtExpr(r.poh))}
            ${rcard('[H₃O⁺] (M)', fmtPlain(r.h, 4), fmtExpr(r.h))}
            ${rcard('[OH⁻] (M)', fmtPlain(r.oh, 4), fmtExpr(r.oh))}
            ${r.weak ? rcard('[HA]/[B] rem (M)', fmtPlain(r.weak.rem, 4), fmtExpr(r.weak.rem)) + rcard(r.weak.type === 'acid' ? 'α% · Ka (ext.)' : 'α% · Kb (ext.)', `${fmtPlain(r.weak.alphaPct, 3)}% · ${fmtPlain(r.weak.Ka ?? r.weak.Kb, 3)}`, fmtExpr(r.weak.Ka ?? r.weak.Kb)) : ''}
          </div>
          <div class="pcalc-note">
            <b>${en ? 'Indicators' : 'អង្គធាតុចង្អុលពណ៌'}:</b>
            H (3.1–4.4): ${ind.H} · BBT (6.0–7.6): ${ind.BBT} · PPT (8.2–10.0): ${ind.PPT}
          </div>` : `<p class="pcalc-err">${en ? 'Enter valid positive value' : 'បញ្ចូលតម្លៃត្រឹមត្រូវ'}</p>`}
        </div>`;
    } else if (PC.chSub === 'mix') {
      const dil = calcDilution({ Ci: parseNum(PC.dilCi), Vi: parseNum(PC.dilVi), Vf: parseNum(PC.dilVf), type: PC.dilType, kw });
      const mx = calcMixSame({ type: PC.mixType, C1: parseNum(PC.mixC1), V1: parseNum(PC.mixV1), k1: Number(PC.mixK1) || 1, C2: parseNum(PC.mixC2), V2: parseNum(PC.mixV2), k2: Number(PC.mixK2) || 1, kw });
      const tt = calcTitrationMix({ kA: Number(PC.titKA) || 1, CA: parseNum(PC.titCA), VA: parseNum(PC.titVA), kB: Number(PC.titKB) || 1, CB: parseNum(PC.titCB), VB: parseNum(PC.titVB), kw });
      inner = `
        <div class="pcalc-card">
          ${secHd(en ? 'Dilution' : 'ពង្រាវ', 'CᵢVᵢ = C_f V_f')}
          <div class="pcalc-grid3">${sel('Type', 'dilType', PC.dilType, [['acid', 'Acid'], ['base', 'Base']])}${fld('Cᵢ (M)', 'dilCi', PC.dilCi)}${fld('Vᵢ (mL)', 'dilVi', PC.dilVi)}${fld('V_f (mL)', 'dilVf', PC.dilVf)}</div>
          ${dil ? `<div class="pcalc-resgrid">
            ${rcard('C_f (M)', fmtPlain(dil.Cf, 4), fmtExpr(dil.Cf), 'pcalc-hi-card')}
            ${rcard('V_H₂O (mL)', fmtPlain(dil.VH2O, 4), fmtExpr(dil.VH2O))}
            ${rcard('Factor x = V_f/Vᵢ', fmtPlain(dil.x, 4), fmtExpr(dil.x))}
            ${rcard('pHᵢ → pH_f', `${fmtPlain(dil.pHi, 4)} → ${fmtPlain(dil.pHf, 4)}`, fmtExpr(dil.pHf))}
          </div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Titration / Strong A + B' : 'អត្រាកម្ម / ល្បាយ A + B', 'k_A C_A V_A = k_B C_B V_B')}
          <div class="pcalc-grid3">
            ${sel('k_A', 'titKA', PC.titKA, [['1', '1'], ['2', '2']])}${fld('C_A (M)', 'titCA', PC.titCA)}${fld('V_A (mL)', 'titVA', PC.titVA)}
            ${sel('k_B', 'titKB', PC.titKB, [['1', '1'], ['2', '2']])}${fld('C_B (M)', 'titCB', PC.titCB)}${fld('V_B (mL)', 'titVB', PC.titVB)}
          </div>
          ${tt ? `<div class="pcalc-resgrid">
            ${rcard(en ? 'Result' : 'លទ្ធផល', tt.state === 'eq' ? (en ? 'Equivalent!' : 'សមមូល!') : tt.state === 'acid' ? (en ? 'Excess H₃O⁺' : 'លើស H₃O⁺') : (en ? 'Excess OH⁻' : 'លើស OH⁻'), fmtExpr(tt.ph), 'pcalc-hi-card')}
            ${rcard('pH', fmtPlain(tt.ph, 4), fmtExpr(tt.ph))}
            ${tt.remConc > 0 ? rcard(tt.state === 'acid' ? '[H₃O⁺] rem (M)' : '[OH⁻] rem (M)', fmtPlain(tt.remConc, 4), fmtExpr(tt.remConc)) : ''}
            ${tt.addKind !== 'none' ? rcard(`V_${tt.addKind},add (neut.)`, `${fmtPlain(tt.V_add, 4)} mL`, fmtExpr(tt.V_add)) : ''}
          </div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Same-Type Mix (A+A / B+B)' : 'លាយប្រភេទដូចគ្នា (A+A / B+B)', 'Σn / V_total')}
          <div class="pcalc-grid3">
            ${sel('Type', 'mixType', PC.mixType, [['acid', 'A + A'], ['base', 'B + B']])}
            ${fld('C₁ (M)', 'mixC1', PC.mixC1, { ph: '10^(-3.1)' })}${fld('V₁ (mL)', 'mixV1', PC.mixV1)}
            ${sel('k₁', 'mixK1', PC.mixK1, [['1', '1'], ['2', '2']])}
            ${fld('C₂ (M)', 'mixC2', PC.mixC2, { ph: '10^(-2.3)' })}${fld('V₂ (mL)', 'mixV2', PC.mixV2)}
            ${sel('k₂', 'mixK2', PC.mixK2, [['1', '1'], ['2', '2']])}
          </div>
          ${mx ? `<div class="pcalc-resgrid">${rcard(mx.type === 'acid' ? '[H₃O⁺] (M)' : '[OH⁻] (M)', fmtPlain(mx.conc, 4), fmtExpr(mx.conc))}${rcard('pH', fmtPlain(mx.ph, 4), fmtExpr(mx.ph), 'pcalc-hi-card')}</div>` : ''}
        </div>`;
    } else if (PC.chSub === 'rate') {
      const dt = parseNum(PC.rtT2) - parseNum(PC.rtT1);
      const dC = parseNum(PC.rtC2) - parseNum(PC.rtC1);
      const vm = dt !== 0 ? (PC.rtKind === 'prod' ? dC / dt : -dC / dt) : NaN;
      const vB = parseNum(PC.stA) > 0 ? parseNum(PC.stVA) * (parseNum(PC.stB) / parseNum(PC.stA)) : NaN;
      const mm = parseFormula(PC.mmFormula);
      const Vtot_L = (parseNum(PC.icfVA, 0) + parseNum(PC.icfVB, 0)) / 1000;
      const icf = calcICF({
        a: parseNum(PC.icfA, 1), b: parseNum(PC.icfB, 1), c: parseNum(PC.icfC, 1),
        nA: parseNum(PC.icfCA, 0) * parseNum(PC.icfVA, 0) / 1000,
        nB: parseNum(PC.icfCB, 0) * parseNum(PC.icfVB, 0) / 1000,
        Vtot_L, M_C: parseNum(PC.icfMC, 0)
      });
      inner = `
        <div class="pcalc-card">
          ${secHd(en ? 'Molar Mass Calculator' : 'គណនាម៉ាសម៉ូល', en ? 'Drive Ch.2 masses' : 'ម៉ាសអាតូម Drive Ch.2')}
          ${fld(en ? 'Formula (e.g. BaSO₄, Al2(SO4)3)' : 'រូបមន្ត (ឧ. BaSO₄, Al2(SO4)3)', 'mmFormula', PC.mmFormula)}
          ${mm.ok ? `<div class="pcalc-resgrid">${rcard(`M(${PC.mmFormula})`, `${fmtPlain(mm.M, 5)} g/mol`, fmtExpr(mm.M), 'pcalc-hi-card')}${rcard(en ? 'Composition' : 'ធាតុផ្សំ', Object.entries(mm.counts).map(([e, c]) => `${e}:${c}`).join(' · '), '')}</div>` : `<p class="pcalc-err">${hEsc(mm.err)}</p>`}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Rate & Stoich Converter' : 'ល្បឿនប្រតិកម្ម', 'Vm = ±Δ[X]/Δt')}
          <div class="pcalc-grid3">${sel('Type', 'rtKind', PC.rtKind, [['prod', '+ Product'], ['reac', '− Reactant']])}${fld('t₁', 'rtT1', PC.rtT1)}${fld('[X]₁ (M)', 'rtC1', PC.rtC1)}${fld('t₂', 'rtT2', PC.rtT2)}${fld('[X]₂ (M)', 'rtC2', PC.rtC2)}${sel('Unit', 'rtUnit', PC.rtUnit, [['s', 's'], ['min', 'min'], ['h', 'h']])}</div>
          <div class="pcalc-resgrid">${rcard(`Vm (M·${PC.rtUnit}⁻¹)`, fmtPlain(vm, 4), fmtExpr(vm), 'pcalc-hi-card')}</div>
          <div class="pcalc-grid3">${fld('a', 'stA', PC.stA)}${fld('b', 'stB', PC.stB)}${fld('V(A)', 'stVA', PC.stVA)}</div>
          <div class="pcalc-resgrid">${rcard('V(B) = V(A)·b/a', fmtPlain(vB, 4), fmtExpr(vB))}</div>
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Limiting Reagent / ICF' : 'រ៉េអាក់ទ័រកំណត់ / ICF', 'aA + bB → cC (mL, M)')}
          <div class="pcalc-grid3">${fld('a', 'icfA', PC.icfA)}${fld('b', 'icfB', PC.icfB)}${fld('c', 'icfC', PC.icfC)}${fld('V_A (mL)', 'icfVA', PC.icfVA)}${fld('C_A (M)', 'icfCA', PC.icfCA)}${fld('V_B (mL)', 'icfVB', PC.icfVB)}${fld('C_B (M)', 'icfCB', PC.icfCB)}${fld('M_C (g/mol)', 'icfMC', PC.icfMC)}</div>
          ${icf ? `<div class="pcalc-resgrid">
            ${rcard(en ? 'Limiting' : 'កំណត់', icf.lim === 'stoich' ? 'Stoich!' : icf.lim, '', 'pcalc-hi-card')}
            ${rcard('m_C / n_C', `${icf.mC_g != null ? fmtPlain(icf.mC_g, 4) + ' g' : fmtPlain(icf.formC, 4) + ' mol'}`, fmtExpr(icf.mC_g ?? icf.formC))}
            ${rcard('[A] rem (M)', fmtPlain(icf.cA_rem, 4), fmtExpr(icf.cA_rem))}
            ${rcard('[B] rem (M)', fmtPlain(icf.cB_rem, 4), fmtExpr(icf.cB_rem))}
          </div>` : ''}
        </div>`;
    } else {
      const c1 = REDOX_COUPLES.find(c => c.id === PC.rdC1) || REDOX_COUPLES[1];
      const c2 = REDOX_COUPLES.find(c => c.id === PC.rdC2) || REDOX_COUPLES[5];
      const cat = PC.rdCat === 'none' ? null : REDOX_COUPLES.find(c => c.id === PC.rdCat);
      const rd = calcRedox(c1, c2, cat);
      const tk = transformK(parseNum(PC.eqK), parseNum(PC.eqScale, 1), PC.eqRev);
      const ice = solveICE({ pattern: PC.icePat, K: parseNum(PC.iceK), A0: parseNum(PC.iceA0), B0: parseNum(PC.iceB0), C0: parseNum(PC.iceC0), D0: parseNum(PC.iceD0) });
      const rdOpts = REDOX_COUPLES.map(c => [c.id, `${c.label} (${c.E >= 0 ? '+' : '−'}${Math.abs(c.E).toFixed(2)} V)`]);
      inner = `
        <div class="pcalc-card">
          ${secHd(en ? 'Redox γ-rule & E°_cell' : 'វិធាន γ និង E°_cell', '10 Drive couples')}
          <div class="pcalc-row2">${sel(en ? 'Couple 1' : 'គូទី១', 'rdC1', PC.rdC1, rdOpts)}${sel(en ? 'Couple 2' : 'គូទី២', 'rdC2', PC.rdC2, rdOpts)}</div>
          ${sel(en ? 'Catalyst check (optional)' : 'ពិនិត្យកាតាលីករ', 'rdCat', PC.rdCat, [['none', en ? 'None' : 'គ្មាន'], ...rdOpts])}
          ${rd ? `<div class="pcalc-note text-center"><b>${hEsc(rd.rxn)}</b></div>
          <div class="pcalc-resgrid">
            ${rcard('E°_cell = E°₁ − E°₂', `${fmtPlain(rd.Ecell, 3)} V`, fmtExpr(rd.Ecell), 'pcalc-hi-card')}
            ${cat ? rcard(en ? 'Catalyst?' : 'កាតាលីករ?', rd.catOk ? (en ? '✓ Yes (in range)' : '✓ បាន (នៅចន្លោះ)') : (en ? '✗ No' : '✗ មិនបាន'), '') : rcard(en ? 'Cathode / Anode' : 'អុកស៊ីតករ/រេដុកករ', `${rd.high.ox} / ${rd.low.red}`, '')}
          </div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Equilibrium K Transform' : 'បម្លែងថេរលំនឹង K', 'K₂ = K₁ⁿ or 1/K₁ⁿ')}
          <div class="pcalc-grid3">${fld('K₁', 'eqK', PC.eqK)}${fld('Scale n', 'eqScale', PC.eqScale)}${sel('Reverse?', 'eqRev', PC.eqRev ? '1' : '0', [['0', 'No'], ['1', 'Yes (1/K)']])}</div>
          ${tk ? `<div class="pcalc-resgrid">${rcard('K₂', fmtPlain(tk.K2, 4), fmtExpr(tk.K2), 'pcalc-hi-card')}${rcard(en ? 'Direction' : 'ទិសដៅ', tk.dir === 'forward' ? (en ? 'Forward (≥10³)' : 'ទៅមុខ (≥10³)') : tk.dir === 'reverse' ? (en ? 'Reverse (≤10⁻³)' : 'ត្រឡប់ (≤10⁻³)') : (en ? 'Intermediate' : 'មធ្យម'), '')}</div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'ICE Table Solver' : 'ដោះស្រាយតារាង ICE', en ? 'Exact & small-x' : 'ច្បាស់ & small-x')}
          ${sel(en ? 'Reaction pattern' : 'ទម្រង់ប្រតិកម្ម', 'icePat', PC.icePat, Object.entries(ICE_PATTERNS).map(([k, v]) => [k, v.label]))}
          <div class="pcalc-grid3">${fld('K', 'iceK', PC.iceK)}${fld('[A]₀', 'iceA0', PC.iceA0)}${ICE_PATTERNS[PC.icePat].b ? fld('[B]₀', 'iceB0', PC.iceB0) : ''}${fld('[C]₀', 'iceC0', PC.iceC0)}${ICE_PATTERNS[PC.icePat].d ? fld('[D]₀', 'iceD0', PC.iceD0) : ''}</div>
          ${ice ? `<div class="pcalc-resgrid">
            ${rcard('x (exact)', fmtPlain(ice.x, 4), fmtExpr(ice.x), 'pcalc-hi-card')}
            ${rcard('[A]eq', fmtPlain(ice.eq.A, 4), fmtExpr(ice.eq.A))}
            ${ice.eq.B != null ? rcard('[B]eq', fmtPlain(ice.eq.B, 4), fmtExpr(ice.eq.B)) : ''}
            ${rcard('[C]eq', fmtPlain(ice.eq.C, 4), fmtExpr(ice.eq.C))}
            ${ice.eq.D != null ? rcard('[D]eq', fmtPlain(ice.eq.D, 4), fmtExpr(ice.eq.D)) : ''}
            ${ice.smallX != null ? rcard('x (small-x approx)', fmtPlain(ice.smallX, 4), fmtExpr(ice.smallX)) : ''}
            ${ice.Q_ext != null ? rcard('Q (ext.)', fmtPlain(ice.Q_ext, 4), fmtExpr(ice.Q_ext)) : ''}
          </div>` : `<p class="pcalc-err">${en ? 'Check K > 0 and initial concentrations' : 'ពិនិត្យ K > 0 និងកំហាប់ដើម'}</p>`}
        </div>`;
    }
    return `<div class="pcalc-panel">${pills('chsub', PC.chSub, subs)}${inner}</div>`;
  }

  // ---- TAB 4: MATH ----
  function renderMathTab(en) {
    const subs = [['cpx', en ? 'Complex ℂ' : 'កុំផ្លិច ℂ'], ['calc', en ? 'Limit / Deriv' : 'លីមីត / ដេរីវេ'], ['vec', en ? '3D Vector' : 'វ៉ិចទ័រ 3D']];
    let inner = '';
    if (PC.maSub === 'cpx') {
      const cx = calcComplex({ a: parseNum(PC.cxA), b: parseNum(PC.cxB), c: parseNum(PC.cxC), d: parseNum(PC.cxD), n: parseNum(PC.cxN, 2), rotDeg: parseNum(PC.cxRot, 0) });
      const pi = powI(parseNum(PC.cxPowI, 0));
      const qd = solveQuad(parseNum(PC.qA), parseNum(PC.qB), parseNum(PC.qC));
      inner = `
        <div class="pcalc-card">
          ${secHd('z₁ = a+bi, z₂ = c+di', 'De Moivre · Roots · Rotation')}
          <div class="pcalc-grid4">${fld('a', 'cxA', PC.cxA)}${fld('b', 'cxB', PC.cxB)}${fld('c', 'cxC', PC.cxC)}${fld('d', 'cxD', PC.cxD)}</div>
          <div class="pcalc-row2">${fld('n (power/roots)', 'cxN', PC.cxN)}${fld('rot θ (°)', 'cxRot', PC.cxRot)}</div>
          <div class="pcalc-resgrid">
            ${rcard('|z₁| · arg (deg / rad)', `${fmtPlain(cx.r, 4)} · ${fmtPlain(cx.argDeg, 4)}° (${fmtPlain(cx.argRad, 4)})`, fmtExpr(cx.r), 'pcalc-hi-card')}
            ${rcard(`Polar (${cx.quad})`, `${fmtPlain(cx.r, 4)} cis(${fmtPlain(cx.argDeg, 3)}°)`, '')}
            ${rcard('z₁ + z₂', fmtCpx(cx.add.re, cx.add.im), '')}
            ${rcard('z₁ − z₂', fmtCpx(cx.sub.re, cx.sub.im), '')}
            ${rcard('z₁ · z₂', fmtCpx(cx.mul.re, cx.mul.im), '')}
            ${rcard('z₁ ÷ z₂', cx.div ? fmtCpx(cx.div.re, cx.div.im) : '—', '')}
            ${rcard('z̄₁ / √z₁', `${fmtCpx(cx.conj.re, cx.conj.im)} | ±(${fmtCpx(cx.sqrt.re, cx.sqrt.im, 4)})`, '')}
            ${rcard(`z₁^${cx.pow.n}`, fmtCpx(cx.pow.re, cx.pow.im, 4), '')}
            ${rcard(`Rot ${PC.cxRot}°`, fmtCpx(cx.rot.re, cx.rot.im, 4), '')}
            ${rcard(`${cx.roots.length}-th roots`, cx.roots.slice(0, 4).map(r => fmtCpx(r.re, r.im, 3)).join(', ') + (cx.roots.length > 4 ? '…' : ''), '')}
          </div>
        </div>
        <div class="pcalc-card">
          ${secHd('iⁿ & ax² + bx + c = 0', en ? 'Complex Δ < 0' : 'សមីការដឺក្រេទី២')}
          <div class="pcalc-grid4">${fld('iⁿ (n)', 'cxPowI', PC.cxPowI)}${fld('a', 'qA', PC.qA)}${fld('b', 'qB', PC.qB)}${fld('c', 'qC', PC.qC)}</div>
          <div class="pcalc-resgrid">
            ${pi ? rcard(`i^${pi.n} = i^(4k+${pi.r})`, pi.val, '') : ''}
            ${qd ? rcard(`Δ = ${fmtPlain(qd.D, 4)}`, qd.real ? `x₁=${qd.x1}, x₂=${qd.x2}` : `${qd.x1} ; ${qd.x2}`, '', 'pcalc-hi-card') : ''}
          </div>
        </div>`;
    } else if (PC.maSub === 'calc') {
      const lm = calcLimit(PC.limExpr, PC.limX0);
      const ivt = calcIVT(PC.limExpr, parseNum(PC.ivtA), parseNum(PC.ivtB), parseNum(PC.ivtK, 0));
      const dr = calcDeriv(PC.derExpr, parseNum(PC.derX0), parseNum(PC.derSA, -3), parseNum(PC.derSB, 3));
      inner = `
        <div class="pcalc-card">
          ${secHd(en ? 'Limit & Continuity' : 'លីមីត និងភាពជាប់', 'RAD mode')}
          ${fld('f(x)', 'limExpr', PC.limExpr)}
          <div class="pcalc-row2">${fld('x → (num, +inf, -inf)', 'limX0', PC.limX0)}</div>
          ${lm ? `<div class="pcalc-resgrid">
            ${rcard('Limit L', lm.L !== null ? (typeof lm.L === 'string' ? lm.L : fmtPlain(lm.L, 6)) : (en ? 'DNE (L⁻ ≠ L⁺)' : 'គ្មានលីមីត'), typeof lm.L === 'number' ? fmtExpr(lm.L) : '', 'pcalc-hi-card')}
            ${lm.x0 != null ? rcard('L⁻ / L⁺', `${fmtPlain(lm.Lm, 5)} / ${fmtPlain(lm.Lp, 5)}`, '') : ''}
            ${lm.x0 != null ? rcard(en ? 'Continuity' : 'ភាពជាប់', lm.cont ? (en ? '✓ Continuous' : '✓ ជាប់') : (en ? '✗ Discontinuous' : '✗ ដាច់'), '') : ''}
            ${lm.indForm ? rcard(en ? 'Form hint' : 'ទម្រង់', lm.indForm, '') : ''}
          </div>` : `<p class="pcalc-err">${en ? 'Invalid expression' : 'កន្សោមមិនត្រឹមត្រូវ'}</p>`}
          <div class="pcalc-grid3">${fld('IVT a', 'ivtA', PC.ivtA)}${fld('IVT b', 'ivtB', PC.ivtB)}${fld('k (f(x)=k)', 'ivtK', PC.ivtK)}</div>
          ${ivt ? `<div class="pcalc-resgrid">${rcard('f(a) / f(b)', `${fmtPlain(ivt.fa, 4)} / ${fmtPlain(ivt.fb, 4)}`, '')}${rcard('IVT root c', ivt.bracket && ivt.root != null ? fmtPlain(ivt.root, 6) : (en ? 'No sign change' : 'គ្មានប្តូរសញ្ញា'), ivt.root != null ? fmtExpr(ivt.root) : '')}</div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Derivative · Tangent · Extrema' : 'ដេរីវេ · បន្ទាត់ប៉ះ · បរមា', 'RAD mode')}
          ${fld('f(x)', 'derExpr', PC.derExpr)}
          <div class="pcalc-grid3">${fld('x₀', 'derX0', PC.derX0)}${fld('scan a', 'derSA', PC.derSA)}${fld('scan b', 'derSB', PC.derSB)}</div>
          ${dr ? `<div class="pcalc-resgrid">
            ${rcard("f'(x₀)", dr.diff ? fmtPlain(dr.d1, 5) : (en ? `Non-diff (${fmtPlain(dr.dL, 3)} / ${fmtPlain(dr.dR, 3)})` : 'គ្មានដេរីវេ'), dr.diff ? fmtExpr(dr.d1) : '', 'pcalc-hi-card')}
            ${rcard("f(x₀) / f''(x₀)", `${fmtPlain(dr.y0, 4)} / ${fmtPlain(dr.d2, 4)}`, '')}
            ${rcard('Tangent (T)', dr.tangent, '')}
            ${rcard('Normal (N)', dr.normal, '')}
          </div>
          ${dr.extrema.length ? `<div class="pcalc-note"><b>${en ? 'Extrema' : 'បរមា'}:</b> ${dr.extrema.map(e => `${e.kind}(${fmtPlain(e.x, 3)}, ${fmtPlain(e.y, 3)})`).join(' · ')}</div>` : ''}` : ''}
        </div>`;
    } else {
      const u = [parseNum(PC.vAx, 0), parseNum(PC.vAy, 0), parseNum(PC.vAz, 0)];
      const v = [parseNum(PC.vBx, 0), parseNum(PC.vBy, 0), parseNum(PC.vBz, 0)];
      const w = [parseNum(PC.vCx, 0), parseNum(PC.vCy, 0), parseNum(PC.vCz, 0)];
      const r = calcVec3(u, v, w);
      const fv = a => `(${a.map(x => fmtPlain(x, 4)).join(', ')})`;
      const p3 = s => String(s).split(/[,;\s]+/).map(parseNum).filter(Number.isFinite);
      const pp = p3(PC.plP), peq = p3(PC.plEq), spq = p3(PC.sphEq), lp0 = p3(PC.lpP0), lpd = p3(PC.lpD), lppl = p3(PC.lpPl);
      const dist = pp.length === 3 && peq.length === 4 ? calcPointPlaneDist(pp, peq) : NaN;
      const sph = spq.length === 4 ? calcSphere(spq[0], spq[1], spq[2], spq[3]) : null;
      const lpi = lp0.length === 3 && lpd.length === 3 && lppl.length === 4 ? calcLinePlaneIntersect(lp0, lpd, lppl) : null;
      inner = `
        <div class="pcalc-card">
          ${secHd('3D Vectors u, v, w', 'Dot · Cross · Triple')}
          <div class="pcalc-grid3">${fld('u_x', 'vAx', PC.vAx)}${fld('u_y', 'vAy', PC.vAy)}${fld('u_z', 'vAz', PC.vAz)}${fld('v_x', 'vBx', PC.vBx)}${fld('v_y', 'vBy', PC.vBy)}${fld('v_z', 'vBz', PC.vBz)}${fld('w_x', 'vCx', PC.vCx)}${fld('w_y', 'vCy', PC.vCy)}${fld('w_z', 'vCz', PC.vCz)}</div>
          <div class="pcalc-resgrid">
            ${rcard('u × v', fv(r.cross), '', 'pcalc-hi-card')}
            ${rcard('|u×v| / △Area', `${fmtPlain(r.magCross, 4)} / ${fmtPlain(r.triArea, 4)}`, fmtExpr(r.magCross))}
            ${rcard('u · v / θ', `${fmtPlain(r.dot, 4)} / ${fmtPlain(r.angleDeg, 4)}°`, fmtExpr(r.dot))}
            ${rcard('|u| / |v|', `${fmtPlain(r.magU, 4)} / ${fmtPlain(r.magV, 4)}`, fmtExpr(r.magU))}
            ${rcard('uv = v − u / mid', `${fv(r.subAB)}`, '')}
            ${rcard('[u,v,w] / V_tetra', `${fmtPlain(r.triple, 4)} / ${fmtPlain(r.volTetra, 4)}`, fmtExpr(r.volTetra))}
          </div>
          <div class="pcalc-note">cos(α,β,γ) = ${fv(r.dirCos)} · ${r.collinear ? 'Collinear ✓' : r.ortho ? 'Orthogonal ⊥' : r.coplanar ? 'u,v,w Coplanar' : '3D non-coplanar'}</div>
        </div>
        <div class="pcalc-card">
          ${secHd(en ? 'Plane · Sphere · Intersection' : 'ប្លង់ · ស្វ៊ែរ · ចំណុចប្រសព្វ', 'Comma-separated')}
          <div class="pcalc-row2">${fld('Point (x,y,z)', 'plP', PC.plP)}${fld('Plane (a,b,c,d)', 'plEq', PC.plEq)}</div>
          <div class="pcalc-row2">${fld('Sphere (A,B,C,D)', 'sphEq', PC.sphEq)}${fld('Line P₀', 'lpP0', PC.lpP0)}</div>
          <div class="pcalc-row2">${fld('Line dir d', 'lpD', PC.lpD)}${fld('Plane (a,b,c,d)', 'lpPl', PC.lpPl)}</div>
          <div class="pcalc-resgrid">
            ${rcard('d(P, plane)', fmtPlain(dist, 4), fmtExpr(dist))}
            ${sph ? rcard('Sphere I / R', sph.valid ? `${fv(sph.center)} R=${fmtPlain(sph.R, 4)}` : 'Invalid', sph.valid ? fmtExpr(sph.R) : '') : ''}
            ${lpi ? rcard('Line ∩ Plane', lpi.state === 'point' ? `t=${fmtPlain(lpi.t, 3)} ${fv(lpi.M)}` : lpi.state, '') : ''}
          </div>
        </div>`;
    }
    return `<div class="pcalc-panel">${pills('masub', PC.maSub, subs)}${inner}</div>`;
  }

  // ---- TAB 5: BIOLOGY ----
  function renderBioTab(en) {
    const subs = [['dna', en ? 'DNA Math' : 'គណិតវិទ្យា ADN'], ['seq', en ? 'Codon Translator' : 'បកប្រែកូដុង']];
    let inner = '';
    if (PC.biSub === 'dna') {
      const r = calcDNAAdv({ mode: PC.dnaMode, total: parseNum(PC.dnaTotal), sub: PC.dnaSub, subVal: parseNum(PC.dnaSubVal), k: parseNum(PC.dnaK, 1) });
      inner = `
        <div class="pcalc-card">
          ${secHd('DNA / RNA / Replication', '0.34 nm/bp · 3.4 nm/turn')}
          <div class="pcalc-grid3">
            ${sel(en ? 'Given' : 'ប្រាប់', 'dnaMode', PC.dnaMode, [['M', 'N (total nt)'], ['bp', 'bp (N/2)'], ['m', 'm (mRNA nt)'], ['L_nm', 'L (nm)'], ['C', 'C (turns)']])}
            ${fld(en ? 'Value' : 'តម្លៃ', 'dnaTotal', PC.dnaTotal)}
            ${fld('k (rep. rounds)', 'dnaK', PC.dnaK)}
          </div>
          <div class="pcalc-row2">
            ${sel(en ? 'Base info' : 'បាស', 'dnaSub', PC.dnaSub, [['pctA', '%A = %T'], ['pctG', '%G = %C'], ['A', 'A = T'], ['G', 'G = C']])}
            ${fld(en ? 'Value (opt.)' : 'តម្លៃ (ស្រេចចិត្ត)', 'dnaSubVal', PC.dnaSubVal)}
          </div>
          ${r?.err ? `<p class="pcalc-err">⚠ ${hEsc(r.err)}</p>` : r ? `<div class="pcalc-resgrid">
            ${rcard('N (total nt)', fmtPlain(r.M, 5), fmtExpr(r.M), 'pcalc-hi-card')}
            ${rcard('bp = mRNA (N/2)', fmtPlain(r.bp, 5), fmtExpr(r.bp))}
            ${rcard('L (nm / Å)', `${fmtPlain(r.L_nm, 5)} nm (${fmtPlain(r.L_A, 5)} Å)`, fmtExpr(r.L_nm))}
            ${rcard('Turns (C = N/20)', fmtPlain(r.turns, 5), fmtExpr(r.turns))}
            ${r.A != null ? rcard(`A = T (${fmtPlain(r.pA, 3)}%)`, fmtPlain(r.A, 5), fmtExpr(r.A)) + rcard(`G = C (${fmtPlain(r.pG, 3)}%)`, fmtPlain(r.G, 5), fmtExpr(r.G)) + rcard('H-bonds (2A+3G)', fmtPlain(r.H, 5), fmtExpr(r.H)) : ''}
            ${rcard('AA (synth / mature)', `${r.aaSynth} / ${r.aaMature}`, fmtExpr(r.aaSynth))}
            ${rcard(`2ᵏ mols / new nt`, `${fmtPlain(r.repMols, 4)} / ${fmtPlain(r.repNewNt, 4)}`, fmtExpr(r.repNewNt))}
            ${rcard('Eu. rep time (min)', `${fmtPlain(r.euTimeMin, 3)}–${fmtPlain(r.euTimeMax, 3)}`, '')}
          </div>` : ''}
          <div class="pcalc-note">Human DNA mass: 2n = 7.3 × 10⁻¹² g, n = 3.65 × 10⁻¹² g · 500–5,000 bp/min (euk.)</div>
        </div>`;
    } else {
      const tr = translateSeq(PC.seqIn, PC.seqType);
      inner = `
        <div class="pcalc-card">
          ${secHd(en ? '64-Codon Translator' : 'បកប្រែ 64 កូដុង', 'Drive Ch.5 PDF p.9')}
          ${sel(en ? 'Input strand' : 'ខ្សែបញ្ចូល', 'seqType', PC.seqType, [['dna35', "DNA 3'→5' (template)"], ['dna53', "DNA 5'→3' (coding)"], ['mrna', "mRNA 5'→3'"]])}
          ${fld(en ? 'Sequence (A,T/U,C,G)' : 'លំដាប់បាស (A,T/U,C,G)', 'seqIn', PC.seqIn, { ph: 'TAC GCT TTC ATT' })}
          ${tr.ok ? `<div class="pcalc-resgrid">
            ${rcard("DNA 3'→5'", tr.dna35.replace(/(.{3})/g, '$1 ').trim(), '')}
            ${rcard("DNA 5'→3'", tr.dna53.replace(/(.{3})/g, '$1 ').trim(), '')}
            ${rcard("mRNA 5'→3'", tr.codons.join(' '), '', 'pcalc-hi-card')}
            ${rcard('tRNA anticodons', tr.anticodons.join(' '), '')}
          </div>
          <div class="pcalc-chain">${tr.aaChain.map(x => `<span class="pcalc-aa${x.aa === 'Stop' ? ' stop' : ''}">${x.aa}${en ? '' : ` (${x.km})`}<small>${x.cod}</small></span>`).join('')}</div>
          <div class="pcalc-note">
            AA (synth): <b>${tr.synthCount}</b> · Mature (${tr.startedMet ? 'Met cleaved' : 'no start Met'}): <b>${tr.matureCount}</b> ·
            Peptide bonds: <b>${tr.peptideBonds}</b> · H₂O lost: <b>${tr.h2oLost}</b>
            ${tr.remBases ? ` · (${tr.remBases} extra nt ignored)` : ''}
          </div>` : `<p class="pcalc-err">⚠ ${hEsc(tr.err)}</p>`}
        </div>`;
    }
    return `<div class="pcalc-panel">${pills('bisub', PC.biSub, subs)}${inner}</div>`;
  }

  // ---- TAB 6: EARTH & SPACE ----
  function renderEarthTab(en) {
    const subs = [['calc', en ? 'Space Calc' : 'គណនាតារា'], ['ref', en ? 'Ref Sheets' : 'តារាងយោង']];
    let inner = '';
    if (PC.eaSub === 'calc') {
      const sa = calcSolarAltitude(parseNum(PC.solLat), parseNum(PC.solSub));
      const infR = calcInferiorDist(parseNum(PC.infA));
      const kp = calcKepler(PC.kepSolve, parseNum(PC.kepVal));
      const gr = calcGravity({ m1: parseNum(PC.grM1), m2: parseNum(PC.grM2, 1), D: parseNum(PC.grD) });
      const mcE = calcMassEnergy(parseNum(PC.mcM));
      const ad = convAstroDist(parseNum(PC.asVal), PC.asUnit);
      inner = `
        <div class="pcalc-card">
          ${secHd(en ? 'Noon Solar Altitude' : 'កម្ពស់ព្រះអាទិត្យថ្ងៃត្រង់', 'h = 90° − |φ − φ_sub|')}
          <div class="pcalc-row2">${fld('φ (°N+/°S−)', 'solLat', PC.solLat)}${sel(en ? 'Date' : 'កាលបរិច្ឆេទ', 'solSub', PC.solSub, [['0', 'Mar 21 / Sep 23 (0°)'], ['23.5', 'Jun 21 (+23.5°)'], ['-23.5', 'Dec 21 (−23.5°)']])}</div>
          <div class="pcalc-pills">${[['11.5', 'Phnom Penh'], ['0', 'Equator'], ['41', 'NYC']].map(([v, l]) => `<button type="button" class="pcalc-pill" data-latp="${v}">${l}</button>`).join('')}</div>
          ${sa ? `<div class="pcalc-resgrid">${rcard('h (altitude)', `${fmtPlain(sa.h, 4)}°`, fmtExpr(sa.h), 'pcalc-hi-card')}${rcard('Δφ', `${fmtPlain(sa.dPhi, 4)}°`, fmtExpr(sa.dPhi))}</div>` : ''}
        </div>
        <div class="pcalc-card">
          ${secHd('Kepler 3rd Law & Inferior Planet', 'P² = a³ · r = sin(A)')}
          <div class="pcalc-grid3">${sel(en ? 'Solve' : 'រក', 'kepSolve', PC.kepSolve, [['P', 'P (yr) from a'], ['a', 'a (AU) from P']])}${fld(PC.kepSolve === 'P' ? 'a (AU)' : 'P (yr)', 'kepVal', PC.kepVal)}${fld('Max elong A (°)', 'infA', PC.infA)}</div>
          <div class="pcalc-resgrid">
            ${kp ? rcard(PC.kepSolve === 'P' ? 'P (yr)' : 'a (AU)', fmtPlain(PC.kepSolve === 'P' ? kp.P : kp.a, 4), fmtExpr(PC.kepSolve === 'P' ? kp.P : kp.a), 'pcalc-hi-card') : ''}
            ${rcard('r = 1 AU × sin(A)', `${fmtPlain(infR, 4)} AU`, fmtExpr(infR))}
          </div>
        </div>
        <div class="pcalc-card">
          ${secHd('Gravitation · E=mc² · Light-min', 'G=6.67×10⁻¹¹ · c=3×10⁸')}
          <div class="pcalc-grid3">${fld('M / m₁ (kg)', 'grM1', PC.grM1)}${fld('m₂ (kg)', 'grM2', PC.grM2)}${fld('R / D (m)', 'grD', PC.grD)}</div>
          ${gr ? `<div class="pcalc-resgrid">${rcard('g = GM/D² (m/s²)', fmtPlain(gr.g, 4), fmtExpr(gr.g), 'pcalc-hi-card')}${rcard('F (N)', fmtPlain(gr.F, 4), fmtExpr(gr.F))}</div>` : ''}
          <div class="pcalc-grid3">${fld('m (kg, E=mc²)', 'mcM', PC.mcM)}${fld(en ? 'Distance' : 'ចម្ងាយ', 'asVal', PC.asVal)}${sel('Unit', 'asUnit', PC.asUnit, [['light-min', 'light-min'], ['AU', 'AU'], ['km', 'km']])}</div>
          <div class="pcalc-resgrid">
            ${rcard('E = mc² (J)', fmtPlain(mcE, 4), fmtExpr(mcE))}
            ${ad ? rcard('AU / light-min / km', `${fmtPlain(ad.au, 4)} AU · ${fmtPlain(ad.lm, 4)} lm · ${fmtPlain(ad.km, 3)} km`, fmtExpr(ad.au)) : ''}
          </div>
        </div>`;
    } else {
      const mA = Number(PC.mohsA) || 7, mB = Number(PC.mohsB) || 6;
      const cmp = mA > mB ? (en ? `✓ #${mA} scratches #${mB}` : `✓ #${mA} កោស #${mB} បាន`) : mA < mB ? (en ? `✗ #${mA} cannot scratch #${mB}` : `✗ #${mA} កោស #${mB} មិនបាន`) : (en ? '= Same hardness' : '= រឹងស្មើគ្នា');
      inner = `
        <details class="pcalc-card" open>
          <summary class="pcalc-sum">${en ? 'Mohs Hardness 1–10 & Comparator' : 'មាត្រដ្ឋានភាពរឹង Mohs 1–10'}</summary>
          <div class="pcalc-row2 mt-1.5">
            ${sel('Mineral A', 'mohsA', PC.mohsA, MOHS_SCALE.map(m => [m[0], `${m[0]} ${en ? m[1] : m[2]}`]))}
            ${sel('Mineral B', 'mohsB', PC.mohsB, MOHS_SCALE.map(m => [m[0], `${m[0]} ${en ? m[1] : m[2]}`]))}
          </div>
          <div class="pcalc-note text-center font-bold">${cmp}</div>
          <div class="pcalc-tblwrap"><table class="pcalc-tbl"><thead><tr><th>#</th><th>${en ? 'Mineral' : 'រ៉ែ'}</th><th>${en ? 'Test' : 'សាកល្បង'}</th></tr></thead><tbody>
            ${MOHS_SCALE.map(([n, mn, mk, te, tk]) => `<tr><td>${n}</td><td>${en ? mn : mk}</td><td>${en ? te : tk}</td></tr>`).join('')}
          </tbody></table></div>
        </details>
        <details class="pcalc-card">
          <summary class="pcalc-sum">${en ? 'Solar System + Moon Table' : 'តារាងប្រព័ន្ធព្រះអាទិត្យ & ព្រះច័ន្ទ'}</summary>
          <div class="pcalc-tblwrap"><table class="pcalc-tbl"><thead><tr><th>${en ? 'Body' : 'ភព'}</th><th>Light</th><th>Rot.</th><th>Rev.</th><th>km</th><th>g/cm³</th><th>°C</th><th>g%</th></tr></thead><tbody>
            ${SOLAR_SYSTEM.map(r => `<tr><td><b>${en ? r[0] : r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td><td>${r[6]}</td><td>${r[7]}</td><td>${r[8]}</td></tr>`).join('')}
          </tbody></table></div>
          <p class="text-[10.5px] text-slate-400 mt-1">*Neptune light-time = 4.2 hr (corrects textbook p.90 typo 42 hr).</p>
        </details>
        <details class="pcalc-card">
          <summary class="pcalc-sum">${en ? 'Metamorphic T/Depth & Soil Sizes' : 'សីតុណ្ហភាព/ជម្រៅរ៉ែ & ទំហំគ្រាប់ដី'}</summary>
          <div class="pcalc-tblwrap"><table class="pcalc-tbl"><thead><tr><th>${en ? 'Index' : 'រ៉ែ'}</th><th>T</th><th>${en ? 'Depth' : 'ជម្រៅ'}</th></tr></thead><tbody>
            ${META_INDEX.map(([ne, nk, t, d]) => `<tr><td><b>${en ? ne : nk}</b></td><td>${t}</td><td>${d}</td></tr>`).join('')}
          </tbody></table></div>
          <div class="pcalc-tblwrap mt-1.5"><table class="pcalc-tbl"><thead><tr><th>${en ? 'Soil' : 'ដី'}</th><th>${en ? 'Size' : 'ទំហំ'}</th><th>${en ? 'Feel' : 'លក្ខណៈ'}</th></tr></thead><tbody>
            ${SOIL_SIZES.map(([ne, nk, sz, fl]) => `<tr><td><b>${en ? ne : nk}</b></td><td>${sz}</td><td>${fl}</td></tr>`).join('')}
          </tbody></table></div>
        </details>`;
    }
    return `<div class="pcalc-panel">${pills('easub', PC.eaSub, subs)}${inner}</div>`;
  }

  // ---- TAB 7: CONSTANTS ----
  function renderConstTab(en) {
    const cats = [['all', en ? 'All' : 'ទាំងអស់'], ['phys', en ? 'Phys' : 'រូប'], ['chem', en ? 'Chem' : 'គីមី'], ['bio', en ? 'Bio' : 'ជីវ'], ['earth', en ? 'Earth' : 'ផែនដី']];
    const q = PC.cSearch.trim().toLowerCase();
    const list = CONSTS.filter(c => (PC.cCat === 'all' || c[6] === PC.cCat) && (!q || `${c[0]} ${c[1]} ${c[3]} ${c[4]} ${c[5]}`.toLowerCase().includes(q)));
    return `<div class="pcalc-panel">
      ${pills('cc', PC.cCat, cats)}
      <input type="search" id="pcalc-csearch" class="pcalc-inp text-xs" value="${hEsc(PC.cSearch)}" placeholder="${en ? 'Search constant (R, Kw, G, AU…)' : 'ស្វែងរកថេរ (R, Kw, G, AU…)'}">
      <div class="pcalc-cgrid">
        ${list.map(([sym, disp, expr, unit, ne, nk]) => `<button type="button" class="pcalc-ccard" data-cv="${hEsc(expr)}" data-cl="${hEsc(`${sym} = ${disp}${unit ? ' ' + unit : ''}`)}">
          <div class="pcalc-ccard-top"><span class="pcalc-ccard-sym">${hEsc(sym)}</span><span class="pcalc-ccard-val">${hEsc(disp)}</span></div>
          <span class="pcalc-ccard-nm">${hEsc(en ? ne : nk)}${unit ? ` · ${hEsc(unit)}` : ''}</span>
        </button>`).join('') || `<p class="pcalc-err col-span-2">${en ? 'No match' : 'រកមិនឃើញ'}</p>`}
      </div>
      <p class="text-[10.5px] text-slate-400 text-center">${en ? 'Tap any constant to insert into Calc · * = standard est.' : 'ចុចលើថេរណាមួយ ដើម្បីបញ្ចូលទៅ Calc · * = តម្លៃប៉ាន់ស្មាន'}</p>
    </div>`;
  }

  // ---- TAB 8: UNITS ----
  function renderUnitTab(en) {
    const c = UCATS[PC.uCat] || UCATS.temp;
    const uk = Object.keys(c.u);
    if (!uk.includes(PC.uFrom)) PC.uFrom = c.def[0];
    if (!uk.includes(PC.uTo)) PC.uTo = c.def[1];
    const num = parseNum(PC.uVal);
    const out = Number.isFinite(num) ? convVal(PC.uCat, num, PC.uFrom, PC.uTo) : NaN;
    const outStr = fmtPlain(out, 6), outEx = fmtExpr(out, 6);
    return `<div class="pcalc-panel">
      ${pills('uc', PC.uCat, Object.entries(UCATS).map(([k, v]) => [k, en ? v.en : v.km]))}
      <div class="pcalc-actrow">
        <select id="pcalc-uf" class="pcalc-inp flex-1 text-xs">${uk.map(k => `<option value="${hEsc(k)}"${PC.uFrom === k ? ' selected' : ''}>${hEsc(c.u[k][0])}</option>`).join('')}</select>
        <button type="button" id="pcalc-uswap" class="ib shrink-0" aria-label="${en ? 'Swap' : 'ប្តូរ'}"><i class="fa-solid fa-right-left text-xs"></i></button>
        <select id="pcalc-ut" class="pcalc-inp flex-1 text-xs">${uk.map(k => `<option value="${hEsc(k)}"${PC.uTo === k ? ' selected' : ''}>${hEsc(c.u[k][0])}</option>`).join('')}</select>
      </div>
      <input id="pcalc-uv" type="text" inputmode="decimal" class="pcalc-inp font-mono text-base" value="${hEsc(PC.uVal)}" placeholder="0">
      <button type="button" id="pcalc-uout" class="pcalc-rcard text-center" data-cv="${hEsc(outEx)}" data-cl="${hEsc(`${PC.uVal} ${PC.uFrom} = ${outStr} ${PC.uTo}`)}">
        <small>${hEsc(PC.uFrom)} → ${hEsc(PC.uTo)} (${en ? 'tap to use in Calc' : 'ចុចដើម្បីប្រើក្នុង Calc'})</small>
        <b class="text-base text-sky-400">${hEsc(outStr)}</b>
      </button>
      <p class="text-[10.5px] text-slate-400 text-center">T = t + 273 · 1 atm = 1.013 × 10⁵ Pa = 760 mmHg = 76 cmHg · 1 cal = 4.2 J · 1 hp = 750 W</p>
    </div>`;
  }

  // ---- Calc Evaluation / Preview / History ----
  function paintPrev(d) {
    const pv = d.querySelector('#pcalc-prev'), ml = d.querySelector('#pcalc-ans');
    if (ml) ml.textContent = (PC.mem ? `M=${fmtDisp(PC.mem, 'NORM')}  ` : '') + (PC.ans ? `Ans=${fmtDisp(PC.ans, PC.fmtMode)}` : '');
    if (!pv) return;
    if (PC.justEq || !PC.expr) { pv.textContent = ''; return; }
    const r = pcalcEval(PC.expr, PC.deg, PC.ans, PC.mem);
    pv.textContent = r.ok && !r.empty ? `= ${fmtDisp(r.val, PC.fmtMode)}` : '';
  }

  function commit(d) {
    const inp = d.querySelector('#pcalc-in'), pv = d.querySelector('#pcalc-prev');
    const r = pcalcEval(PC.expr, PC.deg, PC.ans, PC.mem);
    if (!r.ok || r.empty) { if (pv && !r.empty) pv.textContent = isEn() ? 'Error' : 'កំហុស'; return; }
    const resStr = fmtCalc(r.val, PC.fmtMode);
    const dispRes = fmtDisp(r.val, PC.fmtMode);
    PC.hist = [{ e: PC.expr, r: resStr, d: dispRes }, ...PC.hist.filter(h => h.e !== PC.expr)].slice(0, 12);
    try { localStorage.setItem('ngs-pcalc-hist', JSON.stringify(PC.hist)); } catch (e) {}
    PC.ans = r.val; PC.expr = resStr; PC.justEq = true;
    if (inp) inp.value = PC.expr;
    paintPrev(d);
    const hb = d.querySelector('#pcalc-hist'); if (hb && PC.showHist) hb.innerHTML = histInner();
  }

  function insertToExpr(val, label) {
    if (PC.justEq) PC.expr = '';
    PC.justEq = false;
    PC.expr += val;
    PC.tab = 'calc';
    if (label) notify(label);
    renderDlg(ensureDlg());
  }

  // ---- Main Render & Event Wiring (preserves focus/caret on typing!) ----
  function renderDlg(d, restoreFocus = null) {
    const en = isEn();
    let body = '';
    if (PC.tab === 'calc') body = renderCalcTab(en);
    else if (PC.tab === 'phys') body = renderPhysTab(en);
    else if (PC.tab === 'chem') body = renderChemTab(en);
    else if (PC.tab === 'math') body = renderMathTab(en);
    else if (PC.tab === 'bio') body = renderBioTab(en);
    else if (PC.tab === 'earth') body = renderEarthTab(en);
    else if (PC.tab === 'const') body = renderConstTab(en);
    else if (PC.tab === 'units') body = renderUnitTab(en);

    d.innerHTML = `
      <div class="pcalc-hd">
        <div class="flex items-center gap-2 min-w-0">
          ${HEADER_SVG}
          <h1 id="ngs-calc-title" class="font-extrabold text-sm leading-tight truncate">${en ? 'STEM Scientific Calculator' : 'ម៉ាស៊ីនគិតលេខវិទ្យាសាស្ត្រ'}</h1>
        </div>
        <form method="dialog"><button type="submit" class="ib" aria-label="${en ? 'Close' : 'បិទ'}"><i class="fa-solid fa-xmark text-sm"></i></button></form>
      </div>
      <div class="pcalc-tabs" role="tablist" aria-label="${en ? 'Calculator modes' : 'ផ្នែកម៉ាស៊ីនគិតលេខ'}">
        ${TABS.map(([k, ic, le, lk]) => `<button type="button" role="tab" id="ptab-${k}" aria-selected="${PC.tab === k}" tabindex="${PC.tab === k ? 0 : -1}" class="pcalc-tab" data-ptab="${k}"><i class="fa-solid ${ic} mr-1" aria-hidden="true"></i>${en ? le : lk}</button>`).join('')}
      </div>
      <div class="pcalc-body" role="tabpanel" aria-labelledby="ptab-${PC.tab}">${body}</div>`;

    const tabList = d.querySelector('.pcalc-tabs');
    const activeTab = d.querySelector(`[data-ptab="${PC.tab}"]`);
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      try { activeTab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    }
    if (tabList) {
      tabList.onkeydown = e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const idx = TABS.findIndex(t => t[0] === PC.tab);
        let next = idx;
        if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = TABS.length - 1;
        e.preventDefault();
        PC.tab = TABS[next][0];
        renderDlg(d);
        d.querySelector(`#ptab-${PC.tab}`)?.focus();
      };
    }

    d.querySelectorAll('[data-ptab]').forEach(b => b.onclick = () => { PC.tab = b.dataset.ptab; renderDlg(d); });
    d.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => { if (b.dataset.cv && b.dataset.cv !== '—') insertToExpr(b.dataset.cv, b.dataset.cl); });

    // Generic bound inputs & selects across solver tabs
    d.querySelectorAll('[data-k]').forEach(el => {
      const key = el.dataset.k;
      const isSel = el.tagName === 'SELECT';
      const apply = () => {
        if (key === 'thMono' || key === 'eqRev') PC[key] = el.value === '1';
        else PC[key] = el.value;
        const pos = !isSel ? el.selectionStart : null;
        renderDlg(d, !isSel ? { key, pos } : null);
      };
      if (isSel) el.onchange = apply;
      else el.oninput = apply;
    });

    // Sub-tab pill handlers
    const bindPill = (attr, key) => d.querySelectorAll(`[data-${attr}]`).forEach(b => b.onclick = () => { PC[key] = b.dataset[attr]; renderDlg(d); });
    bindPill('phsub', 'phSub');
    bindPill('chsub', 'chSub');
    bindPill('masub', 'maSub');
    bindPill('bisub', 'biSub');
    bindPill('easub', 'eaSub');
    bindPill('kwk', 'phKwKey');
    bindPill('phm', 'phMode');
    bindPill('cc', 'cCat');
    d.querySelectorAll('[data-latp]').forEach(b => b.onclick = () => { PC.solLat = b.dataset.latp; renderDlg(d); });

    if (PC.tab === 'calc') {
      const inp = d.querySelector('#pcalc-in');
      inp.oninput = () => { PC.expr = inp.value; PC.justEq = false; paintPrev(d); };
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); commit(d); } };
      const cp = d.querySelector('#pcalc-copy');
      if (cp) cp.onclick = () => {
        const t = inp.value || (PC.ans ? fmtCalc(PC.ans, PC.fmtMode) : '');
        if (t) navigator.clipboard?.writeText(t).then(() => notify(en ? 'Copied ✓' : 'បានចម្លង ✓')).catch(() => {});
      };
      const fm = d.querySelector('#pcalc-fmt');
      if (fm) fm.onclick = () => {
        const order = ['NORM', 'SCI', 'ENG'];
        PC.fmtMode = order[(order.indexOf(PC.fmtMode) + 1) % 3];
        if (PC.justEq && Number.isFinite(PC.ans)) PC.expr = fmtCalc(PC.ans, PC.fmtMode);
        renderDlg(d);
      };
      d.querySelectorAll('[data-pu]').forEach(b => b.onclick = () => {
        const u = b.dataset.pu;
        if (u === 'shift') { PC.shift = !PC.shift; renderDlg(d); return; }
        if (u === 'exp10') { PC.justEq = false; PC.expr += '×10^('; inp.value = PC.expr; paintPrev(d); return; }
        if (u === 'hist') { PC.showHist = !PC.showHist; renderDlg(d); return; }
        if (u === 'mc') { PC.mem = 0; notify(en ? 'Memory cleared' : 'បានសម្អាតអង្គចងចាំ'); paintPrev(d); return; }
        if (u === 'mr') { if (PC.justEq) PC.expr = ''; PC.justEq = false; PC.expr += 'M'; inp.value = PC.expr; paintPrev(d); return; }
        if (u === 'mp' || u === 'mm') {
          const r = PC.expr ? pcalcEval(PC.expr, PC.deg, PC.ans, PC.mem) : { ok: true, val: PC.ans };
          if (r.ok && Number.isFinite(r.val)) { PC.mem += u === 'mp' ? r.val : -r.val; notify(`M = ${fmtDisp(PC.mem, 'NORM')}`); paintPrev(d); }
        }
      });
      d.querySelectorAll('[data-hi]').forEach(b => b.onclick = () => { PC.expr = b.dataset.hi; PC.justEq = false; inp.value = PC.expr; paintPrev(d); });
      d.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => {
        const k = b.dataset.pk;
        if (k === 'deg') { PC.deg = !PC.deg; b.textContent = PC.deg ? 'DEG' : 'RAD'; const ml = d.querySelector('#pcalc-mode'); if (ml) ml.textContent = PC.deg ? 'DEG' : 'RAD'; PC.justEq = false; paintPrev(d); return; }
        if (k === 'C') { PC.expr = ''; PC.justEq = false; inp.value = ''; paintPrev(d); return; }
        if (k === 'DEL') { PC.expr = PC.expr.slice(0, -1); PC.justEq = false; inp.value = PC.expr; paintPrev(d); return; }
        if (k === '=') { commit(d); return; }
        if (k === 'inv') { PC.expr = PC.expr ? `1/(${PC.expr})` : '1/('; PC.justEq = false; inp.value = PC.expr; paintPrev(d); return; }
        if (k === 'ncr') { PC.expr = PC.expr ? `C(${PC.expr},` : 'C('; PC.justEq = false; inp.value = PC.expr; paintPrev(d); return; }
        // Keep Unicode minus (−) chaining properly after "="
        const isOp = /^[+\-−×÷^!%,]$/.test(k) || k === '^2' || k === '^3' || k === '×10^(';
        if (PC.justEq && !isOp && k !== '(' && k !== ')') PC.expr = '';
        PC.justEq = false;
        PC.expr += k;
        inp.value = PC.expr;
        paintPrev(d);
      });
      paintPrev(d);
    } else if (PC.tab === 'const') {
      const cs = d.querySelector('#pcalc-csearch');
      if (cs) cs.oninput = () => { PC.cSearch = cs.value; const pos = cs.selectionStart; renderDlg(d, { sel: '#pcalc-csearch', pos }); };
    } else if (PC.tab === 'units') {
      d.querySelectorAll('[data-uc]').forEach(b => b.onclick = () => { PC.uCat = b.dataset.uc; PC.uFrom = UCATS[PC.uCat].def[0]; PC.uTo = UCATS[PC.uCat].def[1]; renderDlg(d); });
      const uf = d.querySelector('#pcalc-uf'), ut = d.querySelector('#pcalc-ut'), uv = d.querySelector('#pcalc-uv'), sw = d.querySelector('#pcalc-uswap');
      const updU = () => {
        const o = d.querySelector('#pcalc-uout'); if (!o) return;
        const num = parseNum(PC.uVal), val = Number.isFinite(num) ? convVal(PC.uCat, num, PC.uFrom, PC.uTo) : NaN;
        const s = fmtPlain(val, 6);
        o.dataset.cv = fmtExpr(val, 6); o.dataset.cl = `${PC.uVal} ${PC.uFrom} = ${s} ${PC.uTo}`;
        const b = o.querySelector('b'), sm = o.querySelector('small');
        if (b) b.textContent = s; if (sm) sm.textContent = `${PC.uFrom} → ${PC.uTo} (${en ? 'tap to use in Calc' : 'ចុចដើម្បីប្រើក្នុង Calc'})`;
      };
      if (uf) uf.onchange = () => { PC.uFrom = uf.value; updU(); };
      if (ut) ut.onchange = () => { PC.uTo = ut.value; updU(); };
      if (uv) uv.oninput = () => { PC.uVal = uv.value; updU(); };
      if (sw) sw.onclick = () => { const t = PC.uFrom; PC.uFrom = PC.uTo; PC.uTo = t; renderDlg(d); };
    }

    if (restoreFocus) {
      const ni = restoreFocus.sel ? d.querySelector(restoreFocus.sel) : d.querySelector(`[data-k="${restoreFocus.key}"]`);
      if (ni) { ni.focus(); try { if (restoreFocus.pos != null) ni.setSelectionRange(restoreFocus.pos, restoreFocus.pos); } catch (e) {} }
    }
  }

  // ---- Global Entry Points (100% compatible with core.js, tutor-study.js, quiz-practice.js) ----
  ROOT.pcalcFabHTML = () => `<button type="button" data-a="pcalc" class="calc-fab" title="${isEn() ? 'Scientific Calculator' : 'ម៉ាស៊ីនគិតលេខវិទ្យាសាស្ត្រ'}" aria-label="${isEn() ? 'Open calculator' : 'បើកម៉ាស៊ីនគិតលេខ'}">${ICON_SVG}</button>`;
  ROOT.openPracCalc = ctx => {
    const valid = ['phys', 'chem', 'math', 'bio', 'earth'];
    const hint = typeof ctx === 'string' && valid.includes(ctx) ? ctx : '';
    if (hint) {
      PC.tab = hint;
      if (['phys', 'chem', 'bio', 'earth'].includes(hint)) PC.cCat = hint;
    } else if (!PC.tab) {
      PC.tab = 'calc';
    }
    const d = ensureDlg();
    renderDlg(d);
    if (!d.open) d.showModal();
  };
  if (typeof A !== 'undefined' && A) A.pcalc = v => ROOT.openPracCalc(v);

  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('[data-a="pcalc"]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    ROOT.openPracCalc(b.dataset.v);
  }, true);
})();
