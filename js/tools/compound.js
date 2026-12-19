/* ⑨ 복리 계산기 — 📈 수익 복리(오름차순) · 📉 손실 복리(내림차순) · 🎯 원금 회복(본전) */
(function () {
  'use strict';
  const { $, $$, fmtInt } = window.DDak;

  const state = {
    mode: 'grow', // grow | loss | recover
    cur: 'krw',   // krw | usd
    principal: 1000000,
    grow: { rate: 10, count: 10, unit: '회' },
    loss: { rate: 10, count: 10, unit: '회' },
    recover: { sub: 'rate', lossRate: 30, evalAmt: 700000, target: 10 }
  };

  /* ── 표시 형식 ── */
  function smallNum(n) {
    let s = n.toFixed(6).replace(/0+$/, '');
    if (s.endsWith('.')) s += '0';
    return s === '0.000000' || s === '0.0' || s === '0' ? '<0.000001' : s;
  }
  function fmtMoney(n) {
    if (!Number.isFinite(n)) return '—';
    const neg = n < 0;
    const a = Math.abs(n);
    let s;
    if (state.cur === 'usd') {
      if (a >= 0.01) s = '$' + a.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      else s = a > 0 ? '$' + smallNum(a) : '$0.00';
    } else {
      if (a >= 1) s = fmtInt(a);
      else s = a > 0 ? smallNum(a) : '0';
    }
    return (neg ? '-' : '') + s;
  }
  const unitOf = () => (state.cur === 'usd' ? '' : '원');
  const moneyU = n => fmtMoney(n) + unitOf();
  function fmtPct(x, signed) {
    if (!Number.isFinite(x)) return '—';
    const r = Math.round(x * 100) / 100;
    if (Math.abs(r) >= 1e15) return (signed !== false && r > 0 ? '+' : '') + r.toExponential(2) + '%';
    return (signed !== false && r > 0 ? '+' : '') + r.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) + '%';
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function setBig(el, text) {
    el.textContent = text;
    el.classList.remove('up', 'down', 'flat', 'warn', 'small');
  }

  function tableHTML(headers, rows) {
    let h = '<table class="cpt"><thead><tr>' + headers.map(x => '<th scope="col">' + x + '</th>').join('') + '</tr></thead><tbody>';
    for (const r of rows) h += r;
    return h + '</tbody></table>';
  }
  function emptyHTML(msg) { return '<div class="cp-empty">' + msg + '</div>'; }

  /* ── 수익 복리 / 손실 복리 ── */
  function renderGrowLoss() {
    const isGrow = state.mode === 'grow';
    const cfg = isGrow ? state.grow : state.loss;
    const P = state.principal;
    const finalNum = $('#cp-final-num'), finalUnit = $('#cp-final-unit'), big = $('#cp-final');
    const box = $('#cp-lossbox');
    const tbl = $('#cp-tbl');
    const n = cfg.count !== null ? Math.round(cfg.count) : null;
    const rateRaw = cfg.rate !== null ? Math.abs(cfg.rate) : null;

    if (P === null || P <= 0 || pctNull(rateRaw) || n === null || n < 1) {
      setBig(big, '—');
      finalUnit.textContent = '';
      $('#cp-cap').textContent = isGrow ? '최종 예상 금액' : '남는 예상 금액';
      $('#cp-delta').textContent = '—';
      $('#cp-total').textContent = '—';
      $('#cp-totlab').textContent = isGrow ? '총 수익률' : '총 손실률';
      box.hidden = !isGrow ? false : true;
      if (!isGrow) {
        $('#cp-lossneed').innerHTML = '—';
        $('#cp-lossnote').textContent = '원금과 손실률을 입력하면 원금 복구에 필요한 수익률을 알려드려요.';
      }
      $('#cp-tbl-title').textContent = isGrow ? '회차별 상세' : '회차별 상세';
      $('#cp-tbl-sub').textContent = '';
      tbl.innerHTML = emptyHTML('값을 입력하면 회차별 표가 만들어져요');
      return;
    }

    const nClamped = clamp(n, 1, 100);
    const unit = cfg.unit;
    const rate = isGrow ? Math.min(rateRaw, 1000) : Math.min(rateRaw, 100);
    const frac = isGrow ? 1 + rate / 100 : 1 - rate / 100;
    const final = P * Math.pow(frac, nClamped);

    $('#cp-cap').textContent = nClamped + unit + ' 후 ' + (isGrow ? '최종 예상 금액' : '남는 예상 금액');
    const delta = final - P;
    const total = (final / P - 1) * 100;
    setBig(big, '');
    if (!isFinite(final)) {
      big.textContent = '계산 범위를 넘었어요';
      big.classList.add('warn', 'small');
    } else {
      finalNum.textContent = fmtMoney(final);
      finalUnit.textContent = unitOf();
      big.append(finalNum, finalUnit);
      big.classList.add(total > 0 ? 'up' : total < 0 ? 'down' : 'flat');
    }

    $('#cp-delta').textContent = (delta > 0 ? '+' : '') + moneyU(delta);
    $('#cp-total').textContent = fmtPct(total);
    $('#cp-total').className = total > 0 ? 'up' : total < 0 ? 'down' : '';
    $('#cp-totlab').textContent = isGrow ? '총 수익률' : '총 손실률';

    /* 내림차순(손실 복리) 보너스: 본전 회복 수익률 */
    box.hidden = isGrow;
    if (!isGrow) {
      const needEl = $('#cp-lossneed'), noteEl = $('#cp-lossnote');
      if (final <= 0) {
        needEl.innerHTML = '<span class="hl">원금 복구 불가</span>';
        noteEl.textContent = '평가액이 0원이 되면 어떤 수익률로도 원금을 되돌릴 수 없어요.';
      } else {
        const need = (P / final - 1) * 100;
        needEl.innerHTML = '원금 복구에 <span class="hl">' + fmtPct(need) + '</span> 필요';
        noteEl.textContent = '최종 ' + moneyU(final) + ' → 원금 ' + moneyU(P) + '으로 돌아가려면 한 번에 ' + fmtPct(need) + '의 수익이 필요해요.';
      }
    }

    /* 회차별 상세 표 */
    const rows = [];
    let prevPow = 1;
    let curPow = 1;
    for (let i = 1; i <= nClamped; i++) {
      prevPow = curPow;
      curPow = Math.pow(frac, i);
      const before = P * prevPow, after = P * curPow;
      const d = after - before;
      const cum = (curPow - 1) * 100;
      rows.push(
        '<tr><td>' + i + '</td>' +
        '<td>' + fmtMoney(before) + '</td>' +
        '<td class="' + (d > 0 ? 'up' : d < 0 ? 'down' : '') + '">' + (d > 0 ? '+' : '') + fmtMoney(d) + '</td>' +
        '<td>' + fmtMoney(after) + '</td>' +
        '<td class="' + (cum > 0 ? 'up' : cum < 0 ? 'down' : '') + '">' + fmtPct(cum) + '</td></tr>'
      );
    }
    $('#cp-tbl-title').textContent = isGrow ? '회차별 상세 (불어나는 순서)' : '회차별 상세 (줄어드는 순서)';
    $('#cp-tbl-sub').textContent = state.cur === 'usd' ? '단위: $' : '단위: 원';
    tbl.innerHTML = tableHTML([unit + '차', '변동 전', '변동액', '변동 후', '누적 수익률'], rows);
    tbl.scrollTop = 0;
  }
  function pctNull(v) { return v === null || !Number.isFinite(v); }

  /* ── 🎯 원금 회복 (본전) ── */
  function renderRecover() {
    const P = state.principal;
    const rc = state.recover;
    const big = $('#rc-total');
    const tbl = $('#cp-tbl');
    const needEl = $('#rc-needline'), detailEl = $('#rc-needdetail');
    const quick = $$('#rc-quick .cp-q');

    let L = null;   // 손실률 (%)
    let V = null;   // 현재 평가액
    let noLoss = false;
    const validP = P !== null && P > 0;
    if (validP) {
      if (rc.sub === 'rate') {
        if (rc.lossRate !== null) {
          L = clamp(Math.abs(rc.lossRate), 0, 100);
          V = P * (1 - L / 100);
        }
      } else if (rc.evalAmt !== null) {
        V = Math.max(0, rc.evalAmt);
        const raw = (1 - V / P) * 100;
        if (raw < 0) { noLoss = true; L = 0; }
        else L = clamp(raw, 0, 100);
      }
    }
    const target = rc.target !== null && rc.target > 0 ? Math.min(rc.target, 1000) : null;

    /* 한눈표 강조 */
    quick.forEach(q => {
      const lv = Number(q.getAttribute('data-l'));
      q.classList.toggle('on', L !== null && L > 0 && Math.abs(L - lv) < 0.05);
    });

    if (V === null || L === null) {
      $('#rc-cap').textContent = '원금 회복에 필요한 총 수익률';
      setBig(big, '—');
      $('#rc-now').textContent = '—';
      $('#rc-principal').textContent = validP ? moneyU(P) : '—';
      needEl.textContent = '손실률 또는 초기 원금·현재 평가액을 입력하세요';
      detailEl.textContent = '';
      $('#cp-tbl-title').textContent = '원금 회복 시뮬레이션';
      $('#cp-tbl-sub').textContent = '';
      tbl.innerHTML = emptyHTML('값을 입력하면 회복까지의 표가 만들어져요');
      return;
    }

    $('#rc-principal').textContent = moneyU(P);

    if (noLoss) {
      $('#rc-cap').textContent = '현재 평가액이 원금보다 높아요';
      setBig(big, '손실 없음'); big.classList.add('flat', 'small');
      $('#rc-now').textContent = moneyU(V);
      needEl.textContent = '손실이 없어요. 원금 그대로예요.';
      detailEl.textContent = '평가액이 원금보다 낮은 경우에 필요한 회복 수익률과 횟수를 계산해요.';
      $('#cp-tbl-title').textContent = '원금 회복 시뮬레이션';
      $('#cp-tbl-sub').textContent = '';
      tbl.innerHTML = emptyHTML('손실이 없어 회복 시뮬레이션이 필요하지 않아요');
      return;
    }

    $('#rc-now').textContent = moneyU(V);

    if (L >= 100 || V <= 0) {
      $('#rc-cap').textContent = '현재 -100% 손실 → 원금 회복에 필요한 총 수익률';
      setBig(big, '회복 불가'); big.classList.add('warn', 'small');
      needEl.textContent = '원금 회복 불가';
      detailEl.textContent = '100% 손실(평가액 0원)은 어떤 수익률로도 원금을 되돌릴 수 없어요.';
      $('#cp-tbl-title').textContent = '원금 회복 시뮬레이션';
      $('#cp-tbl-sub').textContent = '';
      tbl.innerHTML = emptyHTML('회복 불가');
      return;
    }

    const need = (1 / (1 - L / 100) - 1) * 100;
    $('#rc-cap').textContent = '현재 ' + fmtPct(-L) + ' 손실 → 원금 회복에 필요한 총 수익률';
    setBig(big, fmtPct(need));
    big.classList.add(need > 0 ? 'up' : 'flat');

    if (target === null) {
      needEl.textContent = '목표 1회 수익률을 입력하세요';
      detailEl.textContent = '목표 수익률을 넣으면 복리로 몇 번 만에 원금을 회복하는지 알려드려요.';
      $('#cp-tbl-title').textContent = '원금 회복 시뮬레이션';
      $('#cp-tbl-sub').textContent = '';
      tbl.innerHTML = emptyHTML('목표 1회 수익률을 입력하면 회복 시뮬레이션이 만들어져요');
      return;
    }

    const t = target / 100;
    const k = Math.ceil(Math.log(1 / (1 - L / 100)) / Math.log(1 + t));
    needEl.innerHTML = '1회 <span class="hl">' + fmtPct(target) + '</span> 복리로 <span class="hl">' + k + '회</span> 성공하면 원금 회복!';
    if (k <= 1) {
      detailEl.textContent = '현재 평가액 ' + moneyU(V) + ' → 1회 ' + moneyU(V * (1 + t)) + ' (원금 ' + moneyU(P) + ')';
    } else {
      detailEl.textContent = (k - 1) + '회 ' + moneyU(V * Math.pow(1 + t, k - 1)) + ' → ' + k + '회 ' + moneyU(V * Math.pow(1 + t, k)) + ' (첫 회복)';
    }

    const titleTarget = fmtPct(target);
    $('#cp-tbl-title').textContent = '원금 회복 시뮬레이션 (1회 ' + titleTarget + ' 복리)';
    const LIMIT = 200;
    const upto = Math.min(k, LIMIT);
    $('#cp-tbl-sub').textContent = k > LIMIT ? '총 ' + k + '회 중 앞 ' + LIMIT + '회' : '총 ' + k + '회';
    const rows = [];
    let prevPow = 1, curPow = 1;
    for (let i = 1; i <= upto; i++) {
      prevPow = curPow;
      curPow = Math.pow(1 + t, i);
      const before = V * prevPow, after = V * curPow;
      const d = after - before;
      const cum = (curPow - 1) * 100;
      rows.push(
        '<tr' + (i === k ? ' class="hit"' : '') + '><td>' + i + '</td>' +
        '<td>' + fmtMoney(before) + '</td>' +
        '<td class="up">+' + fmtMoney(d) + '</td>' +
        '<td>' + fmtMoney(after) + '</td>' +
        '<td class="' + (i === k ? 'hit' : 'up') + '">' + fmtPct(cum) + '</td></tr>'
      );
    }
    tbl.innerHTML = tableHTML(['회차', '변동 전', '변동액', '변동 후', '누적 수익률'], rows);
    tbl.scrollTop = 0;
  }

  /* ── 칩(빠른 버튼) 선택 상태 ── */
  function renderPressed() {
    $$('[data-cp]').forEach(b => {
      const k = b.getAttribute('data-cp'), v = b.getAttribute('data-v');
      let on = false;
      if (k === 'cur') on = state.cur === v;
      else if (k === 'g-unit') on = state.grow.unit === v;
      else if (k === 'l-unit') on = state.loss.unit === v;
      else if (k === 'g-rate') on = state.grow.rate !== null && Math.abs(Math.abs(state.grow.rate) - Number(v)) < 1e-9;
      else if (k === 'l-rate') on = state.loss.rate !== null && Math.abs(Math.abs(state.loss.rate) - Number(v)) < 1e-9;
      else if (k === 'g-count') on = state.grow.count !== null && Math.round(state.grow.count) === Number(v);
      else if (k === 'l-count') on = state.loss.count !== null && Math.round(state.loss.count) === Number(v);
      else if (k === 'rc-sub') on = state.recover.sub === v;
      else if (k === 'rc-loss') on = state.recover.sub === 'rate' && state.recover.lossRate !== null && Math.abs(Math.abs(state.recover.lossRate) - Number(v)) < 1e-9;
      else if (k === 'rc-target') on = state.recover.target !== null && Math.abs(state.recover.target - Number(v)) < 1e-9;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function update() {
    const isRec = state.mode === 'recover';
    const isGrow = state.mode === 'grow';
    const subAmount = state.recover.sub === 'amount';
    $('#cp-panel-gl').hidden = isRec;
    $('#cp-form-grow').hidden = !isGrow;
    $('#cp-form-loss').hidden = isGrow;
    $('#cp-panel-rc').hidden = !isRec;
    $('#rc-by-rate').hidden = subAmount;
    $('#rc-by-amount').hidden = !subAmount;
    $('#cp-unit1').textContent = unitOf() || '$';
    $('#cp-unit4').textContent = unitOf() || '$';
    $('#cp-unit2').textContent = state.grow.unit;
    $('#cp-unit3').textContent = state.loss.unit;
    $('#cp-res-gl').hidden = isRec;
    $('#cp-res-rc').hidden = !isRec;
    $('#cp-quick-card').hidden = !isRec;
    $('#cp-tbl-card').hidden = false;
    renderPressed();
    if (isRec) renderRecover(); else renderGrowLoss();
  }

  /* ── 입력 필드 ↔ 상태 ── */
  function numOf(id) {
    const v = parseFloat($(id).value);
    return Number.isFinite(v) ? v : null;
  }
  function setField(id, v) { $(id).value = (v === null || v === undefined) ? '' : String(v); }

  const fields = [
    ['#cp-principal', v => { state.principal = v; }],
    ['#cp-g-rate', v => { state.grow.rate = v; }],
    ['#cp-g-count', v => { state.grow.count = v; }],
    ['#cp-l-rate', v => { state.loss.rate = v; }],
    ['#cp-l-count', v => { state.loss.count = v; }],
    ['#rc-loss', v => { state.recover.lossRate = v; }],
    ['#rc-eval', v => { state.recover.evalAmt = v; }],
    ['#rc-target', v => { state.recover.target = v; }]
  ];
  fields.forEach(([id, set]) => {
    $(id).setAttribute('autocomplete', 'off');
    $(id).addEventListener('input', () => { set(numOf(id)); update(); });
    $(id).addEventListener('change', () => { normalizeField(id); update(); });
  });

  function normalizeField(id) {
    const v = numOf(id);
    if (v === null) return;
    if (id === '#cp-principal') { const c = clamp(v, 0, 1e15); state.principal = c; setField(id, c); }
    else if (id === '#cp-g-rate') { const c = clamp(Math.abs(v), 0, 1000); state.grow.rate = c; setField(id, c); }
    else if (id === '#cp-g-count') { const c = clamp(Math.round(v), 1, 100); state.grow.count = c; setField(id, c); }
    else if (id === '#cp-l-rate') { const c = clamp(Math.abs(v), 0, 100); state.loss.rate = c; setField(id, c); }
    else if (id === '#cp-l-count') { const c = clamp(Math.round(v), 1, 100); state.loss.count = c; setField(id, c); }
    else if (id === '#rc-loss') { const c = clamp(Math.abs(v), 0, 100); state.recover.lossRate = c; setField(id, c); }
    else if (id === '#rc-eval') { const c = clamp(v, 0, 1e15); state.recover.evalAmt = c; setField(id, c); }
    else if (id === '#rc-target') { const c = clamp(v, 0.01, 1000); state.recover.target = c; setField(id, c); }
  }

  function syncRecoverInputs() {
    setField('#rc-loss', state.recover.lossRate);
    setField('#rc-eval', state.recover.evalAmt);
    setField('#rc-target', state.recover.target);
  }

  /* ── 클릭: 모드·통화·빠른 버튼 ── */
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('[data-cp]') : null;
    if (!b) return;
    const k = b.getAttribute('data-cp');
    const v = b.getAttribute('data-v');
    switch (k) {
      case 'mode':
        state.mode = v;
        break;
      case 'cur':
        state.cur = v;
        break;
      case 'g-add':
      case 'add': {
        const cur = state.principal !== null ? state.principal : 0;
        state.principal = clamp(cur + Number(v), 0, 1e15);
        setField('#cp-principal', state.principal);
        break;
      }
      case 'reset':
        state.principal = 0;
        setField('#cp-principal', 0);
        break;
      case 'g-rate':
        state.grow.rate = Number(v); setField('#cp-g-rate', v); break;
      case 'g-count':
        state.grow.count = Number(v); setField('#cp-g-count', v); break;
      case 'g-unit':
        state.grow.unit = v; break;
      case 'l-rate':
        state.loss.rate = Number(v); setField('#cp-l-rate', v); break;
      case 'l-count':
        state.loss.count = Number(v); setField('#cp-l-count', v); break;
      case 'l-unit':
        state.loss.unit = v; break;
      case 'rc-sub': {
        const prev = state.recover.sub;
        state.recover.sub = v;
        const P = state.principal;
        if (prev !== v) {
          if (v === 'amount' && P !== null && P > 0) {
            const lr = state.recover.lossRate !== null ? clamp(Math.abs(state.recover.lossRate), 0, 100) : 0;
            state.recover.evalAmt = Math.round(P * (1 - lr / 100) * 100) / 100;
            setField('#rc-eval', state.recover.evalAmt);
          } else if (v === 'rate' && P !== null && P > 0 && state.recover.evalAmt !== null) {
            const lr = clamp((1 - Math.max(0, state.recover.evalAmt) / P) * 100, 0, 100);
            state.recover.lossRate = Math.round(lr * 100) / 100;
            setField('#rc-loss', state.recover.lossRate);
          }
        }
        break;
      }
      case 'rc-loss':
        state.recover.sub = 'rate';
        state.recover.lossRate = Number(v); setField('#rc-loss', v);
        break;
      case 'rc-target':
        state.recover.target = Number(v); setField('#rc-target', v);
        break;
      default:
        return;
    }
    update();
  });

  /* ── 초기값 ── */
  setField('#cp-principal', state.principal);
  setField('#cp-g-rate', state.grow.rate);
  setField('#cp-g-count', state.grow.count);
  setField('#cp-l-rate', state.loss.rate);
  setField('#cp-l-count', state.loss.count);
  syncRecoverInputs();
  update();
})();
