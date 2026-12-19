/* ① 글자수 세기 — 글자 수(공백 포함/제외), EUC-KR·UTF-8 바이트, 원고지(200자) 매수, 목표 달성률 */
(function () {
  'use strict';
  const { $, fmtInt, toast, copyText } = window.DDak;
  const countText = $('#c-text');
  const countGoal = $('#c-goal');

  function countStats() {
    const s = countText.value;
    const chars = Array.from(s);
    let all = chars.length, nospace = 0, euc = 0;
    for (const ch of chars) {
      if (!/\s/.test(ch)) nospace++;
      euc += ch.codePointAt(0) < 0x80 ? 1 : 2;
    }
    const utf = new TextEncoder().encode(s).length;
    return { s, all, nospace, euc, utf, paper: all === 0 ? '0' : (all / 200).toFixed(1) };
  }

  function updateCount() {
    const st = countStats();
    $('#c-all').textContent = fmtInt(st.all);
    $('#c-nospace').textContent = fmtInt(st.nospace);
    $('#c-euc').textContent = fmtInt(st.euc);
    $('#c-utf').textContent = fmtInt(st.utf);
    $('#c-paper').textContent = st.paper;
    const gv = parseInt(countGoal.value, 10);
    const note = $('#c-goal-note'), bar = $('#c-bar');
    if (Number.isFinite(gv) && gv > 0) {
      const pct = st.all / gv * 100;
      bar.style.width = Math.min(100, pct) + '%';
      bar.classList.toggle('done', pct >= 100);
      if (pct >= 100) {
        note.textContent = `목표 달성! ${Math.round(pct)}% (${fmtInt(st.all)} / ${fmtInt(gv)}자)`;
      } else {
        note.textContent = `${Math.round(pct)}% · ${fmtInt(gv - st.all)}자 남음`;
      }
    } else {
      bar.style.width = '0%'; bar.classList.remove('done');
      note.textContent = '목표 글자수를 넣으면 진행률을 보여드려요';
    }
  }

  countText.addEventListener('input', updateCount);
  countGoal.addEventListener('input', updateCount);
  $('#c-clear').addEventListener('click', () => { countText.value = ''; updateCount(); countText.focus(); });
  $('#c-copy').addEventListener('click', async () => {
    const st = countStats();
    const lines = [
      `공백 포함: ${fmtInt(st.all)}자`,
      `공백 제외: ${fmtInt(st.nospace)}자`,
      `EUC-KR: ${fmtInt(st.euc)}바이트`,
      `UTF-8: ${fmtInt(st.utf)}바이트`,
      `원고지(200자): ${st.paper}매`,
    ];
    const gv = parseInt(countGoal.value, 10);
    if (Number.isFinite(gv) && gv > 0) lines.push(`목표 달성률: ${Math.round(st.all / gv * 100)}% (${fmtInt(gv)}자 기준)`);
    const text = lines.join('\n');
    const sheet = $('#c-sheet');
    sheet.textContent = text;
    sheet.hidden = false;
    const ok = await copyText(text);
    if (ok) toast('결과를 복사했어요');
    else {
      try {
        const range = document.createRange(); range.selectNodeContents(sheet);
        const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      } catch (e) { /* 선택 지원이 없으면 요약 박스만 표시 */ }
      toast('아래 내용을 길게 눌러 복사하세요');
    }
  });

  updateCount();
})();
