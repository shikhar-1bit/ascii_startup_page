function asciiLogo(canvas, opts = {}) {
  const O = Object.assign({
    text: "GOOGLE", fps: 60,
    body: [226,226,226], glow: [125,255,190], shade: [135,135,135],   // set glow to [255,255,255] for pure mono
    intro: true, wave: true, mouse: true, glint: true, sparks: true
  }, opts);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  const STACK = '"JetBrains Mono","DejaVu Sans Mono","Noto Sans Mono",monospace';

  // ---- letter bitmaps (5x7), each pixel becomes SX x SY cells ----
  const FONT = {
    G:["01110","10001","10000","10111","10001","10001","01110"],
    O:["01110","10001","10001","10001","10001","10001","01110"],
    L:["10000","10000","10000","10000","10000","10000","11111"],
    E:["11111","10000","10000","11110","10000","10000","11111"],
    "0":["01110","10001","10011","10101","11001","10001","01110"],
    "1":["00100","01100","00100","00100","00100","00100","01110"],
    "2":["01110","10001","00001","00010","00100","01000","11111"],
    "3":["11110","00001","00001","01110","00001","00001","11110"],
    "4":["00010","00110","01010","10010","11111","00010","00010"],
    "5":["11111","10000","10000","11110","00001","00001","11110"],
    "6":["01110","10000","10000","11110","10001","10001","01110"],
    "7":["11111","00001","00010","00100","01000","01000","01000"],
    "8":["01110","10001","10001","01110","10001","10001","01110"],
    "9":["01110","10001","10001","01111","00001","00001","01110"],
    ":":["00000","00100","00100","00000","00100","00100","00000"],
    A:["01110","10001","10001","11111","10001","10001","10001"],
    P:["11110","10001","10001","11110","10000","10000","10000"],
    M:["10001","11011","10101","10101","10001","10001","10001"],
    " ":["00000","00000","00000","00000","00000","00000","00000"]
  };
  const SX=3, SY=2, GAP=1, DEPTH=2, PADX=4, PADY=5, BW=9, INTRO=2.8;
  const n = O.text.length;
  const FW = (n*5 + (n-1)*GAP)*SX, FH = 7*SY;
  const W = FW + DEPTH*2 + PADX*2, H = FH + DEPTH + PADY*2;

  // ---- glyph families, light to dense ----
  const br = m => String.fromCharCode(0x2800 + m);
  const KANA = [...Array(56)].map((_, i) => String.fromCharCode(0xFF66 + i));
  const FAMS = [
    [..."░▒▘▝▖▗▚▞▀▄▌▐▛▜▙▟▓█"],                                   // 0 blocks
    [0x01,0x09,0x15,0x2A,0x6A,0xEA,0xEB,0xFB,0xFF].map(br),     // 1 braille
    [..."╌┄─│┼╪╫╬╋█"],                                           // 2 box lines
    [..."·∙◦◌○◍◎◉●█"],                                           // 3 circles
    [..."·˙∴∵∷≈≋≡≣█"],                                           // 4 math
    KANA                                                         // 5 katakana
  ];
  const ALL = FAMS.flat(), NEAR = [..."░▒╲▚▓"], FAR = [..."·∙░╲"], SPARK = [..."✦✧+·˙"];
  const mix = (a,b,t) => a.map((v,i) => Math.round(v + (b[i]-v)*t));
  let COL = [];
  let SHADE = "";
  function setColors(body, glow) {
    O.body = body;
    O.glow = glow;
    COL = [...Array(8)].map((_, i) => "rgb(" + mix(O.body, O.glow, i/7) + ")");
    SHADE = "rgb(" + O.body.map(value => Math.round(value * 0.6)) + ")";
  }
  setColors(O.body, O.glow);
  const hs = (a,b) => ((a*2654435761 + b*40503) >>> 0);

  // ---- masks: 1 = letter face, 2/3 = shadow layers ----
  const type = new Uint8Array(W*H), face = new Uint8Array(W*H);
  const hash = Float32Array.from({length:W*H}, Math.random);
  const cells = [], faces = [], box = [];
  function rebuildText(text) {
    O.text = text;
    face.fill(0); type.fill(0); cells.length = 0; faces.length = 0;
    [...text].forEach((ch, li) => (FONT[ch] || FONT[" "]).forEach((row, ry) => {
      for (let rx=0; rx<5; rx++) if (row[rx] === "1")
        for (let dy=0; dy<SY; dy++) for (let dx=0; dx<SX; dx++)
          face[(PADY + ry*SY + dy)*W + PADX + (li*(5+GAP) + rx)*SX + dx] = 1;
    }));
    for (let y=0; y<H; y++) for (let x=0; x<W; x++) {
      const i = y*W + x;
      if (face[i]) { type[i] = 1; continue; }
      for (let d=1; d<=DEPTH; d++) {
        const sx = x-2*d, sy = y-d;
        if (sx>=0 && sy>=0 && face[sy*W+sx]) { type[i] = d+1; break; }
      }
    }
    for (let i=0; i<W*H; i++) if (type[i]) { cells.push(i); if (type[i] === 1) faces.push(i); }
  }
  rebuildText(O.text);
  for (let y=PADY; y<PADY+FH+DEPTH; y++) for (let x=PADX; x<PADX+FW+DEPTH*2; x++) box.push(y*W+x);

  // ---- sizing ----
  let cw=0, rh=0, cssW=0, cur="";
  function resize() {
    const w = canvas.clientWidth;
    if (!w || w === cssW) return;
    cssW = w;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cw = w/W; rh = cw/0.6;
    canvas.style.height = rh*H + "px";
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(rh*H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.font = (rh*0.95) + "px " + STACK;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    cur = "";
  }
  function put(g, x, y, a, fs) {
    ctx.globalAlpha = a;
    if (fs !== cur) { ctx.fillStyle = fs; cur = fs; }
    ctx.fillText(g, x, y);
  }

  // ---- pointer (eased, so motion stays smooth) ----
  let hasPtr=false, tx=0, ty=0, mx=0, my=0, ms=0;
  addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (!hasPtr) { mx = tx; my = ty; }
    hasPtr = true;
  });
  addEventListener("pointerout", e => { if (!e.relatedTarget) hasPtr = false; });

  const sp = []; let acc = 0;

  function draw(T, dt) {
    ctx.clearRect(0, 0, cssW, H*rh);
    const anim = !still;
    const intro = O.intro && anim && T < INTRO, list = intro ? box : cells;
    const gt = (T - INTRO + 4) % 7;
    const gpos = (O.glint && anim && T > INTRO && gt < 2.6) ? gt/2.6*(W + 2*H + 2*BW) - BW : -1e9;
    ms += ((hasPtr && O.mouse && anim ? 1 : 0) - ms) * Math.min(1, dt*8);
    const ke = Math.min(1, dt*14); mx += (tx-mx)*ke; my += (ty-my)*ke;
    const R = rh*5, R2 = R*R;

    for (let q=0; q<list.length; q++) {
      const i = list[q], k = type[i], x = i % W, y = (i/W)|0, h = hash[i];
      let X = (x+.5)*cw, Y = (y+.5)*rh;

      // intro: static noise condenses into the logo, left to right
      const p = intro ? (T - (x/W*1.5 + h*0.6))/0.7 : 2;
      if (p < 1) {
        const c = Math.max(0, p), g = ALL[hs(i, Math.floor(T*(18 - 14*c))) % ALL.length];
        if (k === 0) put(g, X, Y, 0.14*(1-c), COL[7]);
        else put(g, X, Y, 0.3 + 0.7*c, COL[Math.round(7*(1-c))]);
        continue;
      }
      if (k === 0) continue;

      if (anim && O.wave) Y += Math.sin(x*0.12 + T*1.3 + k*0.5)*rh*0.16;
      let near = 0;
      if (ms > 0.01) {
        const dx = X-mx, dy = Y-my, d2 = dx*dx + dy*dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1; near = 1 - d/R; near *= near;
          X += dx/d*near*rh*1.8*ms; Y += dy/d*near*rh*1.8*ms; near *= ms;
        }
      }
      const v = 0.5 + 0.5*Math.sin(x*0.11 + T*1.1 + Math.sin(y*0.45 - T*0.7)*1.6);
      const b = gpos > -1e8 ? Math.exp(-(((x + y*2 - gpos)/BW) ** 2)) : 0;
      let fam = Math.floor((((x*.018 + y*.045 + T*.07 + .35*Math.sin(x*.05 - T*.3 + y*.2)) % 1) + 1) % 1 * FAMS.length);
      if (near > 0.15) fam = 3;
      if (b > 0.25) fam = 5;

      if (k === 1) {
        const r = FAMS[fam], u = 0.45 + 0.55*Math.min(1, v + b*0.6 + near*0.5);
        let gi = Math.min(r.length-1, Math.floor(u*r.length));
        if (fam === 5) gi = (gi + hs(i,7)) % r.length;
        put(r[gi], X, Y, Math.min(1, 0.8 + 0.2*v + b*0.2), COL[Math.round(Math.min(1, b + near*0.5)*7)]);
      } else {
        const s = k === 2 ? NEAR : FAR;
        put(s[Math.min(s.length-1, (v*s.length)|0)], X, Y, 0.2 + 0.2*v + b*0.25, SHADE);
      }
    }

    // embers drifting off the letters
    if (O.sparks && anim && T > INTRO*0.7) {
      acc += dt*24;
      while (acc >= 1 && sp.length < 110) {
        acc--;
        const i = faces[(Math.random()*faces.length)|0];
        sp.push({ x: i%W + Math.random(), y: (i/W)|0, vx: (Math.random()-.4)*1.5,
                  vy: -(0.9 + Math.random()*1.7), life: 1.3 + Math.random()*1.6, age: 0, ph: Math.random()*6.3 });
      }
      acc = Math.min(acc, 2);
    }
    for (let j=sp.length-1; j>=0; j--) {
      const s = sp[j]; s.age += dt;
      if (s.age >= s.life) { sp.splice(j,1); continue; }
      s.x += (s.vx + Math.sin(s.age*3 + s.ph)*0.7)*dt; s.y += s.vy*dt;
      const k = s.age/s.life;
      put(SPARK[Math.min(SPARK.length-1, (k*SPARK.length)|0)], s.x*cw, (s.y+.5)*rh, (1-k)*0.9, COL[7]);
    }
  }

  let raf=0, last=0, T=0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000/O.fps - 2) return;
    const dt = Math.min((now-last)/1000, 0.05); last = now; T += dt;
    draw(T, dt);
    if (O.onFrame) O.onFrame();
  }
  new ResizeObserver(() => { resize(); if (still) draw(99, 0); }).observe(canvas);
  resize();
  if (still) draw(99, 0); else raf = requestAnimationFrame(frame);

  return {
    start() { if (!raf) raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    replay() { if (!still) { T = 0; sp.length = 0; } },
    setText(text) {
      if (text.length !== n) return false;
      rebuildText(text);
      return true;
    },
    setColors(body, glow) { setColors(body, glow); }
  };
}
const logo = asciiLogo(document.getElementById("ascii-logo"));
addEventListener("keydown", e => {
  if (e.code === "Space" && !e.target.closest("input, button, textarea, select, a")) {
    e.preventDefault();
    logo.replay();
  }
});
