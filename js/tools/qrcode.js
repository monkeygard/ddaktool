/* ⑦ 무료 QR코드 생성기 — js/qr.js 의 순수 JS 인코더로 브라우저 안에서 바로 QR코드를 만들고 PNG로 저장 */
(function () {
  'use strict';
  const { $ } = window.DDak;
  const QR = window.DDakQR;

  const qrText = $('#q-text'), qrCanvas = $('#q-canvas'), qrInfo = $('#q-info'),
        qrSave = $('#q-save'), qrEmpty = $('#q-empty'), qrErr = $('#q-err');
  let qrUrl = null, qrTimer = 0;

  function drawQR(res) {
    const n = res.size + 8; /* 사방 4칸의 흰 여백(콰이어트 존) */
    const px = qrCanvas.width;
    const cell = Math.floor(px / n);
    const dim = cell * n;
    const off = Math.floor((px - dim) / 2);
    const ctx = qrCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < res.size; r++) {
      const row = res.modules[r];
      for (let c = 0; c < res.size; c++) {
        if (row[c]) ctx.fillRect(off + (c + 4) * cell, off + (r + 4) * cell, cell, cell);
      }
    }
  }

  function clearQR() {
    qrCanvas.hidden = true; qrEmpty.hidden = false; qrSave.hidden = true; qrErr.hidden = true;
    qrInfo.textContent = '최대 2,953바이트까지 만들 수 있어요';
  }

  function updateQR() {
    const text = qrText.value;
    if (!text.trim()) { clearQR(); return; }
    let res = QR.encode(text, 'M');
    let note = '';
    if (!res) { res = QR.encode(text, 'L'); note = '내용이 길어 오류보정 L로 만들었어요 · '; }
    if (!res) {
      qrCanvas.hidden = true; qrEmpty.hidden = false; qrSave.hidden = true;
      qrErr.hidden = false; qrErr.textContent = '내용이 너무 길어요 (최대 2,953바이트)';
      qrInfo.textContent = '';
      return;
    }
    qrErr.hidden = true;
    drawQR(res);
    qrCanvas.hidden = false; qrEmpty.hidden = true; qrSave.hidden = false;
    qrInfo.textContent = note + '버전 ' + res.version + ' · ' + res.size + '×' + res.size + ' · ' + res.bytes + '바이트 · 오류보정 ' + res.ecl;
    qrCanvas.toBlob(blob => {
      if (!blob) return;
      if (qrUrl) URL.revokeObjectURL(qrUrl);
      qrUrl = URL.createObjectURL(blob);
      qrSave.href = qrUrl;
    }, 'image/png');
  }

  qrText.addEventListener('input', () => { clearTimeout(qrTimer); qrTimer = setTimeout(updateQR, 90); });
})();
