/* 딱툴 (DdakTool) — 모든 페이지 공통 스크립트
 * 모든 계산과 변환은 이용자의 브라우저 안에서만 처리됩니다. 서버로 전송되는 데이터가 없습니다. */
(function () {
  'use strict';

  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const todayDate = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };

  function fmtNum(n, dec) {
    if (!Number.isFinite(n)) return '—';
    const d = dec === undefined ? 2 : dec;
    const f = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
    return f.toLocaleString('ko-KR', { maximumFractionDigits: d });
  }
  const fmtInt = n => Math.round(n).toLocaleString('ko-KR');

  function fmtBytes(b) {
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) {
      const kb = b / 1024;
      return (kb >= 100 ? Math.round(kb).toLocaleString('ko-KR') : kb.toFixed(1)) + ' KB';
    }
    return (b / 1024 / 1024).toFixed(1) + ' MB';
  }

  let toastT = 0;
  function toast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 1800);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* 아래의 선택 복사로 재시도 */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      if (ta.setSelectionRange) ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* 푸터의 연도를 현재 연도로 맞춤 */
  $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  /* data-copy 속성이 있는 버튼: 값을 클립보드로 복사 (문의 페이지 이메일 복사 등) */
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('[data-copy]') : null;
    if (!b) return;
    const text = b.getAttribute('data-copy') || '';
    copyText(text).then(ok => {
      toast(ok ? '복사했어요' : '복사에 실패했어요. 길게 눌러 직접 복사해 주세요.');
    });
  });

  window.DDak = { $, $$, esc, todayDate, fmtNum, fmtInt, fmtBytes, toast, copyText };
})();
