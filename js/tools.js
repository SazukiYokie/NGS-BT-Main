// ---------- QUICK STUDY TOOLS (Periodic Table · Scientific Calculator · Unit Converter) ----------
// 100% offline, zero external dependencies, safe expression parser (no eval / new Function).

(() => {
  // [Z, symbol, nameEN, mass, col(1-18), row(1-10; 9=lanth,10=act), cat, state(s/l/g), nameKM(optional)]
  // cat: am=alkali, ae=alkaline earth, tm=transition, pt=post-transition, ml=metalloid, nm=nonmetal, ha=halogen, ng=noble gas, ln=lanthanide, ac=actinide
  const PTABLE = [
    [1,'H','Hydrogen',1.008,1,1,'nm','g','អ៊ីដ្រូសែន'],
    [2,'He','Helium',4.0026,18,1,'ng','g','អេល្យូម'],
    [3,'Li','Lithium',6.94,1,2,'am','s','លីចូម'],
    [4,'Be','Beryllium',9.0122,2,2,'ae','s','បេរីល្យូម'],
    [5,'B','Boron',10.81,13,2,'ml','s','បរ'],
    [6,'C','Carbon',12.011,14,2,'nm','s','កាបូន'],
    [7,'N','Nitrogen',14.007,15,2,'nm','g','អាសូត'],
    [8,'O','Oxygen',15.999,16,2,'nm','g','អុកស៊ីសែន'],
    [9,'F','Fluorine',18.998,17,2,'ha','g','ភ្លុយអរ'],
    [10,'Ne','Neon',20.180,18,2,'ng','g','ណេអុង'],
    [11,'Na','Sodium',22.990,1,3,'am','s','សូដ្យូម'],
    [12,'Mg','Magnesium',24.305,2,3,'ae','s','ម៉ាញេស្យូម'],
    [13,'Al','Aluminium',26.982,13,3,'pt','s','អាលុយមីញ៉ូម'],
    [14,'Si','Silicon',28.085,14,3,'ml','s','ស៊ីលីស្យូម'],
    [15,'P','Phosphorus',30.974,15,3,'nm','s','ផូស្វរ'],
    [16,'S','Sulfur',32.06,16,3,'nm','s','ស្ពាន់ធ័រ'],
    [17,'Cl','Chlorine',35.45,17,3,'ha','g','ក្លរ'],
    [18,'Ar','Argon',39.948,18,3,'ng','g','អាកុង'],
    [19,'K','Potassium',39.098,1,4,'am','s','ប៉ូតាស្យូម'],
    [20,'Ca','Calcium',40.078,2,4,'ae','s','កាល់ស្យូម'],
    [21,'Sc','Scandium',44.956,3,4,'tm','s',''],
    [22,'Ti','Titanium',47.867,4,4,'tm','s','ទីតាន'],
    [23,'V','Vanadium',50.942,5,4,'tm','s',''],
    [24,'Cr','Chromium',51.996,6,4,'tm','s','ក្រូម'],
    [25,'Mn','Manganese',54.938,7,4,'tm','s','ម៉ង់កាណែស'],
    [26,'Fe','Iron',55.845,8,4,'tm','s','ដែក'],
    [27,'Co','Cobalt',58.933,9,4,'tm','s','កូបាល់'],
    [28,'Ni','Nickel',58.693,10,4,'tm','s','នីកែល'],
    [29,'Cu','Copper',63.546,11,4,'tm','s','ទង់ដែង'],
    [30,'Zn','Zinc',65.38,12,4,'tm','s','ស័ង្កសី'],
    [31,'Ga','Gallium',69.723,13,4,'pt','s',''],
    [32,'Ge','Germanium',72.630,14,4,'ml','s',''],
    [33,'As','Arsenic',74.922,15,4,'ml','s','អាសេនិក'],
    [34,'Se','Selenium',78.971,16,4,'nm','s',''],
    [35,'Br','Bromine',79.904,17,4,'ha','l','ប្រូម'],
    [36,'Kr','Krypton',83.798,18,4,'ng','g',''],
    [37,'Rb','Rubidium',85.468,1,5,'am','s',''],
    [38,'Sr','Strontium',87.62,2,5,'ae','s',''],
    [39,'Y','Yttrium',88.906,3,5,'tm','s',''],
    [40,'Zr','Zirconium',91.224,4,5,'tm','s',''],
    [41,'Nb','Niobium',92.906,5,5,'tm','s',''],
    [42,'Mo','Molybdenum',95.95,6,5,'tm','s',''],
    [43,'Tc','Technetium',98,7,5,'tm','s',''],
    [44,'Ru','Ruthenium',101.07,8,5,'tm','s',''],
    [45,'Rh','Rhodium',102.91,9,5,'tm','s',''],
    [46,'Pd','Palladium',106.42,10,5,'tm','s',''],
    [47,'Ag','Silver',107.87,11,5,'tm','s','ប្រាក់'],
    [48,'Cd','Cadmium',112.41,12,5,'tm','s',''],
    [49,'In','Indium',114.82,13,5,'pt','s',''],
    [50,'Sn','Tin',118.71,14,5,'pt','s','សំណប៉ាហាំង'],
    [51,'Sb','Antimony',121.76,15,5,'ml','s',''],
    [52,'Te','Tellurium',127.60,16,5,'ml','s',''],
    [53,'I','Iodine',126.90,17,5,'ha','s','អ៊ីយ៉ូត'],
    [54,'Xe','Xenon',131.29,18,5,'ng','g',''],
    [55,'Cs','Caesium',132.91,1,6,'am','s',''],
    [56,'Ba','Barium',137.33,2,6,'ae','s','បារ្យូម'],
    [57,'La','Lanthanum',138.91,4,9,'ln','s',''],
    [58,'Ce','Cerium',140.12,5,9,'ln','s',''],
    [59,'Pr','Praseodymium',140.91,6,9,'ln','s',''],
    [60,'Nd','Neodymium',144.24,7,9,'ln','s',''],
    [61,'Pm','Promethium',145,8,9,'ln','s',''],
    [62,'Sm','Samarium',150.36,9,9,'ln','s',''],
    [63,'Eu','Europium',151.96,10,9,'ln','s',''],
    [64,'Gd','Gadolinium',157.25,11,9,'ln','s',''],
    [65,'Tb','Terbium',158.93,12,9,'ln','s',''],
    [66,'Dy','Dysprosium',162.50,13,9,'ln','s',''],
    [67,'Ho','Holmium',164.93,14,9,'ln','s',''],
    [68,'Er','Erbium',167.26,15,9,'ln','s',''],
    [69,'Tm','Thulium',168.93,16,9,'ln','s',''],
    [70,'Yb','Ytterbium',173.05,17,9,'ln','s',''],
    [71,'Lu','Lutetium',174.97,18,9,'ln','s',''],
    [72,'Hf','Hafnium',178.49,4,6,'tm','s',''],
    [73,'Ta','Tantalum',180.95,5,6,'tm','s',''],
    [74,'W','Tungsten',183.84,6,6,'tm','s',''],
    [75,'Re','Rhenium',186.21,7,6,'tm','s',''],
    [76,'Os','Osmium',190.23,8,6,'tm','s',''],
    [77,'Ir','Iridium',192.22,9,6,'tm','s',''],
    [78,'Pt','Platinum',195.08,10,6,'tm','s','ផ្លាទីន'],
    [79,'Au','Gold',196.97,11,6,'tm','s','មាស'],
    [80,'Hg','Mercury',200.59,12,6,'tm','l','បារត'],
    [81,'Tl','Thallium',204.38,13,6,'pt','s',''],
    [82,'Pb','Lead',207.2,14,6,'pt','s','សំណ'],
    [83,'Bi','Bismuth',208.98,15,6,'pt','s',''],
    [84,'Po','Polonium',209,16,6,'ml','s',''],
    [85,'At','Astatine',210,17,6,'ha','s',''],
    [86,'Rn','Radon',222,18,6,'ng','g',''],
    [87,'Fr','Francium',223,1,7,'am','s',''],
    [88,'Ra','Radium',226,2,7,'ae','s','រ៉ាដ្យូម'],
    [89,'Ac','Actinium',227,4,10,'ac','s',''],
    [90,'Th','Thorium',232.04,5,10,'ac','s',''],
    [91,'Pa','Protactinium',231.04,6,10,'ac','s',''],
    [92,'U','Uranium',238.03,7,10,'ac','s','អ៊ុយរ៉ាញ៉ូម'],
    [93,'Np','Neptunium',237,8,10,'ac','s',''],
    [94,'Pu','Plutonium',244,9,10,'ac','s',''],
    [95,'Am','Americium',243,10,10,'ac','s',''],
    [96,'Cm','Curium',247,11,10,'ac','s',''],
    [97,'Bk','Berkelium',247,12,10,'ac','s',''],
    [98,'Cf','Californium',251,13,10,'ac','s',''],
    [99,'Es','Einsteinium',252,14,10,'ac','s',''],
    [100,'Fm','Fermium',257,15,10,'ac','s',''],
    [101,'Md','Mendelevium',258,16,10,'ac','s',''],
    [102,'No','Nobelium',259,17,10,'ac','s',''],
    [103,'Lr','Lawrencium',266,18,10,'ac','s',''],
    [104,'Rf','Rutherfordium',267,4,7,'tm','s',''],
    [105,'Db','Dubnium',268,5,7,'tm','s',''],
    [106,'Sg','Seaborgium',269,6,7,'tm','s',''],
    [107,'Bh','Bohrium',270,7,7,'tm','s',''],
    [108,'Hs','Hassium',277,8,7,'tm','s',''],
    [109,'Mt','Meitnerium',278,9,7,'tm','s',''],
    [110,'Ds','Darmstadtium',281,10,7,'tm','s',''],
    [111,'Rg','Roentgenium',282,11,7,'tm','s',''],
    [112,'Cn','Copernicium',285,12,7,'tm','s',''],
    [113,'Nh','Nihonium',286,13,7,'pt','s',''],
    [114,'Fl','Flerovium',289,14,7,'pt','s',''],
    [115,'Mc','Moscovium',290,15,7,'pt','s',''],
    [116,'Lv','Livermorium',293,16,7,'pt','s',''],
    [117,'Ts','Tennessine',294,17,7,'ha','s',''],
    [118,'Og','Oganesson',294,18,7,'ng','s','']
  ];
  const EL_BY_SYM = Object.fromEntries(PTABLE.map(e => [e[1], e]));
  const CAT_META = {
    am: ['#ef4444', 'Alkali metal', 'លោហៈអាល់កាឡាំង'],
    ae: ['#f97316', 'Alkaline earth', 'លោហៈអាល់កាឡាំងដី'],
    tm: ['#3b82f6', 'Transition metal', 'លោហៈអន្តរកាល'],
    pt: ['#06b6d4', 'Post-transition', 'លោហៈក្រោយអន្តរកាល'],
    ml: ['#a855f7', 'Metalloid', 'លោហៈលាយ / មេតាឡូអ៊ីត'],
    nm: ['#10b981', 'Nonmetal', 'អលោហៈ'],
    ha: ['#eab308', 'Halogen', 'អាឡូសែន'],
    ng: ['#ec4899', 'Noble gas', 'ឧស្ម័នកម្រ'],
    ln: ['#8b5cf6', 'Lanthanide', 'ឡង់តានីត'],
    ac: ['#f43f5e', 'Actinide', 'អាក់ទីនីត']
  };
  const STATE_META = {
    s: ['Solid', 'រឹង'],
    l: ['Liquid', 'រាវ'],
    g: ['Gas', 'ឧស្ម័ន']
  };

  // Compute approximate Bohr electron shells by Aufbau filling order (exact for Z 1..118)
  const AUFBAU = [
    [1,2],[2,2],[2,6],[3,2],[3,6],[4,2],[3,10],[4,6],[5,2],[4,10],[5,6],[6,2],
    [4,14],[5,10],[6,6],[7,2],[5,14],[6,10],[7,6]
  ];
  const SHELL_EXC = {
    24:[2,8,13,1], 29:[2,8,18,1], 41:[2,8,18,12,1], 42:[2,8,18,13,1], 44:[2,8,18,15,1],
    45:[2,8,18,16,1], 46:[2,8,18,18], 47:[2,8,18,18,1], 57:[2,8,18,18,9,2], 58:[2,8,18,19,9,2],
    64:[2,8,18,25,9,2], 78:[2,8,18,32,17,1], 79:[2,8,18,32,18,1], 89:[2,8,18,32,18,9,2],
    90:[2,8,18,32,18,10,2], 91:[2,8,18,32,20,9,2], 92:[2,8,18,32,21,9,2],
    93:[2,8,18,32,22,9,2], 96:[2,8,18,32,25,9,2], 103:[2,8,18,32,32,8,3]
  };
  function electronShells(z) {
    if (SHELL_EXC[z]) return SHELL_EXC[z];
    let left = z, sh = [];
    for (const [n, cap] of AUFBAU) {
      if (left <= 0) break;
      const take = Math.min(left, cap);
      sh[n - 1] = (sh[n - 1] || 0) + take;
      left -= take;
    }
    return sh.filter(Boolean);
  }

  // Chemical formula parser for Molar Mass Calculator (supports (), [], ·/., e.g. CuSO4·5H2O)
  function calcMolarMass(raw) {
    const s = String(raw || '').trim().replace(/\s+/g, '');
    if (!s) return null;
    const parts = s.split(/[·•*]/).filter(Boolean);
    const counts = {};
    const add = (sym, n) => {
      if (!EL_BY_SYM[sym]) throw new Error(sym);
      counts[sym] = (counts[sym] || 0) + n;
    };
    const parsePart = (str, mult) => {
      const mLead = /^(\d+(?:\.\d+)?)/.exec(str);
      let i = 0;
      if (mLead) { mult *= parseFloat(mLead[1]); i = mLead[1].length; }
      const stack = [{}];
      while (i < str.length) {
        const ch = str[i];
        if (ch === '(' || ch === '[') {
          stack.push({});
          i++;
        } else if (ch === ')' || ch === ']') {
          if (stack.length === 1) throw new Error(')');
          i++;
          let num = '';
          while (i < str.length && /[\d.]/.test(str[i])) num += str[i++];
          const f = num ? parseFloat(num) : 1;
          const top = stack.pop();
          const cur = stack[stack.length - 1];
          for (const [k, v] of Object.entries(top)) cur[k] = (cur[k] || 0) + v * f;
        } else if (/[A-Z]/.test(ch)) {
          let sym = ch; i++;
          while (i < str.length && /[a-z]/.test(str[i])) sym += str[i++];
          if (!EL_BY_SYM[sym]) throw new Error(sym);
          let num = '';
          while (i < str.length && /[\d.]/.test(str[i])) num += str[i++];
          const f = num ? parseFloat(num) : 1;
          const cur = stack[stack.length - 1];
          cur[sym] = (cur[sym] || 0) + f;
        } else {
          throw new Error(ch);
        }
      }
      if (stack.length !== 1) throw new Error('(');
      for (const [k, v] of Object.entries(stack[0])) add(k, v * mult);
    };
    try {
      for (const p of parts) parsePart(p, 1);
      let total = 0;
      const items = Object.entries(counts).map(([sym, n]) => {
        const m = EL_BY_SYM[sym][3] * n;
        total += m;
        return { sym, n, mass: m, ar: EL_BY_SYM[sym][3] };
      });
      return items.length ? { total, items } : null;
    } catch (e) {
      return { error: e.message };
    }
  }

  // ---------- SAFE SCIENTIFIC EXPRESSION EVALUATOR (no eval / new Function) ----------
  const FACT = n => {
    if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n || n > 170) return NaN;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  };
  function evalExpr(raw, deg = true, ans = 0) {
    let s = String(raw || '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, 'pi')
      .replace(/√/g, 'sqrt')
      .replace(/\s+/g, '');
    if (!s) return { ok: true, empty: true, val: '' };

    // Tokenize
    const toks = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/[\d.]/.test(ch)) {
        let num = '';
        while (i < s.length && /[\d.]/.test(s[i])) num += s[i++];
        if (i < s.length && (s[i] === 'E' || (s[i] === 'e' && /[+\-\d]/.test(s[i + 1] || '')))) {
          num += 'e'; i++;
          if (i < s.length && (s[i] === '+' || s[i] === '-')) num += s[i++];
          while (i < s.length && /\d/.test(s[i])) num += s[i++];
        }
        const v = Number(num);
        if (!Number.isFinite(v)) return { ok: false };
        toks.push({ t: 'num', v });
      } else if (/[a-zA-Z]/.test(ch)) {
        let id = '';
        while (i < s.length && /[a-zA-Z]/.test(s[i])) id += s[i++];
        id = id.toLowerCase();
        if (id === 'pi') toks.push({ t: 'num', v: Math.PI });
        else if (id === 'e') toks.push({ t: 'num', v: Math.E });
        else if (id === 'ans') toks.push({ t: 'num', v: Number(ans) || 0 });
        else toks.push({ t: 'fn', v: id });
      } else if ('+-*/^()!%'.includes(ch)) {
        toks.push({ t: 'op', v: ch });
        i++;
      } else {
        return { ok: false };
      }
    }

    // Insert implicit multiplication: e.g. 2pi, 2(3), )2, )(, 3sin(30), 2!3
    const out = [];
    for (let j = 0; j < toks.length; j++) {
      const cur = toks[j];
      const prev = out[out.length - 1];
      if (prev) {
        const prevVal = prev.t === 'num' || (prev.t === 'op' && (prev.v === ')' || prev.v === '!' || prev.v === '%'));
        const curStart = cur.t === 'num' || cur.t === 'fn' || (cur.t === 'op' && cur.v === '(');
        if (prevVal && curStart) out.push({ t: 'op', v: '*' });
      }
      out.push(cur);
    }

    let pos = 0;
    const peek = () => out[pos];
    const next = () => out[pos++];
    const toRad = x => (deg ? x * Math.PI / 180 : x);
    const fromRad = x => (deg ? x * 180 / Math.PI : x);
    const callFn = (fn, x) => {
      switch (fn) {
        case 'sin': return Math.sin(toRad(x));
        case 'cos': return Math.cos(toRad(x));
        case 'tan': return Math.tan(toRad(x));
        case 'asin': return fromRad(Math.asin(x));
        case 'acos': return fromRad(Math.acos(x));
        case 'atan': return fromRad(Math.atan(x));
        case 'sinh': return Math.sinh(x);
        case 'cosh': return Math.cosh(x);
        case 'tanh': return Math.tanh(x);
        case 'ln': return Math.log(x);
        case 'log': return Math.log10(x);
        case 'sqrt': return Math.sqrt(x);
        case 'abs': return Math.abs(x);
        case 'exp': return Math.exp(x);
        default: return NaN;
      }
    };

    function parseAdd() {
      let v = parseMul();
      while (peek()?.t === 'op' && (peek().v === '+' || peek().v === '-')) {
        const op = next().v;
        const r = parseMul();
        v = op === '+' ? v + r : v - r;
      }
      return v;
    }
    function parseMul() {
      let v = parseUnary();
      while (peek()?.t === 'op' && (peek().v === '*' || peek().v === '/')) {
        const op = next().v;
        const r = parseUnary();
        v = op === '*' ? v * r : v / r;
      }
      return v;
    }
    function parseUnary() {
      if (peek()?.t === 'op' && peek().v === '+') { next(); return parseUnary(); }
      if (peek()?.t === 'op' && peek().v === '-') { next(); return -parseUnary(); }
      return parsePow();
    }
    function parsePow() {
      let v = parsePost();
      if (peek()?.t === 'op' && peek().v === '^') {
        next();
        const r = parseUnary();
        v = Math.pow(v, r);
      }
      return v;
    }
    function parsePost() {
      let v = parsePrimary();
      while (peek()?.t === 'op' && (peek().v === '!' || peek().v === '%')) {
        const op = next().v;
        v = op === '!' ? FACT(v) : v / 100;
      }
      return v;
    }
    function parsePrimary() {
      const tk = peek();
      if (!tk) throw new Error('eof');
      if (tk.t === 'num') { next(); return tk.v; }
      if (tk.t === 'fn') {
        const fn = next().v;
        let arg;
        if (peek()?.t === 'op' && peek().v === '(') {
          next();
          arg = parseAdd();
          if (peek()?.t === 'op' && peek().v === ')') next();
        } else {
          arg = parseUnary();
        }
        return callFn(fn, arg);
      }
      if (tk.t === 'op' && tk.v === '(') {
        next();
        const v = parseAdd();
        if (peek()?.t === 'op' && peek().v === ')') next();
        return v;
      }
      throw new Error('tok');
    }

    try {
      const val = parseAdd();
      if (pos < out.length || !Number.isFinite(val)) return { ok: false };
      // Clean tiny floating-point dust like sin(180°) = 1.22e-16
      const clean = Math.abs(val) < 1e-12 ? 0 : Math.abs(Math.round(val) - val) < 1e-12 && Math.abs(val) < 1e15 ? Math.round(val) : val;
      return { ok: true, val: clean };
    } catch (e) {
      return { ok: false };
    }
  }

  function fmtNum(v) {
    if (v === '' || v == null || !Number.isFinite(v)) return '—';
    if (v === 0) return '0';
    const av = Math.abs(v);
    if (av >= 1e9 || av < 1e-6) return v.toExponential(6).replace(/\.?0+e/, 'e');
    return String(Number(v.toPrecision(10)));
  }

  // ---------- UNIT CONVERTER DEFINITIONS ----------
  const NA = 6.02214076e23;
  const CONV_CATS = {
    length: {
      en: 'Length', km: 'ប្រវែង', def: ['cm', 'm'], presets: ['100 cm → m', '2.5 km → m', '1 in → cm'],
      units: {
        nm: ['nm', 1e-9], 'Å': ['Å', 1e-10], mm: ['mm', 1e-3], cm: ['cm', 1e-2],
        dm: ['dm', 0.1], m: ['m', 1], km: ['km', 1000], in: ['in', 0.0254], ft: ['ft', 0.3048]
      }
    },
    mass: {
      en: 'Mass', km: 'ម៉ាស', def: ['g', 'kg'], presets: ['500 g → kg', '1 t → kg', '1 u → g'],
      units: {
        u: ['u (amu)', 1.6605390666e-27], mg: ['mg', 1e-6], g: ['g', 1e-3],
        kg: ['kg', 1], t: ['t', 1000], oz: ['oz', 0.0283495231], lb: ['lb', 0.45359237]
      }
    },
    vol: {
      en: 'Volume', km: 'មាឌ', def: ['mL', 'L'], presets: ['250 mL → L', '1 m³ → L', '100 cm³ → dm³'],
      units: {
        'µL': ['µL', 1e-6], mL: ['mL (cm³)', 1e-3], L: ['L (dm³)', 1], 'm³': ['m³', 1000], gal: ['gal (US)', 3.785411784]
      }
    },
    temp: {
      en: 'Temperature', km: 'សីតុណ្ហភាព', def: ['°C', 'K'], special: 'temp', presets: ['25 °C → K', '0 °C → K', '100 °C → °F'],
      units: { '°C': ['°C (Celsius)'], K: ['K (Kelvin)'], '°F': ['°F (Fahrenheit)'] }
    },
    press: {
      en: 'Pressure', km: 'សម្ពាធ', def: ['atm', 'kPa'], presets: ['1 atm → kPa', '1 atm → mmHg', '1 bar → Pa'],
      units: {
        Pa: ['Pa', 1], kPa: ['kPa', 1000], MPa: ['MPa', 1e6], bar: ['bar', 1e5],
        atm: ['atm', 101325], mmHg: ['mmHg (torr)', 133.3223874]
      }
    },
    energy: {
      en: 'Energy', km: 'ថាមពល', def: ['kJ', 'J'], presets: ['1 cal → J', '1 eV → J', '1 kWh → kJ'],
      units: {
        J: ['J', 1], kJ: ['kJ', 1000], MJ: ['MJ', 1e6], cal: ['cal', 4.184],
        kcal: ['kcal', 4184], eV: ['eV', 1.602176634e-19], kWh: ['kWh', 3.6e6]
      }
    },
    speed: {
      en: 'Speed', km: 'ល្បឿន', def: ['km/h', 'm/s'], presets: ['72 km/h → m/s', '10 m/s → km/h', '100 cm/s → m/s'],
      units: { 'cm/s': ['cm/s', 0.01], 'm/s': ['m/s', 1], 'km/h': ['km/h', 1 / 3.6], mph: ['mph', 0.44704] }
    },
    time: {
      en: 'Time', km: 'ពេលវេលា', def: ['min', 's'], presets: ['1.5 min → s', '1 h → s', '1 day → min'],
      units: { ms: ['ms', 0.001], s: ['s', 1], min: ['min', 60], h: ['h', 3600], day: ['day', 86400] }
    },
    force: {
      en: 'Force', km: 'កម្លាំង', def: ['N', 'kN'], presets: ['1 kN → N', '1 kgf → N', '100000 dyn → N'],
      units: { dyn: ['dyn', 1e-5], N: ['N', 1], kN: ['kN', 1000], kgf: ['kgf', 9.80665] }
    },
    chem: {
      en: 'Mole & Gas', km: 'ម៉ូល និងឧស្ម័ន', def: ['mol', 'L (STP)'], presets: ['1 mol → L (STP)', '2 mol → particles', '24 L (NTP) → mol'],
      units: {
        mol: ['mol', 1], mmol: ['mmol', 1e-3], particles: ['particles (Nₐ)', 1 / NA],
        'L (STP)': ['L gas (STP 22.4)', 1 / 22.4], 'L (NTP)': ['L gas (NTP 24.0)', 1 / 24.0]
      }
    }
  };
  function convertUnit(catKey, val, from, to) {
    if (!Number.isFinite(val)) return NaN;
    const cat = CONV_CATS[catKey];
    if (!cat) return NaN;
    if (cat.special === 'temp') {
      let c = from === '°C' ? val : from === 'K' ? val - 273.15 : (val - 32) * 5 / 9;
      return to === '°C' ? c : to === 'K' ? c + 273.15 : c * 9 / 5 + 32;
    }
    return val * cat.units[from][1] / cat.units[to][1];
  }

  // ---------- DIALOG STATE ----------
  const TS = {
    tab: 'pt',
    ptQ: '', ptCat: 'all', ptSel: 6, // Carbon by default
    mmIn: 'H2SO4',
    expr: '', deg: true, ans: 0, hist: [],
    cCat: 'length', cFrom: 'cm', cTo: 'm', cVal: '100'
  };
  try {
    const h = JSON.parse(localStorage.getItem('ngs-calc-hist') || '[]');
    if (Array.isArray(h)) TS.hist = h.slice(0, 10);
  } catch (e) {}

  function ensureDialog() {
    let dlg = document.getElementById('tools-dlg');
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'tools-dlg';
    dlg.className = 'tools-dlg';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'tools-dlg-title');
    // MWG fallback for browsers without <dialog closedby> (e.g., Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOut = false;
      const outside = e => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dlg.addEventListener('pointerdown', e => { pressedOut = outside(e); });
      dlg.addEventListener('pointerup', e => { if (pressedOut && outside(e)) dlg.close(); });
    }
    dlg.addEventListener('close', () => { dlg.returnValue = ''; });
    document.body.appendChild(dlg);
    return dlg;
  }

  function renderToolsDialog() {
    const dlg = ensureDialog();
    const en = uiLang() === 'en';
    const tabs = [
      ['pt', en ? 'Periodic Table' : 'តារាងខួប', 'fa-table-cells'],
      ['calc', en ? 'Calculator' : 'ម៉ាស៊ីនគិតលេខ', 'fa-calculator'],
      ['conv', en ? 'Unit Converter' : 'បំប្លែងខ្នាត', 'fa-right-left']
    ];
    dlg.innerHTML = `
      <div class="tools-shell">
        <div class="tools-hd">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-8 h-8 rounded-xl bg-teal-500/15 text-teal-400 border border-teal-400/30 flex items-center justify-center shrink-0"><i class="fa-solid fa-toolbox text-sm"></i></span>
            <div class="min-w-0">
              <h1 id="tools-dlg-title" class="font-extrabold text-sm leading-tight truncate">${en ? 'Quick Study Tools' : 'ឧបករណ៍សិក្សារហ័ស'}</h1>
              <p class="text-[11px] text-slate-400 truncate">${en ? 'Works offline · Chemistry, Physics & Math' : 'ប្រើបានគ្មានអ៊ីនធឺណិត · គីមី រូបវិទ្យា គណិត'}</p>
            </div>
          </div>
          <form method="dialog"><button type="submit" class="ib" aria-label="${en ? 'Close' : 'បិទ'}"><i class="fa-solid fa-xmark"></i></button></form>
        </div>

        <div class="tools-tabs" role="tablist" aria-label="${en ? 'Study tools' : 'ឧបករណ៍សិក្សា'}">
          ${tabs.map(([k, lbl, ic]) => `<button type="button" role="tab" id="ttab-${k}" data-ttab="${k}" aria-selected="${TS.tab === k}" aria-controls="tpanel-${k}" tabindex="${TS.tab === k ? 0 : -1}" class="tools-tab${TS.tab === k ? ' on' : ''}"><i class="fa-solid ${ic} text-xs"></i><span>${lbl}</span></button>`).join('')}
        </div>

        <div class="tools-body">
          <div id="tpanel-pt" role="tabpanel" aria-labelledby="ttab-pt" ${TS.tab === 'pt' ? '' : 'hidden'}>${renderPT(en)}</div>
          <div id="tpanel-calc" role="tabpanel" aria-labelledby="ttab-calc" ${TS.tab === 'calc' ? '' : 'hidden'}>${renderCalc(en)}</div>
          <div id="tpanel-conv" role="tabpanel" aria-labelledby="ttab-conv" ${TS.tab === 'conv' ? '' : 'hidden'}>${renderConv(en)}</div>
        </div>
      </div>`;
    wireToolsEvents(dlg);
  }

  function renderPT(en) {
    const q = TS.ptQ.trim().toLowerCase();
    const matches = el => {
      if (TS.ptCat !== 'all' && el[6] !== TS.ptCat) return false;
      if (!q) return true;
      return String(el[0]) === q || el[1].toLowerCase().includes(q) || el[2].toLowerCase().includes(q) || (el[8] && el[8].includes(q));
    };
    const sel = PTABLE.find(e => e[0] === TS.ptSel) || PTABLE[5];
    const [z, sym, name, mass, , , cat, st, kh] = sel;
    const cm = CAT_META[cat] || ['#94a3b8', cat, cat];
    const sh = electronShells(z);
    const mm = calcMolarMass(TS.mmIn);
    const mmOut = !TS.mmIn.trim() ? '' : mm?.error
      ? `<span class="text-red-400">${en ? 'Invalid:' : 'មិនត្រឹមត្រូវ៖'} ${esc(mm.error)}</span>`
      : `<b class="text-teal-300 tabular-nums">${fmtNum(Number(mm.total.toFixed(3)))} g/mol</b> <span class="text-slate-400">(${mm.items.map(it => `${it.sym}×${it.n}`).join(' + ')})</span>`;

    const gridCells = [];
    for (const el of PTABLE) {
      const [ez, esym, ename, emass, col, row, ecat] = el;
      const ecm = CAT_META[ecat][0];
      const on = ez === z;
      const hit = matches(el);
      gridCells.push(`<button type="button" data-el="${ez}" class="pt-cell${on ? ' sel' : ''}${hit ? '' : ' dim'}" style="grid-column:${col};grid-row:${row};--ec:${ecm}" title="${ez} ${ename} (${emass})" aria-label="${ename}, atomic number ${ez}, mass ${emass}">
        <span class="pt-z">${ez}</span>
        <span class="pt-s">${esym}</span>
        <span class="pt-m">${emass >= 100 ? Math.round(emass) : Number(emass.toFixed(1))}</span>
      </button>`);
    }

    return `<div class="space-y-3">
      <div class="flex flex-wrap gap-2 items-center">
        <div class="relative flex-1 min-w-[160px]">
          <i class="fa-solid fa-magnifying-glass text-xs text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
          <input id="pt-q" type="search" class="inp pl-8 py-2 text-xs" value="${esc(TS.ptQ)}" placeholder="${en ? 'Search symbol, name, Z (e.g. Fe, 79)…' : 'ស្វែងរកនិមិត្តសញ្ញា ឈ្មោះ ឬ Z (ឧ. Fe, 79)…'}">
        </div>
        <select id="pt-cat" class="inp py-2 text-xs w-auto max-w-[190px]" aria-label="${en ? 'Filter by category' : 'ច្រោះតាមប្រភេទ'}">
          <option value="all"${TS.ptCat === 'all' ? ' selected' : ''}>${en ? 'All categories' : 'គ្រប់ប្រភេទ'}</option>
          ${Object.entries(CAT_META).map(([k, v]) => `<option value="${k}"${TS.ptCat === k ? ' selected' : ''}>${en ? v[1] : v[2]}</option>`).join('')}
        </select>
      </div>

      <div id="pt-detail" class="glass-soft p-3 flex flex-wrap items-center gap-3" style="border-left:4px solid ${cm[0]}">
        <div class="w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0 border" style="background:${cm[0]}20;border-color:${cm[0]}55">
          <span class="text-[10px] font-bold text-slate-400 leading-none">${z}</span>
          <span class="text-xl font-extrabold leading-tight" style="color:${cm[0]}">${sym}</span>
          <span class="text-[10px] text-slate-400 leading-none tabular-nums">${mass}</span>
        </div>
        <div class="min-w-0 flex-1 space-y-0.5">
          <div class="flex flex-wrap items-baseline gap-x-2">
            <b class="text-sm font-extrabold">${esc(en ? name : (kh ? `${kh} (${name})` : name))}</b>
            <span class="text-[11px] font-semibold" style="color:${cm[0]}">${en ? cm[1] : cm[2]}</span>
          </div>
          <p class="text-xs text-slate-400 tabular-nums">${en ? 'Atomic mass' : 'ម៉ាសអាតូម'}: <b class="text-slate-200">${mass} g/mol</b> · ${en ? 'State' : 'ស្ថានភាព'}: <b>${en ? STATE_META[st][0] : STATE_META[st][1]}</b></p>
          <p class="text-[11.5px] text-slate-400 tabular-nums">${en ? 'Shells' : 'ស្រទាប់អេឡិចត្រុង'}: <span class="font-mono text-slate-300">${sh.join(', ')}</span></p>
        </div>
        <button type="button" data-copy-val="${mass}" class="chip text-xs shrink-0"><i class="fa-solid fa-copy mr-1"></i>${mass}</button>
      </div>

      <div class="pt-wrap">
        <div class="pt-grid">
          <div class="pt-gap" style="grid-column:3;grid-row:6">57–71</div>
          <div class="pt-gap" style="grid-column:3;grid-row:7">89–103</div>
          <div class="pt-spacer" style="grid-column:1/19;grid-row:8"></div>
          ${gridCells.join('')}
        </div>
      </div>

      <div class="glass-soft p-3 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold flex items-center gap-1.5"><i class="fa-solid fa-flask text-emerald-400"></i>${en ? 'Molar Mass Calculator' : 'គណនាម៉ាសម៉ូល (Molar Mass)'}</span>
          <div class="flex gap-1 flex-wrap justify-end">
            ${['H2SO4', 'Ca(OH)2', 'NaCl', 'CuSO4·5H2O'].map(f => `<button type="button" data-mm-pre="${f}" class="text-[10.5px] px-1.5 py-0.5 rounded bg-slate-700/40 hover:bg-teal-500/20 text-slate-300 font-mono">${f}</button>`).join('')}
          </div>
        </div>
        <div class="flex gap-2">
          <input id="pt-mm" type="text" class="inp py-2 text-xs font-mono flex-1" value="${esc(TS.mmIn)}" placeholder="e.g. H2SO4, Ca(OH)2, CuSO4·5H2O">
          <button type="button" id="pt-mm-copy" class="btn btn-sec text-xs px-3 shrink-0" title="${en ? 'Copy molar mass' : 'ចម្លងម៉ាសម៉ូល'}" aria-label="${en ? 'Copy molar mass' : 'ចម្លងម៉ាសម៉ូល'}"><i class="fa-solid fa-copy"></i></button>
        </div>
        <p id="pt-mm-out" class="text-xs min-h-[1.2rem]">${mmOut}</p>
      </div>
    </div>`;
  }

  function renderCalc(en) {
    const res = evalExpr(TS.expr, TS.deg, TS.ans);
    const preview = res.empty ? '' : res.ok ? `= ${fmtNum(res.val)}` : '…';
    const keys = [
      ['sin(', 'sin', 'fn'], ['cos(', 'cos', 'fn'], ['tan(', 'tan', 'fn'], ['deg', TS.deg ? 'DEG' : 'RAD', 'mode'], ['C', 'C', 'clr'],
      ['asin(', 'sin⁻¹', 'fn'], ['acos(', 'cos⁻¹', 'fn'], ['atan(', 'tan⁻¹', 'fn'], ['ln(', 'ln', 'fn'], ['DEL', '⌫', 'clr'],
      ['log(', 'log', 'fn'], ['sqrt(', '√', 'fn'], ['^2', 'x²', 'fn'], ['^', 'xʸ', 'fn'], ['!', 'n!', 'fn'],
      ['(', '(', 'fn'], [')', ')', 'fn'], ['π', 'π', 'fn'], ['e', 'e', 'fn'], ['%', '%', 'fn'],
      ['7', '7', 'num'], ['8', '8', 'num'], ['9', '9', 'num'], ['÷', '÷', 'op'], ['Ans', 'Ans', 'fn'],
      ['4', '4', 'num'], ['5', '5', 'num'], ['6', '6', 'num'], ['×', '×', 'op'], ['E', '×10ˣ', 'fn'],
      ['1', '1', 'num'], ['2', '2', 'num'], ['3', '3', 'num'], ['−', '−', 'op'], ['=', '=', 'eq'],
      ['0', '0', 'num'], ['.', '.', 'num'], ['00', '00', 'num'], ['+', '+', 'op']
    ];
    return `<div class="space-y-3 max-w-md mx-auto">
      <div class="calc-disp">
        <div class="flex items-center justify-between text-[11px] text-slate-400">
          <span id="calc-mode-lbl" class="font-bold text-teal-400">${TS.deg ? 'DEG' : 'RAD'}</span>
          <span class="tabular-nums">Ans = ${fmtNum(TS.ans)}</span>
        </div>
        <input id="calc-in" type="text" inputmode="text" autocomplete="off" spellcheck="false" class="calc-expr" value="${esc(TS.expr)}" placeholder="0" aria-label="${en ? 'Calculator expression' : 'កន្សោមគណនា'}">
        <div id="calc-prev" class="calc-prev tabular-nums">${esc(preview)}</div>
      </div>

      <div class="calc-grid">
        ${keys.map(([v, lbl, cls]) => `<button type="button" data-ck="${v}" class="ck ck-${cls}${v === '=' ? ' ck-eq-tall' : ''}">${lbl}</button>`).join('')}
      </div>

      ${TS.hist.length ? `<div class="space-y-1.5 pt-1">
        <div class="flex items-center justify-between text-[11px] text-slate-400">
          <span class="font-semibold">${en ? 'Recent calculations' : 'ប្រវត្តិគណនាថ្មីៗ'}</span>
          <button type="button" id="calc-hclr" class="hover:text-red-400">${en ? 'Clear' : 'លុប'}</button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${TS.hist.map(h => `<button type="button" data-ch="${esc(h.r)}" class="text-[11px] px-2 py-1 rounded-lg glass-soft hover:border-teal-400/50 tabular-nums"><span class="text-slate-400">${esc(h.e)}</span> = <b class="text-teal-300">${esc(h.r)}</b></button>`).join('')}
        </div>
      </div>` : ''}
    </div>`;
  }

  function renderConv(en) {
    const cat = CONV_CATS[TS.cCat] || CONV_CATS.length;
    const uKeys = Object.keys(cat.units);
    if (!uKeys.includes(TS.cFrom)) TS.cFrom = cat.def[0];
    if (!uKeys.includes(TS.cTo)) TS.cTo = cat.def[1];
    const num = parseFloat(TS.cVal);
    const outVal = Number.isFinite(num) ? convertUnit(TS.cCat, num, TS.cFrom, TS.cTo) : NaN;
    const outStr = fmtNum(outVal);
    return `<div class="space-y-3.5 max-w-lg mx-auto">
      <div class="flex flex-wrap gap-1.5">
        ${Object.entries(CONV_CATS).map(([k, v]) => `<button type="button" data-ccat="${k}" class="seg text-xs${TS.cCat === k ? ' on' : ''}">${en ? v.en : v.km}</button>`).join('')}
      </div>

      <div class="glass-soft p-3.5 space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-end">
          <label class="block space-y-1">
            <span class="text-[11px] font-semibold text-slate-400">${en ? 'From' : 'ពី'}</span>
            <select id="cv-from" class="inp py-2 text-xs">
              ${uKeys.map(u => `<option value="${esc(u)}"${TS.cFrom === u ? ' selected' : ''}>${esc(cat.units[u][0])}</option>`).join('')}
            </select>
            <input id="cv-val" type="number" step="any" class="inp py-2.5 text-base font-bold tabular-nums" value="${esc(TS.cVal)}" placeholder="0">
          </label>
          <button type="button" id="cv-swap" class="ib mx-auto sm:mb-1.5" title="${en ? 'Swap units' : 'ប្តូរខ្នាត'}" aria-label="${en ? 'Swap units' : 'ប្តូរខ្នាត'}"><i class="fa-solid fa-right-left"></i></button>
          <label class="block space-y-1">
            <span class="text-[11px] font-semibold text-slate-400">${en ? 'To' : 'ទៅ'}</span>
            <select id="cv-to" class="inp py-2 text-xs">
              ${uKeys.map(u => `<option value="${esc(u)}"${TS.cTo === u ? ' selected' : ''}>${esc(cat.units[u][0])}</option>`).join('')}
            </select>
            <div class="inp py-2.5 text-base font-extrabold text-teal-300 tabular-nums flex items-center justify-between gap-2">
              <span id="cv-out" class="truncate">${esc(outStr)}</span>
              <button type="button" id="cv-copy" class="text-slate-400 hover:text-teal-300 shrink-0" title="${en ? 'Copy result' : 'ចម្លងលទ្ធផល'}" aria-label="${en ? 'Copy result' : 'ចម្លងលទ្ធផល'}"><i class="fa-solid fa-copy text-xs"></i></button>
            </div>
          </label>
        </div>

        ${cat.presets?.length ? `<div class="flex flex-wrap gap-1.5 pt-1">
          ${cat.presets.map(p => `<button type="button" data-cpre="${esc(p)}" class="text-[11px] px-2 py-1 rounded-full bg-slate-700/35 hover:bg-teal-500/20 text-slate-300">${esc(p)}</button>`).join('')}
        </div>` : ''}
      </div>
    </div>`;
  }

  function updateConvOut() {
    const out = document.getElementById('cv-out');
    if (!out) return;
    const num = parseFloat(TS.cVal);
    out.textContent = Number.isFinite(num) ? fmtNum(convertUnit(TS.cCat, num, TS.cFrom, TS.cTo)) : '—';
  }
  function updateCalcPrev() {
    const pv = document.getElementById('calc-prev');
    if (!pv) return;
    const res = evalExpr(TS.expr, TS.deg, TS.ans);
    pv.textContent = res.empty ? '' : res.ok ? `= ${fmtNum(res.val)}` : '…';
  }
  function copyText(txt) {
    const en = uiLang() === 'en';
    if (!txt || txt === '—') return;
    navigator.clipboard?.writeText(String(txt)).then(() => toast(en ? 'Copied ✓' : 'បានចម្លង ✓')).catch(() => {});
  }
  function commitCalc() {
    const res = evalExpr(TS.expr, TS.deg, TS.ans);
    if (!res.ok || res.empty) {
      const pv = document.getElementById('calc-prev');
      if (pv && !res.empty) pv.textContent = uiLang() === 'en' ? 'Error' : 'កំហុស';
      return;
    }
    const r = fmtNum(res.val);
    TS.hist = [{ e: TS.expr, r }, ...TS.hist.filter(h => h.e !== TS.expr)].slice(0, 10);
    try { localStorage.setItem('ngs-calc-hist', JSON.stringify(TS.hist)); } catch (e) {}
    TS.ans = res.val;
    TS.expr = r;
    renderToolsDialog();
    document.getElementById('calc-in')?.focus();
  }

  function switchToolsTab(k, focusTab = false) {
    TS.tab = k;
    renderToolsDialog();
    const tb = document.getElementById('ttab-' + k);
    tb?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focusTab) tb?.focus();
    else if (k === 'calc') document.getElementById('calc-in')?.focus();
    else if (k === 'conv') document.getElementById('cv-val')?.focus();
  }

  function wireToolsEvents(dlg) {
    const en = uiLang() === 'en';
    const tabBtns = [...dlg.querySelectorAll('[data-ttab]')];
    const tablist = dlg.querySelector('[role="tablist"]');
    tabBtns.forEach(b => b.onclick = () => switchToolsTab(b.dataset.ttab));
    if (tablist) {
      tablist.onkeydown = e => {
        const idx = tabBtns.indexOf(document.activeElement);
        if (idx < 0) return;
        let next = -1;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabBtns.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabBtns.length) % tabBtns.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabBtns.length - 1;
        if (next >= 0) {
          e.preventDefault();
          switchToolsTab(tabBtns[next].dataset.ttab, true);
        }
      };
    }

    // Periodic Table events
    const ptQ = dlg.querySelector('#pt-q');
    if (ptQ) {
      ptQ.oninput = () => {
        TS.ptQ = ptQ.value;
        const q = TS.ptQ.trim().toLowerCase();
        dlg.querySelectorAll('.pt-cell').forEach(c => {
          const el = PTABLE.find(x => x[0] === Number(c.dataset.el));
          const catOk = TS.ptCat === 'all' || el[6] === TS.ptCat;
          const qOk = !q || String(el[0]) === q || el[1].toLowerCase().includes(q) || el[2].toLowerCase().includes(q) || (el[8] && el[8].includes(q));
          c.classList.toggle('dim', !(catOk && qOk));
        });
      };
    }
    const ptCat = dlg.querySelector('#pt-cat');
    if (ptCat) ptCat.onchange = () => { TS.ptCat = ptCat.value; renderToolsDialog(); };
    dlg.querySelectorAll('[data-el]').forEach(b => b.onclick = () => {
      TS.ptSel = Number(b.dataset.el);
      renderToolsDialog();
    });
    dlg.querySelectorAll('[data-copy-val]').forEach(b => b.onclick = () => copyText(b.dataset.copyVal));
    const mmIn = dlg.querySelector('#pt-mm');
    const mmOut = dlg.querySelector('#pt-mm-out');
    const updMM = () => {
      if (!mmIn || !mmOut) return;
      TS.mmIn = mmIn.value;
      const mm = calcMolarMass(TS.mmIn);
      mmOut.innerHTML = !TS.mmIn.trim() ? '' : mm?.error
        ? `<span class="text-red-400">${en ? 'Invalid:' : 'មិនត្រឹមត្រូវ៖'} ${esc(mm.error)}</span>`
        : `<b class="text-teal-300 tabular-nums">${fmtNum(Number(mm.total.toFixed(3)))} g/mol</b> <span class="text-slate-400">(${mm.items.map(it => `${it.sym}×${it.n}`).join(' + ')})</span>`;
    };
    if (mmIn) mmIn.oninput = updMM;
    dlg.querySelectorAll('[data-mm-pre]').forEach(b => b.onclick = () => {
      if (mmIn) { mmIn.value = b.dataset.mmPre; updMM(); }
    });
    const mmCopy = dlg.querySelector('#pt-mm-copy');
    if (mmCopy) mmCopy.onclick = () => {
      const mm = calcMolarMass(TS.mmIn);
      if (mm && !mm.error) copyText(fmtNum(Number(mm.total.toFixed(3))));
    };

    // Calculator events
    const cIn = dlg.querySelector('#calc-in');
    if (cIn) {
      cIn.oninput = () => { TS.expr = cIn.value; updateCalcPrev(); };
      cIn.onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); commitCalc(); }
      };
    }
    dlg.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => {
      const k = b.dataset.ck;
      if (k === 'C') { TS.expr = ''; if (cIn) cIn.value = ''; updateCalcPrev(); return; }
      if (k === 'DEL') { TS.expr = TS.expr.slice(0, -1); if (cIn) cIn.value = TS.expr; updateCalcPrev(); return; }
      if (k === 'deg') {
        TS.deg = !TS.deg;
        b.textContent = TS.deg ? 'DEG' : 'RAD';
        const ml = dlg.querySelector('#calc-mode-lbl');
        if (ml) ml.textContent = TS.deg ? 'DEG' : 'RAD';
        updateCalcPrev();
        return;
      }
      if (k === '=') { commitCalc(); return; }
      TS.expr += k;
      if (cIn) { cIn.value = TS.expr; }
      updateCalcPrev();
    });
    dlg.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
      TS.expr = b.dataset.ch;
      if (cIn) cIn.value = TS.expr;
      updateCalcPrev();
    });
    const hClr = dlg.querySelector('#calc-hclr');
    if (hClr) hClr.onclick = () => {
      TS.hist = [];
      try { localStorage.removeItem('ngs-calc-hist'); } catch (e) {}
      renderToolsDialog();
    };

    // Unit Converter events
    dlg.querySelectorAll('[data-ccat]').forEach(b => b.onclick = () => {
      TS.cCat = b.dataset.ccat;
      const d = CONV_CATS[TS.cCat].def;
      TS.cFrom = d[0]; TS.cTo = d[1];
      renderToolsDialog();
    });
    const cFrom = dlg.querySelector('#cv-from'), cTo = dlg.querySelector('#cv-to'), cVal = dlg.querySelector('#cv-val');
    if (cFrom) cFrom.onchange = () => { TS.cFrom = cFrom.value; updateConvOut(); };
    if (cTo) cTo.onchange = () => { TS.cTo = cTo.value; updateConvOut(); };
    if (cVal) cVal.oninput = () => { TS.cVal = cVal.value; updateConvOut(); };
    const swap = dlg.querySelector('#cv-swap');
    if (swap) swap.onclick = () => {
      const t = TS.cFrom; TS.cFrom = TS.cTo; TS.cTo = t;
      renderToolsDialog();
    };
    const cvCopy = dlg.querySelector('#cv-copy');
    if (cvCopy) cvCopy.onclick = () => copyText(dlg.querySelector('#cv-out')?.textContent);
    dlg.querySelectorAll('[data-cpre]').forEach(b => b.onclick = () => {
      const m = /^([\d.]+)\s+(.+?)\s+→\s+(.+)$/.exec(b.dataset.cpre);
      if (!m) return;
      TS.cVal = m[1]; TS.cFrom = m[2]; TS.cTo = m[3];
      renderToolsDialog();
    });
  }

  window.openStudyTools = (tabKey = 'pt') => {
    if (tabKey && ['pt', 'calc', 'conv'].includes(tabKey)) TS.tab = tabKey;
    const dlg = ensureDialog();
    renderToolsDialog();
    if (!dlg.open) dlg.showModal();
  };
  A.tools = v => window.openStudyTools(v || TS.tab || 'pt');

  // Compact Dashboard Quick Tools strip
  window.toolsQuickCard = () => {
    const en = uiLang() === 'en';
    const item = (k, ic, col, title, sub) => `<button type="button" data-a="tools" data-v="${k}" class="glass-soft p-2.5 sm:p-3 flex items-center gap-2.5 text-left hover:border-teal-400/45 transition min-w-0">
      <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${col}1f;color:${col};border:1px solid ${col}35"><i class="fa-solid ${ic} text-xs"></i></span>
      <span class="min-w-0"><b class="block text-xs font-bold truncate">${title}</b><span class="block text-[10.5px] text-slate-400 truncate">${sub}</span></span>
    </button>`;
    return `<div class="grid grid-cols-3 gap-2 sm:gap-2.5">
      ${item('pt', 'fa-table-cells', '#10b981', en ? 'Periodic Table' : 'តារាងខួប', en ? '118 + Molar' : '118 + ម៉ាសម៉ូល')}
      ${item('calc', 'fa-calculator', '#3b82f6', en ? 'Calculator' : 'ម៉ាស៊ីនគិតលេខ', en ? 'DEG/RAD · Sci' : 'DEG/RAD · វិទ្យាសាស្ត្រ')}
      ${item('conv', 'fa-right-left', '#f59e0b', en ? 'Converter' : 'បំប្លែងខ្នាត', en ? 'SI · mol · atm' : 'SI · mol · atm')}
    </div>`;
  };

  // ---------- FULL BACKUP & MONTHLY REMINDER ----------
  const MONTH_MS = 30 * 864e5;
  const bkTsKey = () => 'ngs-last-backup:' + (U?.uid || 'x');
  const bkFirstKey = () => 'ngs-backup-first:' + (U?.uid || 'x');
  const bkSnoozeKey = () => 'ngs-backup-snooze:' + (U?.uid || 'x');

  function getLastBackupTs() {
    let loc = 0;
    try { loc = Number(localStorage.getItem(bkTsKey()) || 0); } catch (e) {}
    const prof = Number(ME?.profile?.lastBackup || 0);
    return Math.max(loc, prof) || 0;
  }
  function hasStudyData() {
    return S.some(s => {
      const d = sd(s[0]);
      return (d.nl?.length || 0) + (d.cards?.length || 0) + (d.mist?.length || 0) +
             (d.hw?.length || 0) + (d.forms?.length || 0) + (d.scores?.length || 0) > 0 ||
             Object.keys(d.log || {}).length >= 2;
    });
  }
  function backupAgeDays() {
    const last = getLastBackupTs();
    if (!last) return null;
    return Math.floor((Date.now() - last) / 864e5);
  }
  function needsBackupReminder() {
    if (!U || !hasStudyData()) return false;
    let snooze = 0;
    try { snooze = Number(localStorage.getItem(bkSnoozeKey()) || 0); } catch (e) {}
    if (snooze > Date.now()) return false;
    const last = getLastBackupTs();
    if (last) return Date.now() - last >= MONTH_MS;
    // Never backed up: record first time we saw study data and remind after 30 days
    let first = 0;
    try {
      first = Number(localStorage.getItem(bkFirstKey()) || 0);
      if (!first) { first = Date.now(); localStorage.setItem(bkFirstKey(), String(first)); }
    } catch (e) {}
    return first > 0 && Date.now() - first >= MONTH_MS;
  }

  window.recordBackupDone = async () => {
    const now = Date.now();
    try {
      localStorage.setItem(bkTsKey(), String(now));
      localStorage.removeItem(bkSnoozeKey());
    } catch (e) {}
    if (ME) {
      ME.profile = { ...(ME.profile || {}), lastBackup: now };
      if (U?.uid && typeof db !== 'undefined') {
        setDoc(doc(db, 'users', U.uid), { profile: { ...ME.profile } }, { merge: true }).catch(() => {});
      }
    }
  };

  window.collectFullBackup = () => {
    // Collect practice progress & UI prefs from localStorage — NEVER export API keys (myk:*)!
    const practiceProgress = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.startsWith('ngs_gscores:') || k.startsWith('ngs_pr_') || k.startsWith('gqlock:') || k.startsWith('ws:')) {
          practiceProgress[k] = localStorage.getItem(k);
        }
      }
    } catch (e) {}
    let studyRules = [];
    try { studyRules = JSON.parse(localStorage.getItem('myrids:' + (U?.uid || 'x')) || '[]'); } catch (e) {}
    const prefs = {};
    try {
      for (const pk of ['ngs-theme', 'ngslang', 'ngs-sfx']) {
        const v = localStorage.getItem(pk);
        if (v != null) prefs[pk] = v;
      }
    } catch (e) {}
    const profCopy = { ...(ME?.profile || {}) };
    delete profCopy.avatar;
    return {
      version: 2,
      app: 'NGS-HUB',
      exported: new Date().toISOString(),
      profile: profCopy,
      subjects: D,
      studyRules: Array.isArray(studyRules) ? studyRules : [],
      practiceProgress,
      prefs
    };
  };

  window.backupBanner = () => {
    if (!needsBackupReminder()) return '';
    const en = uiLang() === 'en';
    const days = backupAgeDays();
    const msg = days == null
      ? (en ? 'It has been 30+ days without a backup. Save a copy of all your notes, flashcards, mistakes, and scores.' : 'មានទិន្នន័យលើស ៣០ ថ្ងៃហើយមិនទាន់បានបម្រុងទុក! រក្សាទុកកំណត់ត្រា ប័ណ្ណ កំហុស និងពិន្ទុរបស់អ្នក។')
      : (en ? `Last backup was ${days} days ago. Save a fresh full backup so you never lose your study data.` : `បានបម្រុងទុកចុងក្រោយ ${days} ថ្ងៃមុន — សូមបម្រុងទុកម្តងទៀតដើម្បីការពារទិន្នន័យសិក្សារបស់អ្នក។`);
    return `<div id="bk-rem" role="status" class="rounded-2xl p-3.5 border border-sky-400/40 bg-sky-500/10 flex flex-wrap items-center gap-3">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-bold text-sky-300"><i class="fa-solid fa-cloud-arrow-down mr-1.5"></i>${en ? 'Monthly Backup Reminder' : 'រំលឹកបម្រុងទុកប្រចាំខែ'}</p>
        <p class="text-[11.5px] text-slate-300 mt-0.5 leading-relaxed">${msg}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" data-a="bksnooze" class="chip text-[11px]">${en ? 'Later' : 'ពេលក្រោយ'}</button>
        <button type="button" data-a="export" class="btn text-xs py-1.5 px-3 min-h-[34px]"><i class="fa-solid fa-download"></i>${en ? 'Backup now' : 'បម្រុងទុកឥឡូវ'}</button>
      </div>
    </div>`;
  };

  window.ngsBackupCard = () => {
    const en = uiLang() === 'en';
    const last = getLastBackupTs();
    const days = backupAgeDays();
    let statusBadge;
    if (!last) statusBadge = `<span class="text-[11px] font-semibold text-amber-300">${en ? 'Never backed up' : 'មិនទាន់បានបម្រុងទុក'}</span>`;
    else if (days >= 30) statusBadge = `<span class="text-[11px] font-semibold text-amber-300">${en ? `Overdue · ${days}d ago` : `លើសកំណត់ · ${days} ថ្ងៃមុន`}</span>`;
    else statusBadge = `<span class="text-[11px] font-semibold text-emerald-300">✅ ${days === 0 ? (en ? 'Today' : 'ថ្ងៃនេះ') : (en ? `${days}d ago` : `${days} ថ្ងៃមុន`)}</span>`;
    const dateStr = last ? new Date(last).toLocaleDateString(en ? 'en-CA' : 'en-CA') : '—';
    return `<div class="glass p-4 space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-bold text-sm flex items-center gap-1.5"><i class="fa-solid fa-shield-halved text-sky-400"></i>${en ? 'Full Backup & Restore' : 'បម្រុងទុក និងស្តារទិន្នន័យ'}</h3>
        ${statusBadge}
      </div>
      <p class="text-[11.5px] text-slate-400 leading-relaxed">${en
        ? `Includes notes, flashcards, mistakes, formulas, homework, scores, study logs, practice progress & preferences. API keys are excluded for safety. Last: ${dateStr}`
        : `រួមបញ្ចូល កំណត់ត្រា ប័ណ្ណ កំហុស រូបមន្ត កិច្ចការ ពិន្ទុ ម៉ោងសិក្សា វឌ្ឍនភាពហ្វឹកហាត់ និងការកំណត់។ API key មិនត្រូវបានរួមបញ្ចូលដើម្បីសុវត្ថិភាព។ ចុងក្រោយ៖ ${dateStr}`}</p>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" data-a="export" class="btn text-xs"><i class="fa-solid fa-download"></i>${en ? 'Full Backup' : 'បម្រុងទុកទាំងអស់'}</button>
        <button type="button" data-a="import" class="btn btn-sec text-xs"><i class="fa-solid fa-upload"></i>${en ? 'Restore File' : 'ស្តារពីឯកសារ'}</button>
      </div>
      <input id="bk-in" type="file" accept=".json,application/json" class="hide">
    </div>`;
  };

  A.bksnooze = () => {
    try { localStorage.setItem(bkSnoozeKey(), String(Date.now() + 7 * 864e5)); } catch (e) {}
    document.getElementById('bk-rem')?.remove();
    toast(uiLang() === 'en' ? 'Backup reminder snoozed for 7 days' : 'នឹងរំលឹកបម្រុងទុកម្តងទៀតក្នុង ៧ ថ្ងៃ');
  };
})();
