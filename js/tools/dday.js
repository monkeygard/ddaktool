/* ③ 디데이 · 날짜 계산기 — D-Day, 100일·200일·1주년·1000일, 두 날짜 사이 */
(function () {
  'use strict';
  const { $, fmtInt, todayDate } = window.DDak;

  function parseYMD(v) {
    if (!v) return null;
    const p = v.split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
    const dt = new Date(p[0], p[1] - 1, p[2]);
    if (dt.getFullYear() !== p[0] || dt.getMonth() !== p[1] - 1 || dt.getDate() !== p[2]) return null;
    return dt;
  }
  function toYMD(d) {
    const z = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  function dayDiff(a, b) {
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addYears(d, n) { return new Date(d.getFullYear() + n, d.getMonth(), d.getDate()); }
  const WDAY = ['일', '월', '화', '수', '목', '금', '토'];
  function fmtDateKo(d) { return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WDAY[d.getDay()] + ')'; }
  function ddayOf(target, base) {
    const n = dayDiff(base, target);
    if (n === 0) return { text: 'D-DAY', n };
    if (n > 0) return { text: 'D-' + n, n };
    return { text: 'D+' + (-n), n };
  }

  function updateDateTool() {
    const t = todayDate();
    const base = parseYMD($('#d-base').value) || t;
    const target = parseYMD($('#d-target').value);
    const dd = $('#d-dday'), sub = $('#d-dday-sub');
    if (target) {
      const r = ddayOf(target, base);
      dd.textContent = r.text;
      dd.classList.remove('blank');
      dd.classList.toggle('today', r.n === 0);
      let tail;
      if (r.n === 0) tail = ' · 바로 오늘이에요!';
      else if (r.n > 0) tail = ' · ' + fmtInt(r.n) + '일 남았어요';
      else tail = ' · ' + fmtInt(-r.n) + '일 지났어요';
      sub.textContent = fmtDateKo(target) + tail;
    } else {
      dd.textContent = '—'; dd.classList.remove('today'); dd.classList.add('blank');
      sub.textContent = '목표 날짜를 고르면 바로 계산돼요';
    }

    const start = parseYMD($('#d-start').value);
    const anns = [['a100', 100, 'day'], ['a200', 200, 'day'], ['a1y', 1, 'year'], ['a1000', 1000, 'day']];
    for (const [id, n, kind] of anns) {
      const dEl = document.getElementById(id), ddEl = document.getElementById(id + 'd');
      if (!start) { dEl.textContent = '—'; ddEl.textContent = '—'; ddEl.classList.remove('today'); continue; }
      const dt = kind === 'day' ? addDays(start, n) : addYears(start, n);
      dEl.textContent = fmtDateKo(dt);
      const r = ddayOf(dt, t);
      ddEl.textContent = r.n === 0 ? '오늘!' : r.text;
      ddEl.classList.toggle('today', r.n === 0);
    }

    const from = parseYMD($('#d-from').value), to = parseYMD($('#d-to').value);
    if (from && to) {
      const n = Math.abs(dayDiff(from, to));
      $('#d-diff').textContent = fmtInt(n);
      $('#d-diff').classList.remove('blank');
      if (n === 0) $('#d-diff-sub').textContent = '같은 날이에요';
      else {
        const wk = Math.floor(n / 7), dy = n % 7;
        $('#d-diff-sub').textContent = '시작일 포함 ' + fmtInt(n + 1) + '일 · ' + (wk > 0 ? wk + '주 ' : '') + dy + '일';
      }
    } else {
      $('#d-diff').textContent = '—';
      $('#d-diff').classList.add('blank');
      $('#d-diff-sub').textContent = '두 날짜를 고르면 며칠 차이인지 알려드려요';
    }
  }

  ['#d-target', '#d-base', '#d-start', '#d-from', '#d-to'].forEach(id => {
    $(id).addEventListener('input', updateDateTool);
    $(id).addEventListener('change', updateDateTool);
  });

  const ymd = toYMD(todayDate());
  $('#d-base').value = ymd;
  $('#d-start').value = ymd;
  $('#d-from').value = ymd;
  updateDateTool();
})();
