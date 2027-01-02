// The clickable picture of the AutoVox window on /autovox. It reacts like the plugin's window but makes no sound.
// Loaded by autovox.js only when the demo section comes near the screen.
(() => {
  const host = document.getElementById('av-demo');
  if (!host || host.dataset.on) return;
  host.dataset.on = '1';

  const CHAINS = {"Pop Lead":{"group":"Pop and R&B","pitch":"Modern Pop","gate":"Gentle Breath Control","eq":"Pop Clarity","deess":"Female Vocal","comp":"Pop Upfront","sat":"Subtle Glue","doubler":"Subtle Spread","delay":"Dotted Eighth Pop","reverb":"Vocal Plate","breath":"Natural"},"R&B Smooth":{"group":"Pop and R&B","pitch":"Natural Correction","gate":"Gentle Breath Control","eq":"Warm & Close","deess":"Gentle","comp":"Opto Smooth","sat":"Tube Glow","doubler":"Natural Double","delay":"Quarter Throw","reverb":"Big Ballad Hall","breath":"Subtle"},"Dark Electronic":{"group":"Electronic","pitch":"Tight Pop","gate":"Tight Rap Vocal","eq":"Dark Underground","deess":"Dark Mic","comp":"Brick Vocal","sat":"Dark Drive","doubler":"Detuned Ghost","delay":"Kick Pump","reverb":"Warehouse","breath":"Clean"},"Club Chops":{"group":"Electronic","pitch":"Hard Tune Effect","gate":"Club Chop","eq":"Air & Sparkle","deess":"Harsh S Control","comp":"FET All-In","sat":"Hot Tape","doubler":"Wide Chorus Pop","delay":"Sixteenth Stutter","reverb":"Short Bright Plate","breath":"Cut"},"Trap / Melodic Rap":{"group":"Rap","pitch":"Trap Melodic","gate":"Tight Rap Vocal","eq":"Air & Sparkle","deess":"Rap / Aggressive","comp":"Rap Aggressive","sat":"Gritty Rap","doubler":"Wide Chorus Pop","delay":"Eighth Ping-Pong","reverb":"Trap Space","breath":"Clean"},"Rap Lead":{"group":"Rap","pitch":"Subtle Touch","gate":"Tight Rap Vocal","eq":"Rap Upfront","deess":"Rap / Aggressive","comp":"Rap Aggressive","sat":"Warm Tape","doubler":"off","delay":"Sidechain Throw","reverb":"Tight Room","breath":"Clean"},"Podcast / Voice-over":{"group":"Speech","pitch":"off","gate":"Podcast Clean","eq":"Remove Mud","deess":"Male Vocal","comp":"Gentle Leveling","sat":"Subtle Glue","doubler":"off","delay":"off","reverb":"off","breath":"Clean"},"Old Radio":{"group":"Character","pitch":"Natural Correction","gate":"Podcast Clean","eq":"Old Radio","deess":"Male Vocal","comp":"Brick Vocal","sat":"Hot Tape","doubler":"off","delay":"Slapback","reverb":"Vocal Booth","breath":"Natural"}};
  const PRESETS = {"pitch":{"Modern Pop":{"retune":15,"humanize":15,"formant":0,"mix":100},"Natural Correction":{"retune":30,"humanize":20,"formant":0,"mix":100},"Tight Pop":{"retune":8,"humanize":10,"formant":0,"mix":100},"Hard Tune Effect":{"retune":0,"humanize":0,"formant":0,"mix":100},"Trap Melodic":{"retune":3,"humanize":5,"formant":0,"mix":100},"Subtle Touch":{"retune":80,"humanize":40,"formant":0,"mix":85}},"gate":{"Gentle Breath Control":{"threshold":-48,"range":-12,"attack":1,"hold":50,"release":150},"Tight Rap Vocal":{"threshold":-38,"range":-40,"attack":0.5,"hold":20,"release":60},"Club Chop":{"threshold":-26,"range":-80,"attack":0.3,"hold":5,"release":25},"Podcast Clean":{"threshold":-50,"range":-18,"attack":5,"hold":120,"release":260}},"eq":{"Pop Clarity":{"bands":[{"t":"hp","f":100,"g":0,"q":0.71},{"t":"pk","f":300,"g":-3,"q":1.4},{"t":"pk","f":1000,"g":0,"q":1},{"t":"pk","f":3500,"g":3,"q":0.8},{"t":"hs","f":12000,"g":4,"q":0.7}],"output":0},"Warm & Close":{"bands":[{"t":"hp","f":70,"g":0,"q":0.71},{"t":"pk","f":180,"g":1.5,"q":0.9},{"t":"pk","f":2500,"g":-1.5,"q":1.5},{"t":"pk","f":4500,"g":-1,"q":1},{"t":"hs","f":10000,"g":1,"q":0.7}],"output":0},"Dark Underground":{"bands":[{"t":"hp","f":130,"g":0,"q":0.71},{"t":"pk","f":320,"g":-2,"q":1.2},{"t":"pk","f":1300,"g":1.5,"q":0.9},{"t":"pk","f":3500,"g":-1,"q":1},{"t":"hs","f":9000,"g":-5,"q":0.7}],"output":1},"Air & Sparkle":{"bands":[{"t":"hp","f":110,"g":0,"q":0.71},{"t":"pk","f":300,"g":-1.5,"q":1.2},{"t":"pk","f":1200,"g":0,"q":1},{"t":"pk","f":5000,"g":2,"q":0.9},{"t":"hs","f":14000,"g":5,"q":0.7}],"output":-1},"Rap Upfront":{"bands":[{"t":"hp","f":95,"g":0,"q":0.71},{"t":"pk","f":280,"g":-3.5,"q":1.4},{"t":"pk","f":1500,"g":1.5,"q":1},{"t":"pk","f":4000,"g":3.5,"q":0.8},{"t":"hs","f":10000,"g":2,"q":0.7}],"output":-1},"Remove Mud":{"bands":[{"t":"hp","f":90,"g":0,"q":0.71},{"t":"pk","f":350,"g":-5,"q":1.6},{"t":"pk","f":800,"g":-1.5,"q":1.2},{"t":"pk","f":3000,"g":1,"q":1},{"t":"hs","f":10000,"g":1.5,"q":0.7}],"output":1},"Old Radio":{"bands":[{"t":"hp","f":350,"g":0,"q":0.9},{"t":"pk","f":600,"g":2,"q":1},{"t":"pk","f":1400,"g":5,"q":0.9},{"t":"pk","f":2600,"g":2,"q":1},{"t":"hs","f":5500,"g":-14,"q":0.7}],"output":-3}},"deess":{"Female Vocal":{"freq":7500,"threshold":-30,"reduction":8,"mode":"Split"},"Gentle":{"freq":7000,"threshold":-24,"reduction":4,"mode":"Split"},"Dark Mic":{"freq":5000,"threshold":-26,"reduction":5,"mode":"Split"},"Harsh S Control":{"freq":6500,"threshold":-35,"reduction":12,"mode":"Split"},"Rap / Aggressive":{"freq":6000,"threshold":-32,"reduction":10,"mode":"Wide"},"Male Vocal":{"freq":5500,"threshold":-28,"reduction":6,"mode":"Split"}},"comp":{"Pop Upfront":{"char":"Clean","threshold":-18,"ratio":4.5,"attack":5,"release":60,"knee":6,"makeup":5,"mix":100},"Opto Smooth":{"char":"Opto","threshold":-22,"ratio":3,"attack":10,"release":300,"knee":12,"makeup":4,"mix":100},"Brick Vocal":{"char":"FET","threshold":-26,"ratio":12,"attack":0.8,"release":80,"knee":2,"makeup":8,"mix":100},"FET All-In":{"char":"FET","threshold":-28,"ratio":20,"attack":0.5,"release":50,"knee":0,"makeup":10,"mix":100},"Rap Aggressive":{"char":"VCA","threshold":-24,"ratio":6,"attack":8,"release":40,"knee":3,"makeup":7,"mix":100},"Gentle Leveling":{"char":"Opto","threshold":-20,"ratio":2.5,"attack":15,"release":150,"knee":10,"makeup":3,"mix":100}},"sat":{"Subtle Glue":{"type":"Tape","drive":3,"tone":0,"mix":25,"output":0},"Tube Glow":{"type":"Tube","drive":9,"tone":10,"mix":35,"output":-2},"Dark Drive":{"type":"Tube","drive":15,"tone":-45,"mix":50,"output":-4},"Hot Tape":{"type":"Tape","drive":12,"tone":-10,"mix":55,"output":-3},"Gritty Rap":{"type":"Transistor","drive":14,"tone":20,"mix":45,"output":-4},"Warm Tape":{"type":"Tape","drive":6,"tone":-15,"mix":40,"output":-1}},"doubler":{"Subtle Spread":{"voices":2,"detune":4,"delay":12,"width":80,"mix":18},"Natural Double":{"voices":1,"detune":6,"delay":22,"width":100,"mix":35},"Detuned Ghost":{"voices":2,"detune":26,"delay":35,"width":170,"mix":50},"Wide Chorus Pop":{"voices":3,"detune":12,"delay":15,"width":160,"mix":30}},"delay":{"Dotted Eighth Pop":{"time":"1/8 D","pp":"Ping-Pong","feedback":30,"hp":350,"lp":8000,"duck":55,"mix":15,"duckthresh":-30,"duckattack":15,"duckrelease":350,"sc":"Vocal"},"Quarter Throw":{"time":"1/4","pp":"Stereo","feedback":35,"hp":300,"lp":6000,"duck":60,"mix":22,"duckthresh":-32,"duckattack":10,"duckrelease":400,"sc":"Vocal"},"Kick Pump":{"time":"1/8 D","pp":"Ping-Pong","feedback":55,"hp":350,"lp":6500,"mix":30,"sc":"Track","duck":100,"duckthresh":-30,"duckattack":2,"duckrelease":180},"Sixteenth Stutter":{"time":"1/16","pp":"Ping-Pong","feedback":62,"hp":600,"lp":8000,"mix":20,"sc":"Vocal","duck":35,"duckthresh":-28,"duckattack":5,"duckrelease":120},"Eighth Ping-Pong":{"time":"1/8","pp":"Ping-Pong","feedback":40,"hp":400,"lp":7000,"duck":50,"mix":18,"duckthresh":-30,"duckattack":10,"duckrelease":300,"sc":"Vocal"},"Sidechain Throw":{"time":"1/4","pp":"Ping-Pong","feedback":40,"hp":350,"lp":7000,"mix":30,"duck":100,"duckthresh":-36,"duckattack":5,"duckrelease":250,"sc":"Vocal"},"Slapback":{"time":"1/16","pp":"Stereo","feedback":0,"hp":300,"lp":4500,"duck":20,"mix":20,"duckthresh":-24,"duckattack":5,"duckrelease":150,"sc":"Vocal"}},"reverb":{"Vocal Plate":{"type":"Plate","size":55,"decay":2,"predelay":25,"damping":40,"lowcut":250,"mix":18},"Big Ballad Hall":{"type":"Hall","size":85,"decay":3.6,"predelay":45,"damping":35,"lowcut":200,"mix":24},"Warehouse":{"type":"Hall","size":90,"decay":4.5,"predelay":35,"damping":55,"lowcut":280,"mix":28},"Short Bright Plate":{"type":"Plate","size":35,"decay":1.1,"predelay":15,"damping":15,"lowcut":300,"mix":16},"Trap Space":{"type":"Hall","size":75,"decay":2.8,"predelay":80,"damping":45,"lowcut":350,"mix":16},"Tight Room":{"type":"Room","size":25,"decay":0.6,"predelay":8,"damping":55,"lowcut":150,"mix":14},"Vocal Booth":{"type":"Room","size":12,"decay":0.3,"predelay":3,"damping":65,"lowcut":150,"mix":9}},"breath":{"Natural":{"level":-8,"sensitivity":50,"fade":20,"listen":"Normal"},"Subtle":{"level":-4,"sensitivity":45,"fade":25,"listen":"Normal"},"Clean":{"level":-15,"sensitivity":55,"fade":15,"listen":"Normal"},"Cut":{"level":-60,"sensitivity":55,"fade":10,"listen":"Normal"}}};

  const KEYS = ['pitch', 'gate', 'eq', 'deess', 'comp', 'sat', 'doubler', 'delay', 'reverb', 'breath'];
  const NAMES = { pitch: 'Pitch', gate: 'Gate', eq: 'EQ', deess: 'De-esser', comp: 'Compressor', sat: 'Saturation', doubler: 'Doubler', delay: 'Delay', reverb: 'Reverb', breath: 'Breath' };
  const SUBS = {
    pitch: 'Snaps the voice to the key. Fast retune gives the hard-tune effect, slow retune sounds natural.',
    gate: 'Turns down breaths, headphone bleed and room noise between phrases.',
    eq: 'Low cut, mud, mid, presence and air. Drag a point to shape the voice.',
    deess: 'Turns down harsh S, T and SH sounds without dulling the rest of the voice.',
    comp: 'Evens out loud and quiet words so the vocal sits in front of the mix.',
    sat: 'Adds warmth and harmonics so the vocal cuts through on small speakers.',
    doubler: 'Copies of the voice, slightly detuned and late, spread left and right.',
    delay: 'Echoes in time with the song. Sidechain keeps them quiet while you sing, or pumps them with another track.',
    reverb: 'Puts the vocal in a space. Pre-delay keeps the words clear before the tail starts.',
    breath: 'Scan the vocal once and every breath is turned down. Click a breath in the picture to leave it alone.',
  };
  const ICONS = {
    pitch: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    gate: '<path d="M3 18h4V7h10v11h4"/>',
    eq: '<path d="M3 15c3 0 3-7 6-7s3 8 6 8 3-4 6-4"/>',
    deess: '<path d="M17 7.5C16 5.5 14 5 12 5c-3 0-5 1.500-5 3.600 0 5 10 2.500 10 7 0 2.200-2.200 3.400-5 3.400-2.400 0-4.500-.8-5.500-2.800"/>',
    comp: '<path d="M5 4v16h15M5 20L14 10l6-2"/>',
    sat: '<path d="M3 17c4 0 5-10 9-10s5 10 9 10"/>',
    doubler: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
    delay: '<path d="M5 5v14M10 8v8M15 10v4M20 11v2"/>',
    reverb: '<path d="M5 19a3 3 0 0 1 0 .1M5 14a5 5 0 0 1 5 5M5 9a10 10 0 0 1 10 10M5 4a15 15 0 0 1 15 15"/>',
    breath: '<path d="M3 9h11a2.5 2.500 0 1 0-2.500-2.500M3 13h15a2.800 2.800 0 1 1-2.800 2.800M3 17h7"/>',
  };
  const hz = (v) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 1 : 2)} kHz` : `${Math.round(v)} Hz`);
  const ms = (v) => `${v < 10 ? v.toFixed(1) : Math.round(v)} ms`;
  const db = (v) => `${v > 0.05 ? '+' : ''}${v.toFixed(1)} dB`;
  const pct = (v) => `${Math.round(v)}%`;
  const F = {
    hz, ms, db, pct,
    ratio: (v) => `${v.toFixed(1)}:1`,
    sec: (v) => `${v.toFixed(2)} s`,
    ct: (v) => `${Math.round(v)} ct`,
    st: (v) => `${v > 0.05 ? '+' : ''}${v.toFixed(1)} st`,
    n: (v) => String(Math.round(v)),
    q: (v) => v.toFixed(2),
    tone: (v) => (Math.abs(v) < 1 ? 'Neutral' : `${v < 0 ? 'Dark' : 'Bright'} ${Math.abs(Math.round(v))}`),
    breath: (v) => (v <= -59.9 ? 'Cut' : db(v)),
  };
  // [id, label, min, max, default, format, log]
  const KNOBS = {
    pitch: [['retune', 'Retune Speed', 0, 400, 20, 'ms'], ['humanize', 'Humanize', 0, 100, 25, 'pct'], ['formant', 'Formant', -6, 6, 0, 'st'], ['mix', 'Mix', 0, 100, 100, 'pct']],
    gate: [['threshold', 'Threshold', -70, 0, -42, 'db'], ['range', 'Range', -80, 0, -30, 'db'], ['attack', 'Attack', 0.1, 50, 1, 'ms', 1], ['hold', 'Hold', 0, 500, 60, 'ms'], ['release', 'Release', 5, 1000, 120, 'ms', 1]],
    eq: [['f', 'Frequency', 20, 20000, 1000, 'hz', 1], ['g', 'Gain', -18, 18, 0, 'db'], ['q', 'Q', 0.3, 10, 1, 'q', 1], ['output', 'Output', -12, 12, 0, 'db']],
    deess: [['freq', 'Frequency', 2000, 12000, 6500, 'hz', 1], ['threshold', 'Threshold', -50, 0, -28, 'db'], ['reduction', 'Max Reduction', 0, 20, 8, 'db']],
    comp: [['threshold', 'Threshold', -60, 0, -18, 'db'], ['ratio', 'Ratio', 1, 20, 4, 'ratio', 1], ['attack', 'Attack', 0.1, 100, 10, 'ms', 1], ['release', 'Release', 10, 1000, 100, 'ms', 1], ['knee', 'Knee', 0, 24, 6, 'db'], ['makeup', 'Makeup', 0, 24, 4, 'db'], ['mix', 'Mix', 0, 100, 100, 'pct']],
    sat: [['drive', 'Drive', 0, 24, 6, 'db'], ['tone', 'Tone', -100, 100, 0, 'tone'], ['mix', 'Mix', 0, 100, 35, 'pct'], ['output', 'Output', -12, 12, 0, 'db']],
    doubler: [['voices', 'Voices', 1, 4, 2, 'n'], ['detune', 'Detune', 0, 30, 8, 'ct'], ['delay', 'Delay', 5, 40, 18, 'ms'], ['width', 'Width', 0, 200, 120, 'pct'], ['mix', 'Mix', 0, 100, 30, 'pct']],
    delay: [['feedback', 'Feedback', 0, 95, 30, 'pct'], ['hp', 'Low Cut', 20, 2000, 300, 'hz', 1], ['lp', 'High Cut', 1000, 20000, 6000, 'hz', 1], ['mix', 'Mix', 0, 100, 18, 'pct'], ['duck', 'Duck', 0, 100, 40, 'pct'], ['duckthresh', 'Threshold', -60, 0, -30, 'db'], ['duckattack', 'Attack', 1, 200, 10, 'ms', 1], ['duckrelease', 'Release', 20, 2000, 300, 'ms', 1]],
    reverb: [['size', 'Size', 0, 100, 55, 'pct'], ['decay', 'Decay', 0.2, 10, 1.8, 'sec', 1], ['predelay', 'Pre-delay', 0, 200, 25, 'ms'], ['damping', 'Damping', 0, 100, 40, 'pct'], ['lowcut', 'Low Cut', 20, 1000, 200, 'hz', 1], ['mix', 'Mix', 0, 100, 18, 'pct']],
    breath: [['level', 'Breath Level', -60, 6, -12, 'breath'], ['sensitivity', 'Sensitivity', 0, 100, 50, 'pct'], ['fade', 'Fade', 2, 100, 15, 'ms', 1]],
  };
  const CHOICES = {
    deess: [['mode', 'Mode', ['Split', 'Wide']]],
    comp: [['char', 'Character', ['Clean', 'Opto', 'FET', 'VCA']]],
    sat: [['type', 'Type', ['Tape', 'Tube', 'Transistor', 'Digital']]],
    delay: [['time', 'Time', ['1/16', '1/8', '1/8 D', '1/4', '1/4 D', '1/2']], ['pp', 'Mode', ['Stereo', 'Ping-Pong']], ['sc', 'Sidechain', ['Off', 'Vocal', 'Track']]],
    reverb: [['type', 'Type', ['Plate', 'Hall', 'Room', 'Chamber']]],
    breath: [['listen', 'Listen', ['Normal', 'Breaths Only']]],
  };
  const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const SCALES = { Major: [0, 2, 4, 5, 7, 9, 11], Minor: [0, 2, 3, 5, 7, 8, 10], Chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'Maj Pent': [0, 2, 4, 7, 9], 'Min Pent': [0, 3, 5, 7, 10], Blues: [0, 3, 5, 6, 7, 10] };
  const BAND_NAMES = ['Low Cut', 'Low Mid', 'Mid', 'Presence', 'Air'];
  const BREATHS = [4, 13, 22, 31, 40, 49, 58, 67, 76, 85]; // left edge of each example breath, % of the picture

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const RAD = Math.PI / 180;

  // ---------- state ----------
  const scaleNotes = (key, scale) => SCALES[scale].map((i) => (i + NOTES.indexOf(key)) % 12);
  const fresh = () => {
    const s = { order: ['breath', 'pitch', 'gate', 'eq', 'deess', 'comp', 'sat', 'doubler', 'delay', 'reverb'], on: {}, p: {}, preset: {}, chain: '', dirty: false, mix: 100, bypass: false, in: 0, out: 0 };
    KEYS.forEach((m) => {
      s.on[m] = true;
      s.p[m] = {};
      KNOBS[m].forEach(([id, , , , def]) => { s.p[m][id] = def; });
      (CHOICES[m] || []).forEach(([id, , list]) => { s.p[m][id] = list[0]; });
      s.preset[m] = '';
    });
    s.p.pitch.key = 'A';
    s.p.pitch.scale = 'Minor';
    s.p.pitch.notes = scaleNotes('A', 'Minor');
    s.p.delay.time = '1/4';
    s.p.delay.sc = 'Vocal';
    s.skip = [2];
    s.scanned = true;
    s.bands = [{ f: 80, g: 0, q: 0.71 }, { f: 250, g: -2, q: 1.2 }, { f: 1200, g: 0, q: 1 }, { f: 3500, g: 2.5, q: 0.9 }, { f: 11000, g: 3, q: 0.7 }];
    return s;
  };

  const applyModule = (s, m, name) => {
    if (name === 'off') { s.on[m] = false; s.preset[m] = 'Off'; return; }
    const pr = PRESETS[m][name];
    if (!pr) return;
    s.on[m] = true;
    Object.entries(pr).forEach(([k, v]) => {
      if (k === 'bands') v.forEach((b, i) => { s.bands[i] = { f: b.f, g: b.g, q: b.q }; });
      else s.p[m][k] = v;
    });
    s.preset[m] = name;
  };
  const applyChain = (s, name) => {
    KEYS.forEach((m) => { if (CHAINS[name][m]) applyModule(s, m, CHAINS[name][m]); });
    s.chain = name;
    s.dirty = false;
  };

  let S = fresh();
  applyChain(S, 'Pop Lead');
  const slots = { A: null, B: null };
  let slot = 'A';
  let sel = 'comp';
  let view = 'mod';
  let band = 3;
  let undo = null;
  let listening = null; // { t, done }
  let scanning = null;

  // ---------- markup ----------
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const icon = (m) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[m]}</svg>`;

  const root = el(`<div class="avd" translate="no" role="group" aria-label="AutoVox window demo">
    <div class="avd-win">
      <div class="avd-brand"><strong>AUTOVOX</strong><span>Hyard Plugins</span></div>
      <div class="avd-preset avd-pill">
        <button type="button" data-act="chain-prev" aria-label="Previous preset">‹</button>
        <button type="button" data-act="presets" class="avd-preset-name" aria-label="Show vocal presets"></button>
        <button type="button" data-act="chain-next" aria-label="Next preset">›</button>
      </div>
      <div class="avd-top">
        <div class="avd-ab avd-pill" role="group" aria-label="A and B slots"><button type="button" data-ab="A" aria-pressed="true">A</button><button type="button" data-ab="B" aria-pressed="false">B</button></div>
        <button type="button" data-act="bypass" class="avd-btn avd-bypass" aria-pressed="false">Bypass</button>
      </div>
      <div class="avd-orbit"><div class="avd-ring">
        <canvas width="620" height="630" aria-hidden="true"></canvas>
        <button type="button" class="avd-core" data-act="analyze"><strong></strong><span></span></button>
        <button type="button" class="avd-dial" role="slider" aria-label="Mix" aria-valuemin="0" aria-valuemax="100"></button>
      </div></div>
      <div class="avd-panel"></div>
      <p class="avd-sr" role="status" aria-live="polite"></p>
    </div>
  </div>`);

  const win = root.querySelector('.avd-win');
  const ring = root.querySelector('.avd-ring');
  const canvas = ring.querySelector('canvas');
  const g = canvas.getContext('2d');
  const core = ring.querySelector('.avd-core');
  const dial = ring.querySelector('.avd-dial');
  const panel = root.querySelector('.avd-panel');
  const say = (t) => { root.querySelector('.avd-sr').textContent = t; };
  const set = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };

  // ring geometry, in the window's own 1180 x 760 picture, moved to the ring box
  const CX = 310;
  const CY = 312;
  const R = 262;
  const at = (deg, r = R) => ({ x: CX + Math.cos(deg * RAD) * r, y: CY + Math.sin(deg * RAD) * r });
  const slotDeg = (k) => 118 + (k * 304) / 9;

  const lenses = {};
  KEYS.forEach((m) => {
    const node = el(`<div class="avd-lens" data-mod="${m}">
      <button type="button" class="avd-lens-btn" aria-label="${NAMES[m]}. Open. Alt and arrow keys move it in the chain.">${icon(m)}</button>
      <button type="button" class="avd-lens-dot" aria-label="${NAMES[m]} on" aria-pressed="true"></button>
      <span>${NAMES[m]}</span></div>`);
    lenses[m] = node;
    ring.appendChild(node);
  });

  const knobHtml = (id, label, small) => `<div class="avd-knob${small ? ' is-small' : ''}">
    <button type="button" role="slider" data-knob="${id}" aria-label="${label}">
      <svg viewBox="0 0 64 64" aria-hidden="true"><path class="avd-track" d="M13.6 50.4A26 26 0 1 1 50.4 50.4"/><path class="avd-val" d="M13.6 50.4A26 26 0 1 1 50.4 50.4" pathLength="100"/><circle cx="32" cy="32" r="19"/><g><circle class="avd-knob-dot" cx="32" cy="18" r="3"/></g></svg>
    </button><output></output><span>${label}</span></div>`;

  const inOut = [['in', 'In', 270], ['out', 'Out', 350]].map(([id, label, x]) => {
    const node = el(knobHtml(id, label, true));
    node.classList.add('avd-io');
    node.style.setProperty('--io-x', `${x}px`);
    ring.appendChild(node);
    return node;
  });

  // ---------- knobs ----------
  const spec = (id) => {
    if (id === 'in' || id === 'out') return [id, id, -24, 24, 0, 'db'];
    return KNOBS[sel].find((k) => k[0] === id);
  };
  const target = (id) => {
    if (id === 'in' || id === 'out') return [S, id];
    if (sel === 'eq' && id !== 'output') return [S.bands[band], id];
    return [S.p[sel], id];
  };
  const get = (id) => { const [o, k] = target(id); return o[k]; };
  const toNorm = ([, , min, max, , , log], v) => (log ? Math.log(v / min) / Math.log(max / min) : (v - min) / (max - min));
  const fromNorm = ([, , min, max, , fmt, log], n) => {
    const v = log ? min * (max / min) ** n : min + (max - min) * n;
    return fmt === 'n' ? Math.round(v) : v;
  };
  const paintKnob = (node) => {
    const b = node.querySelector('button');
    const k = spec(b.dataset.knob);
    const v = get(k[0]);
    const n = clamp(toNorm(k, v), 0, 1);
    node.querySelector('.avd-val').style.strokeDasharray = `${n * 100} 200`;
    node.querySelector('g').style.transform = `rotate(${n * 270 - 135}deg)`;
    const text = F[k[5]](v);
    set(node.querySelector('output'), text);
    b.setAttribute('aria-valuemin', k[2]);
    b.setAttribute('aria-valuemax', k[3]);
    b.setAttribute('aria-valuenow', Math.round(v * 100) / 100);
    b.setAttribute('aria-valuetext', text);
  };
  const setKnob = (node, v) => {
    const id = node.querySelector('button').dataset.knob;
    const k = spec(id);
    const [o, key] = target(id);
    o[key] = clamp(k[5] === 'n' ? Math.round(v) : v, k[2], k[3]);
    if (id !== 'in' && id !== 'out') { S.dirty = true; paintChain(); paintViz(); }
    paintKnob(node);
    wake();
  };
  let drag = null;
  root.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-knob]');
    if (!b) return;
    e.preventDefault();
    b.focus({ preventScroll: true });
    b.setPointerCapture(e.pointerId);
    drag = { node: b.parentElement, y: e.clientY, x: e.clientX, n: toNorm(spec(b.dataset.knob), get(b.dataset.knob)) };
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const k = spec(drag.node.querySelector('button').dataset.knob);
    const n = clamp(drag.n + (drag.y - e.clientY + (e.clientX - drag.x)) / 180, 0, 1);
    setKnob(drag.node, fromNorm(k, n));
  });
  const endDrag = () => { drag = null; };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('dblclick', (e) => {
    const b = e.target.closest('[data-knob]');
    if (b) setKnob(b.parentElement, spec(b.dataset.knob)[4]);
  });
  const STEP = { ArrowUp: 0.02, ArrowRight: 0.02, ArrowDown: -0.02, ArrowLeft: -0.02, PageUp: 0.1, PageDown: -0.1, Home: -1, End: 1 };
  root.addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-knob]');
    if (b && STEP[e.key] !== undefined) {
      e.preventDefault();
      const k = spec(b.dataset.knob);
      let v = fromNorm(k, clamp(toNorm(k, get(k[0])) + STEP[e.key], 0, 1));
      if (k[5] === 'n') v = get(k[0]) + Math.sign(STEP[e.key]);
      setKnob(b.parentElement, v);
    }
  });

  // ---------- pictures in the panel ----------
  const W = 436;
  const H = 150;
  const svg = (inner, label) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${inner}</svg>`;
  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  const text = (x, y, t, cls = '') => `<text x="${x}" y="${y}" class="${cls}">${t}</text>`;
  const fx = (f) => (Math.log(f / 20) / Math.log(1000)) * W;
  const gy = (gain) => H / 2 - (clamp(gain, -18, 18) / 18) * (H / 2 - 8);
  const bandGain = (b, i, f) => {
    const oct = Math.log2(f / b.f);
    if (i === 0) return f >= b.f ? 0 : oct * 12;
    if (i === 4) return b.g / (1 + Math.exp(-oct * 3));
    return b.g * Math.exp(-((oct * b.q) ** 2) * 1.6);
  };
  let now = 0;
  const env = () => (S.bypass ? 0.5 : 0.5 + 0.3 * Math.sin(now * 2.3) + 0.2 * Math.sin(now * 5.1));

  const VIZ = {
    comp() {
      const p = S.p.comp;
      const x = (d) => 14 + ((d + 60) / 60) * 270;
      const y = (d) => H - 14 - ((d + 60) / 60) * (H - 26);
      const out = (d) => {
        const over = d - p.threshold;
        let o = d;
        if (over > p.knee / 2) o = p.threshold + over / p.ratio;
        else if (over > -p.knee / 2 && p.knee > 0) o = d + ((1 / p.ratio - 1) * (over + p.knee / 2) ** 2) / (2 * p.knee);
        return clamp(o, -60, 0);
      };
      const pts = [];
      for (let d = -60; d <= 0; d += 2) pts.push([x(d), y(out(d))]);
      const input = -30 + env() * 24;
      const gr = Math.max(0, input - out(input));
      return svg(`<path class="avd-dash" d="M${x(p.threshold)} 8V${H - 14}"/><path class="avd-line" d="${path(pts)}"/>
        <circle cx="${x(input)}" cy="${y(out(input))}" r="4" class="avd-fill"/>${text(302, 30, 'Reduction')}${text(302, 50, `${gr.toFixed(1)} dB`, 'avd-big')}
        <rect x="408" y="10" width="14" height="${H - 24}" class="avd-well"/><rect x="408" y="10" width="14" height="${Math.min(1, gr / 24) * (H - 24)}" class="avd-green"/>${text(406, H - 2, 'GR')}
        ${[-48, -36, -24, -12, 0].map((d) => text(x(d) - 6, H - 2, d)).join('')}`, 'Compressor curve');
    },
    eq() {
      const pts = [];
      for (let i = 0; i <= 120; i += 1) {
        const f = 20 * 1000 ** (i / 120);
        pts.push([(i / 120) * W, gy(S.bands.reduce((a, b, j) => a + bandGain(b, j, f), 0))]);
      }
      let spec = '';
      for (let i = 0; i < 60; i += 1) {
        const f = 20 * 1000 ** (i / 60);
        const h = Math.max(2, 110 * Math.exp(-((Math.log2(f / 260) / 2) ** 2)) * (0.3 + 0.7 * Math.abs(Math.sin(i * 1.7 + now * 4))));
        spec += `<rect x="${(i / 60) * W}" y="${H - h}" width="4" height="${h}" class="avd-spec"/>`;
      }
      return svg(`${spec}<path class="avd-dash" d="M0 ${H / 2}H${W}"/><path class="avd-line" d="${path(pts)}"/>${[50, 100, 200, 500, 1000, 2000, 5000, 10000].map((f) => text(fx(f) - 8, H - 3, f >= 1000 ? `${f / 1000}k` : f)).join('')}`, 'EQ curve over a spectrum');
    },
    pitch() {
      const p = S.p.pitch;
      const midi = (v) => H - 10 - ((v - 57) / 15) * (H - 20);
      const allowed = (n) => p.notes.includes(n % 12);
      let rows = '';
      for (let n = 57; n <= 72; n += 1) if (allowed(n)) rows += `<rect x="30" y="${midi(n) - 4}" width="${W - 30}" height="8" class="avd-well"/>`;
      for (let n = 57; n <= 72; n += 3) rows += text(2, midi(n) + 4, NOTES[n % 12] + (Math.floor(n / 12) - 1));
      const sung = [];
      const fixed = [];
      let held = null;
      const k = Math.min(1, p.retune / 200);
      for (let x = 30; x <= W; x += 4) {
        const t = x / 60 + now;
        const v = 64.5 + 4.5 * Math.sin(t * 0.9) + 0.9 * Math.sin(t * 5.3);
        let near = null;
        for (let n = 55; n <= 74; n += 1) if (allowed(n) && (near === null || Math.abs(n - v) < Math.abs(near - v))) near = n;
        const goal = near === null ? v : near + (v - near) * k + p.formant * 0;
        held = held === null ? goal : held + (goal - held) * (p.retune < 4 ? 1 : 1 / (1 + p.retune / 12));
        sung.push([x, midi(v)]);
        fixed.push([x, midi(held)]);
      }
      return svg(`${rows}<path class="avd-dash" d="${path(sung)}"/><path class="avd-line avd-green-line" d="${path(S.on.pitch ? fixed : sung)}"/>`, 'Sung pitch and corrected pitch');
    },
    delay() {
      const p = S.p.delay;
      const beats = { '1/16': 0.25, '1/8': 0.5, '1/8 D': 0.75, '1/4': 1, '1/4 D': 1.5, '1/2': 2 }[p.time];
      const step = beats * 0.5; // seconds at 120 BPM
      let bars = `<rect x="10" y="20" width="5" height="100" class="avd-fill"/>`;
      let level = p.mix / 100;
      const duck = p.sc === 'Off' ? 1 : 1 - (p.duck / 100) * 0.6 * Math.max(0, Math.sin(now * (p.sc === 'Track' ? 12.6 : 2.2)));
      for (let i = 1; i <= 24 && i * step < 3; i += 1) {
        const h = 100 * Math.min(1, level * 3) * duck;
        const up = p.pp === 'Ping-Pong' ? (i % 2 ? -26 : 26) : 0;
        bars += `<rect x="${10 + i * step * 140}" y="${70 - h / 2 + up}" width="5" height="${Math.max(1, h)}" class="avd-fill" opacity=".75"/>`;
        level *= p.feedback / 100;
        if (level < 0.005) break;
      }
      return svg(`${bars}${text(22, 14, `${p.time} = ${Math.round(step * 1000)} ms at 120 BPM`)}${[0, 1, 2].map((s) => text(10 + s * 140, H - 3, `${s}.0s`)).join('')}${text(W - 12, 30, 'L')}${text(W - 12, H - 18, 'R')}`, 'Echoes over time');
    },
    reverb() {
      const p = S.p.reverb;
      const x0 = 10 + (p.predelay / 200) * 40;
      const len = (p.decay / 10) ** 0.55 * (W - 70);
      let bars = `<rect x="8" y="14" width="3" height="${H - 30}" class="avd-fill"/>`;
      const gap = { Plate: 3, Hall: 4, Room: 6, Chamber: 5 }[p.type];
      for (let x = 0; x < len; x += gap) {
        const a = Math.exp(-(x / len) * (3 + p.damping / 40));
        const h = (H - 40) * a * (0.45 + 0.55 * Math.abs(Math.sin(x * 12.9))) * (0.4 + p.mix / 60);
        bars += `<rect x="${x0 + x}" y="${H - 16 - Math.min(H - 34, h)}" width="2" height="${Math.min(H - 34, h)}" class="avd-fill" opacity="${0.35 + a * 0.55}"/>`;
      }
      return svg(`${bars}${text(18, 12, `${p.type}, ${p.decay.toFixed(2)} s tail, starts after ${Math.round(p.predelay)} ms`)}`, 'Reverb tail');
    },
    sat() {
      const p = S.p.sat;
      const d = 1 + p.drive / 3;
      const shape = (v) => {
        if (p.type === 'Digital') return Math.round(clamp(v * d, -1, 1) * 6) / 6;
        const bias = p.type === 'Tube' ? 0.18 : 0;
        if (p.type === 'Transistor') return clamp(v * d * 0.8, -0.8, 0.8) / 0.8;
        return (Math.tanh((v + bias) * d) - Math.tanh(bias * d)) / Math.tanh(d);
      };
      const pts = [];
      for (let i = 0; i <= 100; i += 1) { const v = i / 50 - 1; pts.push([14 + i * 2.7, H / 2 - clamp(shape(v), -1, 1) * (H / 2 - 14)]); }
      let harm = '';
      for (let n = 2; n <= 9; n += 1) {
        const h = Math.max(3, (p.drive / 24) * 90 * (p.mix / 100 + 0.3) / (n - 1) * (p.type === 'Tube' && n % 2 === 0 ? 1.6 : 1) * (0.85 + 0.15 * env()));
        harm += `<rect x="${318 + (n - 2) * 14}" y="${H - 20 - h}" width="8" height="${h}" class="avd-fill"/>${text(319 + (n - 2) * 14, H - 6, n)}`;
      }
      return svg(`<path class="avd-line" d="${path(pts)}"/>${harm}${text(318, 30, 'Harmonics')}${text(14, H - 4, 'In to out')}`, 'Saturation curve and harmonics');
    },
    deess() {
      const p = S.p.deess;
      const pts = [];
      let hit = 0;
      for (let i = 0; i <= 140; i += 1) {
        const f = 20 * 1000 ** (i / 140);
        const s = Math.max(0, Math.sin(now * 3.1)) * 55 * Math.exp(-((Math.log2(f / 7000) / 0.5) ** 2));
        let v = 95 * Math.exp(-((Math.log2(f / 300) / 2.2) ** 2)) * (0.45 + 0.55 * Math.abs(Math.sin(i * 0.55 + now * 3))) + s;
        if (f > p.freq * (p.mode === 'Wide' ? 0.1 : 0.85) && s > 8 && S.on.deess) { const cut = Math.min(v, (p.reduction * (-p.threshold / 40)) * 1.6); v -= cut; hit = Math.max(hit, cut / 3); }
        pts.push([(i / 140) * W, H - 16 - v]);
      }
      return svg(`<rect x="${fx(p.freq * 0.85)}" y="6" width="${fx(p.freq * 1.2) - fx(p.freq * 0.85)}" height="${H - 22}" class="avd-well"/><path class="avd-dash" d="M${fx(p.freq)} 6V${H - 16}"/><path class="avd-line" d="${path(pts)}"/>${text(fx(p.freq) + 6, 18, hz(p.freq))}${text(W - 34, H - 3, hit.toFixed(1))}${[100, 1000, 10000].map((f) => text(fx(f) - 8, H - 3, f >= 1000 ? `${f / 1000}k` : f)).join('')}`, 'Spectrum with the de-essed band');
    },
    gate() {
      const p = S.p.gate;
      const y = (d) => 8 + (-clamp(d, -70, 0) / 70) * (H - 16);
      const lv = (t) => (Math.sin(t * 2.1) > -0.25 ? -20 - 14 * Math.abs(Math.sin(t * 7)) : -56 - 6 * Math.abs(Math.sin(t * 11)));
      const a = [];
      const b = [];
      let open = false;
      for (let x = 30; x <= W; x += 4) {
        const v = lv(now + (x - W) / 90);
        open = v > p.threshold;
        a.push([x, y(v)]);
        b.push([x, y(open || !S.on.gate ? v : v + p.range)]);
      }
      return svg(`<path class="avd-dash" d="M30 ${y(p.threshold)}H${W}"/><path class="avd-dim" d="${path(a)}"/><path class="avd-line" d="${path(b)}"/>${text(34, y(p.threshold) - 4, `Threshold ${db(p.threshold)}`)}${text(W - 50, 16, open ? 'Open' : 'Closed', 'avd-big-s')}${[0, -24, -48].map((d) => text(2, y(d) + 4, d)).join('')}`, 'Gate level and threshold');
    },
    doubler() {
      const p = S.p.doubler;
      let dots = `<circle cx="${W / 2}" cy="96" r="9" class="avd-fill"/>`;
      for (let i = 0; i < p.voices; i += 1) {
        [-1, 1].forEach((side) => {
          const x = W / 2 + side * (18 + (p.width / 200) * 170 * ((i + 1) / p.voices)) + Math.sin(now * 2 + i * side) * p.detune * 0.4;
          const y = 96 + p.delay * 0.9 - 8 + i * 4;
          dots += `<circle cx="${x}" cy="${y}" r="7" class="avd-fill" opacity="${0.25 + p.mix / 140}"/>`;
        });
      }
      return svg(`${dots}${text(10, 16, `${p.voices * 2} extra voices, ${Math.round(p.detune)} ct, ${Math.round(p.delay)} ms`)}${text(10, H - 6, 'L')}${text(W / 2 - 18, H - 6, 'Centre')}${text(W - 16, H - 6, 'R')}`, 'Voices spread left and right');
    },
    breath() {
      const p = S.p.breath;
      const gain = p.level <= -59.9 ? 0 : clamp(10 ** (p.level / 40), 0, 1.25);
      let wave = '';
      const inBreath = (pc) => BREATHS.findIndex((b) => pc >= b && pc < b + 2.6);
      for (let x = 0; x < W; x += 3) {
        const b = inBreath((x / W) * 100);
        let h;
        if (b >= 0 && S.scanned) h = 26 * (S.skip.includes(b) ? 1 : gain) * (p.listen === 'Normal' || !S.skip.includes(b) ? 1 : 0);
        else h = (b >= 0 ? 26 : 35 + 70 * Math.abs(Math.sin(x * 0.11) * Math.sin(x * 0.037))) * (p.listen === 'Breaths Only' && S.scanned ? 0.06 : 1);
        wave += `<rect x="${x}" y="${H / 2 - h / 2 + 6}" width="2" height="${Math.max(1, h)}" class="avd-fill" opacity="${b >= 0 ? 0.95 : 0.4}"/>`;
      }
      const treated = BREATHS.length - S.skip.length;
      return svg(`${wave}${text(8, 14, S.scanned ? `${BREATHS.length} possible breaths, ${treated} treated` : 'Not scanned yet')}`, 'Vocal timeline with breaths marked');
    },
  };
  const LIVE = ['comp', 'eq', 'pitch', 'deess', 'gate', 'doubler', 'sat', 'delay'];

  const paintViz = () => {
    const box = panel.querySelector('.avd-viz-pic');
    if (!box) return;
    box.innerHTML = VIZ[sel]();
    panel.querySelectorAll('[data-band-dot]').forEach((dot) => {
      const b = S.bands[+dot.dataset.bandDot];
      dot.style.left = `${clamp(fx(b.f) / W, 0.01, 0.99) * 100}%`;
      dot.style.top = `${(gy(dot.dataset.bandDot === '0' ? 0 : b.g) / H) * 100}%`;
      dot.classList.toggle('is-on', +dot.dataset.bandDot === band);
    });
    panel.querySelectorAll('[data-breath]').forEach((b) => {
      b.hidden = !S.scanned;
      b.setAttribute('aria-pressed', String(!S.skip.includes(+b.dataset.breath)));
    });
  };

  // ---------- panel ----------
  const seg = (id, label, list, value, kind = 'choice') => `<div class="avd-field"><span>${label}</span><div class="avd-seg" role="group" aria-label="${label}">${list.map((o, i) => `<button type="button" data-${kind}="${kind === 'band' ? i : id}" data-v="${o}" aria-pressed="${kind === 'band' ? i === value : o === value}">${o}</button>`).join('')}</div></div>`;

  const modPanel = () => {
    const p = S.p[sel];
    let extra = '';
    if (sel === 'pitch') {
      extra = `<div class="avd-selects"><label>Key<select data-select="key">${NOTES.map((n) => `<option${n === p.key ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>Scale<select data-select="scale">${[...Object.keys(SCALES), 'Custom'].map((n) => `<option${n === p.scale ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <div class="avd-notes" role="group" aria-label="Notes it may land on">${NOTES.map((n, i) => `<button type="button" data-note="${i}" aria-pressed="${p.notes.includes(i)}">${n}</button>`).join('')}</div>`;
    }
    if (sel === 'eq') extra = seg('band', 'Band', BAND_NAMES, band, 'band');
    extra += (CHOICES[sel] || []).map(([id, label, list]) => seg(id, label, list, p[id])).join('');
    if (sel === 'breath') {
      extra += `<div class="avd-row"><button type="button" class="avd-btn" data-act="scan">${S.scanned ? 'Rescan' : 'Scan vocal'}</button><button type="button" class="avd-btn" data-act="cut" aria-pressed="${p.level <= -59.9}">Cut breaths</button><span data-scan></span></div>`;
    }
    const dots = sel === 'eq' ? BAND_NAMES.map((n, i) => `<button type="button" class="avd-point" data-band-dot="${i}" aria-label="${n} point. Arrow keys move it.">${i + 1}</button>`).join('') : '';
    const breaths = sel === 'breath' ? BREATHS.map((b, i) => `<button type="button" class="avd-breath" data-breath="${i}" style="left:${b}%" data-number="${i + 1}" aria-label="Breath ${i + 1}: turned down"></button>`).join('') : '';
    return `<div class="avd-head"><h3>${NAMES[sel]}</h3><button type="button" class="avd-switch" role="switch" data-act="switch" aria-checked="${S.on[sel]}" aria-label="${NAMES[sel]} on"></button></div>
      <p class="avd-text">${SUBS[sel]}</p>
      <div class="avd-pill avd-mod-preset"><button type="button" data-act="mod-prev" aria-label="Previous ${NAMES[sel]} preset">‹</button><span></span><button type="button" data-act="mod-next" aria-label="Next ${NAMES[sel]} preset">›</button></div>
      <div class="avd-body${S.on[sel] ? '' : ' is-off'}"><div class="avd-viz"><div class="avd-viz-pic"></div>${dots}${breaths}</div>${extra}
      <div class="avd-knobs">${KNOBS[sel].map(([id, label]) => knobHtml(id, label)).join('')}</div></div>`;
  };

  const presetsPanel = () => {
    const groups = {};
    Object.entries(CHAINS).forEach(([name, c]) => { (groups[c.group] = groups[c.group] || []).push(name); });
    return `<div class="avd-head"><h3>Vocal presets</h3><button type="button" class="avd-close" data-act="close" aria-label="Close presets">×</button></div>
      <p class="avd-text">Pick a sound and change it on the ring. A few of the presets are in this demo.</p>
      ${Object.entries(groups).map(([group, names]) => `<h4>${group}</h4><div class="avd-grid">${names.map((n) => `<button type="button" class="avd-btn" data-chain="${n}" aria-pressed="${n === S.chain}">${n}</button>`).join('')}</div>`).join('')}`;
  };

  const resultPanel = () => {
    const lines = [['Low cut', '152 Hz'], ['Mud cut', '-6.0 dB at 200 Hz'], ['Presence / air', '+4.0 dB / 0.0 dB'], ['De-esser', '6.36 kHz, -38.9 dB'], ['Compressor', '-26.9 dB, 2.5:1'], ['Gate threshold', '-62.9 dB'], ['Input gain', '+1.9 dB'], ['Key', 'A major']];
    return `<div class="avd-head"><h3>Set for you</h3></div>
      <p class="avd-text">Example values. The plugin sets these from your own voice, and you can still change all of it.</p>
      <dl class="avd-lines">${lines.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="avd-row"><button type="button" class="avd-btn" data-act="undo">Undo</button><button type="button" class="avd-btn is-light" data-act="keep">Keep it</button></div>`;
  };

  const renderPanel = () => {
    const had = panel.contains(document.activeElement) ? document.activeElement : null;
    const keep = had && ['data-act', 'data-choice', 'data-note', 'data-select', 'data-chain', 'data-knob'].map((a) => (had.hasAttribute(a) ? `[${a}="${had.getAttribute(a)}"]${had.dataset.v ? `[data-v="${had.dataset.v}"]` : ''}` : '')).join('');
    panel.innerHTML = view === 'presets' ? presetsPanel() : view === 'result' ? resultPanel() : modPanel();
    if (view === 'mod') { panel.querySelectorAll('.avd-knob').forEach(paintKnob); paintViz(); paintModPreset(); }
    if (had) (keep && panel.querySelector(keep) || panel.querySelector('button'))?.focus({ preventScroll: true });
  };

  // ---------- the parts around the panel ----------
  const paintChain = () => {
    set(root.querySelector('.avd-preset-name'), (S.chain || 'My vocal') + (S.dirty ? ' •' : ''));
    paintModPreset();
  };
  function paintModPreset() {
    set(panel.querySelector('.avd-mod-preset span'), view === 'mod' ? (S.preset[sel] || 'Default') + (S.dirty ? ' •' : '') : '');
  }
  const paintRing = () => {
    KEYS.forEach((m) => {
      const node = lenses[m];
      if (node.classList.contains('is-drag')) return;
      const p = at(slotDeg(S.order.indexOf(m)));
      node.style.left = `${p.x}px`;
      node.style.top = `${p.y}px`;
      node.classList.toggle('is-sel', m === sel && view === 'mod');
      node.classList.toggle('is-off', !S.on[m]);
      node.querySelector('.avd-lens-dot').setAttribute('aria-pressed', String(S.on[m]));
    });
    const mix = S.bypass ? 0 : S.mix;
    const p = at(135 + mix * 2.7, 190);
    dial.style.left = `${p.x}px`;
    dial.style.top = `${p.y}px`;
    dial.setAttribute('aria-valuenow', Math.round(mix));
    dial.setAttribute('aria-valuetext', `${Math.round(mix)}%`);
  };
  let dialShown = 0;
  const paintCore = () => {
    let big = 'Analyze';
    let small = 'sets the chain for your voice';
    if (listening) {
      big = ['Listening', 'Reading tone', 'Finding S sounds', 'Finding the key'][Math.min(3, Math.floor((listening.t / listening.len) * 4))];
      small = 'demo, click to stop';
    } else if (now < dialShown || S.bypass) {
      big = pct(S.bypass ? 0 : S.mix);
      small = S.bypass ? 'bypassed' : 'mix';
    }
    set(core.querySelector('strong'), big);
    set(core.querySelector('span'), small);
  };
  const paintAll = () => {
    paintChain();
    paintRing();
    paintCore();
    inOut.forEach(paintKnob);
    root.querySelector('.avd-bypass').setAttribute('aria-pressed', String(S.bypass));
    root.classList.toggle('is-bypass', S.bypass);
    root.querySelectorAll('[data-ab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ab === slot)));
    renderPanel();
    wake();
  };

  // ---------- the globe ----------
  const circles = [[0, 0], [30, 0], [60, 0], [90, 0], [120, 0], [150, 0], [68, 90], [112, 40]];
  let spin = 0.6;
  let pointerDeg = 405;
  const draw = () => {
    const live = listening ? 1 : 0;
    g.clearRect(0, 0, 620, 630);
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,.16)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(CX, CY, R, 118 * RAD, 422 * RAD);
    g.stroke();
    // the voice travels round the ring
    if (!S.bypass && !reduced) {
      for (let i = 0; i < 4; i += 1) {
        const p = at(104 + ((now * 70 + i * 83) % 332));
        g.fillStyle = 'rgba(255,255,255,.8)';
        g.shadowColor = '#3dff8f';
        g.shadowBlur = 12;
        g.beginPath();
        g.arc(p.x, p.y, 2.6, 0, 7);
        g.fill();
        g.shadowBlur = 0;
      }
    }
    for (let i = 0; i < 21; i += 1) {
      const deg = 135 + i * 13.5;
      const big = i % 5 === 0;
      const jump = live ? 0.35 + 0.65 * Math.abs(Math.sin(now * 7 + i * 1.9)) : 0;
      const len = (big ? 30 : 18) * (1 + 0.5 * jump);
      const a = at(deg, 172);
      const b = at(deg, 172 + len);
      g.strokeStyle = deg <= pointerDeg + 1 && pointerDeg > 137 ? '#3dff8f' : 'rgba(255,255,255,.22)';
      g.lineWidth = big ? 11 : 8;
      g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
    const push = live ? 0.04 + 0.06 * env() : 0.012 + 0.008 * env();
    const near = new Path2D();
    const far = new Path2D();
    circles.forEach(([tilt, turn], c) => {
      const t = tilt * RAD;
      let last = null;
      for (let i = 0; i <= 64; i += 1) {
        const u = (i / 64) * Math.PI * 2;
        const wob = 1 + push * Math.sin(u * 5 + now * 3 + c);
        let x = Math.cos(u) * wob;
        let y = Math.sin(u) * wob;
        let z = 0;
        [y, z] = [y * Math.cos(turn * RAD), y * Math.sin(turn * RAD)];
        [x, z] = [x * Math.cos(t + spin) - z * Math.sin(t + spin), x * Math.sin(t + spin) + z * Math.cos(t + spin)];
        [y, z] = [y * 0.88 - z * 0.47, y * 0.47 + z * 0.88];
        [x, y] = [x * 0.9 - y * 0.43, x * 0.43 + y * 0.9];
        const pt = [CX + x * 152, CY + y * 152];
        if (last) { const path2 = z > 0 ? near : far; path2.moveTo(last[0], last[1]); path2.lineTo(pt[0], pt[1]); }
        last = pt;
      }
    });
    g.lineCap = 'round';
    g.lineWidth = 1.7;
    g.strokeStyle = 'rgba(255,255,255,.3)';
    g.stroke(far);
    g.lineWidth = 2.3;
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.stroke(near);
    const shade = g.createRadialGradient(CX, CY, 10, CX, CY, 112);
    shade.addColorStop(0, 'rgba(0,0,0,.94)');
    shade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = shade;
    g.beginPath();
    g.arc(CX, CY, 112, 0, 7);
    g.fill();
    const a = at(pointerDeg, live ? 118 : 100);
    const b = at(pointerDeg, 188);
    g.strokeStyle = '#3dff8f';
    g.lineWidth = 15;
    g.lineCap = 'butt';
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  };

  // ---------- animation: only while the demo is on screen ----------
  let raf = 0;
  let seen = true;
  let last = 0;
  let vizAt = 0;
  const frame = (ms2) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (ms2 - last) / 1000 : 0.016);
    last = ms2;
    now += dt;
    if (!reduced) spin += dt * (listening ? 0.7 : 0.07);
    if (listening) {
      listening.t = Math.min(listening.len, (performance.now() - listening.start) / 1000);
    }
    if (scanning) {
      scanning.t = Math.min(scanning.len, (performance.now() - scanning.start) / 1000);
      set(panel.querySelector('[data-scan]'), `Finding breaths ${Math.min(99, Math.round((scanning.t / scanning.len) * 100))}%`);
    }
    const goal = 135 + 2.7 * (listening ? (listening.t / listening.len) * 100 : S.bypass ? 0 : S.mix);
    pointerDeg = reduced ? goal : pointerDeg + (goal - pointerDeg) * Math.min(1, dt * 12);
    draw();
    paintCore();
    if (!reduced && view === 'mod' && LIVE.includes(sel) && now - vizAt > 0.07) { vizAt = now; paintViz(); }
    if (seen && (!reduced || listening || scanning || now < dialShown + 0.1)) raf = requestAnimationFrame(frame);
  };
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

  // ---------- actions ----------
  const open = (m) => {
    sel = m;
    view = 'mod';
    paintRing();
    renderPanel();
    wake();
  };
  const finish = () => {
    listening = null;
    ['eq', 'deess', 'comp', 'gate', 'pitch'].forEach((m) => { S.on[m] = true; S.preset[m] = 'Analyzed'; });
    S.bands = [{ f: 152, g: 0, q: 0.71 }, { f: 200, g: -6, q: 1.4 }, { f: 1200, g: 0, q: 1 }, { f: 3500, g: 4, q: 0.8 }, { f: 11000, g: 0, q: 0.7 }];
    Object.assign(S.p.deess, { freq: 6360, threshold: -38.9 });
    Object.assign(S.p.comp, { threshold: -26.9, ratio: 2.5 });
    S.p.gate.threshold = -62.9;
    Object.assign(S.p.pitch, { key: 'A', scale: 'Major', notes: scaleNotes('A', 'Major') });
    S.in = 1.9;
    S.dirty = true;
    view = 'result';
    paintAll();
    say('Analyze finished. Example settings are in place.');
  };
  const scanned = () => {
    scanning = null;
    S.scanned = true;
    S.skip = [];
    if (view === 'mod' && sel === 'breath') renderPanel();
    say(`${BREATHS.length} breaths found and turned down`);
    wake();
  };
  const analyze = () => {
    if (listening) { clearTimeout(listening.timer); listening = null; undo = null; paintCore(); wake(); say('Stopped'); return; }
    undo = copy(S);
    const len = reduced ? 1.2 : 6;
    listening = { t: 0, len, start: performance.now(), timer: setTimeout(finish, len * 1000) };
    say('Listening');
    wake();
  };
  const stepChain = (d) => {
    const names = Object.keys(CHAINS);
    const i = names.indexOf(S.chain);
    applyChain(S, names[(i + d + names.length) % names.length]);
    paintAll();
    say(`Preset ${S.chain}`);
  };
  const stepModule = (d) => {
    const names = Object.keys(PRESETS[sel]);
    if (!names.length) return;
    let i = names.indexOf(S.preset[sel]);
    if (i < 0 && d < 0) i = 0;
    applyModule(S, sel, names[(i + d + names.length) % names.length]);
    S.dirty = true;
    paintAll();
    say(`${NAMES[sel]}: ${S.preset[sel]}`);
  };
  const toggle = (m) => {
    S.on[m] = !S.on[m];
    paintRing();
    if (view === 'mod' && sel === m) renderPanel();
    say(`${NAMES[m]} ${S.on[m] ? 'on' : 'off'}`);
    wake();
  };
  const ACTS = {
    analyze,
    'chain-prev': () => stepChain(-1),
    'chain-next': () => stepChain(1),
    'mod-prev': () => stepModule(-1),
    'mod-next': () => stepModule(1),
    presets: () => { view = view === 'presets' ? 'mod' : 'presets'; paintRing(); renderPanel(); },
    close: () => open(sel),
    bypass: () => { S.bypass = !S.bypass; dialShown = now + 1; paintAll(); say(S.bypass ? 'Bypassed' : 'Bypass off'); },
    switch: () => toggle(sel),
    keep: () => { undo = null; open(sel); },
    undo: () => { if (undo) S = undo; undo = null; view = 'mod'; paintAll(); say('Undone'); },
    scan: () => { if (scanning) return; S.scanned = false; scanning = { t: 0, len: 2.5, start: performance.now() }; setTimeout(scanned, 2500); renderPanel(); wake(); },
    cut: () => { S.p.breath.level = S.p.breath.level <= -59.9 ? -12 : -60; S.dirty = true; renderPanel(); paintChain(); },
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.act) ACTS[d.act]();
    else if (d.ab && d.ab !== slot) {
      slots[slot] = copy(S);
      slot = d.ab;
      if (slots[slot]) S = copy(slots[slot]);
      paintAll();
      say(`Slot ${slot}`);
    } else if (d.chain) { applyChain(S, d.chain); paintAll(); say(`Preset ${d.chain}`); } else if (d.choice) {
      S.p[sel][d.choice] = d.v;
      S.dirty = true;
      renderPanel();
      paintChain();
    } else if (d.band !== undefined) { band = +d.band; renderPanel(); } else if (d.note !== undefined) {
      const p = S.p.pitch;
      const n = +d.note;
      p.notes = p.notes.includes(n) ? p.notes.filter((x) => x !== n) : [...p.notes, n];
      p.scale = 'Custom';
      renderPanel();
    } else if (d.breath !== undefined) {
      const i = +d.breath;
      S.skip = S.skip.includes(i) ? S.skip.filter((x) => x !== i) : [...S.skip, i];
      b.setAttribute('aria-label', `Breath ${i + 1}: ${S.skip.includes(i) ? 'left alone' : 'turned down'}`);
      paintViz();
    }
    if (d.breath !== undefined || d.note !== undefined) wake();
  });
  root.addEventListener('change', (e) => {
    const s = e.target.dataset.select;
    if (!s) return;
    const p = S.p.pitch;
    p[s] = e.target.value;
    if (p.scale !== 'Custom') p.notes = scaleNotes(p.key, p.scale);
    renderPanel();
    wake();
  });

  // EQ points: drag, or move with the arrow keys
  const moveBand = (i, f, gain) => {
    const b = S.bands[i];
    b.f = clamp(f, 20, 20000);
    if (i > 0 && gain !== null) b.g = clamp(gain, -18, 18);
    S.dirty = true;
    panel.querySelectorAll('.avd-knob').forEach(paintKnob);
    paintViz();
    paintChain();
  };
  const pickBand = (i) => {
    band = i;
    panel.querySelectorAll('[data-band]').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.band === i)));
    panel.querySelectorAll('.avd-knob').forEach(paintKnob);
    paintViz();
  };
  let point = null;
  panel.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-band-dot]');
    if (!b) return;
    e.preventDefault();
    point = +b.dataset.bandDot;
    b.setPointerCapture(e.pointerId);
    pickBand(point);
  });
  panel.addEventListener('pointermove', (e) => {
    if (point === null) return;
    const r = panel.querySelector('.avd-viz').getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1);
    const y = clamp((e.clientY - r.top) / r.height, 0, 1);
    moveBand(point, 20 * 1000 ** x, ((0.5 - y) * H * 18) / (H / 2 - 8));
  });
  panel.addEventListener('pointerup', () => { point = null; });
  panel.addEventListener('pointercancel', () => { point = null; });
  panel.addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-band-dot]');
    if (!b) return;
    const i = +b.dataset.bandDot;
    const step = { ArrowLeft: [1 / 1.08, 0], ArrowRight: [1.08, 0], ArrowUp: [1, 0.5], ArrowDown: [1, -0.5] }[e.key];
    if (!step) return;
    e.preventDefault();
    pickBand(i);
    moveBand(i, S.bands[i].f * step[0], S.bands[i].g + step[1]);
  });

  // the Mix dial: drag its handle, tap a tick, or use the arrow keys
  const setMix = (v) => {
    S.mix = clamp(v, 0, 100);
    if (S.bypass) { S.bypass = false; root.classList.remove('is-bypass'); root.querySelector('.avd-bypass').setAttribute('aria-pressed', 'false'); }
    dialShown = now + 1.2;
    paintRing();
    wake();
  };
  const ringPoint = (e) => {
    const r = ring.getBoundingClientRect();
    const k = 620 / r.width;
    const x = (e.clientX - r.left) * k - CX;
    const y = (e.clientY - r.top) * k - CY;
    let deg = Math.atan2(y, x) / RAD;
    while (deg < 90) deg += 360;
    return { d: Math.hypot(x, y), deg };
  };
  let turning = false;
  dial.addEventListener('pointerdown', (e) => { e.preventDefault(); turning = true; dial.focus({ preventScroll: true }); dial.setPointerCapture(e.pointerId); });
  dial.addEventListener('pointermove', (e) => { if (turning && !listening) setMix((ringPoint(e).deg - 135) / 2.7); });
  dial.addEventListener('pointerup', () => { turning = false; });
  dial.addEventListener('pointercancel', () => { turning = false; });
  dial.addEventListener('keydown', (e) => {
    const step = { ArrowUp: 2, ArrowRight: 2, ArrowDown: -2, ArrowLeft: -2, PageUp: 10, PageDown: -10, Home: -100, End: 100 }[e.key];
    if (!step) return;
    e.preventDefault();
    setMix(S.mix + step);
  });
  canvas.addEventListener('click', (e) => {
    const { d, deg } = ringPoint(e);
    if (d > 165 && d < 212 && !listening) setMix((deg - 135) / 2.7);
  });

  // modules: tap to open, drag or Alt + arrows to move in the chain
  const moveTo = (m, k) => {
    const o = S.order.filter((x) => x !== m);
    o.splice(clamp(k, 0, 9), 0, m);
    S.order = o;
    paintRing();
  };
  let held = null;
  KEYS.forEach((m) => {
    const node = lenses[m];
    const btn = node.querySelector('.avd-lens-btn');
    let moved = false;
    btn.addEventListener('pointerdown', (e) => { held = { m, x: e.clientX, y: e.clientY }; moved = false; btn.setPointerCapture(e.pointerId); });
    btn.addEventListener('pointermove', (e) => {
      if (!held || held.m !== m) return;
      if (!moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 8) return;
      moved = true;
      node.classList.add('is-drag');
      const { d, deg } = ringPoint(e);
      const p = at(deg, R + (d - R) * 0.35);
      node.style.left = `${p.x}px`;
      node.style.top = `${p.y}px`;
      moveTo(m, Math.round((deg - 118) / (304 / 9)));
    });
    const up = () => {
      held = null;
      node.classList.remove('is-drag');
      paintRing();
    };
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('click', () => { if (!moved) open(m); moved = false; });
    btn.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step || !e.altKey) return;
      e.preventDefault();
      moveTo(m, S.order.indexOf(m) + step);
      say(`${NAMES[m]} is number ${S.order.indexOf(m) + 1} in the chain`);
    });
    node.querySelector('.avd-lens-dot').addEventListener('click', () => toggle(m));
  });

  // ---------- size: the plugin's two columns when there's room, one column on phones ----------
  const fit = () => {
    const w = host.clientWidth;
    if (!w) return;
    const narrow = w < 880;
    root.classList.toggle('is-narrow', narrow);
    const orbit = root.querySelector('.avd-orbit');
    if (narrow) {
      const k = Math.min(1, (orbit.clientWidth || w) / 620);
      // Keep ring controls at least 44 CSS pixels after the visual scale.
      ring.style.setProperty('--tap', `${Math.ceil(45 / k)}px`);
      ring.style.transform = `scale(${k})`;
      orbit.style.height = `${630 * k}px`;
      win.style.transform = '';
      root.style.height = '';
    } else {
      const k = Math.min(1, w / 1180);
      ring.style.transform = '';
      orbit.style.height = '';
      win.style.transform = `scale(${k})`;
      root.style.height = `${760 * k}px`;
    }
  };

  const start = () => {
    host.replaceChildren(root);
    paintAll();
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(host);
    else window.addEventListener('resize', fit);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); }).observe(root);
    }
    wake();
  };

  // wait for the stylesheet, so the window never shows unstyled
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'autovox-demo.css?v=2';
  css.onload = start;
  document.head.appendChild(css);
})();
