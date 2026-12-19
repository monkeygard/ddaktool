/* 딱툴 QR코드 인코더 (순수 JavaScript, 외부 라이브러리 없음)
 * ISO/IEC 18004 byte 모드 · UTF-8 · 버전 1~40 · 오류보정 L/M/Q/H · 마스크 8종 페널티 선택 · Reed-Solomon 오류정정
 * 모든 처리는 브라우저 안에서만 이뤄지며 입력 내용은 서버로 전송되지 않습니다. */
'use strict';
const QR = (function(){
  /* ISO/IEC 18004 표준 블록/정렬 테이블 — 버전 1~40 × L,M,Q,H */
  const RS_BLOCK_TABLE = [[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]];
  const ALIGN = [[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]];
  const ECL_LEVEL = { L: 1, M: 0, Q: 3, H: 2 };
  const ECL_IDX = { L: 0, M: 1, Q: 2, H: 3 };
  const ECL_BY_IDX = [1, 0, 3, 2];

  /* GF(256), 소수 다항식 x^8+x^4+x^3+x^2+1 (0x11D) */
  const EXP = new Array(256), LOG = new Array(256);
  for (let i = 0; i < 8; i++) EXP[i] = 1 << i;
  for (let i = 8; i < 256; i++) EXP[i] = EXP[i - 4] ^ EXP[i - 5] ^ EXP[i - 6] ^ EXP[i - 8];
  for (let i = 0; i < 255; i++) LOG[EXP[i]] = i;
  function gexp(n){ n %= 255; if (n < 0) n += 255; return EXP[n]; }
  function glog(n){ return LOG[n]; }
  function polyMul(a, b){
    const out = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++)
      out[i + j] ^= gexp(glog(a[i]) + glog(b[j]));
    return out;
  }
  function rsRemainder(data, ecCount){
    let g = [1];
    for (let i = 0; i < ecCount; i++) g = polyMul(g, [1, gexp(i)]);
    const rem = new Array(ecCount).fill(0);
    for (const byte of data){
      const factor = byte ^ rem[0];
      rem.shift(); rem.push(0);
      if (factor !== 0){
        const lf = glog(factor);
        for (let i = 0; i < ecCount; i++) rem[i] ^= gexp(glog(g[i + 1]) + lf);
      }
    }
    return rem;
  }
  function spec(version, eclIdx){ return RS_BLOCK_TABLE[(version - 1) * 4 + eclIdx]; }
  function dataCodewords(version, eclIdx){
    const t = spec(version, eclIdx); let s = 0;
    for (let i = 0; i < t.length; i += 3) s += t[i] * t[i + 2];
    return s;
  }
  const countBitsFor = v => v < 10 ? 8 : 16;
  function utf8(text){ return Array.from(new TextEncoder().encode(text)); }
  function chooseVersion(len, eclIdx){
    for (let v = 1; v <= 40; v++){
      if (4 + countBitsFor(v) + len * 8 <= dataCodewords(v, eclIdx) * 8) return v;
    }
    return 0;
  }
  function buildCodewords(bytes, version, eclIdx){
    const capBits = dataCodewords(version, eclIdx) * 8;
    const bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4);
    put(bytes.length, countBitsFor(version));
    for (const b of bytes) put(b, 8);
    put(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const out = [];
    for (let i = 0; i < bits.length; i += 8){
      let val = 0;
      for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
      out.push(val);
    }
    let pad = 0xEC;
    while (out.length < capBits / 8){ out.push(pad); pad = pad === 0xEC ? 0x11 : 0xEC; }
    const t = spec(version, eclIdx);
    const blocks = []; let off = 0;
    for (let i = 0; i < t.length; i += 3){
      const cnt = t[i], total = t[i + 1], dlen = t[i + 2];
      for (let j = 0; j < cnt; j++){
        const d = out.slice(off, off + dlen); off += dlen;
        blocks.push({ data: d, ec: rsRemainder(d, total - dlen) });
      }
    }
    const maxD = Math.max.apply(null, blocks.map(b => b.data.length));
    const maxE = Math.max.apply(null, blocks.map(b => b.ec.length));
    const words = [];
    for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.data.length) words.push(b.data[i]);
    for (let i = 0; i < maxE; i++) for (const b of blocks) if (i < b.ec.length) words.push(b.ec[i]);
    return words;
  }
  const G15 = 0x537, G18 = 0x1F25, G15_MASK = 0x5412;
  function bitLen(d){ let n = 0; while (d !== 0){ n++; d >>>= 1; } return n; }
  function bchInfo(data){
    let d = data << 10;
    while (bitLen(d) - bitLen(G15) >= 0) d ^= G15 << (bitLen(d) - bitLen(G15));
    return ((data << 10) | d) ^ G15_MASK;
  }
  function bchVersion(v){
    let d = v << 12;
    while (bitLen(d) - bitLen(G18) >= 0) d ^= G18 << (bitLen(d) - bitLen(G18));
    return (v << 12) | d;
  }
  const MASKS = [
    (i, j) => (i + j) % 2 === 0,
    (i, j) => i % 2 === 0,
    (i, j) => j % 3 === 0,
    (i, j) => (i + j) % 3 === 0,
    (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
    (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
    (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
    (i, j) => (((i * j) % 3) + ((i + j) % 2)) % 2 === 0
  ];
  function buildMatrix(version, eclIdx, cw, mask, test){
    const size = version * 4 + 17;
    const m = Array.from({ length: size }, () => new Array(size).fill(null));
    const finder = (r, c) => {
      for (let dr = -1; dr <= 7; dr++){
        const rr = r + dr; if (rr < 0 || rr >= size) continue;
        for (let dc = -1; dc <= 7; dc++){
          const cc = c + dc; if (cc < 0 || cc >= size) continue;
          m[rr][cc] = (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
                      (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
                      (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
        }
      }
    };
    finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
    const pos = ALIGN[version - 1];
    for (const r of pos) for (const c of pos){
      if (m[r][c] !== null) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++)
        m[r + dr][c + dc] = (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0));
    }
    for (let i = 8; i < size - 8; i++){
      if (m[i][6] === null) m[i][6] = i % 2 === 0;
      if (m[6][i] === null) m[6][i] = i % 2 === 0;
    }
    /* 형식 정보 (BCH 15,5) */
    const fbits = bchInfo((ECL_BY_IDX[eclIdx] << 3) | mask);
    for (let i = 0; i < 15; i++){
      const mod = !test && ((fbits >> i) & 1) === 1;
      if (i < 6) m[i][8] = mod; else if (i < 8) m[i + 1][8] = mod; else m[size - 15 + i][8] = mod;
      if (i < 8) m[8][size - i - 1] = mod; else if (i < 9) m[8][7] = mod; else m[8][14 - i] = mod;
    }
    m[size - 8][8] = !test;
    /* 버전 정보 (BCH 18,6) — 버전 7 이상 */
    if (version >= 7){
      const vbits = bchVersion(version);
      for (let i = 0; i < 18; i++){
        const mod = !test && ((vbits >> i) & 1) === 1;
        m[Math.floor(i / 3)][i % 3 + size - 11] = mod;
        m[i % 3 + size - 11][Math.floor(i / 3)] = mod;
      }
    }
    /* 데이터 배치 + 마스크 */
    let inc = -1, row = size - 1, bitIndex = 7, byteIndex = 0;
    const mf = MASKS[mask];
    for (let col = size - 1; col > 0; col -= 2){
      if (col === 6) col -= 1;
      while (true){
        for (let c = 0; c < 2; c++){
          const cc = col - c;
          if (m[row][cc] === null){
            let dark = false;
            if (byteIndex < cw.length) dark = ((cw[byteIndex] >>> bitIndex) & 1) === 1;
            if (mf(row, cc)) dark = !dark;
            m[row][cc] = dark;
            bitIndex--;
            if (bitIndex === -1){ byteIndex++; bitIndex = 7; }
          }
        }
        row += inc;
        if (row < 0 || row >= size){ row -= inc; inc = -inc; break; }
      }
    }
    return m;
  }
  function penalty(m){
    const n = m.length; let p = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++){
      const dark = m[r][c]; let same = 0;
      for (let dr = -1; dr <= 1; dr++){
        const rr = r + dr; if (rr < 0 || rr >= n) continue;
        for (let dc = -1; dc <= 1; dc++){
          const cc = c + dc; if (cc < 0 || cc >= n || (dr === 0 && dc === 0)) continue;
          if (m[rr][cc] === dark) same++;
        }
      }
      if (same > 5) p += 3 + same - 5;
    }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++){
      let cnt = 0;
      if (m[r][c]) cnt++; if (m[r + 1][c]) cnt++; if (m[r][c + 1]) cnt++; if (m[r + 1][c + 1]) cnt++;
      if (cnt === 0 || cnt === 4) p += 3;
    }
    for (let r = 0; r < n; r++) for (let c = 0; c < n - 6; c++){
      if (m[r][c] && !m[r][c + 1] && m[r][c + 2] && m[r][c + 3] && m[r][c + 4] && !m[r][c + 5] && m[r][c + 6]) p += 40;
    }
    for (let c = 0; c < n; c++) for (let r = 0; r < n - 6; r++){
      if (m[r][c] && !m[r + 1][c] && m[r + 2][c] && m[r + 3][c] && m[r + 4][c] && !m[r + 5][c] && m[r + 6][c]) p += 40;
    }
    let darkCount = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) darkCount++;
    p += Math.abs(100 * darkCount / (n * n) - 50) / 5 * 10;
    return p;
  }
  function encode(text, ecl){
    const level = ECL_LEVEL[ecl] !== undefined ? ecl : 'M';
    const idx = ECL_IDX[level];
    const bytes = utf8(text);
    const version = chooseVersion(bytes.length, idx);
    if (!version) return null;
    const cw = buildCodewords(bytes, version, idx);
    let bestMask = 0, bestPen = Infinity;
    for (let mask = 0; mask < 8; mask++){
      const trial = buildMatrix(version, idx, cw, mask, true);
      const pen = penalty(trial);
      if (pen < bestPen){ bestPen = pen; bestMask = mask; }
    }
    const m = buildMatrix(version, idx, cw, bestMask, false);
    return {
      size: version * 4 + 17, version: version, ecl: level, mask: bestMask,
      bytes: bytes.length, modules: m.map(r => r.map(v => v === true))
    };
  }
  function capacity(ecl){
    const idx = ECL_IDX[ecl || 'M'];
    return dataCodewords(40, idx) - Math.ceil((4 + 16) / 8) - 0;
  }
  return { encode, capacity };
})();
window.DDakQR = QR;
