/* ⑥ 시급 · 알바 계산기 — 주휴수당(주 15시간 이상), 야간수당(1.5배), 월 환산(4.345주), 3.3% / 4대보험 약 9.4% 공제 */
(function () {
  'use strict';
  const { $, fmtNum, fmtInt } = window.DDak;

  function numOf(id) {
    const v = parseFloat($(id).value);
    return Number.isFinite(v) ? v : null;
  }

  function updateWage() {
    const h = numOf('#w-h');
    let d = numOf('#w-d'), w = numOf('#w-w'), n = numOf('#w-n');
    const ids = ['#w-net33', '#w-net4', '#w-ded33', '#w-ded4', '#w-base', '#w-night', '#w-allow', '#w-total'];
    if (h === null || d === null || w === null || h <= 0 || d < 0 || w < 0) {
      ids.forEach(id => { $(id).textContent = '—'; });
      $('#w-note').textContent = '시급과 근무시간을 넣으면 바로 계산돼요';
      return;
    }
    d = Math.min(24, d); w = Math.min(7, w);
    if (n === null) n = 0;
    n = Math.max(0, Math.min(n, d));

    const weekHours = d * w;
    const baseWeek = h * (d - n) * w;
    const nightWeek = h * n * 1.5 * w;
    const hasAllow = weekHours >= 15;
    const allowWeek = hasAllow ? h * Math.min(weekHours, 40) / 5 : 0;
    const week = baseWeek + nightWeek + allowWeek;
    const m = 365 / 7 / 12;
    const total = week * m;
    const net33 = total * (1 - 0.033);
    const net4 = total * (1 - 0.094);

    $('#w-net33').textContent = fmtInt(net33);
    $('#w-net4').textContent = fmtInt(net4);
    $('#w-ded33').textContent = fmtInt(total * 0.033);
    $('#w-ded4').textContent = fmtInt(total * 0.094);
    $('#w-base').textContent = fmtInt(baseWeek * m);
    $('#w-night').textContent = fmtInt(nightWeek * m);
    $('#w-allow').textContent = fmtInt(allowWeek * m);
    $('#w-total').textContent = fmtInt(total);
    $('#w-note').textContent = hasAllow
      ? '주 ' + fmtNum(weekHours) + '시간 근무 → 주휴수당 포함'
      : '주 ' + fmtNum(weekHours) + '시간 근무 → 주 15시간 미만이라 주휴수당 없음';
  }

  ['#w-h', '#w-d', '#w-w', '#w-n'].forEach(id => $(id).addEventListener('input', updateWage));
  updateWage();
})();
