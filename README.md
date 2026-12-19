# 딱툴 (DdakTool) — 정적 멀티페이지 웹사이트

미니앱(`mini-apps/ddak-tool/index.html`)으로 검증한 9개 도구를 실제 인터넷 배포용 정적 사이트로 옮긴 것입니다.
SEO(고유 title·description·canonical·OG·JSON-LD·sitemap·robots)와 Google AdSense 승인에 필요한 구조(필수 4개 페이지, 충분한 안내·FAQ 콘텐츠, 광고 슬롯)를 갖췄습니다.

## 폴더 구조

```
web-ddaktool/
├── index.html                 스마트폰 홈 화면 스타일 9개 앱 아이콘 런처 (+ 소개 섹션)
├── about.html                 딱툴 소개
├── privacy.html               개인정보처리방침 (Google AdSense 쿠키·맞춤광고 안내 포함)
├── terms.html                 이용약관 · 계산 결과 면책조항
├── contact.html               문의 안내 (이메일 복사 버튼)
├── tools/
│   ├── char-count.html        글자수 세기 · 바이트 · 원고지 계산기
│   ├── percent.html           퍼센트 · 할인율 · 증감률 계산기
│   ├── dday.html              디데이 · 날짜 · 기념일 계산기
│   ├── ladder.html            사다리타기 · 랜덤 뽑기
│   ├── age.html               만 나이 · 연 나이 · 띠 · 별자리 계산기
│   ├── salary.html            시급 · 주휴수당 · 알바 실수령액 계산기
│   ├── qrcode.html            무료 QR코드 1초 생성기
│   ├── image-compress.html    사진 용량 줄이기 · 증명사진 비율 자르기
│   └── compound.html          복리 계산기 · 원금 회복(본전) 계산기 (수익·손실 복리)
├── css/style.css              공통 스타일 (미니앱 스타일 + 멀티페이지용 확장)
├── js/common.js               공통 유틸 (숫자 포맷, 토스트, 복사, data-copy)
├── js/qr.js                   순수 JS QR 인코더 (ISO/IEC 18004, 외부 라이브러리 없음)
├── js/tools/*.js              도구별 스크립트 9개
├── favicon.svg / apple-touch-icon.png / og-image.png
├── robots.txt / sitemap.xml / ads.txt / site.config.json
└── scripts/set-base-url.py    기준 URL 일괄 치환 스크립트
```

## 배포 준비

- 현재 기준 URL은 GitHub Pages 주소 `https://monkeygard.github.io/ddaktool` 입니다. 도메인을 바꾸게 되면
  `python3 scripts/set-base-url.py https://내도메인` 을 한 번 실행하면
  모든 HTML의 canonical·OG·JSON-LD, `sitemap.xml`, `robots.txt` 주소가 한 번에 바뀝니다.
- 배포: GitHub 저장소 `monkeygard/ddaktool` 의 `main` 브랜치 루트에 이 폴더의 파일을 올리고
  Settings → Pages 에서 `main` / `/ (root)` 를 선택하면 됩니다. (Jekyll 처리를 건너뛰도록 빈 `.nojekyll` 파일을 둡니다.)
- 로컬 확인: `cd web-ddaktool && python3 -m http.server 8000` → http://127.0.0.1:8000/

## Google AdSense 승인 절차 (배포 후)

1. 커스텀 도메인이 연결된 사이트를 AdSense에 등록합니다.
2. AdSense가 안내하는 `ca-pub-...` 게시자 ID를 모든 HTML `<head>`의 주석 처리된 스크립트에 넣고 주석을 풉니다.
   (`ca-pub-XXXXXXXXXXXXXXXX` 부분 교체)
3. 루트의 `ads.txt` 예시 줄 주석을 풀고 `pub-0000000000000000`을 본인 게시자 ID로 바꿉니다.
4. 승인 후 광고를 넣을 자리의 `<div class="ad-slot" hidden>` 에서 `hidden`을 떼고 애드센스 광고 단위 코드를 넣습니다.
   광고 단위가 없을 때는 `hidden`을 그대로 두면 화면에 보이지 않습니다.
5. `sitemap.xml`을 Google Search Console에 제출합니다.

## 페이지별 SEO

- 모든 HTML: 고유 `<title>`, `<meta name="description">`, canonical, Open Graph, Twitter 카드, viewport, favicon.
- 도구 페이지: `SoftwareApplication` + `FAQPage` + `BreadcrumbList` JSON-LD, 화면 아래 사용법·기준표·예시·FAQ 4개·관련 도구 카드.
- 검색 노출을 위한 콘텐츠는 모두 HTML에 정적으로 들어 있습니다(JS 없이도 크롤링 가능).
