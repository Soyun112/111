# 컴활 1급 필기 플래시카드

컴퓨터활용능력 1급 필기 개념을 모바일에서 빠르게 복습하는 React + Vite 정적 웹앱입니다.

## 로컬 실행

```bash
npm install
npm run dev
```

브라우저에서 표시된 주소(기본 `http://localhost:5173`)로 접속하세요.

## 빌드

```bash
npm run build
```

결과물은 `dist/`에 생성됩니다. 미리보기는 `npm run preview`입니다.

## Vercel 배포

1. GitHub 등에 이 저장소를 올린 뒤 [Vercel](https://vercel.com)에서 Import
2. Framework Preset: **Vite** (자동 감지)
3. Build Command: `npm run build` / Output Directory: `dist`
4. Deploy

`vercel.json`은 필요하지 않습니다.

## 기능 요약

- 과목 필터: 전체 / 컴퓨터 일반 / 스프레드시트 / 데이터베이스
- 카드 탭 → 뒤집기, 좌우 스와이프 또는 이전/다음 버튼
- 셔플, 제목 검색, 키보드(← → Space/Enter F/S)
- 별표(즐겨찾기)는 `localStorage`에 저장 · ⭐ 모아보기

데이터는 `src/data/cards.json` (184개 개념, 시험 원문 그대로)입니다.
