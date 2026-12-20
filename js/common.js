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

  /* ───────── 홈 화면에 추가 (PWA 설치 버튼 · 기기별 안내 시트) ───────── */
  const INSTALL_NAME = '딱툴';
  const scriptEl = document.currentScript;
  const BASE_URL = (scriptEl && scriptEl.src) ? scriptEl.src.replace(/js\/common\.js(?:[?#].*)?$/, '') : '';
  const standalone = () => (window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches)) || window.navigator.standalone === true;

  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; $$('[data-install]').forEach(b => { b.hidden = true; }); toast('홈 화면에 추가했어요'); });

  function syncStandalone() { document.documentElement.classList.toggle('is-standalone', standalone()); }
  syncStandalone();

  /* 서비스 워커 등록 (캐시 없이 네트워크만 그대로 쓰는 최소 핸들러) */
  if (BASE_URL && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register(BASE_URL + 'sw.js', { scope: BASE_URL }).catch(() => {}); });
  }

  function installPlatform() {
    const ua = navigator.userAgent || '';
    const ipadTouchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    if (/iPhone|iPad|iPod/i.test(ua) || ipadTouchMac) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'desktop';
  }
  const IC = {
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
  };
  let installRoot = null, lastFocus = null;

  function ensureSheet() {
    if (installRoot) return installRoot;
    const el = document.createElement('div');
    el.className = 'inst-root';
    el.hidden = true;
    el.innerHTML = ''
      + '<div class="inst-backdrop" data-install-close></div>'
      + '<div class="inst-sheet" role="dialog" aria-modal="true" aria-labelledby="inst-title" tabindex="-1">'
      + '  <span class="inst-grip" aria-hidden="true"></span>'
      + '  <div class="inst-head">'
      + '    <div class="inst-head-txt">'
      + '      <p class="inst-kicker">📲 홈 화면에 앱처럼 추가</p>'
      + '      <h2 class="inst-title" id="inst-title">폰 홈 화면에 ' + INSTALL_NAME + ' 추가하기</h2>'
      + '    </div>'
      + '    <button type="button" class="inst-close" data-install-close aria-label="닫기">' + IC.close + '</button>'
      + '  </div>'
      + '  <div class="inst-tabs" role="tablist" aria-label="기기 선택">'
      + '    <button type="button" class="inst-tab" role="tab" id="inst-tab-ios" aria-controls="inst-panel-ios" aria-selected="false" data-inst-tab="ios">아이폰</button>'
      + '    <button type="button" class="inst-tab" role="tab" id="inst-tab-android" aria-controls="inst-panel-android" aria-selected="false" data-inst-tab="android">안드로이드</button>'
      + '  </div>'
      + '  <div class="inst-panel" role="tabpanel" id="inst-panel-ios" aria-labelledby="inst-tab-ios" hidden>'
      + '    <p class="inst-panel-title">Safari에서 10초면 끝나요</p>'
      + '    <ol class="inst-steps">'
      + '      <li class="inst-step"><span class="inst-no" aria-hidden="true">1</span><div class="inst-step-txt"><b>Safari 맨 아래 가운데 <span class="inst-chip">' + IC.share + ' 공유</span> 버튼을 누르세요</b><span>네모에 화살표가 튀어나온 모양이에요.</span></div></li>'
      + '      <li class="inst-step"><span class="inst-no" aria-hidden="true">2</span><div class="inst-step-txt"><b>메뉴를 내려 <span class="inst-chip">' + IC.plus + ' 홈 화면에 추가</span>를 누르세요</b><span>공유 메뉴에서 이 항목을 찾아 탭하세요.</span></div></li>'
      + '      <li class="inst-step"><span class="inst-no" aria-hidden="true">3</span><div class="inst-step-txt"><b>오른쪽 위 <span class="inst-chip key">추가</span>를 누르면 끝!</b><span>홈 화면에 ' + INSTALL_NAME + ' 아이콘이 생기고, 누르면 앱처럼 열려요.</span></div></li>'
      + '    </ol>'
      + '    <div class="inst-pc-note">아이폰은 Safari에서 추가하는 게 가장 확실해요. Chrome·네이버 앱 등에서는 메뉴에 ‘홈 화면에 추가’가 없을 수 있어요.</div>'
      + '  </div>'
      + '  <div class="inst-panel" role="tabpanel" id="inst-panel-android" aria-labelledby="inst-tab-android" hidden>'
      + '    <p class="inst-panel-title">Chrome에서 10초면 끝나요</p>'
      + '    <ol class="inst-steps">'
      + '      <li class="inst-step"><span class="inst-no" aria-hidden="true">1</span><div class="inst-step-txt"><b>Chrome 오른쪽 위 <span class="inst-chip">⋮</span> 버튼을 누르세요</b><span>주소창 오른쪽 끝에 있는 점 세 개예요.</span></div></li>'
      + '      <li class="inst-step"><span class="inst-no" aria-hidden="true">2</span><div class="inst-step-txt"><b><span class="inst-chip">홈 화면에 추가</span> 또는 <span class="inst-chip">앱 설치</span>를 누르세요</b><span>메뉴를 내리면 보여요.</span></div></li>'
      + '      <li class="inst-step"><span class="inst-no" aria-hidden="true">3</span><div class="inst-step-txt"><b><span class="inst-chip key">추가</span>를 누르면 끝!</b><span>홈 화면에 ' + INSTALL_NAME + ' 아이콘이 생기고, 누르면 앱처럼 열려요.</span></div></li>'
      + '    </ol>'
      + '    <div class="inst-alt"><b>삼성 인터넷을 쓰신다면</b><div class="inst-flow"><span class="inst-chip">☰ 메뉴</span><span class="inst-sep">→</span><span class="inst-chip">현재 페이지 추가</span><span class="inst-sep">→</span><span class="inst-chip">홈 화면</span></div></div>'
      + '  </div>'
      + '  <div class="inst-pc-note" data-inst-pc hidden>PC에서는 Chrome·Edge 주소창 오른쪽의 <b>설치 아이콘(⊕)</b>을 눌러도 앱처럼 추가할 수 있어요.</div>'
      + '  <p class="inst-note">한 번 추가하면 주소창 없이 열리고, 용량은 0MB예요.</p>'
      + '</div>';
    document.body.appendChild(el);
    installRoot = el;
    $$('[data-inst-tab]', el).forEach(tab => tab.addEventListener('click', () => selectInstTab(tab.getAttribute('data-inst-tab'))));
    return el;
  }

  function selectInstTab(key) {
    if (!installRoot) return;
    $$('[data-inst-tab]', installRoot).forEach(t => t.setAttribute('aria-selected', t.getAttribute('data-inst-tab') === key ? 'true' : 'false'));
    const ios = $('#inst-panel-ios', installRoot), andr = $('#inst-panel-android', installRoot);
    if (ios) ios.hidden = key !== 'ios';
    if (andr) andr.hidden = key !== 'android';
  }

  function openInstallSheet() {
    const el = ensureSheet();
    const plat = installPlatform();
    selectInstTab(plat === 'android' ? 'android' : 'ios');
    const pc = $('[data-inst-pc]', el);
    if (pc) pc.hidden = plat !== 'desktop';
    lastFocus = document.activeElement;
    el.hidden = false;
    document.documentElement.classList.add('inst-open');
    const sheet = $('.inst-sheet', el);
    if (sheet) sheet.focus({ preventScroll: true });
  }

  function closeInstallSheet() {
    if (!installRoot || installRoot.hidden) return;
    installRoot.hidden = true;
    document.documentElement.classList.remove('inst-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  async function openInstall() {
    if (standalone()) { toast('이미 홈 화면 앱처럼 열려 있어요'); return; }
    if (deferredPrompt) {
      const ev = deferredPrompt; deferredPrompt = null;
      try {
        ev.prompt();
        const choice = await ev.userChoice;
        if (choice && choice.outcome === 'accepted') toast('홈 화면에 추가하는 중…');
        return;
      } catch (err) { /* 프롬프트를 못 띄우면 안내 시트로 */ }
    }
    openInstallSheet();
  }

  document.addEventListener('click', e => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-install]')) { e.preventDefault(); openInstall(); return; }
    if (t.closest('[data-install-close]')) { closeInstallSheet(); return; }
  });
  document.addEventListener('keydown', e => {
    if (!installRoot || installRoot.hidden) return;
    if (e.key === 'Escape' || e.key === 'Esc') { closeInstallSheet(); return; }
    if (e.key === 'Tab') {
      const f = $$('button, [href], [tabindex]:not([tabindex="-1"])', installRoot).filter(x => !x.hidden && x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  window.DDak = { $, $$, esc, todayDate, fmtNum, fmtInt, fmtBytes, toast, copyText };
})();
