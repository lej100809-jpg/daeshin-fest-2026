# 대전대신고 축제 사이트 동적 업그레이드 계획

## 스택
- React 18 + Vite 5
- React Router 6 (동적 라우팅)
- Supabase JS SDK 2 (DB, Realtime, Auth, Storage)
- Leaflet + react-leaflet 4 (부스 지도)
- Pretendard 폰트 (기존 유지)
- 기존 styles.css 마이그레이션

## 디렉토리 구조
정적 사이트(index.html, event-*.html, stats.html, supabase-config.js, app.js, styles.css)는 참조용으로 루트에 유지.
React 앱은 web/ 서브디렉토리에서 개발/빌드.

## 완료된 단계 (1-9)

### 1. 기반 구축 ✅
- Vite + React 프로젝트 초기화 (web/)
- 공통 컴포넌트: Nav, Footer, Menu, Ambient, ScrollToTop
- 홈 페이지 마이그레이션
- 기존 styles.css 이관
- 빌드 검증 완료

### 2. 이벤트 DB화 ✅
- festival_events 테이블 생성 (단일 테이블 + jsonb 컬럼)
- 6개 이벤트 데이터 시드 완료
- fetchEvents / fetchEvent 함수로 DB에서 비동기 fetch
- Home, EventDetail, Stats가 DB 사용
- 동적 라우팅 /events/:slug가 DB에서 slug로 조회

### 3. 실시간 클릭 통계 ✅
- festival_card_clicks 테이블 Realtime publication에 추가
- Stats 페이지가 postgres_changes INSERT 구독으로 즉시 갱신
- 폴링(30초)은 보조용으로 유지

### 4. 라이브 카운트다운 ✅
- CountdownBadge 컴포넌트 (1초 갱신)
- 축제 전: D-N + 시:분:초
- 축제 중: LIVE
- 축제 후: END
- Home에서 기존 정적 D-3 배지 교체

### 5. 관리자 페이지 ✅
- /admin 라우트
- useAuth 훅 (Supabase Auth 세션)
- 이메일/비밀번호 로그인 폼
- AdminEvents 컴포넌트: 이벤트 목록 + 수정 폼
- RLS: authenticated만 쓰기 가능

### 6. 가요제 실시간 투표 ✅
- singing_teams 테이블 (4팀 시드)
- singing_votes 테이블 (voter_token unique로 1인 1투 제한)
- /vote 라우트, SingingVote 페이지
- Realtime 구독으로 실시간 집계
- localStorage에 voter_token 저장

### 7. 부스 위치 지도 ✅
- booths 테이블 (9개 부스 시드, 위도/경도)
- /map 라우트, BoothMap 페이지
- react-leaflet 4 + CartoDB 다크 타일
- 카테고리별 색 마커 (FOOD=앰버, GAME=민트, SHOP=바이올렛, EXH=마젠타)
- 필터 버튼 (전체/푸드/게임/굿즈/전시)

### 8. 댓글/반응 ✅
- event_comments 테이블
- Comments 컴포넌트가 EventDetail 하단에 렌더
- 익명 닉네임 + 500자 제한
- Realtime 구독으로 새 댓글 즉시 표시

### 9. 사진 갤러리 ✅
- gallery_photos 테이블
- Storage 버킷 gallery (public 읽기, auth 쓰기)
- /gallery 라우트, Gallery 페이지
- 관리자 로그인 시 업로드 폼
- 일반 사용자는 갤러리 조회만

## 검증 완료
- npm run build 성공 (140 모듈, 1.53초)
- DB 테이블 7개 정상 (events=6, singing_teams=4, booths=9, 나머지는 사용자 활동로 채워짐)
- Realtime publication에 festival_card_clicks, singing_votes, event_comments 추가
- 모든 RLS 정책 설정 (anon 읽기/쓰기 분리, authenticated 관리)

## 사용자가 해야 할 일 (MCP로 못 하는 것)
1. 관리자 계정 생성: Supabase Dashboard → Authentication → Users → Add user (이메일/비밀번호)
   그래야 /admin에서 로그인해서 이벤트 수정, 사진 업로드 가능
2. dev 서버 실행: web/ 디렉토리에서 npm run dev → http://localhost:5173

## 비용
- Supabase 무료 플랜 내에서만 사용 (DB 500MB, Storage 1GB, Auth 50,000 MAU, Realtime 포함)
- Leaflet, Pretendard, CartoDB 타일 모두 무료
- 유료 기능(Edge Functions 스케줄, Pro 플랜) 사용 안 함
