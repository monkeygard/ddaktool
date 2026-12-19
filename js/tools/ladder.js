/* ④ 사다리타기 · 랜덤 뽑기 — 이름/항목(최대 8개)을 넣으면 무작위 사다리를 만들고 결과 순서를 보여줍니다. */
(function () {
  'use strict';
  const { $, $$, esc } = window.DDak;

  const canvas = $('#l-canvas');
  const ctx = canvas.getContext('2d');
  const resEl = $('#l-res');
  const namesEl = $('#l-names');
  const PALETTE = ['#4C8DFF', '#22C55E', '#F0568A', '#8B5CF6', '#F59E0B', '#14B8A6', '#EC4899', '#64748B'];
  const DUR = 1500;
  const state = { names: [], R: 0, rungs: [], perm: [], paths: [], phase: 'idle', raf: 0, start: 0 };
  let W = 0, H = 0, dpr = 1, padX = 28, topY = 40, botY = 260;

  function parseNames() {
    return namesEl.value.split(/[\n,，]+/).map(s => s.trim()).filter(Boolean).slice(0, 8);
  }

  function gen(n) {
    let best = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const R = Math.max(6, Math.min(9, n + 4));
      const rungs = []; let count = 0;
      for (let r = 0; r < R; r++) {
        const row = new Array(Math.max(0, n - 1)).fill(false);
        let c = 0;
        while (c < n - 1) {
          if (Math.random() < 0.52) { row[c] = true; count++; c += 2; }
          else c += 1;
        }
        rungs.push(row);
      }
      best = { R, rungs };
      if (count >= Math.ceil(R * 0.9)) break;
    }
    const { R, rungs } = best;
    const perm = [], paths = [];
    for (let i = 0; i < n; i++) {
      let cur = i; const seq = [];
      for (let r = 0; r < R; r++) {
        if (cur < n - 1 && rungs[r][cur]) cur++;
        else if (cur > 0 && rungs[r][cur - 1]) cur--;
        seq.push(cur);
      }
      perm.push(cur); paths.push(seq);
    }
    return { R, rungs, perm, paths };
  }

  function geom() {
    const n = state.names.length;
    const xs = i => n <= 1 ? W / 2 : padX + i * (W - 2 * padX) / (n - 1);
    const gap = (botY - topY) / Math.max(1, state.R);
    const ys = r => topY + (r + 0.5) * gap;
    return { xs, ys, gap };
  }

  function tokenPoints(i, g) {
    const pts = [{ x: g.xs(i), y: topY }];
    let cur = i;
    for (let r = 0; r < state.R; r++) {
      const y = g.ys(r);
      pts.push({ x: g.xs(cur), y });
      const next = state.paths[i][r];
      if (next !== cur) { pts.push({ x: g.xs(next), y }); cur = next; }
    }
    pts.push({ x: g.xs(cur), y: botY });
    return pts;
  }

  function totalLen(pts) {
    let s = 0;
    for (let k = 1; k < pts.length; k++) s += Math.abs(pts[k].x - pts[k - 1].x) + Math.abs(pts[k].y - pts[k - 1].y);
    return s;
  }

  function pointAt(pts, d) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k];
      const len = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
      if (d <= len || k === pts.length - 1) {
        const t = len === 0 ? 1 : Math.max(0, Math.min(1, d / len));
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      d -= len;
    }
    return pts[pts.length - 1];
  }

  function themeColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      line: cs.getPropertyValue('--faint').trim() || '#9AA0A8',
      text: cs.getPropertyValue('--text').trim() || '#111214',
      quiet: cs.getPropertyValue('--quiet').trim() || '#6B7078'
    };
  }

  function fitText(text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    const arr = Array.from(text);
    while (arr.length > 1 && ctx.measureText(arr.join('') + '…').width > maxW) arr.pop();
    return arr.join('') + '…';
  }

  function render(progress) {
    if (!W || !state.names.length) return;
    const n = state.names.length;
    const g = geom();
    const c = themeColors();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const colW = n <= 1 ? W : (W - 2 * padX) / (n - 1);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = c.text;
    ctx.font = '600 ' + (colW < 46 ? 11.5 : 13) + 'px Pretendard, -apple-system, sans-serif';
    state.names.forEach((nm, i) => {
      ctx.fillText(fitText(nm, Math.max(30, colW - 2)), g.xs(i), topY - 16);
    });
    ctx.font = '800 15px Pretendard, -apple-system, sans-serif';
    for (let i = 0; i < n; i++) ctx.fillText(String(i + 1), g.xs(i), botY + 28);

    ctx.strokeStyle = c.line; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < n; i++) { ctx.moveTo(g.xs(i), topY); ctx.lineTo(g.xs(i), botY); }
    for (let r = 0; r < state.R; r++)
      for (let k = 0; k < n - 1; k++)
        if (state.rungs[r][k]) { ctx.moveTo(g.xs(k), g.ys(r)); ctx.lineTo(g.xs(k + 1), g.ys(r)); }
    ctx.stroke();

    if (progress === null || progress === undefined) return;
    const p = Math.max(0, Math.min(1, progress));
    for (let i = 0; i < n; i++) {
      const pts = tokenPoints(i, g);
      const d = totalLen(pts) * p;
      const col = PALETTE[i % PALETTE.length];
      ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      let rem = d;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let k = 1; k < pts.length && rem > 0; k++) {
        const a = pts[k - 1], b = pts[k];
        const len = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
        if (rem >= len) { ctx.lineTo(b.x, b.y); rem -= len; }
        else {
          const t = len === 0 ? 1 : rem / len;
          ctx.lineTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
          rem = 0;
        }
      }
      ctx.stroke();
      const pos = pointAt(pts, d);
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11px Pretendard, -apple-system, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(Array.from(state.names[i])[0] || String(i + 1), pos.x, pos.y + 0.5);
      ctx.textBaseline = 'alphabetic';
    }
  }

  function layout() {
    const wrap = canvas.parentElement;
    const cw = Math.max(220, Math.floor(wrap.clientWidth || 320));
    const ch = 290;
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    W = cw; H = ch; padX = 28; topY = 40; botY = H - 38;
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }

  function showResult() {
    const order = state.perm.map((bottom, top) => ({ bottom, name: state.names[top] })).sort((a, b) => a.bottom - b.bottom);
    let html = '<div class="lw"><span class="cap">1번으로 뽑혔어요</span><div class="lw-name">' + esc(order[0].name) + '</div></div>';
    html += '<ol class="lorder">' + order.map((o, idx) =>
      '<li><i style="background:' + PALETTE[idx % PALETTE.length] + '">' + (idx + 1) + '</i><span>' + esc(o.name) + '</span></li>'
    ).join('') + '</ol>';
    resEl.innerHTML = html;
  }

  function run() {
    cancelAnimationFrame(state.raf);
    state.phase = 'run';
    state.start = performance.now();
    resEl.innerHTML = '<div class="lrun">사다리를 타고 있어요…</div>';
    const tick = t => {
      const p = Math.min(1, (t - state.start) / DUR);
      render(p);
      if (p < 1) state.raf = requestAnimationFrame(tick);
      else { state.phase = 'done'; render(1); showResult(); }
    };
    state.raf = requestAnimationFrame(tick);
  }

  function rebuild(animate) {
    cancelAnimationFrame(state.raf);
    layout();
    state.names = parseNames();
    if (state.names.length < 2) {
      state.phase = 'idle'; state.R = 0; state.rungs = []; state.perm = []; state.paths = [];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      resEl.innerHTML = '<div class="lrun">이름이나 항목을 2개 이상 넣어 주세요</div>';
      return;
    }
    const g = gen(state.names.length);
    state.R = g.R; state.rungs = g.rungs; state.perm = g.perm; state.paths = g.paths;
    if (animate === false) { state.phase = 'done'; render(1); showResult(); }
    else run();
  }

  let inputTimer = 0;
  namesEl.addEventListener('input', () => {
    clearTimeout(inputTimer);
    inputTimer = setTimeout(() => rebuild(true), 480);
  });
  $('#l-go').addEventListener('click', () => { clearTimeout(inputTimer); rebuild(true); });
  $('#l-clear').addEventListener('click', () => { clearTimeout(inputTimer); namesEl.value = ''; rebuild(false); namesEl.focus(); });

  let rzTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rzTimer);
    rzTimer = setTimeout(() => {
      layout();
      if (state.phase === 'done') render(1);
      else if (state.phase === 'run') render(0.5);
    }, 120);
  });

  rebuild(true);
})();
