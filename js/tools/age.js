/* ⑤ 만 나이 계산기 — 만 나이, 연 나이, 띠, 별자리, 다음 생일 D-Day, 태어난 지 N일 */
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
  function dayDiff(a, b) {
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  }
  function starSign(m, d) {
    const k = m * 100 + d;
    if (k >= 1222 || k <= 119) return '염소자리';
    if (k <= 218) return '물병자리';
    if (k <= 320) return '물고기자리';
    if (k <= 419) return '양자리';
    if (k <= 520) return '황소자리';
    if (k <= 621) return '쌍둥이자리';
    if (k <= 722) return '게자리';
    if (k <= 822) return '사자자리';
    if (k <= 922) return '처녀자리';
    if (k <= 1022) return '천칭자리';
    if (k <= 1122) return '전갈자리';
    return '사수자리';
  }
  const ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

  function updateAge() {
    const b = parseYMD($('#a-birth').value);
    const t = todayDate();
    const note = $('#a-note');
    const bdayEl = $('#a-bday');
    if (!b || b > t) {
      $('#a-age').textContent = '—'; $('#a-yeon').textContent = '—';
      $('#a-zodiac').textContent = '—'; $('#a-star').textContent = '—';
      bdayEl.textContent = '—'; bdayEl.classList.remove('today');
      note.textContent = b && b > t ? '오늘 이후 날짜예요. 생년월일을 확인해 주세요.' : '생년월일을 고르면 만 나이·띠·별자리·다음 생일을 바로 알려드려요';
      return;
    }
    let age = t.getFullYear() - b.getFullYear();
    if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
    const yeon = t.getFullYear() - b.getFullYear();
    const zi = ((b.getFullYear() - 4) % 12 + 12) % 12;
    let nb = new Date(t.getFullYear(), b.getMonth(), b.getDate());
    if (nb < t) nb = new Date(t.getFullYear() + 1, b.getMonth(), b.getDate());
    const left = dayDiff(t, nb);
    $('#a-age').textContent = fmtInt(age);
    $('#a-yeon').textContent = fmtInt(yeon);
    $('#a-zodiac').textContent = ZODIAC[zi] + '띠';
    $('#a-star').textContent = starSign(b.getMonth() + 1, b.getDate());
    bdayEl.textContent = left === 0 ? '오늘!' : 'D-' + left;
    bdayEl.classList.toggle('today', left === 0);
    const lived = dayDiff(b, t);
    note.textContent = (b.getMonth() + 1) + '월 ' + b.getDate() + '일 생일 · 태어난 지 ' + fmtInt(lived) + '일 · 양력 기준';
  }

  $('#a-birth').addEventListener('input', updateAge);
  $('#a-birth').addEventListener('change', updateAge);
  updateAge();
})();
