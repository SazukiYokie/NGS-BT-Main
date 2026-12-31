/* Study Music — Persistent Ambient Focus Audio Engine + Spotify/YouTube Embeds */
(function (ROOT) {
  'use strict';

  const STORAGE_KEY = 'ngs-music-v1';
  const PRESET_MINS = [15, 25, 45, 60];
  const VALID_EMBED_RE = /^https:\/\/(open\.spotify\.com\/embed\/|www\.youtube-nocookie\.com\/embed\/)/;
  const YT_HOSTS = new Set([
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'music.youtube.com',
    'youtu.be'
  ]);
  const YT_VID_RE = /^[A-Za-z0-9_-]{11}$/;
  const YT_LIST_RE = /^[A-Za-z0-9_-]{10,64}$/;
  const SP_PATH_RE = /^\/(?:(?:intl-[a-z]{2,3}(?:-[a-z]{2,4})?\/)?(?:embed\/)?)(playlist|album|track|episode)\/([A-Za-z0-9]{10,40})\/?$/i;

  const TRACKS = [
    {
      id: 'rain',
      icon: 'fa-cloud-rain',
      color: '#38bdf8',
      km: 'ភ្លៀងធ្លាក់ស្រាលៗ',
      en: 'Soft Rain',
      descKm: 'តំណក់ភ្លៀងស្រទន់ ជួយឱ្យស្ងប់ចិត្ត',
      descEn: 'Gentle rainfall for calm focus'
    },
    {
      id: 'brown',
      icon: 'fa-water',
      color: '#f59e0b',
      km: 'សំឡេងស្ងប់ចិត្ត',
      en: 'Warm Brown Noise',
      descKm: 'សំឡេងទាបកក់ក្ដៅ ជួយទប់សំឡេងរំខាន',
      descEn: 'Deep warm tone that masks distractions'
    },
    {
      id: 'cafe',
      icon: 'fa-mug-hot',
      color: '#fb923c',
      km: 'ហាងកាហ្វេស្ងប់ស្ងាត់',
      en: 'Soft Cafe',
      descKm: 'បរិយាកាសកក់ក្ដៅដូចអង្គុយរៀនក្នុងហាងកាហ្វេ',
      descEn: 'Cozy distant cafe ambience'
    },
    {
      id: 'lofi',
      icon: 'fa-headphones',
      color: '#ec4899',
      km: 'ភ្លេង Lo-Fi ស្ងប់អារម្មណ៍',
      en: 'Calm Lo-Fi Chords',
      descKm: 'អង្គភ្លេងទន់ភ្លន់ ជួយរក្សាចង្វាក់សិក្សា',
      descEn: 'Soft electric piano study chords'
    }
  ];

  const LOFI_CHORDS = [
    [196.00, 233.08, 293.66, 349.23, 440.00], // Gm9
    [130.81, 233.08, 293.66, 329.63, 440.00], // C13
    [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
    [146.83, 220.00, 261.63, 329.63, 349.23], // Dm9
    [116.54, 220.00, 293.66, 349.23, 440.00], // Bbmaj7
    [110.00, 196.00, 261.63, 329.63, 392.00], // Am7
    [196.00, 233.08, 293.66, 349.23, 440.00], // Gm9
    [130.81, 233.08, 293.66, 349.23, 392.00]  // C9sus4
  ];

  const getA = () => (typeof A !== 'undefined' && A ? A : (ROOT.A || null));
  const goView = k => {
    try {
      if (typeof go === 'function') return go(k);
      if (typeof ROOT.go === 'function') return ROOT.go(k);
    } catch (e) {}
  };
  const safeEsc = s => (
    typeof esc === 'function'
      ? esc(s)
      : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  );
  const enUI = () => {
    try {
      if (typeof uiLang === 'function') return uiLang() === 'en';
      if (typeof isEN === 'function') return !!isEN();
    } catch (e) {}
    return false;
  };
  const showToast = msg => {
    try {
      if (typeof toast === 'function') toast(msg);
    } catch (e) {}
  };
  const isMusicView = () => {
    try {
      return typeof view !== 'undefined' && view === 'music';
    } catch (e) {
      return false;
    }
  };
  const clamp01 = n => Math.min(1, Math.max(0, Number.isFinite(+n) ? +n : 0));

  function defaultTitleFor(provider, kind) {
    const en = enUI();
    if (provider === 'spotify') {
      const mapEn = { playlist: 'Spotify Playlist', album: 'Spotify Album', track: 'Spotify Track', episode: 'Spotify Episode' };
      const mapKm = { playlist: 'បញ្ជីចម្រៀង Spotify', album: 'អាល់ប៊ុម Spotify', track: 'បទចម្រៀង Spotify', episode: 'ភាគ Spotify' };
      return (en ? mapEn : mapKm)[kind] || 'Spotify';
    }
    const mapEn = { playlist: 'YouTube Playlist', shorts: 'YouTube Shorts', video: 'YouTube Video' };
    const mapKm = { playlist: 'បញ្ជីវីដេអូ YouTube', shorts: 'វីដេអូខ្លី YouTube', video: 'វីដេអូ YouTube' };
    return (en ? mapEn : mapKm)[kind] || 'YouTube';
  }

  // Pure URL parser & strict validator — strictly allows Spotify & YouTube HTTPS URLs
  function parseMusicUrl(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 2048) return null;
    let u;
    try {
      u = new URL(trimmed);
    } catch (e) {
      return null;
    }
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    const host = u.hostname.toLowerCase();

    // 1. Spotify
    if (host === 'open.spotify.com') {
      const m = SP_PATH_RE.exec(u.pathname);
      if (!m) return null;
      const kind = m[1].toLowerCase();
      const id = m[2];
      return {
        provider: 'spotify',
        kind,
        embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`,
        defaultTitle: defaultTitleFor('spotify', kind)
      };
    }

    // 2. YouTube
    if (YT_HOSTS.has(host)) {
      const listRaw = u.searchParams.get('list') || '';
      const listId = YT_LIST_RE.test(listRaw) ? listRaw : '';

      if (host === 'youtu.be') {
        const seg = u.pathname.replace(/^\/+|\/+$/g, '').split('/')[0] || '';
        if (!YT_VID_RE.test(seg)) return null;
        const kind = listId ? 'playlist' : 'video';
        const qs = listId ? `list=${encodeURIComponent(listId)}&rel=0` : 'rel=0';
        return {
          provider: 'youtube',
          kind,
          embedUrl: `https://www.youtube-nocookie.com/embed/${seg}?${qs}`,
          defaultTitle: defaultTitleFor('youtube', kind)
        };
      }

      const path = u.pathname.replace(/\/+$/, '') || '/';
      if (path === '/watch') {
        const vid = u.searchParams.get('v') || '';
        if (!YT_VID_RE.test(vid)) return null;
        const kind = listId ? 'playlist' : 'video';
        const qs = listId ? `list=${encodeURIComponent(listId)}&rel=0` : 'rel=0';
        return {
          provider: 'youtube',
          kind,
          embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?${qs}`,
          defaultTitle: defaultTitleFor('youtube', kind)
        };
      }

      if (path === '/playlist' || path === '/embed/videoseries') {
        if (!listId) return null;
        return {
          provider: 'youtube',
          kind: 'playlist',
          embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}&rel=0`,
          defaultTitle: defaultTitleFor('youtube', 'playlist')
        };
      }

      const pm = /^\/(shorts|live|embed)\/([A-Za-z0-9_-]{11})$/.exec(path);
      if (pm) {
        const segType = pm[1];
        const vid = pm[2];
        const kind = segType === 'shorts' ? 'shorts' : (listId ? 'playlist' : 'video');
        const qs = listId ? `list=${encodeURIComponent(listId)}&rel=0` : 'rel=0';
        return {
          provider: 'youtube',
          kind,
          embedUrl: `https://www.youtube-nocookie.com/embed/${vid}?${qs}`,
          defaultTitle: defaultTitleFor('youtube', kind)
        };
      }
      return null;
    }

    return null;
  }

  // ---------- PERSISTENT STATE (localStorage 'ngs-music-v1') ----------
  function defaultState() {
    return {
      tab: 'focus',
      master: 0.72,
      muted: false,
      timerPreset: 25,
      tracks: {
        rain: { on: false, vol: 0.55 },
        brown: { on: false, vol: 0.50 },
        cafe: { on: false, vol: 0.45 },
        lofi: { on: false, vol: 0.58 }
      },
      links: []
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      if (typeof localStorage === 'undefined') return base;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return base;
      base.tab = d.tab === 'links' ? 'links' : 'focus';
      base.master = clamp01(d.master ?? 0.72);
      base.muted = !!d.muted;
      const tp = Math.round(+d.timerPreset || 25);
      base.timerPreset = tp >= 1 && tp <= 240 ? tp : 25;
      if (d.tracks && typeof d.tracks === 'object') {
        for (const t of TRACKS) {
          const src = d.tracks[t.id];
          if (src && typeof src === 'object') {
            base.tracks[t.id] = {
              on: !!src.on,
              vol: clamp01(src.vol ?? base.tracks[t.id].vol)
            };
          }
        }
      }
      if (Array.isArray(d.links)) {
        base.links = d.links.slice(0, 60).map(item => {
          if (!item || typeof item !== 'object') return null;
          const parsed = parseMusicUrl(String(item.url || ''));
          if (!parsed) return null;
          return {
            id: String(item.id || ('ml_' + Math.random().toString(36).slice(2, 9))),
            url: String(item.url).trim(),
            title: String(item.title || parsed.defaultTitle).trim().slice(0, 120) || parsed.defaultTitle,
            provider: parsed.provider,
            kind: parsed.kind,
            embedUrl: parsed.embedUrl
          };
        }).filter(Boolean);
      }
    } catch (e) {}
    return base;
  }

  const state = loadState();
  // Runtime (non-persisted) playback state
  const rt = {
    playing: false,
    miniHidden: false,
    dockOpen: false,
    activeLink: null,
    currentIframeUrl: '',
    timerEnd: 0,
    timerIv: null,
    fadeTo: null,
    fadingOut: false
  };

  function saveState() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tab: state.tab,
        master: state.master,
        muted: state.muted,
        timerPreset: state.timerPreset,
        tracks: state.tracks,
        links: state.links.map(l => ({
          id: l.id,
          url: l.url,
          title: l.title,
          provider: l.provider,
          kind: l.kind,
          embedUrl: l.embedUrl
        }))
      }));
    } catch (e) {}
  }

  // ---------- PROCEDURAL WEB AUDIO ENGINE (100% independent from SFX) ----------
  let audioCtx = null;
  let masterGain = null;
  let playGen = 0;
  const buffers = {};
  const activeTracks = {};

  function getAudioCtx() {
    const AC = ROOT.AudioContext || ROOT.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(state.muted ? 0 : state.master, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Equal-power crossfaded seamless stereo buffer generator (zero loop clicks)
  function makeCrossfadedBuffer(ctx, durationSec, fadeSec, genChannel) {
    const sr = ctx.sampleRate;
    const len = Math.max(1024, Math.floor(sr * durationSec));
    const fade = Math.min(Math.floor(len / 4), Math.max(256, Math.floor(sr * fadeSec)));
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const raw = new Float32Array(len + fade);
      genChannel(raw, sr, ch);
      const out = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        if (i < fade) {
          const t = i / fade;
          const gIn = Math.sin(t * Math.PI * 0.5);
          const gOut = Math.cos(t * Math.PI * 0.5);
          out[i] = raw[i] * gIn + raw[len + i] * gOut;
        } else {
          out[i] = raw[i];
        }
      }
    }
    return buf;
  }

  // Paul Kellet pink noise generator
  function fillPink(arr) {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < arr.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      const val = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
      b6 = w * 0.115926;
      arr[i] = val * 0.045;
    }
  }

  // Smooth leaky integrated brown noise
  function fillBrown(arr) {
    let last = 0;
    for (let i = 0; i < arr.length; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      arr[i] = last * 2.2;
    }
  }

  function getPinkBuffer(ctx) {
    if (!buffers.pink) buffers.pink = makeCrossfadedBuffer(ctx, 6.2, 0.35, fillPink);
    return buffers.pink;
  }

  function getBrownBuffer(ctx) {
    if (!buffers.brown) buffers.brown = makeCrossfadedBuffer(ctx, 6.4, 0.38, fillBrown);
    return buffers.brown;
  }

  function applyMasterGain(immediate) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const eff = state.muted ? 0 : (rt.playing ? state.master : 0);
    masterGain.gain.cancelScheduledValues(now);
    if (immediate) {
      masterGain.gain.setValueAtTime(eff, now);
    } else {
      masterGain.gain.setTargetAtTime(eff, now, 0.045);
    }
  }

  function startTrackNode(id) {
    if (activeTracks[id]) return;
    const ctx = getAudioCtx();
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const vol = clamp01(state.tracks[id]?.vol ?? 0.5);

    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.gain.setTargetAtTime(Math.max(0.0001, vol), now, 0.14);
    trackGain.connect(masterGain);

    const cleanups = [];
    const addStop = fn => cleanups.push(fn);

    if (id === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = getPinkBuffer(ctx);
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 260;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2500;
      lp.Q.value = 0.65;

      // Droplet shimmer bandpass with subtle LFO modulation
      const dropBp = ctx.createBiquadFilter();
      dropBp.type = 'bandpass';
      dropBp.frequency.value = 1350;
      dropBp.Q.value = 1.3;

      const dropGain = ctx.createGain();
      dropGain.gain.value = 0.36;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.15;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.14;
      lfo.connect(lfoDepth);
      lfoDepth.connect(dropGain.gain);

      // Gentle breathing swell
      const breathGain = ctx.createGain();
      breathGain.gain.value = 0.92;
      const swell = ctx.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 0.08;
      const swellDepth = ctx.createGain();
      swellDepth.gain.value = 0.07;
      swell.connect(swellDepth);
      swellDepth.connect(breathGain.gain);

      src.connect(hp);
      hp.connect(lp);
      lp.connect(breathGain);

      hp.connect(dropBp);
      dropBp.connect(dropGain);
      dropGain.connect(breathGain);

      breathGain.connect(trackGain);

      src.start(now);
      lfo.start(now);
      swell.start(now);

      addStop(() => {
        try { src.stop(); src.disconnect(); } catch (e) {}
        try { lfo.stop(); lfo.disconnect(); } catch (e) {}
        try { swell.stop(); swell.disconnect(); } catch (e) {}
        try { trackGain.disconnect(); } catch (e) {}
      });
    } else if (id === 'brown') {
      const src = ctx.createBufferSource();
      src.buffer = getBrownBuffer(ctx);
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 36;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 240;
      lp.Q.value = 0.72;

      const boost = ctx.createGain();
      boost.gain.value = 1.15;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(boost);
      boost.connect(trackGain);
      src.start(now);

      addStop(() => {
        try { src.stop(); src.disconnect(); } catch (e) {}
        try { trackGain.disconnect(); } catch (e) {}
      });
    } else if (id === 'cafe') {
      // Cozy low room warmth
      const roomSrc = ctx.createBufferSource();
      roomSrc.buffer = getBrownBuffer(ctx);
      roomSrc.loop = true;
      const roomLp = ctx.createBiquadFilter();
      roomLp.type = 'lowpass';
      roomLp.frequency.value = 300;
      const roomGain = ctx.createGain();
      roomGain.gain.value = 0.42;
      roomSrc.connect(roomLp);
      roomLp.connect(roomGain);
      roomGain.connect(trackGain);

      // Soft distant vocal-formant chatter layers
      const chatSrc = ctx.createBufferSource();
      chatSrc.buffer = getPinkBuffer(ctx);
      chatSrc.loop = true;

      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.value = 520;
      bp1.Q.value = 2.1;
      const g1 = ctx.createGain();
      g1.gain.value = 0.52;
      const lfo1 = ctx.createOscillator();
      lfo1.type = 'sine';
      lfo1.frequency.value = 0.21;
      const d1 = ctx.createGain();
      d1.gain.value = 0.20;
      lfo1.connect(d1);
      d1.connect(g1.gain);

      const bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.value = 1120;
      bp2.Q.value = 2.6;
      const g2 = ctx.createGain();
      g2.gain.value = 0.30;
      const lfo2 = ctx.createOscillator();
      lfo2.type = 'sine';
      lfo2.frequency.value = 0.34;
      const d2 = ctx.createGain();
      d2.gain.value = 0.14;
      lfo2.connect(d2);
      d2.connect(g2.gain);

      chatSrc.connect(bp1);
      bp1.connect(g1);
      g1.connect(trackGain);

      chatSrc.connect(bp2);
      bp2.connect(g2);
      g2.connect(trackGain);

      roomSrc.start(now);
      chatSrc.start(now);
      lfo1.start(now);
      lfo2.start(now);

      addStop(() => {
        try { roomSrc.stop(); roomSrc.disconnect(); } catch (e) {}
        try { chatSrc.stop(); chatSrc.disconnect(); } catch (e) {}
        try { lfo1.stop(); lfo1.disconnect(); } catch (e) {}
        try { lfo2.stop(); lfo2.disconnect(); } catch (e) {}
        try { trackGain.disconnect(); } catch (e) {}
      });
    } else if (id === 'lofi') {
      // Warm Rhodes bus: low-shelf + soft lowpass + subtle stereo delay echo
      const shelf = ctx.createBiquadFilter();
      shelf.type = 'lowshelf';
      shelf.frequency.value = 220;
      shelf.gain.value = 2.5;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1450;
      lp.Q.value = 0.72;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.85;

      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.28;
      const fb = ctx.createGain();
      fb.gain.value = 0.24;
      const delayLp = ctx.createBiquadFilter();
      delayLp.type = 'lowpass';
      delayLp.frequency.value = 1050;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.22;

      shelf.connect(lp);
      lp.connect(dryGain);
      dryGain.connect(trackGain);

      lp.connect(delay);
      delay.connect(delayLp);
      delayLp.connect(fb);
      fb.connect(delay);
      delayLp.connect(wetGain);
      wetGain.connect(trackGain);

      // Ultra-soft vinyl room warmth bed
      const vinyl = ctx.createBufferSource();
      vinyl.buffer = getPinkBuffer(ctx);
      vinyl.loop = true;
      const vBp = ctx.createBiquadFilter();
      vBp.type = 'bandpass';
      vBp.frequency.value = 1100;
      vBp.Q.value = 1.0;
      const vGain = ctx.createGain();
      vGain.gain.value = 0.035;
      vinyl.connect(vBp);
      vBp.connect(vGain);
      vGain.connect(trackGain);
      vinyl.start(now);

      let chordIdx = 0;
      let stopped = false;
      const liveOscs = new Set();

      const playChord = () => {
        if (stopped || !audioCtx || audioCtx.state === 'closed') return;
        const t0 = audioCtx.currentTime + 0.04;
        const notes = LOFI_CHORDS[chordIdx % LOFI_CHORDS.length];
        chordIdx++;
        notes.forEach((freq, i) => {
          const startAt = t0 + i * 0.038;
          const dur = 3.25;
          const noteGain = audioCtx.createGain();
          const peak = i === 0 ? 0.13 : 0.082;
          noteGain.gain.setValueAtTime(0.0001, startAt);
          noteGain.gain.linearRampToValueAtTime(peak, startAt + 0.095);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
          noteGain.connect(shelf);

          const osc1 = audioCtx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(freq, startAt);
          osc1.connect(noteGain);

          const osc2 = audioCtx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(freq, startAt);
          osc2.detune.setValueAtTime(i % 2 === 0 ? 2.5 : -2.5, startAt);
          const triGain = audioCtx.createGain();
          triGain.gain.value = 0.22;
          osc2.connect(triGain);
          triGain.connect(noteGain);

          liveOscs.add(osc1);
          liveOscs.add(osc2);
          osc1.onended = () => {
            liveOscs.delete(osc1);
            try { noteGain.disconnect(); } catch (e) {}
          };
          osc2.onended = () => {
            liveOscs.delete(osc2);
            try { triGain.disconnect(); } catch (e) {}
          };
          osc1.start(startAt);
          osc2.start(startAt);
          osc1.stop(startAt + dur + 0.05);
          osc2.stop(startAt + dur + 0.05);
        });
      };

      playChord();
      const iv = setInterval(playChord, 3400);

      addStop(() => {
        stopped = true;
        clearInterval(iv);
        liveOscs.forEach(o => {
          try { o.stop(); o.disconnect(); } catch (e) {}
        });
        liveOscs.clear();
        try { vinyl.stop(); vinyl.disconnect(); } catch (e) {}
        try { trackGain.disconnect(); } catch (e) {}
      });
    }

    activeTracks[id] = {
      gain: trackGain,
      stop: () => cleanups.forEach(fn => fn())
    };
  }

  function stopTrackNode(id, immediate) {
    const inst = activeTracks[id];
    if (!inst) return;
    delete activeTracks[id];
    if (!audioCtx || immediate) {
      inst.stop();
      return;
    }
    try {
      const now = audioCtx.currentTime;
      inst.gain.gain.cancelScheduledValues(now);
      inst.gain.gain.setTargetAtTime(0.0001, now, 0.05);
    } catch (e) {}
    setTimeout(() => inst.stop(), 240);
  }

  function cancelPendingFade() {
    if (rt.fadeTo) {
      clearTimeout(rt.fadeTo);
      rt.fadeTo = null;
    }
    rt.fadingOut = false;
  }

  function syncAudioEngine() {
    const myGen = ++playGen;
    cancelPendingFade();

    const anySelected = TRACKS.some(t => state.tracks[t.id].on);
    if (!anySelected) rt.playing = false;

    if (!rt.playing) {
      if (audioCtx && masterGain) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(0.0001, now, 0.05);
      }
      TRACKS.forEach(t => stopTrackNode(t.id, false));
      setTimeout(() => {
        if (myGen !== playGen || rt.playing) return;
        if (audioCtx && audioCtx.state === 'running') {
          audioCtx.suspend().catch(() => {});
        }
      }, 280);
      return;
    }

    const ctx = getAudioCtx();
    if (!ctx) return;
    applyMasterGain(false);
    TRACKS.forEach(t => {
      if (state.tracks[t.id].on) {
        startTrackNode(t.id);
        const inst = activeTracks[t.id];
        if (inst) {
          inst.gain.gain.setTargetAtTime(Math.max(0.0001, state.tracks[t.id].vol), ctx.currentTime, 0.06);
        }
      } else {
        stopTrackNode(t.id, false);
      }
    });
  }

  function setTrackVolume(id, val) {
    if (!state.tracks[id]) return;
    state.tracks[id].vol = clamp01(val);
    const inst = activeTracks[id];
    if (inst && audioCtx) {
      inst.gain.gain.setTargetAtTime(Math.max(0.0001, state.tracks[id].vol), audioCtx.currentTime, 0.04);
    }
  }

  function setMasterVolume(val) {
    state.master = clamp01(val);
    if (state.master > 0 && state.muted) state.muted = false;
    if (rt.playing && !rt.fadingOut) applyMasterGain(false);
  }

  // ---------- SLEEP / STUDY TIMER ----------
  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = n => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
  }

  function timerRemainingSec() {
    if (!rt.timerEnd) return 0;
    return Math.max(0, (rt.timerEnd - Date.now()) / 1000);
  }

  function updateTimerBadges() {
    if (typeof document === 'undefined') return;
    const rem = timerRemainingSec();
    const label = rem > 0 ? formatTime(rem) : '';
    document.querySelectorAll('[data-mus-timer]').forEach(el => {
      el.textContent = label;
      el.classList.toggle('hide', !label);
    });
  }

  function finishTimer() {
    if (rt.timerIv) {
      clearInterval(rt.timerIv);
      rt.timerIv = null;
    }
    rt.timerEnd = 0;
    const en = enUI();
    const doneMsg = en
      ? '🌙 Sleep timer ended — music paused gently'
      : '🌙 ដល់ម៉ោងកំណត់ហើយ — បានផ្អាកតន្ត្រីដោយស្វ័យប្រវត្តិ';

    if (rt.playing && audioCtx && masterGain) {
      rt.fadingOut = true;
      const now = audioCtx.currentTime;
      const cur = Math.max(0.0001, masterGain.gain.value || state.master || 0.5);
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(cur, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 3);

      const fadeGen = playGen;
      rt.fadeTo = setTimeout(() => {
        rt.fadeTo = null;
        rt.fadingOut = false;
        if (fadeGen !== playGen) return;
        rt.playing = false;
        TRACKS.forEach(t => stopTrackNode(t.id, true));
        if (audioCtx && masterGain) {
          const tNow = audioCtx.currentTime;
          masterGain.gain.cancelScheduledValues(tNow);
          masterGain.gain.setValueAtTime(state.muted ? 0 : state.master, tNow);
          if (audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
        }
        if (rt.activeLink) stopActiveLink(true);
        syncUI();
        if (isMusicView()) renderMusicView();
        showToast(doneMsg);
      }, 3050);
    } else {
      if (rt.activeLink) stopActiveLink(true);
      syncUI();
      if (isMusicView()) renderMusicView();
      showToast(doneMsg);
    }
  }

  function startTimer(minutes) {
    const mins = Math.round(+minutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 240) {
      showToast(enUI() ? 'Enter 1–240 minutes' : 'សូមបញ្ចូលចំនួននាទីចាប់ពី ១ ដល់ ២៤០');
      return;
    }
    cancelPendingFade();
    if (rt.timerIv) clearInterval(rt.timerIv);
    state.timerPreset = mins;
    saveState();
    rt.timerEnd = Date.now() + mins * 60000;
    rt.timerIv = setInterval(() => {
      if (!rt.timerEnd) return;
      if (Date.now() >= rt.timerEnd) {
        finishTimer();
        return;
      }
      updateTimerBadges();
    }, 1000);
    updateTimerBadges();
    syncUI();
    if (isMusicView()) renderMusicView();
    showToast(enUI() ? `⏱ Sleep timer set for ${mins} min` : `⏱ បានកំណត់ម៉ោងផ្អាក ${mins} នាទី`);
  }

  function clearTimer(silent) {
    cancelPendingFade();
    if (rt.timerIv) {
      clearInterval(rt.timerIv);
      rt.timerIv = null;
    }
    rt.timerEnd = 0;
    if (rt.playing) applyMasterGain(false);
    updateTimerBadges();
    syncUI();
    if (isMusicView()) renderMusicView();
    if (!silent) showToast(enUI() ? 'Sleep timer cleared' : 'បានលុបម៉ោងកំណត់');
  }

  // ---------- ACTIVE LABEL & STATUS HELPERS ----------
  function hasActiveAudio() {
    return !!(rt.playing || rt.activeLink);
  }

  function activeSoundNames() {
    const en = enUI();
    return TRACKS.filter(t => state.tracks[t.id].on).map(t => (en ? t.en : t.km));
  }

  function nowPlayingTitle() {
    const en = enUI();
    const names = activeSoundNames();
    if (rt.playing && names.length && rt.activeLink) {
      return `${names[0]} + ${rt.activeLink.title}`;
    }
    if (rt.playing && names.length) {
      return names.join(' + ');
    }
    if (rt.activeLink) {
      return rt.activeLink.title;
    }
    if (names.length) {
      return names.join(' + ');
    }
    return en ? 'Choose a sound to begin' : 'ជ្រើសរើសសំឡេងដើម្បីចាប់ផ្ដើម';
  }

  // ---------- PERSISTENT DOM MOUNTS (#music-mini & #music-embed-dock) ----------
  let miniEl = null;
  let dockEl = null;
  let bodyObs = null;

  function isVisibleOverlay(id) {
    if (typeof document === 'undefined') return false;
    const el = document.getElementById(id);
    return !!(el && !el.classList.contains('hide'));
  }

  function syncCompactMode() {
    if (typeof document === 'undefined' || !document.body) return;
    const isAiFs = document.body.classList.contains('ai-fs');
    const hasOverlay = isVisibleOverlay('gqv') || isVisibleOverlay('qzv') || isVisibleOverlay('wsv');
    document.body.classList.toggle('mus-compact', isAiFs || hasOverlay);
    document.body.classList.toggle('mus-overlay', hasOverlay);
  }

  function ensurePersistentEls() {
    if (typeof document === 'undefined' || !document.body) return;

    if (!miniEl) {
      miniEl = document.getElementById('music-mini');
      if (!miniEl) {
        miniEl = document.createElement('div');
        miniEl.id = 'music-mini';
        miniEl.className = 'mus-mini hide no-print';
        miniEl.setAttribute('role', 'region');
        miniEl.setAttribute('aria-label', 'Study Music Mini Player');
        document.body.appendChild(miniEl);
      }
      miniEl.onclick = e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        const actions = getA();
        const fn = actions && actions[b.dataset.a];
        if (typeof fn === 'function') fn(b.dataset.v, b);
      };
    }

    if (!dockEl) {
      dockEl = document.getElementById('music-embed-dock');
      if (!dockEl) {
        dockEl = document.createElement('div');
        dockEl.id = 'music-embed-dock';
        dockEl.className = 'mus-dock hide no-print';
        dockEl.setAttribute('role', 'region');
        dockEl.setAttribute('aria-label', 'Music Embed Player');
        dockEl.innerHTML = `
          <div class="mus-dock-hd">
            <div class="mus-dock-meta">
              <span class="mus-dock-ico" data-mus-dock-ico></span>
              <span class="mus-dock-ttl" data-mus-dock-ttl></span>
            </div>
            <div class="mus-dock-acts">
              <button type="button" class="mus-ib" data-a="musicDockToggle" title="Minimize" aria-label="Minimize"><i class="fa-solid fa-chevron-down"></i></button>
              <button type="button" class="mus-ib danger" data-a="musicStopLink" title="Stop" aria-label="Stop"><i class="fa-solid fa-xmark"></i></button>
            </div>
          </div>
          <div class="mus-dock-body" data-mus-dock-body></div>`;
        document.body.appendChild(dockEl);
      }
      dockEl.onclick = e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        const actions = getA();
        const fn = actions && actions[b.dataset.a];
        if (typeof fn === 'function') fn(b.dataset.v, b);
      };
    }

    // Bind header buttons directly (they live outside #main)
    ['mus-hdr', 'mus-hdr2'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn && !btn._musBound) {
        btn._musBound = true;
        btn.onclick = () => {
          const actions = getA();
          if (actions && typeof actions.musicMiniToggle === 'function') actions.musicMiniToggle();
        };
      }
    });

    if (!bodyObs && typeof MutationObserver === 'function') {
      bodyObs = new MutationObserver(() => syncCompactMode());
      bodyObs.observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
        childList: true
      });
    }
  }

  function stopActiveLink(silent) {
    rt.activeLink = null;
    rt.dockOpen = false;
    rt.currentIframeUrl = '';
    if (dockEl) {
      const body = dockEl.querySelector('[data-mus-dock-body]');
      if (body) body.innerHTML = '';
      dockEl.classList.add('hide');
      dockEl.classList.remove('is-min', 'is-yt', 'is-sp');
    }
    if (!silent) {
      syncUI();
      if (isMusicView()) renderMusicView();
    }
  }

  function syncEmbedDock() {
    ensurePersistentEls();
    if (!dockEl) return;
    const en = enUI();
    const link = rt.activeLink;
    if (!link || !VALID_EMBED_RE.test(link.embedUrl || '')) {
      if (rt.currentIframeUrl) {
        const body = dockEl.querySelector('[data-mus-dock-body]');
        if (body) body.innerHTML = '';
        rt.currentIframeUrl = '';
      }
      dockEl.classList.add('hide');
      dockEl.classList.remove('is-min', 'is-yt', 'is-sp');
      return;
    }

    const icoEl = dockEl.querySelector('[data-mus-dock-ico]');
    const ttlEl = dockEl.querySelector('[data-mus-dock-ttl]');
    const bodyEl = dockEl.querySelector('[data-mus-dock-body]');
    if (icoEl) {
      icoEl.innerHTML = link.provider === 'spotify'
        ? '<i class="fa-brands fa-spotify text-emerald-400"></i>'
        : '<i class="fa-brands fa-youtube text-red-400"></i>';
    }
    if (ttlEl) ttlEl.textContent = link.title;

    const minBtn = dockEl.querySelector('[data-a="musicDockToggle"]');
    const stopBtn = dockEl.querySelector('[data-a="musicStopLink"]');
    if (minBtn) {
      const lbl = en ? 'Minimize' : 'បង្រួម';
      minBtn.title = lbl;
      minBtn.setAttribute('aria-label', lbl);
    }
    if (stopBtn) {
      const lbl = en ? 'Stop' : 'បញ្ឈប់';
      stopBtn.title = lbl;
      stopBtn.setAttribute('aria-label', lbl);
    }

    // Only touch iframe when URL actually changes — NEVER reloads across page navigation!
    if (bodyEl && rt.currentIframeUrl !== link.embedUrl) {
      rt.currentIframeUrl = link.embedUrl;
      const h = link.provider === 'spotify' ? 152 : 196;
      const ifr = document.createElement('iframe');
      ifr.src = link.embedUrl;
      ifr.width = '100%';
      ifr.height = String(h);
      ifr.frameBorder = '0';
      ifr.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      ifr.setAttribute('loading', 'lazy');
      ifr.setAttribute('allowfullscreen', '');
      ifr.title = link.title;
      bodyEl.innerHTML = '';
      bodyEl.appendChild(ifr);
    }

    dockEl.classList.remove('hide');
    dockEl.classList.toggle('is-sp', link.provider === 'spotify');
    dockEl.classList.toggle('is-yt', link.provider === 'youtube');
    dockEl.classList.toggle('is-min', !rt.dockOpen);
  }

  function eqHTML(playing, small) {
    return `<span class="mus-eq ${playing ? 'on' : ''} ${small ? 'sm' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
  }

  function syncHeaderButtons() {
    if (typeof document === 'undefined') return;
    const active = hasActiveAudio();
    const en = enUI();
    const lbl = en ? 'Study Music' : 'តន្ត្រីសិក្សា';
    ['mus-hdr', 'mus-hdr2'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.toggle('playing', active);
      btn.setAttribute('aria-label', lbl);
      btn.title = lbl;
    });
  }

  function syncMiniPlayer() {
    ensurePersistentEls();
    if (!miniEl) return;
    const active = hasActiveAudio();
    const onMusicPage = isMusicView();
    const show = active && !rt.miniHidden && !onMusicPage;
    miniEl.classList.toggle('hide', !show);
    if (!show) return;

    const en = enUI();
    const title = nowPlayingTitle();
    const rem = timerRemainingSec();
    const remTxt = rem > 0 ? formatTime(rem) : '';
    const isPlayingNow = rt.playing || !!rt.activeLink;
    const playIcon = rt.playing ? 'fa-pause' : 'fa-play';
    const playLbl = rt.playing ? (en ? 'Pause' : 'ផ្អាក') : (en ? 'Play' : 'ចាក់');
    const muteIcon = state.muted ? 'fa-volume-xmark' : 'fa-volume-high';
    const muteLbl = state.muted ? (en ? 'Unmute' : 'បើកសំឡេង') : (en ? 'Mute' : 'បិទសំឡេង');
    const openLbl = en ? 'Open Study Music' : 'បើកតន្ត្រីសិក្សា';
    const hideLbl = en ? 'Hide mini player' : 'លាក់ផ្ទាំងតូច';
    const dockLbl = rt.dockOpen ? (en ? 'Minimize player' : 'បង្រួមកម្មវិធីចាក់') : (en ? 'Show player' : 'បង្ហាញកម្មវិធីចាក់');

    miniEl.innerHTML = `
      <button type="button" class="mus-mini-main" data-a="musicOpen" title="${safeEsc(openLbl)}" aria-label="${safeEsc(openLbl)}">
        ${eqHTML(isPlayingNow && !state.muted, true)}
        <span class="mus-mini-info">
          <span class="mus-mini-ttl">${safeEsc(title)}</span>
          <span class="mus-mini-tm ${remTxt ? '' : 'hide'}" data-mus-timer>${safeEsc(remTxt)}</span>
        </span>
      </button>
      <div class="mus-mini-ctrls">
        ${rt.activeLink && !rt.playing
          ? `<button type="button" class="mus-mib ${rt.dockOpen ? 'on' : ''}" data-a="musicDockToggle" title="${safeEsc(dockLbl)}" aria-label="${safeEsc(dockLbl)}"><i class="fa-solid ${rt.dockOpen ? 'fa-chevron-down' : 'fa-up-right-from-square'}"></i></button>`
          : `<button type="button" class="mus-mib primary" data-a="musicPlayAll" title="${safeEsc(playLbl)}" aria-label="${safeEsc(playLbl)}"><i class="fa-solid ${playIcon}"></i></button>`}
        ${rt.playing
          ? `<button type="button" class="mus-mib ${state.muted ? 'muted' : ''}" data-a="musicMute" title="${safeEsc(muteLbl)}" aria-label="${safeEsc(muteLbl)}"><i class="fa-solid ${muteIcon}"></i></button>`
          : ''}
        ${rt.activeLink && rt.playing
          ? `<button type="button" class="mus-mib ${rt.dockOpen ? 'on' : ''}" data-a="musicDockToggle" title="${safeEsc(dockLbl)}" aria-label="${safeEsc(dockLbl)}"><i class="fa-solid ${rt.dockOpen ? 'fa-chevron-down' : 'fa-window-restore'}"></i></button>`
          : ''}
        <button type="button" class="mus-mib ghost" data-a="musicMiniToggle" data-v="hide" title="${safeEsc(hideLbl)}" aria-label="${safeEsc(hideLbl)}"><i class="fa-solid fa-xmark"></i></button>
      </div>`;
  }

  function syncUI() {
    syncCompactMode();
    syncHeaderButtons();
    syncMiniPlayer();
    syncEmbedDock();
  }

  // ---------- FULL MUSIC VIEW (musicView) ----------
  function renderMusicView() {
    if (typeof document === 'undefined') return '';
    const main = document.getElementById('main');
    const ttl = document.getElementById('ttl');
    const en = enUI();
    if (ttl) ttl.textContent = en ? 'Music' : 'តន្ត្រី';
    if (!main) return '';

    const activeNames = activeSoundNames();
    const isPlayingNow = rt.playing || !!rt.activeLink;
    const rem = timerRemainingSec();
    const remTxt = rem > 0 ? formatTime(rem) : '';
    const statusTxt = rt.playing
      ? (en ? 'Playing' : 'កំពុងចាក់')
      : (rt.activeLink
        ? (en ? 'Link Active' : 'កំពុងបើកតំណ')
        : (activeNames.length ? (en ? 'Paused' : 'បានផ្អាក') : (en ? 'Ready' : 'រួចរាល់')));

    const heroTitle = nowPlayingTitle();
    const masterPct = Math.round(state.master * 100);

    const focusTabHTML = `
      <div class="mus-grid">
        ${TRACKS.map(t => {
          const ts = state.tracks[t.id];
          const on = !!(ts && ts.on);
          const pct = Math.round((ts ? ts.vol : 0.5) * 100);
          return `
            <div class="glass-soft mus-card ${on ? 'on' : ''}" style="--mc:${t.color}">
              <div class="mus-card-top">
                <div class="mus-card-ico" style="background:${t.color}20;color:${t.color};border-color:${t.color}42">
                  <i class="fa-solid ${t.icon}"></i>
                </div>
                <div class="min-w-0 flex-1">
                  <div class="mus-card-name">${safeEsc(en ? t.en : t.km)}</div>
                  <div class="mus-card-desc">${safeEsc(en ? t.descEn : t.descKm)}</div>
                </div>
                <button type="button" data-a="musicToggleSound" data-v="${t.id}" class="mus-sw ${on ? 'on' : ''}" role="switch" aria-checked="${on ? 'true' : 'false'}" aria-label="${safeEsc(en ? t.en : t.km)}">
                  <span>${on ? (en ? 'ON' : 'បើក') : (en ? 'OFF' : 'បិទ')}</span>
                </button>
              </div>
              <div class="mus-vol-row">
                <i class="fa-solid fa-volume-low text-[11px] text-slate-400"></i>
                <input type="range" class="mus-range" min="0" max="100" value="${pct}" data-mus-vol="${t.id}" aria-label="${safeEsc((en ? t.en : t.km) + ' volume')}">
                <span class="mus-vol-pct tabular-nums" data-mus-vpct="${t.id}">${pct}%</span>
              </div>
            </div>`;
        }).join('')}
      </div>
      <p class="mus-hint"><i class="fa-solid fa-wifi text-emerald-400 mr-1.5"></i>${en ? 'Works completely offline · Mix multiple sounds together' : 'ប្រើបានដោយគ្មានអ៊ីនធឺណិត · អាចលាយសំឡេងច្រើនចូលគ្នាបាន'}</p>`;

    const activeLinkBanner = rt.activeLink ? `
      <div class="glass-soft mus-active-link">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="mus-prov-badge ${rt.activeLink.provider}">${rt.activeLink.provider === 'spotify' ? '<i class="fa-brands fa-spotify"></i> Spotify' : '<i class="fa-brands fa-youtube"></i> YouTube'}</span>
          <span class="text-xs font-bold truncate">${safeEsc(rt.activeLink.title)}</span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-a="musicDockToggle" class="seg text-xs">${rt.dockOpen ? (en ? 'Minimize' : 'បង្រួម') : (en ? 'Show Player' : 'បង្ហាញកម្មវិធីចាក់')}</button>
          <button type="button" data-a="musicStopLink" class="seg text-xs text-red-400"><i class="fa-solid fa-stop"></i><span>${en ? 'Stop' : 'បញ្ឈប់'}</span></button>
        </div>
      </div>` : '';

    const linksTabHTML = `
      <div class="space-y-3">
        ${activeLinkBanner}
        <div class="glass-soft p-3.5 space-y-2.5">
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input id="mus-url" type="url" class="inp sm:col-span-7 text-xs" placeholder="${en ? 'Paste a Spotify or YouTube link here…' : 'បិទភ្ជាប់តំណ Spotify ឬ YouTube នៅទីនេះ…'}" autocomplete="off" spellcheck="false">
            <input id="mus-title" type="text" maxlength="120" class="inp sm:col-span-3 text-xs" placeholder="${en ? 'Title (optional)' : 'ចំណងជើង (មិនបង្ខំ)'}">
            <button type="button" data-a="musicAddLink" class="btn sm:col-span-2 text-xs justify-center"><i class="fa-solid fa-plus"></i><span>${en ? 'Save' : 'រក្សាទុក'}</span></button>
          </div>
          <p class="mus-note"><i class="fa-solid fa-circle-info mr-1.5 text-sky-400"></i>${en
            ? 'Spotify plays full tracks when signed into Spotify in your browser (otherwise 30s preview); Spotify & YouTube require internet.'
            : 'Spotify ចាក់បានពេញបទពេលបានចូលគណនី Spotify ក្នុងកម្មវិធីរុករក (បើមិនដូច្នោះទេ ចាក់បានតែ ៣០ វិនាទី) ហើយ Spotify និង YouTube ត្រូវការអ៊ីនធឺណិត។'}</p>
        </div>
        ${state.links.length ? `
          <div class="space-y-2">
            ${state.links.map(l => {
              const isCurr = !!(rt.activeLink && rt.activeLink.id === l.id);
              const provIco = l.provider === 'spotify' ? 'fa-brands fa-spotify' : 'fa-brands fa-youtube';
              const provName = l.provider === 'spotify' ? 'Spotify' : 'YouTube';
              return `
                <div class="glass-soft mus-link-row ${isCurr ? 'on' : ''}">
                  <span class="mus-prov-badge ${l.provider}"><i class="${provIco}"></i><span>${provName}</span></span>
                  <div class="min-w-0 flex-1">
                    <div class="text-sm font-bold truncate">${safeEsc(l.title)}</div>
                    <div class="text-[11px] text-slate-400 truncate">${safeEsc(l.url)}</div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    ${isCurr
                      ? `<button type="button" data-a="musicStopLink" class="seg on text-xs"><i class="fa-solid fa-stop"></i><span>${en ? 'Stop' : 'បញ្ឈប់'}</span></button>`
                      : `<button type="button" data-a="musicPlayLink" data-v="${safeEsc(l.id)}" class="seg text-xs"><i class="fa-solid fa-play"></i><span>${en ? 'Play' : 'ចាក់'}</span></button>`}
                    <button type="button" data-a="musicDelLink" data-v="${safeEsc(l.id)}" class="mus-del-btn" title="${en ? 'Delete' : 'លុប'}" aria-label="${en ? 'Delete' : 'លុប'}"><i class="fa-solid fa-trash-can text-xs"></i></button>
                  </div>
                </div>`;
            }).join('')}
          </div>`
          : `<div class="glass-soft p-6 text-center text-xs text-slate-400 space-y-2">
              <div class="text-2xl opacity-60"><i class="fa-solid fa-compact-disc"></i></div>
              <p>${en ? 'No saved links yet — paste a Spotify or YouTube link above to listen while studying.' : 'មិនទាន់មានតំណដែលបានរក្សាទុកទេ — បិទភ្ជាប់តំណ Spotify ឬ YouTube ខាងលើដើម្បីស្ដាប់ពេលសិក្សា។'}</p>
            </div>`}
      </div>`;

    main.innerHTML = `
      <div class="mus-page max-w-3xl mx-auto space-y-4">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-11 h-11 rounded-2xl flex items-center justify-center shadow shrink-0" style="background:rgba(236,72,153,.16);color:#ec4899;border:1px solid rgba(236,72,153,.35)">
              <i class="fa-solid fa-music text-lg"></i>
            </div>
            <div class="min-w-0">
              <h2 class="font-extrabold text-xl leading-tight truncate">${en ? 'Study Music' : 'តន្ត្រីសិក្សា'}</h2>
              <p class="text-xs text-slate-400 truncate">${en ? 'Focus sounds and music for deep study' : 'សំឡេងផ្ចង់អារម្មណ៍ និងតន្ត្រីសម្រាប់ការសិក្សា'}</p>
            </div>
          </div>
          <span class="mus-tm-pill ${remTxt ? '' : 'hide'}" data-mus-timer>${safeEsc(remTxt)}</span>
        </div>

        <div class="glass mus-hero p-4 sm:p-5 space-y-4">
          <div class="flex items-center gap-3.5">
            <div class="mus-eq-box ${isPlayingNow && !state.muted ? 'on' : ''}">
              ${eqHTML(isPlayingNow && !state.muted, false)}
            </div>
            <div class="min-w-0 flex-1">
              <div class="mus-status-lbl">${safeEsc(statusTxt)}</div>
              <div class="font-bold text-base sm:text-lg leading-snug truncate">${safeEsc(heroTitle)}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-a="musicPlayAll" class="btn mus-play-btn text-xs sm:text-sm">
                <i class="fa-solid ${rt.playing ? 'fa-pause' : 'fa-play'}"></i>
                <span>${rt.playing ? (en ? 'Pause' : 'ផ្អាក') : (en ? 'Play' : 'ចាក់')}</span>
              </button>
              <button type="button" data-a="musicMute" class="wib ${state.muted ? 'mus-muted' : ''}" title="${state.muted ? (en ? 'Unmute' : 'បើកសំឡេង') : (en ? 'Mute' : 'បិទសំឡេង')}" aria-label="${state.muted ? (en ? 'Unmute' : 'បើកសំឡេង') : (en ? 'Mute' : 'បិទសំឡេង')}">
                <i class="fa-solid ${state.muted ? 'fa-volume-xmark' : 'fa-volume-high'} text-xs"></i>
              </button>
            </div>
          </div>

          <div class="mus-master-row">
            <span class="text-xs text-slate-400 font-semibold shrink-0"><i class="fa-solid fa-sliders mr-1.5 text-pink-400"></i>${en ? 'Master Volume' : 'កម្រិតសំឡេងរួម'}</span>
            <input id="mus-master-vol" type="range" class="mus-range flex-1" min="0" max="100" value="${masterPct}" aria-label="${en ? 'Master Volume' : 'កម្រិតសំឡេងរួម'}">
            <span id="mus-master-pct" class="mus-vol-pct tabular-nums">${masterPct}%</span>
          </div>

          <div class="mus-timer-bar">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-xs font-bold text-slate-300"><i class="fa-solid fa-moon text-indigo-400 mr-1.5"></i>${en ? 'Sleep Timer' : 'កម្មវិធីកំណត់ម៉ោងផ្អាក'}</span>
              <div class="flex items-center gap-1.5 flex-wrap">
                ${PRESET_MINS.map(m => `<button type="button" data-a="musicTimerPreset" data-v="${m}" class="mus-tchip ${rt.timerEnd && state.timerPreset === m ? 'on' : ''}">${en ? `${m}m` : `${m} នាទី`}</button>`).join('')}
                <div class="mus-tcustom">
                  <input id="mus-tm-in" type="number" min="1" max="240" value="${state.timerPreset}" class="mus-tinp" aria-label="${en ? 'Custom minutes' : 'នាទីកំណត់ផ្ទាល់ខ្លួន'}">
                  <button type="button" data-a="musicTimerSet" class="mus-tchip set">${en ? 'Set' : 'កំណត់'}</button>
                </div>
                ${rt.timerEnd ? `<button type="button" data-a="musicTimerClear" class="mus-tchip clr"><i class="fa-solid fa-xmark"></i><span>${en ? 'Clear' : 'លុប'}</span></button>` : ''}
              </div>
            </div>
          </div>
        </div>

        <div class="glass p-3.5 sm:p-4 space-y-3.5">
          <div class="mus-tabs" role="tablist">
            <button type="button" role="tab" aria-selected="${state.tab === 'focus' ? 'true' : 'false'}" data-a="musicTab" data-v="focus" class="mus-tab">
              <i class="fa-solid fa-sliders"></i>
              <span>${en ? 'Focus Sounds' : 'សំឡេងផ្ចង់អារម្មណ៍'}</span>
            </button>
            <button type="button" role="tab" aria-selected="${state.tab === 'links' ? 'true' : 'false'}" data-a="musicTab" data-v="links" class="mus-tab">
              <i class="fa-solid fa-link"></i>
              <span>Spotify / YouTube</span>
            </button>
          </div>
          <div class="pane-fade">
            ${state.tab === 'links' ? linksTabHTML : focusTabHTML}
          </div>
        </div>
      </div>`;

    // Wire sliders & enter keys directly without re-rendering during drag
    const mVol = document.getElementById('mus-master-vol');
    const mPct = document.getElementById('mus-master-pct');
    if (mVol) {
      mVol.oninput = () => {
        const v = Math.min(100, Math.max(0, +mVol.value || 0));
        if (mPct) mPct.textContent = v + '%';
        setMasterVolume(v / 100);
      };
      mVol.onchange = () => {
        saveState();
        syncUI();
      };
    }

    main.querySelectorAll('[data-mus-vol]').forEach(inp => {
      const id = inp.dataset.musVol;
      inp.oninput = () => {
        const v = Math.min(100, Math.max(0, +inp.value || 0));
        const pctEl = main.querySelector(`[data-mus-vpct="${id}"]`);
        if (pctEl) pctEl.textContent = v + '%';
        setTrackVolume(id, v / 100);
      };
      inp.onchange = () => saveState();
    });

    const tmIn = document.getElementById('mus-tm-in');
    if (tmIn) {
      tmIn.onkeydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const actions = getA();
          if (actions && actions.musicTimerSet) actions.musicTimerSet();
        }
      };
    }

    ['mus-url', 'mus-title'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.onkeydown = e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const actions = getA();
            if (actions && actions.musicAddLink) actions.musicAddLink();
          }
        };
      }
    });

    syncUI();
    return '';
  }

  // ---------- REGISTER ACTIONS ON GLOBAL A ----------
  const ACT = getA();
  if (ACT) {
    ACT.musicMiniToggle = v => {
      if (v === 'hide') {
        rt.miniHidden = true;
        syncUI();
        return;
      }
      if (!hasActiveAudio()) {
        goView('music');
        return;
      }
      if (isMusicView()) {
        const m = document.getElementById('main');
        if (m) m.scrollTop = 0;
        return;
      }
      rt.miniHidden = !rt.miniHidden;
      syncUI();
    };

    ACT.musicPlayAll = () => {
      if (rt.playing) {
        rt.playing = false;
        syncAudioEngine();
      } else {
        const anyOn = TRACKS.some(t => state.tracks[t.id].on);
        if (!anyOn) state.tracks.lofi.on = true;
        rt.playing = true;
        rt.miniHidden = false;
        saveState();
        syncAudioEngine();
      }
      syncUI();
      if (isMusicView()) renderMusicView();
    };

    ACT.musicMute = () => {
      state.muted = !state.muted;
      saveState();
      if (rt.playing && !rt.fadingOut) applyMasterGain(false);
      syncUI();
      if (isMusicView()) renderMusicView();
    };

    ACT.musicTab = v => {
      state.tab = v === 'links' ? 'links' : 'focus';
      saveState();
      if (isMusicView()) renderMusicView();
    };

    ACT.musicToggleSound = id => {
      if (!state.tracks[id]) return;
      const next = !state.tracks[id].on;
      state.tracks[id].on = next;
      if (next) {
        rt.playing = true;
        rt.miniHidden = false;
      } else if (!TRACKS.some(t => state.tracks[t.id].on)) {
        rt.playing = false;
      }
      saveState();
      syncAudioEngine();
      syncUI();
      if (isMusicView()) renderMusicView();
    };

    ACT.musicTimerPreset = v => startTimer(v);

    ACT.musicTimerSet = () => {
      const inp = document.getElementById('mus-tm-in');
      startTimer(inp ? inp.value : state.timerPreset);
    };

    ACT.musicTimerClear = () => clearTimer(false);

    ACT.musicAddLink = () => {
      const urlInp = document.getElementById('mus-url');
      const titleInp = document.getElementById('mus-title');
      const rawUrl = (urlInp ? urlInp.value : '').trim();
      const parsed = parseMusicUrl(rawUrl);
      if (!parsed) {
        showToast(enUI()
          ? 'Please enter a valid Spotify or YouTube https:// link'
          : 'សូមបញ្ចូលតំណ Spotify ឬ YouTube ដែលត្រឹមត្រូវ');
        return;
      }
      const rawTitle = (titleInp ? titleInp.value : '').replace(/\s+/g, ' ').trim().slice(0, 120);
      const item = {
        id: 'ml_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        url: rawUrl,
        title: rawTitle || parsed.defaultTitle,
        provider: parsed.provider,
        kind: parsed.kind,
        embedUrl: parsed.embedUrl
      };
      state.links = [item, ...state.links].slice(0, 60);
      saveState();
      if (urlInp) urlInp.value = '';
      if (titleInp) titleInp.value = '';
      showToast(enUI() ? 'Music link saved ✓' : 'បានរក្សាទុកតំណតន្ត្រី ✓');
      if (isMusicView()) renderMusicView();
    };

    ACT.musicPlayLink = id => {
      const item = state.links.find(l => l.id === id);
      if (!item) return;
      const parsed = parseMusicUrl(item.url);
      if (!parsed) {
        showToast(enUI() ? 'Invalid music link' : 'តំណតន្ត្រីមិនត្រឹមត្រូវទេ');
        return;
      }
      rt.activeLink = { ...item, embedUrl: parsed.embedUrl, provider: parsed.provider, kind: parsed.kind };
      rt.dockOpen = true;
      rt.miniHidden = false;
      syncUI();
      if (isMusicView()) renderMusicView();
    };

    ACT.musicDelLink = id => {
      const wasActive = rt.activeLink && rt.activeLink.id === id;
      state.links = state.links.filter(l => l.id !== id);
      saveState();
      if (wasActive) stopActiveLink(true);
      showToast(enUI() ? 'Link removed ✓' : 'បានលុបតំណ ✓');
      syncUI();
      if (isMusicView()) renderMusicView();
    };

    ACT.musicStopLink = () => stopActiveLink(false);

    ACT.musicDockToggle = () => {
      if (!rt.activeLink) return;
      rt.dockOpen = !rt.dockOpen;
      syncUI();
      if (isMusicView()) renderMusicView();
    };

    ACT.musicOpen = () => {
      const hasOverlay = isVisibleOverlay('gqv') || isVisibleOverlay('qzv') || isVisibleOverlay('wsv');
      if (hasOverlay) {
        if (rt.activeLink) {
          rt.dockOpen = !rt.dockOpen;
          syncUI();
        } else {
          showToast(enUI() ? 'Close practice overlay to open full Music page' : 'សូមបិទផ្ទាំងហ្វឹកហាត់ដើម្បីបើកទំព័រតន្ត្រីពេញ');
        }
        return;
      }
      goView('music');
    };
  }

  // ---------- GLOBAL EXPORTS ----------
  ROOT.musicView = renderMusicView;
  ROOT.MUSIC = {
    parseUrl: parseMusicUrl,
    syncUI,
    getState: () => ({
      playing: rt.playing,
      muted: state.muted,
      master: state.master,
      tab: state.tab,
      tracks: state.tracks,
      activeLink: rt.activeLink,
      timerSecLeft: Math.ceil(timerRemainingSec())
    })
  };

  if (typeof document !== 'undefined') {
    if (document.body) {
      ensurePersistentEls();
      syncUI();
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        ensurePersistentEls();
        syncUI();
      });
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
