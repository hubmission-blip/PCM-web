# PCM — Phone Camera Magazine

> 휴대폰 카메라로 찍은 작품 사진을 올려 서로 감상하고 점수를 매겨 어워드까지 이어지는 모바일 갤러리 매거진.
> Next.js 14 + Firebase + Cloudinary + Vercel 스택의 MVP 스캐폴드입니다.

---

## 🧩 기술 스택

| 영역 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 14 (App Router, TypeScript) |
| 스타일 | Tailwind CSS (모바일 퍼스트, max-width 480px) |
| 인증 | Firebase Auth (Google / Apple / Email) + Kakao OAuth (커스텀 토큰) |
| 데이터베이스 | Firebase Firestore |
| 원본 보관 | Firebase Storage |
| 이미지 최적화 | Cloudinary (자동 webp + 다중 사이즈) |
| 백엔드 함수 | Firebase Cloud Functions (점수 집계, 어워드 산정, 이벤트 상태) |
| 배포 | Vercel (프론트엔드) + Firebase (DB / Storage / Functions) |
| 저장소 | GitHub |

---

## 📁 폴더 구조

```
pcm/
├── src/
│   ├── app/                # Next.js App Router 페이지
│   │   ├── login/          # 로그인 (Google/Apple/Kakao/Email)
│   │   ├── signup/         # 회원가입 + 등급 신청
│   │   ├── upload/         # 작품 업로드
│   │   ├── gallery/        # 매거진 갤러리 + 상세
│   │   ├── events/         # 초대작가전 / 공개전
│   │   ├── profile/        # 내 프로필 / 내 작품
│   │   ├── admin/          # 관리자 영역
│   │   └── api/            # 서버 API (Cloudinary 서명, 카카오 콜백)
│   ├── components/         # 재사용 UI (MobileTabBar, ImageCard, ScoreStars, …)
│   ├── lib/                # Firebase / Cloudinary / Auth / Types
│   ├── hooks/              # useAuth 등
│   └── config/             # 브랜드명, 카테고리, 등급 정책 (한 곳에서 관리)
├── functions/              # Firebase Cloud Functions
├── scripts/                # 연단위 원본 아카이브
├── firestore.rules         # Firestore 보안 규칙
├── storage.rules           # Storage 보안 규칙
└── .env.local.example      # 환경변수 템플릿
```

---

## 🚀 빠른 시작 (5단계)

### 1) GitHub에서 클론 후 의존성 설치
```bash
git clone https://github.com/hubmission-blip/PCM-web.git
cd PCM-web
npm install
```

### 2) Firebase 프로젝트 설정 — **PCM-web** (`supple-cabinet-176604`)
콘솔 직링크: https://console.firebase.google.com/project/supple-cabinet-176604

1. **Authentication** → 로그인 제공업체에서 Google / Apple / 이메일&비밀번호 활성화
   - Apple은 Apple Developer 계정 필요 (선택), 카카오는 4-2에서 별도 처리
   - **Settings → 승인된 도메인**에 `localhost`, Vercel 배포 도메인 추가
2. **Firestore Database** → "데이터베이스 만들기" → **프로덕션 모드** + 위치 `asia-northeast3` (서울) 권장
3. **Storage** → "시작하기" → 같은 위치
4. **프로젝트 설정 → 일반 → 내 앱** 하단 `</>` 클릭 → 닉네임 `PCM Web` 입력 → SDK 구성 객체 복사 → `.env.local`의 `NEXT_PUBLIC_FIREBASE_*` 에 붙여넣기
5. **프로젝트 설정 → 서비스 계정 → 새 비공개 키 생성** → 다운로드 JSON에서 `client_email`, `private_key`를 `.env.local`의 `FIREBASE_ADMIN_*`에 입력
6. (배포 후) **`firebase deploy --only firestore:rules,storage:rules,firestore:indexes`** 로 보안 규칙/인덱스 업로드

### 3) Cloudinary 계정 생성
1. https://cloudinary.com 가입 (무료 25GB)
2. Dashboard에서 **Cloud Name / API Key / API Secret** 복사
3. Settings → Upload → Upload presets → `pcm_unsigned` 생성 (Signing Mode: **Unsigned**)

### 4) 환경변수 설정
`.env.local.example` 을 `.env.local` 로 복사 후 값 채우기:
```bash
cp .env.local.example .env.local
```

### 5) 로컬 개발 서버 실행
```bash
npm run dev
# → http://localhost:3000
```

---

## 🌐 Vercel 배포

```bash
# 1) GitHub에 푸시
git add . && git commit -m "init: PCM MVP" && git push

# 2) Vercel에 GitHub 저장소 임포트
#    https://vercel.com/new → 저장소 선택 → 환경변수 그대로 복붙 → Deploy
```

배포 후 Firebase Console → Authentication → Settings → **승인된 도메인**에 Vercel 도메인 추가 필요.

---

## 👥 회원 등급 시스템 (심사 기반)

| 등급 | 가입 방식 | 권한 |
|---|---|---|
| **일반(general)** | 가입 즉시 자동 승인 | 월 10장 업로드, 감상/점수 |
| **아마추어(amateur)** | 신청 → 관리자 심사 → 승인 | 월 30장 업로드, 공개전 참여 |
| **프로(pro)** | 포트폴리오 제출 → 관리자 심사 → 승인 | 무제한 업로드, 초대작가전 참여 |
| **관리자(admin)** | 별도 지정 | 카테고리/이벤트/사용자/콘텐츠 관리 |

> 신청은 회원가입 화면에서, 심사는 `/admin/users` 에서 처리합니다.

---

## 🖼 이미지 처리 흐름

```
[휴대폰 업로드]
   │
   ├─→ Cloudinary       (감상용, 자동 webp + 다중 사이즈)
   │
   └─→ Firebase Storage (원본 보관, 연도별 폴더 originals/{year}/{uid}/)
        │
        └─→ 매년 1월: scripts/archive-originals.mjs
             - 지난해 원본 PC로 다운로드
             - 관리자가 "영구보존" 표시한 작품은 제외
             - 다운로드 성공시 Storage에서 삭제
```

연단위 아카이브 실행:
```bash
node scripts/archive-originals.mjs --year 2025 --output ./archive/2025
# --dry 옵션을 붙이면 다운로드/삭제 없이 시뮬레이션만 수행
```

---

## 🔐 보안 규칙 / Cloud Functions 배포

```bash
# Firestore + Storage 보안 규칙
firebase deploy --only firestore:rules,storage:rules

# 점수 집계 / 어워드 자동 산정 / 이벤트 상태 갱신
firebase deploy --only functions
```

---

## 📌 다음 단계 (Roadmap)

- 어워드 페이지 (`/awards`) — 월간/분기/연간 자동 집계 노출
- 푸시 알림 (FCM) — 점수 받았을 때, 어워드 선정 시
- AI 기반 카테고리 자동 추천 (Vision API)
- 댓글 / 좋아요
- 작가 포트폴리오 페이지
- 결제(인앱) → 프로 등급 자동 승인
- PWA 변환 (오프라인 지원)
- 기독교 콘텐츠 / AI 바이블 연계 테마 전시

---

## 📝 라이선스
© 허브엠 (HubM) / 감독님. All rights reserved.
