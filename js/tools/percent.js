/* ② 퍼센트 계산기 — A의 B%, A는 B의 몇 %, 증감률, 할인 후 가격 */
(function () {
  'use strict';
  const { $, fmtNum } = window.DDak;

  function numOf(id) {
    const v = parseFloat($(id).value);
    return Number.isFinite(v) ? v : null;
  }

  function updatePct() {
    const setBig = (id, text, small) => {
      const el = $(id);
      el.textContent = text;
      el.classList.toggle('small', !!small);
    };
    let a = numOf('#p1a'), b = numOf('#p1b');
    setBig('#r1', a !== null && b !== null ? fmtNum(a * b / 100) : '—');

    a = numOf('#p2a'); b = numOf('#p2b');
    if (a !== null && b !== null) {
      if (b === 0) setBig('#r2', '0으로 나눌 수 없어요', true);
      else setBig('#r2', fmtNum(a / b * 100) + '%');
    } else setBig('#r2', '—');

    a = numOf('#p3a'); b = numOf('#p3b');
    const r3 = $('#r3');
    r3.classList.remove('up', 'down');
    if (a !== null && b !== null) {
      if (a === 0) { setBig('#r3', '기준 값이 0이에요', true); }
      else {
        const rate = (b - a) / a * 100;
        const arrow = rate > 0 ? '▲ ' : rate < 0 ? '▼ ' : '';
        const sign = rate > 0 ? '+' : '';
        setBig('#r3', arrow + sign + fmtNum(rate) + '%');
        if (rate > 0) r3.classList.add('up');
        if (rate < 0) r3.classList.add('down');
      }
    } else setBig('#r3', '—');

    a = numOf('#p4a'); b = numOf('#p4b');
    if (a !== null && b !== null) {
      setBig('#r4', fmtNum(a * (1 - b / 100)));
      $('#s4').textContent = '할인액 ' + fmtNum(a * b / 100) + '원';
    } else { setBig('#r4', '—'); $('#s4').textContent = ''; }
  }

  ['#p1a', '#p1b', '#p2a', '#p2b', '#p3a', '#p3b', '#p4a', '#p4b'].forEach(id => $(id).addEventListener('input', updatePct));
  updatePct();
})();
