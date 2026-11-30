/* Mises en situation animées : moteur de rendu Canvas + scénarios */
(function () {
  'use strict';
  const W = 960, H = 540;

  /* ---------- Aides de trajectoire ---------- */
  function arc(cx, cy, r, a0, a1, t0, t1, n = 16) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, a = (a0 + (a1 - a0) * k) * Math.PI / 180;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), t0 + (t1 - t0) * k]);
    }
    return pts;
  }
  function posAt(path, t) {
    if (t <= path[0][2]) return [path[0][0], path[0][1]];
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      if (t <= b[2]) {
        const k = b[2] === a[2] ? 1 : (t - a[2]) / (b[2] - a[2]);
        const s = k * k * (3 - 2 * k) * 0.35 + k * 0.65; // léger lissage
        return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      }
    }
    const l = path[path.length - 1];
    return [l[0], l[1]];
  }
  const inRanges = (rs, t) => (rs || []).some(([a, b]) => t >= a && t <= b);
  const stateAt = (tl, t) => { let s = tl[0][1]; tl.forEach(([tt, v]) => { if (t >= tt) s = v; }); return s; };

  /* ---------- Décors ---------- */
  const C = { grass: '#5d9b4c', road: '#4a4e57', side: '#b9bcc4', line: '#f4f4f4', curb: '#8d9099' };
  function dashed(ctx, x1, y1, x2, y2, dash = [26, 20], w = 4, col = C.line) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  }
  function trees(ctx, list) {
    list.forEach(([x, y, r]) => { ctx.fillStyle = '#3f7d36'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#4f9443'; ctx.beginPath(); ctx.arc(x - r * .25, y - r * .25, r * .6, 0, 7); ctx.fill(); });
  }
  function houses(ctx, list) {
    list.forEach(([x, y, w, h, c]) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, y + h / 2, w, h / 2); });
  }
  const LAYOUTS = {
    cross(ctx, o) {
      ctx.fillStyle = o.city ? C.side : C.grass; ctx.fillRect(0, 0, W, H);
      if (o.city) houses(ctx, [[20, 20, 160, 150, '#c98d6b'], [200, 30, 180, 140, '#d9b48a'], [600, 20, 160, 150, '#a9b7c9'], [780, 30, 170, 140, '#c4a1b8'], [20, 370, 170, 150, '#b7c79a'], [210, 380, 170, 140, '#d1a77f'], [600, 380, 160, 140, '#9fb2c8'], [780, 370, 170, 150, '#c9b38f']]);
      else trees(ctx, [[120, 90, 40], [300, 120, 30], [700, 80, 38], [860, 140, 30], [140, 450, 36], [320, 430, 28], [700, 460, 40], [860, 420, 30]]);
      ctx.fillStyle = C.road; ctx.fillRect(0, 210, W, 120); ctx.fillRect(420, 0, 120, H);
      dashed(ctx, 0, 270, 400, 270); dashed(ctx, 560, 270, W, 270); dashed(ctx, 480, 0, 480, 190); dashed(ctx, 480, 350, 480, H);
    },
    straight(ctx, o) {
      ctx.fillStyle = o.city ? C.side : C.grass; ctx.fillRect(0, 0, W, H);
      if (o.city) { houses(ctx, [[0, 20, 200, 140, '#c98d6b'], [220, 30, 200, 130, '#d9b48a'], [440, 20, 220, 140, '#a9b7c9'], [680, 30, 280, 130, '#c4a1b8'], [0, 390, 230, 140, '#b7c79a'], [250, 400, 200, 130, '#d1a77f'], [470, 390, 220, 140, '#9fb2c8'], [710, 400, 250, 130, '#c9b38f']]); }
      else trees(ctx, [[80, 100, 38], [260, 70, 30], [470, 110, 40], [700, 80, 34], [890, 120, 36], [120, 440, 34], [380, 460, 40], [620, 430, 30], [860, 450, 38]]);
      ctx.fillStyle = C.road; ctx.fillRect(0, 200, W, 140);
      if (o.city) { ctx.fillStyle = '#d3d5db'; ctx.fillRect(0, 170, W, 30); ctx.fillRect(0, 340, W, 34); ctx.fillStyle = C.curb; ctx.fillRect(0, 198, W, 3); ctx.fillRect(0, 339, W, 3); }
      if (o.continuous) { ctx.fillStyle = C.line; ctx.fillRect(0, 268, W, 4); } else if (o.contTo) { ctx.fillStyle = C.line; ctx.fillRect(0, 268, o.contTo, 4); dashed(ctx, o.contTo, 270, W, 270); } else dashed(ctx, 0, 270, W, 270);
      if (!o.city) { ctx.fillStyle = C.line; ctx.fillRect(0, 204, W, 3); ctx.fillRect(0, 333, W, 3); }
    },
    highway(ctx) {
      ctx.fillStyle = C.grass; ctx.fillRect(0, 0, W, H);
      trees(ctx, [[100, 60, 34], [350, 50, 28], [640, 70, 36], [880, 50, 30], [200, 505, 30], [860, 500, 34]]);
      ctx.fillStyle = '#7c8088'; ctx.fillRect(0, 120, W, 6);
      ctx.fillStyle = C.road; ctx.fillRect(0, 140, W, 290);
      ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(620, 430); ctx.lineTo(760, 430); ctx.lineTo(620, 470); ctx.lineTo(0, 470); ctx.fill();
      ctx.fillStyle = C.line; ctx.fillRect(0, 148, W, 4);
      dashed(ctx, 0, 230, W, 230, [40, 30]); dashed(ctx, 0, 310, W, 310, [40, 30]);
      ctx.fillRect(620, 390, W - 620, 4); dashed(ctx, 0, 392, 620, 392, [14, 10], 6);
      ctx.fillRect(0, 468, 620, 3);
      ctx.fillStyle = '#9aa0a8'; ctx.fillRect(0, 486, W, 5);
    },
    roundabout(ctx) {
      ctx.fillStyle = C.grass; ctx.fillRect(0, 0, W, H);
      trees(ctx, [[110, 90, 40], [830, 90, 36], [120, 450, 34], [840, 450, 40]]);
      ctx.fillStyle = C.road; ctx.fillRect(0, 210, W, 120); ctx.fillRect(420, 0, 120, H);
      ctx.beginPath(); ctx.arc(480, 270, 175, 0, 7); ctx.fill();
      ctx.fillStyle = C.grass; ctx.beginPath(); ctx.arc(480, 270, 78, 0, 7); ctx.fill();
      ctx.fillStyle = '#e9e2c6'; ctx.beginPath(); ctx.arc(480, 270, 78, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = '#e9e2c6'; ctx.stroke();
      ctx.fillStyle = '#5d9b4c'; ctx.beginPath(); ctx.arc(480, 270, 72, 0, 7); ctx.fill();
      trees(ctx, [[480, 270, 28]]);
      dashed(ctx, 0, 270, 300, 270); dashed(ctx, 660, 270, W, 270); dashed(ctx, 480, 0, 480, 95); dashed(ctx, 480, 445, 480, H);
      [[300, 210, 300, 330], [660, 210, 660, 330], [420, 95, 540, 95], [420, 445, 540, 445]].forEach(l => dashed(ctx, ...l, [10, 8], 5));
    },
  };

  const marks = {
    crosswalk(ctx, m) {
      ctx.fillStyle = C.line;
      if (m.dir === 'v') for (let y = m.y; y < m.y + m.h; y += 22) ctx.fillRect(m.x, y, m.w, 12);
      else for (let x = m.x; x < m.x + m.w; x += 22) ctx.fillRect(x, m.y, 12, m.h);
    },
    rails(ctx, m) {
      ctx.fillStyle = '#6b5a45'; for (let y = 0; y < H; y += 16) ctx.fillRect(m.x - 18, y, 36, 6);
      ctx.fillStyle = '#c9ccd2'; ctx.fillRect(m.x - 11, 0, 4, H); ctx.fillRect(m.x + 7, 0, 4, H);
    },
    cones(ctx, m) { m.pts.forEach(([x, y]) => { ctx.fillStyle = '#ff7a00'; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 8, y + 7); ctx.lineTo(x - 8, y + 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, y - 1, 8, 3); }); },
    stopline(ctx, m) { ctx.fillStyle = C.line; ctx.fillRect(m.x, m.y, m.w, m.h); },
  };

  /* ---------- Véhicules et usagers ---------- */
  const SIZES = { train: [340, 32], tram: [160, 30], tractor: [40, 28], car: [46, 24], truck: [100, 32], bus: [96, 32], moto: [28, 12], bike: [26, 8], ambulance: [56, 26] };
  function drawVehicle(ctx, e, t) {
    const [L, Wd] = SIZES[e.type] || SIZES.car;
    const col = e.color || '#d23b3b';
    // corps
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-L / 2 + 3, -Wd / 2 + 4, L, Wd);
    ctx.fillStyle = e.type === 'bus' ? '#f5c518' : e.type === 'ambulance' ? '#f4f4f4' : e.type === 'train' ? '#3a4f7a' : e.type === 'tram' ? '#e8f4f2' : e.type === 'tractor' ? '#3c8c3c' : col;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-L / 2, -Wd / 2, L, Wd, e.type === 'bike' ? 3 : 7) : ctx.rect(-L / 2, -Wd / 2, L, Wd); ctx.fill();
    if (e.type === 'bike' || e.type === 'moto') {
      ctx.fillStyle = e.type === 'bike' ? '#ffb020' : '#222'; ctx.beginPath(); ctx.arc(0, 0, e.type === 'bike' ? 6 : 7, 0, 7); ctx.fill();
      return;
    }
    // vitres
    ctx.fillStyle = 'rgba(20,30,50,.75)';
    if (e.type === 'train' || e.type === 'tram') { ctx.fillStyle = e.type === 'train' ? '#d6e0f0' : '#1aa39a'; for (let x = -L / 2 + 10; x < L / 2 - 10; x += 20) { ctx.fillRect(x, -Wd / 2 + 3, 12, 5); ctx.fillRect(x, Wd / 2 - 8, 12, 5); } ctx.fillStyle = e.type === 'train' ? '#e33' : '#1aa39a'; ctx.fillRect(L / 2 - 8, -Wd / 2, 8, Wd); ctx.fillRect(-L / 2, -Wd / 2, 8, Wd); return; }
    if (e.type === 'tractor') { ctx.fillStyle = '#222'; ctx.fillRect(-L / 2 - 2, -Wd / 2 - 4, 16, 6); ctx.fillRect(-L / 2 - 2, Wd / 2 - 2, 16, 6); ctx.fillStyle = 'rgba(20,30,50,.75)'; ctx.fillRect(-6, -8, 12, 16); if (Math.floor(t * 3) % 2) { ctx.fillStyle = '#ffa000'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill(); } return; }
    if (e.type === 'truck') { ctx.fillStyle = '#e6e6e6'; ctx.fillRect(-L / 2, -Wd / 2, L - 26, Wd); ctx.fillStyle = 'rgba(20,30,50,.75)'; ctx.fillRect(L / 2 - 14, -Wd / 2 + 4, 8, Wd - 8); }
    else if (e.type === 'bus') { for (let x = -L / 2 + 8; x < L / 2 - 14; x += 14) { ctx.fillRect(x, -Wd / 2 + 2, 10, 5); ctx.fillRect(x, Wd / 2 - 7, 10, 5); } ctx.fillRect(L / 2 - 10, -Wd / 2 + 4, 6, Wd - 8); ctx.fillStyle = '#111'; ctx.font = 'bold 9px Arial'; ctx.textAlign = 'center'; ctx.fillText('ÉCOLE', -6, 4); }
    else { ctx.fillRect(L * .12, -Wd / 2 + 3, L * .2, Wd - 6); ctx.fillRect(-L * .36, -Wd / 2 + 4, L * .14, Wd - 8); }
    if (e.type === 'ambulance') {
      ctx.fillStyle = '#e02a2a'; ctx.fillRect(-12, -2, 18, 4); ctx.fillRect(-5, -9, 4, 18);
      const on = Math.floor(t * 6) % 2;
      ctx.fillStyle = on ? '#2d6bff' : '#ff3030'; ctx.beginPath(); ctx.arc(8, -8, 5, 0, 7); ctx.fill();
      ctx.fillStyle = on ? '#ff3030' : '#2d6bff'; ctx.beginPath(); ctx.arc(8, 8, 5, 0, 7); ctx.fill();
      ctx.fillStyle = on ? 'rgba(45,107,255,.25)' : 'rgba(255,48,48,.25)'; ctx.beginPath(); ctx.arc(8, 0, 34, 0, 7); ctx.fill();
    }
    // feux stop
    if (inRanges(e.brake, t)) { ctx.fillStyle = '#ff2020'; ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 14; ctx.fillRect(-L / 2 - 2, -Wd / 2 + 2, 4, 6); ctx.fillRect(-L / 2 - 2, Wd / 2 - 8, 4, 6); ctx.shadowBlur = 0; }
    // warnings
    if (inRanges(e.hazard, t) && Math.floor(t * 3) % 2) { ctx.fillStyle = '#ffa000'; ctx.shadowColor = '#ffa000'; ctx.shadowBlur = 14; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => ctx.fillRect(a * L / 2 - 3, b * Wd / 2 - 3, 6, 6)); ctx.shadowBlur = 0; }
    // clignotant droit / gauche
    if (e.blink && inRanges(e.blink.r, t) && Math.floor(t * 3) % 2) { const s = e.blink.side === 'right' ? 1 : -1; ctx.fillStyle = '#ffa000'; ctx.shadowColor = '#ffa000'; ctx.shadowBlur = 14; ctx.fillRect(L / 2 - 5, s * Wd / 2 - 3, 6, 6); ctx.fillRect(-L / 2 - 1, s * Wd / 2 - 3, 6, 6); ctx.shadowBlur = 0; }
    // portière
    if (e.door != null && t >= e.door) {
      const k = Math.min(1, (t - e.door) / .4); ctx.save(); ctx.translate(L * .05, -Wd / 2); ctx.rotate(-k * 1.0); ctx.fillStyle = col; ctx.fillRect(0, -3, 18, 4); ctx.restore();
    }
  }
  function drawPed(ctx, e, t) {
    const child = e.type === 'child';
    const r = child ? 7 : 9;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(3, 3, r + 3, 0, 7); ctx.fill();
    ctx.fillStyle = e.color || (child ? '#ff6f3c' : '#7a4fd6'); ctx.beginPath(); ctx.ellipse(0, 0, r + 3, r - 1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f1c7a0'; ctx.beginPath(); ctx.arc(0, 0, r - 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b2a1a'; ctx.beginPath(); ctx.arc(0, -1, r - 4, Math.PI, 0); ctx.fill();
  }
  function drawBall(ctx, e, t) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e02a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 8, t * 6, t * 6 + 2); ctx.stroke();
  }
  function drawLight(ctx, o, t) {
    const st = stateAt(o.states, t);
    ctx.save(); ctx.translate(o.x, o.y);
    if (o.kind === 'pn') {
      ctx.fillStyle = '#111'; ctx.fillRect(-28, -14, 56, 28); ctx.fillStyle = '#fff'; ctx.fillRect(-2, 14, 4, 30);
      const on = st === 'on', k = Math.floor(t * 3) % 2;
      [[-14, k], [14, 1 - k]].forEach(([x, a]) => { ctx.fillStyle = on && a ? '#ff2b2b' : '#3a1a1a'; if (on && a) { ctx.shadowColor = '#f00'; ctx.shadowBlur = 18; } ctx.beginPath(); ctx.arc(x, 0, 9, 0, 7); ctx.fill(); ctx.shadowBlur = 0; });
      ctx.restore(); return;
    }
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-13, -36, 26, 72, 6) : ctx.rect(-13, -36, 26, 72); ctx.fill();
    [['red', '#ff2b2b', -22], ['orange', '#ffa000', 0], ['green', '#22d36b', 22]].forEach(([n, c, y]) => {
      ctx.fillStyle = st === n ? c : '#333'; if (st === n) { ctx.shadowColor = c; ctx.shadowBlur = 18; }
      ctx.beginPath(); ctx.arc(0, y, 8, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    });
    ctx.restore();
  }

  /* ---------- Lecteur ---------- */
  const imgCache = {};
  function signImg(key) {
    if (imgCache[key]) return imgCache[key];
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(window.renderSign(key).replace('class="sign" ', ''));
    return (imgCache[key] = img);
  }

  function createPlayer(canvas, sc) {
    const ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    const heads = {};
    const rainDrops = Array.from({ length: 160 }, () => [Math.random() * W, Math.random() * H]);
    (sc.signs || []).forEach(s => signImg(s.sign));
    let t = 0, raf = null, target = 0, last = 0, onEnd = null, playing = false;

    function heading(e, i, p) {
      const p2 = posAt(e.path, t + 0.06), p0 = posAt(e.path, Math.max(0, t - 0.06));
      const dx = p2[0] - p0[0], dy = p2[1] - p0[1];
      if (Math.hypot(dx, dy) > 0.4) heads[i] = Math.atan2(dy, dx);
      if (heads[i] == null) { const a = e.path[0], b = e.path[1] || [a[0] + 1, a[1]]; heads[i] = Math.atan2(b[1] - a[1], b[0] - a[0]); }
      return e.angle != null ? e.angle : heads[i];
    }

    function draw() {
      LAYOUTS[sc.layout](ctx, sc.opts || {});
      (sc.marks || []).forEach(m => marks[m.type](ctx, m));
      // entités
      const ents = sc.entities.map((e, i) => ({ e, i, p: posAt(e.path, t) }));
      ents.forEach(({ e, i, p }) => {
        if (e.from != null && t < e.from) return;
        ctx.save(); ctx.translate(p[0], p[1]);
        if (e.ego) {
          ctx.fillStyle = 'rgba(47,91,234,.22)'; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fill();
        }
        ctx.rotate(heading(e, i, p));
        if (e.type === 'ped' || e.type === 'child') drawPed(ctx, e, t);
        else if (e.type === 'ball') drawBall(ctx, e, t);
        else drawVehicle(ctx, e, t);
        ctx.restore();
      });
      (sc.lights || []).forEach(l => drawLight(ctx, l, t));
      (sc.signs || []).forEach(s => { const im = imgCache[s.sign]; if (im && im.complete) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 8; ctx.drawImage(im, s.x - (s.size || 56) / 2, s.y - (s.size || 56) / 2, s.size || 56, s.size || 56); ctx.restore(); } });

      if (sc.tunnel) {
        const x1 = sc.tunnel.x1;
        ctx.fillStyle = '#6e6658'; ctx.fillRect(x1, 0, W - x1, 196); ctx.fillRect(x1, 344, W - x1, H - 344);
        ctx.fillStyle = 'rgba(8,10,18,.62)'; ctx.fillRect(x1, 196, W - x1, 148);
        ctx.fillStyle = '#4a4438'; ctx.fillRect(x1 - 14, 180, 14, 180);
        for (let x = x1 + 40; x < W; x += 90) { ctx.fillStyle = '#ffd98a'; ctx.shadowColor = '#ffcc66'; ctx.shadowBlur = 12; ctx.fillRect(x, 200, 22, 4); ctx.shadowBlur = 0; }
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ents.forEach(({ e, i, p }) => { if (p[0] < x1 - 30 || !['car', 'truck'].includes(e.type)) return; const a = heads[i] || 0; const g = ctx.createRadialGradient(p[0], p[1], 8, p[0], p[1], 150); g.addColorStop(0, 'rgba(255,245,200,.45)'); g.addColorStop(1, 'rgba(255,245,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.arc(p[0], p[1], 150, a - .3, a + .3); ctx.fill(); });
        ctx.restore();
      }
      // météo / nuit
      const fx = sc.fx || {};
      if (fx.night) {
        ctx.fillStyle = 'rgba(5,10,30,.78)'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ents.forEach(({ e, i, p }) => {
          if (!['car', 'truck', 'bus', 'ambulance'].includes(e.type)) return;
          const a = heads[i] || 0, beam = e.beams ? stateAt(e.beams, t) : 'low', len = beam === 'high' ? 420 : 170, spread = beam === 'high' ? .32 : .26;
          const g = ctx.createRadialGradient(p[0], p[1], 10, p[0], p[1], len);
          g.addColorStop(0, beam === 'high' ? 'rgba(255,250,210,.55)' : 'rgba(255,245,200,.45)'); g.addColorStop(1, 'rgba(255,245,200,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.arc(p[0], p[1], len, a - spread, a + spread); ctx.closePath(); ctx.fill();
        });
        ctx.restore();
        ents.forEach(({ e, i, p }) => { if (!['car', 'truck', 'bus'].includes(e.type)) return; const a = heads[i] || 0, L = (SIZES[e.type] || SIZES.car)[0] / 2; ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(p[0] - Math.cos(a) * L, p[1] - Math.sin(a) * L, 3, 0, 7); ctx.fill(); });
      }
      if (fx.fog) {
        const ego = ents.find(x => x.e.ego);
        const c = ego ? ego.p : [W / 2, H / 2];
        const g = ctx.createRadialGradient(c[0], c[1], 40, c[0], c[1], 260);
        g.addColorStop(0, 'rgba(225,230,236,.15)'); g.addColorStop(1, 'rgba(225,230,236,.94)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      if (fx.rain) {
        ctx.strokeStyle = 'rgba(200,215,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath();
        rainDrops.forEach(d => { const y = (d[1] + t * 900) % H, x = (d[0] - t * 200 + W) % W; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 18); }); ctx.stroke();
      }
      // étiquette VOUS
      ents.filter(x => x.e.ego).forEach(({ p }) => {
        ctx.font = 'bold 15px Inter, Arial'; ctx.textAlign = 'center';
        ctx.fillStyle = '#2f5bea'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p[0] - 28, p[1] - 58, 56, 22, 11) : ctx.rect(p[0] - 28, p[1] - 58, 56, 22); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText('VOUS', p[0], p[1] - 42);
      });
      // HUD
      const cap = sc.captions ? stateAt([[0, '']].concat(sc.captions), t) : '';
      if (cap) {
        ctx.font = '600 20px Inter, Arial'; const w = ctx.measureText(cap).width + 36;
        ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(W / 2 - w / 2, H - 58, w, 40, 10) : ctx.rect(W / 2 - w / 2, H - 58, w, 40); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(cap, W / 2, H - 31);
      }
      if (sc.hud) { ctx.font = 'bold 16px Inter, Arial'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(14, 14, ctx.measureText(sc.hud).width + 24, 34); ctx.fillStyle = '#fff'; ctx.fillText(sc.hud, 26, 37); }
    }

    function frame(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      t = Math.min(target, t + dt);
      draw();
      if (t < target) raf = requestAnimationFrame(frame);
      else { playing = false; raf = null; const cb = onEnd; onEnd = null; cb && cb(t); }
      api.onTime && api.onTime(t);
    }
    const api = {
      get t() { return t; }, get playing() { return playing; },
      play(to, cb) { target = to; onEnd = cb; if (!raf) { playing = true; last = performance.now(); raf = requestAnimationFrame(frame); } },
      seek(v) { t = v; for (const k in heads) delete heads[k]; draw(); api.onTime && api.onTime(t); },
      pause() { if (raf) cancelAnimationFrame(raf); raf = null; playing = false; },
      destroy() { api.pause(); },
      draw,
    };
    Object.values(imgCache).forEach(im => { if (!im.complete) im.onload = () => !playing && draw(); });
    draw();
    return api;
  }

  /* ---------- Scénarios ---------- */
  const ringCar = arc(480, 270, 125, 200, -160, 0.4, 7.4, 40);
  window.SITUATIONS = [
    {
      id: 'prio-droite', theme: 'C', title: 'Intersection sans signalisation', layout: 'cross', opts: { city: true }, hud: 'Agglomération · 50 km/h',
      qAt: 2.8, dur: 7.5, captions: [[0.2, 'Vous arrivez à une intersection sans panneau ni feu…'], [2.9, ''], [3.2, 'Le véhicule venant de droite est prioritaire']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[510, 600, 0], [510, 380, 2.8], [510, 372, 3.2], [510, 372, 4.8], [510, -60, 7]], brake: [[2.4, 4.8]] },
        { type: 'car', color: '#d23b3b', path: [[1010, 240, 0], [700, 240, 2.8], [-80, 240, 5.6]] },
      ],
      q: 'Quel comportement dois-je adopter ?', c: ['Je passe, la voie est assez large', 'Je cède le passage au véhicule venant de ma droite', 'Je klaxonne pour signaler ma présence'], a: [1],
      e: 'Sans signalisation, la priorité à droite s\'applique. Le véhicule rouge arrive de ma droite : je m\'arrête et le laisse passer.',
    },
    {
      id: 'stop', theme: 'C', title: 'Le panneau STOP', layout: 'cross', hud: 'Hors agglomération',
      qAt: 2.2, dur: 7, captions: [[0.2, 'Aucun véhicule n\'est visible sur la route transversale…'], [2.3, ''], [3.3, 'Arrêt complet à la ligne, puis je repars']],
      marks: [{ type: 'stopline', x: 480, y: 342, w: 60, h: 8 }],
      signs: [{ sign: 'stop', x: 580, y: 388, size: 54 }],
      entities: [{ ego: true, type: 'car', color: '#2f5bea', path: [[510, 620, 0], [510, 450, 2.2], [510, 372, 3.3], [510, 372, 4.8], [510, -60, 7]], brake: [[2.2, 4.8]] }],
      q: 'Personne n\'arrive. Que dois-je faire ?', c: ['Je ralentis et je passe puisque la voie est libre', 'Je marque un arrêt complet à la ligne, même si personne ne vient', 'Je m\'arrête seulement si un véhicule approche'], a: [1],
      e: 'Le STOP impose un arrêt absolu (roues immobilisées) à la ligne, même si la route est dégagée. Ne pas le respecter : 135 € et 4 points.',
    },
    {
      id: 'pieton', theme: 'U', title: 'Le piéton au passage protégé', layout: 'straight', opts: { city: true }, hud: 'Agglomération · 50 km/h',
      qAt: 2.4, dur: 8.6, captions: [[0.2, 'Un piéton attend au bord du passage…'], [2.5, ''], [3.6, 'Je m\'arrête et le laisse traverser']],
      marks: [{ type: 'crosswalk', x: 600, y: 202, w: 60, h: 136, dir: 'v' }],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [400, 305, 2.4], [560, 305, 3.6], [560, 305, 6.6], [1020, 305, 8.6]], brake: [[2.4, 6.6]] },
        { type: 'ped', path: [[630, 356, 0], [630, 352, 1.8], [630, 300, 3.4], [630, 185, 6.2]] },
        { type: 'car', color: '#6c757d', path: [[-200, 235, 0], [-200, 235, 9]] },
      ],
      q: 'Le piéton s\'engage. Je dois :', c: ['Accélérer pour passer avant lui', 'M\'arrêter pour le laisser traverser', 'Klaxonner pour qu\'il attende'], a: [1],
      e: 'Je dois céder le passage au piéton engagé ou manifestant clairement l\'intention de traverser. Sinon : 135 € et 6 points.',
    },
    {
      id: 'ballon', theme: 'U', title: 'Un ballon surgit', layout: 'straight', opts: { city: true }, hud: 'Agglomération · 50 km/h',
      qAt: 2.0, dur: 7.6, captions: [[0.2, 'Rue résidentielle, véhicules en stationnement…'], [2.1, ''], [3.1, 'Un enfant court derrière le ballon !']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 293, 0], [300, 293, 1.5], [400, 293, 2.0], [540, 293, 3.4], [540, 293, 5.6], [1020, 293, 7.6]], brake: [[2.0, 5.6]] },
        { type: 'ball', path: [[640, 362, 1.2], [640, 150, 3.0]], from: 1.2 },
        { type: 'child', path: [[640, 375, 2.8], [640, 360, 3.0], [640, 220, 4.8], [640, 185, 5.4]], from: 2.8 },
        { type: 'car', color: '#8a6d3b', path: [[460, 326, 0], [460, 326, 9]], angle: 0 },
        { type: 'car', color: '#5a7d9a', path: [[560, 326, 0], [560, 326, 9]], angle: 0 },
        { type: 'car', color: '#9a5a7d', path: [[720, 326, 0], [720, 326, 9]], angle: 0 },
        { type: 'car', color: '#4b8b6b', path: [[820, 326, 0], [820, 326, 9]], angle: 0 },
      ],
      q: 'Un ballon traverse la chaussée. Je :', c: ['Continue, ce n\'est qu\'un ballon', 'Ralentis fortement et me prépare à m\'arrêter', 'Anticipe qu\'un enfant peut le suivre'], a: [1, 2],
      e: 'Un ballon annonce souvent un enfant. Je ralentis immédiatement et me tiens prêt à m\'arrêter.',
    },
    {
      id: 'giratoire', theme: 'C', title: 'Entrée dans un giratoire', layout: 'roundabout', hud: 'Carrefour à sens giratoire',
      qAt: 1.6, dur: 7.2, captions: [[0.2, 'Vous arrivez au giratoire, un véhicule y circule déjà…'], [1.7, ''], [2.2, 'Je cède le passage aux véhicules déjà engagés']],
      signs: [{ sign: 'cedez', x: 590, y: 480, size: 50 }],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[510, 620, 0], [510, 470, 1.6], [510, 462, 2.0], [510, 462, 3.8]].concat(arc(480, 270, 125, 76, 14, 4.2, 5.2, 8)).concat([[1020, 300, 7.2]]), brake: [[1.4, 3.8]], blink: { side: 'right', r: [[4.5, 5.4]] } },
        { type: 'car', color: '#d23b3b', path: ringCar },
      ],
      q: 'Pour entrer dans ce giratoire, je dois :', c: ['Céder le passage au véhicule déjà engagé dans l\'anneau', 'M\'engager car je suis prioritaire', 'Appliquer la priorité à droite'], a: [0],
      e: 'Le panneau « cédez le passage » à l\'entrée impose de laisser passer les usagers circulant dans l\'anneau.',
    },
    {
      id: 'insertion', theme: 'R', title: 'Insertion sur autoroute', layout: 'highway', hud: 'Voie d\'insertion · autoroute 130 km/h',
      qAt: 2.0, dur: 6.2, captions: [[0.2, 'Vous accélérez sur la voie d\'insertion…'], [2.1, ''], [2.6, 'Je laisse passer le camion et m\'insère derrière']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 450, 0], [380, 450, 2.0], [600, 448, 3.2], [760, 360, 4.4], [1100, 350, 6.0]], blink: { side: 'left', r: [[1.0, 4.4]] } },
        { type: 'truck', path: [[-160, 350, 0], [470, 350, 2.0], [820, 350, 3.2], [1250, 350, 4.6]] },
        { type: 'car', color: '#d0a42a', path: [[-60, 270, 0], [1100, 270, 4.2]] },
      ],
      q: 'Un poids lourd circule sur la voie de droite. Je :', c: ['Force le passage, je suis prioritaire', 'Adapte ma vitesse pour m\'insérer en cédant le passage', 'M\'arrête au bout de la voie d\'insertion'], a: [1],
      e: 'Sur la voie d\'insertion, j\'adapte ma vitesse pour me glisser dans le trafic. Je cède le passage aux véhicules déjà sur l\'autoroute. S\'arrêter au bout de la voie est dangereux.',
    },
    {
      id: 'ambulance', theme: 'U', title: 'Véhicule prioritaire', layout: 'straight', hud: 'Route · 80 km/h',
      qAt: 2.8, dur: 7, captions: [[0.2, 'Une sirène retentit derrière vous…'], [2.9, ''], [3.2, 'Je serre à droite et facilite son passage']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [400, 305, 2.8], [520, 326, 3.9], [620, 326, 5], [1020, 305, 7]], blink: { side: 'right', r: [[2.9, 3.9]] }, brake: [[3, 4.5]] },
        { type: 'ambulance', path: [[-340, 305, 0], [210, 305, 2.8], [420, 238, 3.6], [800, 238, 4.4], [1200, 305, 5.4]] },
      ],
      q: 'Une ambulance, sirène et gyrophare actionnés, arrive derrière moi. Je :', c: ['Accélère pour rester devant', 'Me range sur la droite pour faciliter son passage', 'Freine brusquement au milieu de la voie'], a: [1],
      e: 'Je dois faciliter le passage des véhicules d\'intérêt général prioritaires, sans manœuvre brusque.',
    },
    {
      id: 'cycliste', theme: 'U', title: 'Dépasser un cycliste', layout: 'straight', hud: 'Hors agglomération · 80 km/h',
      qAt: 2.5, dur: 7.4, captions: [[0.2, 'Un cycliste roule devant vous, un véhicule arrive en face…'], [2.6, ''], [3, 'J\'attends que la voie soit libre, puis je laisse 1,50 m']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [330, 305, 2.5], [440, 305, 3.5], [520, 305, 4.5], [760, 240, 5.6], [1000, 240, 6.3], [1100, 305, 7.2]], brake: [[2.5, 4.2]], blink: { side: 'left', r: [[4.2, 5.2]] } },
        { type: 'bike', path: [[300, 318, 0], [1000, 318, 9.4]] },
        { type: 'car', color: '#c45a2a', path: [[1100, 235, 0], [700, 235, 2.5], [-100, 235, 4.8]] },
      ],
      q: 'Pour dépasser ce cycliste, je :', c: ['Le dépasse immédiatement en le serrant', 'Reste derrière jusqu\'à ce que la voie de gauche soit libre', 'Laisse au moins 1,50 m d\'écart latéral'], a: [1, 2],
      e: 'Je dépasse seulement si la voie est libre, en laissant au moins 1,50 m hors agglomération (1 m en ville).',
    },
    {
      id: 'feu-orange', theme: 'C', title: 'Le feu passe à l\'orange', layout: 'cross', opts: { city: true }, hud: 'Agglomération · 50 km/h',
      qAt: 2.2, dur: 8, captions: [[0.2, 'Le feu est vert…'], [1.8, 'Le feu passe à l\'orange !'], [2.3, ''], [3.4, 'Je peux m\'arrêter en sécurité : je m\'arrête']],
      marks: [{ type: 'stopline', x: 480, y: 342, w: 60, h: 8 }],
      lights: [{ x: 574, y: 386, states: [[0, 'green'], [1.8, 'orange'], [4.0, 'red'], [6.4, 'green']] }],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[510, 700, 0], [510, 480, 2.2], [510, 374, 3.4], [510, 374, 6.6], [510, -60, 8]], brake: [[2.2, 6.6]] },
        { type: 'car', color: '#d23b3b', path: [[-80, 300, 0], [-80, 300, 4.3], [1050, 300, 6.4]] },
      ],
      q: 'Le feu passe à l\'orange et je suis encore loin du carrefour. Je :', c: ['Accélère pour passer avant le rouge', 'M\'arrête, car je peux le faire sans danger', 'Passe à vitesse constante'], a: [1],
      e: 'Le feu orange fixe impose l\'arrêt, sauf si l\'arrêt ne peut plus se faire en sécurité. Ici, la distance est suffisante.',
    },
    {
      id: 'nuit', theme: 'R', title: 'Croisement de nuit', layout: 'straight', fx: { night: true }, hud: 'Nuit · route non éclairée',
      qAt: 2.0, dur: 6, captions: [[0.2, 'Vous roulez en feux de route…'], [2.1, ''], [2.4, 'Je passe en feux de croisement pour ne pas éblouir']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [1020, 305, 6]], beams: [[0, 'high'], [2.3, 'low'], [4.6, 'high']] },
        { type: 'car', color: '#ddd', path: [[1100, 235, 0], [-100, 235, 5]] },
      ],
      q: 'Un véhicule arrive en sens inverse. Je dois :', c: ['Garder mes feux de route', 'Passer en feux de croisement', 'Éteindre tous mes feux'], a: [1],
      e: 'Les feux de route éblouissent : je passe en feux de croisement dès qu\'un véhicule arrive en face, ou quand je suis un autre véhicule.',
    },
    {
      id: 'brouillard', theme: 'R', title: 'Brouillard épais', layout: 'straight', fx: { fog: true }, hud: 'Visibilité < 50 m',
      qAt: 1.8, dur: 6, captions: [[0.2, 'Le brouillard réduit fortement la visibilité…'], [1.9, '']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [1020, 305, 7]] },
        { type: 'car', color: '#c45a2a', path: [[300, 305, 0], [1100, 305, 6]], brake: [[2.5, 3.2]] },
      ],
      q: 'Visibilité inférieure à 50 m. Je :', c: ['Limite ma vitesse à 50 km/h', 'Allume mes feux de brouillard arrière', 'Allume mes feux de route pour mieux voir'], a: [0, 1],
      e: 'Visibilité < 50 m : vitesse limitée à 50 km/h partout. Les antibrouillards arrière sont autorisés par brouillard. Les feux de route se reflètent et aveuglent.',
    },
    {
      id: 'bus-scolaire', theme: 'U', title: 'Car scolaire à l\'arrêt', layout: 'straight', hud: 'Hors agglomération · 80 km/h',
      qAt: 2.2, dur: 8, captions: [[0.2, 'Un car scolaire est arrêté, feux de détresse allumés…'], [2.3, ''], [3.3, 'Un enfant surgit devant le car !']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 300, 0], [320, 300, 2.2], [470, 300, 3.6], [470, 300, 6.0], [620, 245, 7], [1020, 300, 8]], brake: [[2.2, 6]] },
        { type: 'bus', path: [[620, 318, 0], [620, 318, 9]], angle: 0, hazard: [[0, 9]] },
        { type: 'child', path: [[685, 360, 0], [685, 360, 3.0], [685, 300, 3.8], [685, 180, 5.4]], from: 0 },
      ],
      q: 'Je m\'approche du car scolaire arrêté. Je :', c: ['Ralentis fortement', 'M\'attends à ce que des enfants traversent', 'Le dépasse rapidement'], a: [0, 1],
      e: 'Des enfants peuvent surgir devant ou derrière le car. Je ralentis fortement et je suis prêt à m\'arrêter.',
    },
    {
      id: 'angle-mort', theme: 'D', title: 'Changement de voie et angle mort', layout: 'highway', hud: 'Autoroute · 130 km/h',
      qAt: 1.8, dur: 6.4, captions: [[0.2, 'Vous voulez vous rabattre sur la voie de droite…'], [1.9, ''], [2.2, 'Une moto est dans l\'angle mort : j\'attends']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 270, 0], [300, 270, 1.8], [560, 270, 3.6], [720, 350, 4.8], [1050, 350, 6.4]], blink: { side: 'right', r: [[1.0, 4.8]] } },
        { type: 'moto', path: [[-140, 350, 0], [230, 350, 1.8], [800, 350, 3.4], [1200, 350, 4.4]] },
        { type: 'car', color: '#6c757d', path: [[-200, 190, 0], [1100, 190, 5]] },
      ],
      q: 'Avant de me rabattre, je dois :', c: ['Contrôler mes rétroviseurs et mon angle mort', 'Me rabattre directement, mon clignotant suffit', 'Attendre que la moto m\'ait dépassé'], a: [0, 2],
      e: 'Le clignotant ne donne aucune priorité. Je contrôle rétroviseurs et angle mort (coup d\'œil par-dessus l\'épaule) et je laisse passer la moto.',
    },
    {
      id: 'portiere', theme: 'A', title: 'Portière qui s\'ouvre', layout: 'straight', opts: { city: true }, hud: 'Agglomération · 50 km/h',
      qAt: 2.0, dur: 6.8, captions: [[0.2, 'Des véhicules sont stationnés le long du trottoir…'], [1.7, 'Une portière s\'ouvre !'], [2.1, ''], [2.6, 'Je freine et je m\'écarte']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 294, 0], [380, 294, 2.0], [470, 270, 2.9], [700, 248, 4.4], [1020, 294, 6.8]], brake: [[2, 3]] },
        { type: 'car', color: '#8a6d3b', path: [[300, 326, 0], [300, 326, 9]], angle: Math.PI },
        { type: 'car', color: '#9a5a7d', path: [[580, 326, 0], [580, 326, 9]], angle: Math.PI, door: 1.6 },
        { type: 'car', color: '#4b8b6b', path: [[820, 326, 0], [820, 326, 9]], angle: Math.PI },
      ],
      q: 'Pour éviter ce genre de situation, je :', c: ['Laisse environ 1 m d\'écart avec les véhicules en stationnement', 'Roule le plus près possible du trottoir', 'Observe la présence d\'occupants dans les véhicules garés'], a: [0, 2],
      e: 'En longeant des véhicules stationnés, je garde une marge latérale et j\'observe les indices (occupant, feux allumés).',
    },
    {
      id: 'distance', theme: 'R', title: 'Distance de sécurité', layout: 'highway', fx: { rain: true }, hud: 'Autoroute sous la pluie · 110 km/h',
      qAt: 2.6, dur: 6, captions: [[0.2, 'Le véhicule devant vous freine brusquement…'], [2.7, ''], [3.0, 'Avec 2 s d\'écart, j\'ai le temps de réagir']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 350, 0], [420, 350, 2.4], [560, 350, 3.6], [700, 350, 5], [1020, 350, 6.4]], brake: [[2.6, 3.8]] },
        { type: 'car', color: '#c45a2a', path: [[200, 350, 0], [700, 350, 2.2], [780, 350, 3.4], [900, 350, 5], [1100, 350, 6]], brake: [[2.0, 3.4]] },
      ],
      q: 'Par temps de pluie, la distance de sécurité doit être :', c: ['Réduite à 1 seconde', 'D\'au moins 2 secondes, et augmentée', 'Sans importance avec l\'ABS'], a: [1],
      e: 'La distance de sécurité est d\'au moins 2 secondes ; par temps de pluie la distance de freinage augmente : j\'augmente encore l\'écart.',
    },
    {
      id: 'passage-niveau', theme: 'R', title: 'Passage à niveau', layout: 'straight', hud: 'Hors agglomération · 80 km/h',
      qAt: 2.4, dur: 9, captions: [[0.2, 'Vous approchez d\'un passage à niveau…'], [1.3, 'Les feux rouges se mettent à clignoter !'], [2.5, ''], [3.6, 'Arrêt absolu : un train arrive']],
      marks: [{ type: 'rails', x: 640 }],
      lights: [{ kind: 'pn', x: 572, y: 380, states: [[0, 'off'], [1.2, 'on'], [7.2, 'off']] }],
      signs: [{ sign: 'passageNiveau', x: 300, y: 380, size: 52 }],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [400, 305, 2.4], [560, 305, 3.5], [560, 305, 7.3], [1020, 305, 9]], brake: [[2.4, 7.3]] },
        { type: 'train', path: [[640, -420, 3.2], [640, 980, 6.8]], from: 3.2 },
      ],
      q: 'Les feux rouges clignotent, les barrières ne sont pas encore baissées. Je :', c: ['Accélère pour passer avant les barrières', 'M\'arrête avant le passage à niveau', 'Passe lentement en regardant à gauche et à droite'], a: [1],
      e: 'Les feux rouges clignotants imposent l\'arrêt absolu, même si les barrières ne sont pas encore abaissées. Je ne m\'engage jamais si je ne peux pas dégager le passage.',
    },
    {
      id: 'tourner-gauche', theme: 'C', title: 'Tourner à gauche', layout: 'cross', opts: { city: true }, hud: 'Agglomération · 50 km/h',
      qAt: 2.6, dur: 7.6, captions: [[0.2, 'Vous voulez tourner à gauche, un véhicule arrive en face…'], [2.7, ''], [3.0, 'Je laisse passer le véhicule d\'en face, puis je tourne']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[510, 620, 0], [505, 340, 2.6], [500, 300, 3.0], [500, 300, 4.5], [488, 262, 5.0], [455, 244, 5.4], [380, 240, 5.9], [-60, 240, 7.6]], brake: [[2.2, 4.5]], blink: { side: 'left', r: [[0.5, 5.4]] } },
        { type: 'car', color: '#d23b3b', path: [[450, -60, 0], [450, 180, 2.6], [450, 620, 4.4]] },
      ],
      q: 'Pour tourner à gauche, je dois :', c: ['Passer avant lui, j\'ai mis mon clignotant', 'Céder le passage au véhicule qui arrive en face', 'Me placer près de l\'axe de la chaussée'], a: [1, 2],
      e: 'Je me rapproche de l\'axe médian et je cède le passage aux véhicules venant en face, dont je coupe la trajectoire. Le clignotant ne donne aucune priorité.',
    },
    {
      id: 'tramway', theme: 'U', title: 'Traversée de tramway', layout: 'cross', opts: { city: true }, hud: 'Agglomération · 50 km/h',
      qAt: 2.2, dur: 7.6, captions: [[0.2, 'Des rails de tramway traversent l\'intersection…'], [2.3, ''], [2.8, 'Le tramway est prioritaire : je m\'arrête']],
      marks: [{ type: 'rails', x: 480 }],
      signs: [{ sign: 'tramway', x: 340, y: 380, size: 50 }],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 300, 0], [290, 300, 2.2], [375, 300, 3.0], [375, 300, 5.6], [1020, 300, 7.6]], brake: [[2.2, 5.6]] },
        { type: 'tram', path: [[480, -200, 0.4], [480, 740, 5.4]] },
      ],
      q: 'Un tramway arrive. En règle générale :', c: ['Le tramway est prioritaire', 'J\'ai la priorité car il vient de ma gauche', 'Je passe s\'il ralentit'], a: [0],
      e: 'Le tramway bénéficie en règle générale de la priorité. Il ne peut ni dévier ni s\'arrêter rapidement.',
    },
    {
      id: 'travaux', theme: 'R', title: 'Chantier avec circulation alternée', layout: 'straight', hud: 'Zone de travaux',
      qAt: 2.0, dur: 7.8, captions: [[0.2, 'Une zone de travaux réduit la route à une voie…'], [2.1, ''], [2.6, 'Feu rouge : j\'attends mon tour']],
      marks: [{ type: 'cones', pts: [[500, 280], [540, 280], [580, 280], [620, 280], [660, 280], [700, 280], [740, 280], [780, 280], [500, 332], [780, 332]] }],
      lights: [{ x: 470, y: 380, states: [[0, 'red'], [4.6, 'green']] }],
      signs: [{ sign: 'travaux', x: 250, y: 380, size: 52 }],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [330, 305, 2.0], [430, 305, 2.8], [430, 305, 4.8], [510, 240, 5.4], [780, 240, 6.4], [880, 305, 7.0], [1020, 305, 7.8]], brake: [[2.0, 4.8]] },
        { type: 'car', color: '#c45a2a', path: [[1100, 235, 0], [-100, 235, 4.2]] },
        { type: 'ped', color: '#ff8c00', path: [[600, 310, 0], [700, 312, 8]] },
      ],
      q: 'Dans cette zone de travaux, je :', c: ['Respecte le feu de chantier même s\'il paraît inutile', 'Passe car la voie d\'en face est libre', 'Réduis ma vitesse et fais attention aux ouvriers'], a: [0, 2],
      e: 'La signalisation temporaire prime sur la signalisation permanente. Je respecte l\'alternat et je ralentis : des ouvriers travaillent à proximité.',
    },
    {
      id: 'ligne-continue', theme: 'C', title: 'Tracteur et ligne continue', layout: 'straight', opts: { contTo: 700 }, hud: 'Hors agglomération · 80 km/h',
      qAt: 2.2, dur: 7.4, captions: [[0.2, 'Un tracteur roule lentement, la ligne est continue…'], [2.3, ''], [2.7, 'J\'attends la ligne discontinue pour dépasser']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [420, 305, 2.2], [590, 305, 5.0], [660, 248, 5.8], [900, 248, 6.6], [1020, 305, 7.2]], blink: { side: 'left', r: [[4.6, 5.6]] } },
        { type: 'tractor', path: [[380, 305, 0], [800, 305, 7]] },
      ],
      q: 'La ligne est continue. Je :', c: ['Dépasse rapidement le tracteur', 'Reste derrière jusqu\'à une ligne discontinue', 'Chevauche la ligne pour mieux voir'], a: [1],
      e: 'Une ligne continue ne doit être ni franchie ni chevauchée, même pour dépasser un véhicule lent.',
    },
    {
      id: 'panne-autoroute', theme: 'P', title: 'Panne sur autoroute', layout: 'highway', hud: 'Autoroute',
      qAt: 3.2, dur: 7.4, captions: [[0.2, 'Votre moteur faiblit, vous devez vous arrêter…'], [3.3, ''], [3.7, 'Feux de détresse, gilet enfilé, on passe derrière la glissière']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 350, 0], [250, 360, 1.6], [420, 425, 2.8], [450, 428, 3.2], [450, 428, 8]], hazard: [[1.2, 8]], brake: [[1.6, 3.2]] },
        { type: 'ped', color: '#c8ff00', path: [[452, 450, 3.8], [452, 470, 4.4], [470, 512, 5.4]], from: 3.8 },
        { type: 'ped', color: '#c8ff00', path: [[436, 450, 4.1], [436, 470, 4.7], [420, 515, 5.8]], from: 4.1 },
        { type: 'truck', path: [[-200, 350, 1.0], [1200, 350, 5.0]] },
        { type: 'car', color: '#d0a42a', path: [[-60, 270, 2.0], [1100, 270, 5.0]] },
      ],
      q: 'Je m\'arrête sur la bande d\'arrêt d\'urgence. Je dois :', c: ['Allumer mes feux de détresse', 'Enfiler mon gilet avant de sortir', 'Attendre les secours dans le véhicule avec les passagers'], a: [0, 1],
      e: 'Feux de détresse, gilet enfilé à bord, sortie côté droit. Tout le monde se met à l\'abri derrière la glissière, puis on alerte via une borne ou le 112.',
    },
    {
      id: 'corridor', theme: 'U', title: 'Couloir de secours', layout: 'highway', hud: 'Autoroute · bouchon',
      qAt: 1.4, dur: 6.6, captions: [[0.2, 'Bouchon : une sirène approche par l\'arrière…'], [1.5, ''], [1.8, 'Gauche → à gauche, les autres → à droite']],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[420, 270, 0], [420, 270, 1.6], [420, 290, 2.4], [420, 290, 6.6]] },
        { type: 'car', color: '#9a5a7d', path: [[300, 190, 0], [300, 190, 1.6], [300, 172, 2.4], [300, 172, 7]] },
        { type: 'car', color: '#4b8b6b', path: [[520, 190, 0], [520, 190, 1.7], [520, 172, 2.5], [520, 172, 7]] },
        { type: 'car', color: '#8a6d3b', path: [[680, 190, 0], [680, 190, 1.8], [680, 172, 2.6], [680, 172, 7]] },
        { type: 'car', color: '#5a7d9a', path: [[560, 270, 0], [560, 270, 1.6], [560, 290, 2.4], [560, 290, 7]] },
        { type: 'car', color: '#c45a2a', path: [[260, 270, 0], [260, 270, 1.7], [260, 290, 2.5], [260, 290, 7]] },
        { type: 'truck', path: [[340, 350, 0], [340, 350, 1.6], [340, 366, 2.4], [340, 366, 7]] },
        { type: 'car', color: '#6c757d', path: [[620, 350, 0], [620, 350, 1.6], [620, 366, 2.4], [620, 366, 7]] },
        { type: 'ambulance', path: [[-200, 231, 2.4], [1200, 231, 6.4]], from: 2.4 },
      ],
      q: 'Bouchon sur autoroute. Je suis sur la voie du milieu et une ambulance arrive. Je :', c: ['Me décale vers la gauche', 'Me décale vers la droite pour ouvrir un couloir', 'Roule sur la bande d\'arrêt d\'urgence'], a: [1],
      e: 'Le corridor de secours se forme entre la voie de gauche et les autres : ceux de gauche se décalent à gauche, tous les autres à droite.',
    },
    {
      id: 'tunnel', theme: 'R', title: 'Entrée dans un tunnel', layout: 'straight', hud: 'Tunnel · 70 km/h', tunnel: { x1: 470 },
      qAt: 2.2, dur: 6.6, captions: [[0.2, 'Vous approchez d\'un tunnel…'], [2.3, '']],
      signs: [{ sign: 'tunnel', x: 330, y: 385, size: 52 }],
      entities: [
        { ego: true, type: 'car', color: '#2f5bea', path: [[-60, 305, 0], [1020, 305, 6.6]] },
        { type: 'car', color: '#c45a2a', path: [[260, 305, 0], [1200, 305, 6.0]] },
      ],
      q: 'J\'entre dans le tunnel. Je dois :', c: ['Allumer mes feux de croisement', 'Respecter les distances de sécurité', 'Faire demi-tour si la circulation ralentit'], a: [0, 1],
      e: 'Feux de croisement obligatoires dans les tunnels, distances de sécurité respectées (souvent matérialisées), demi-tour et arrêt interdits.',
    },
  ];
  window.SceneEngine = { createPlayer, W, H };
})();
