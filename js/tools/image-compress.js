/* ⑧ 사진 줄이기 · 자르기 — Canvas로 브라우저 안에서만 압축·크롭 (서버 전송 없음) */
(function () {
  'use strict';
  const { $, $$, fmtBytes } = window.DDak;

  const fileEl = $('#ph-file'), errEl = $('#ph-err'), panel = $('#ph-panel'), canvas = $('#ph-canvas');
  const state = { ratio: 'orig', q: 80, max: 1280, fmt: 'jpg' };
  let img = null, origW = 0, origH = 0, origSize = 0, fileName = 'photo', seq = 0, outUrl = null, timer = 0;

  function render() {
    if (!img) return;
    const my = ++seq;
    const r = state.ratio;
    let ar;
    if (r === 'orig') ar = origW / origH;
    else if (r === '1:1') ar = 1;
    else if (r === '3:4') ar = 3 / 4;
    else ar = 35 / 45;
    let sx = 0, sy = 0, sw = origW, sh = origH;
    if (r !== 'orig') {
      if (origW / origH > ar) {
        sh = origH; sw = Math.max(1, Math.round(origH * ar)); sx = Math.round((origW - sw) / 2);
      } else {
        sw = origW; sh = Math.max(1, Math.round(origW / ar)); sy = Math.round((origH - sh) / 2);
      }
    }
    let outW = sw, outH = sh;
    if (state.max && Math.max(outW, outH) > state.max) {
      const k = state.max / Math.max(outW, outH);
      outW = Math.max(1, Math.round(outW * k)); outH = Math.max(1, Math.round(outH * k));
    }
    canvas.width = outW; canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (state.fmt === 'jpg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, outW, outH); }
    try { ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH); }
    catch (e) { return; }
    const mime = state.fmt === 'jpg' ? 'image/jpeg' : 'image/png';
    canvas.toBlob(blob => {
      if (my !== seq || !blob) return;
      if (outUrl) URL.revokeObjectURL(outUrl);
      outUrl = URL.createObjectURL(blob);
      $('#ph-new').textContent = fmtBytes(blob.size);
      const sp = $('#ph-save-pct');
      if (blob.size < origSize) {
        sp.textContent = Math.round((origSize - blob.size) / origSize * 100) + '% 줄었어요';
        sp.classList.remove('worse'); sp.classList.add('good');
      } else {
        sp.textContent = '원본보다 커요';
        sp.classList.remove('good'); sp.classList.add('worse');
      }
      $('#ph-dims').textContent = outW + ' × ' + outH + 'px';
      const dl = $('#ph-dl');
      dl.href = outUrl;
      const base = (fileName || 'photo').replace(/\.[^.]+$/, '') || 'photo';
      dl.download = base + '_' + outW + 'x' + outH + '.' + (state.fmt === 'jpg' ? 'jpg' : 'png');
      dl.innerHTML = '<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' + (state.fmt === 'jpg' ? 'JPG' : 'PNG') + '로 저장하기';
    }, mime, state.fmt === 'jpg' ? state.q / 100 : undefined);
  }

  function later() { clearTimeout(timer); timer = setTimeout(render, 90); }

  fileEl.addEventListener('change', () => {
    const f = fileEl.files && fileEl.files[0];
    if (!f) return;
    errEl.hidden = true;
    if (f.type && f.type.indexOf('image/') !== 0) {
      errEl.hidden = false; errEl.textContent = '이미지 파일만 고를 수 있어요.'; return;
    }
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      if (!im.naturalWidth || !im.naturalHeight) {
        errEl.hidden = false; errEl.textContent = '이미지를 열 수 없어요. 다른 사진을 골라 보세요.'; return;
      }
      img = im; origW = im.naturalWidth; origH = im.naturalHeight; origSize = f.size; fileName = f.name || 'photo';
      $('#ph-orig').textContent = fmtBytes(origSize);
      panel.hidden = false;
      render();
      try { panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* 구형 브라우저 */ }
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      errEl.hidden = false; errEl.textContent = '이미지를 열 수 없어요. 다른 사진을 골라 보세요.';
    };
    im.src = url;
  });

  function chipGroup(sel, attr, apply) {
    const box = $(sel);
    box.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', box).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      apply(b.dataset[attr]);
      render();
    });
  }
  chipGroup('#ph-ratios', 'r', v => { state.ratio = v; });
  chipGroup('#ph-sizes', 's', v => { state.max = parseInt(v, 10) || 0; });
  chipGroup('#ph-fmt', 'f', v => {
    state.fmt = v;
    const isPng = v === 'png';
    $('#ph-q').disabled = isPng;
    $('#ph-qnote').hidden = !isPng;
    $('#ph-qv').style.opacity = isPng ? '.4' : '1';
  });
  $('#ph-q').addEventListener('input', e => {
    state.q = parseInt(e.target.value, 10) || 80;
    $('#ph-qv').textContent = state.q + '%';
    later();
  });
})();
