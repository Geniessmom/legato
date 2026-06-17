# HANDOFF.md — 밤사이 AI 핸드오프 로그

> 형식: 날짜 / 작업자(AI) / 작업 내용 / 다음 작업자에게 전달할 사항

---

## 6/14 (일) — D1 뼈대 셋업

**작업자:** AI (키잡이 위임)

### 완료한 작업

1. **모노레포 폴더 구조** — README.md 기준으로 `docs/`, `src/app/{onboarding,will,assets}`, `src/design-system/`, `src/lib/`, `public/` 생성. 기획 문서는 `docs/`로 이동. (PR #1)
2. **프레임워크 + 라우팅 뼈대** — Next.js 14 (App Router) + TypeScript + Tailwind CSS 셋업.
   - `/` (홈), `/onboarding`, `/will` (L1), `/assets` (L2) 라우트 생성, 빌드·렌더링 확인 완료 (4개 페이지 모두 200 OK).
3. **디자인 시스템 placeholder** — `src/design-system/tokens.ts`(네이비/골드 색상 토큰), `src/design-system/components.tsx`(Card, Button 공통 컴포넌트). 이현주님 시안 나오면 토큰 값만 교체하면 됨.
4. **mock 데이터 (`src/lib/mock-data.ts`)** — L1용 가족 구성, L2용 자산 목록(부동산/금융/암호화폐/디지털계정) 더미 데이터 정의. 김지미·박연선님 화면 작업 시 바로 import해서 사용 가능.

### 다음 작업 (아침 점검 시 확인)

- [ ] **김지미 (L1)**: `src/app/will/page.tsx`에 유언 초안 + 유류분 시뮬레이션 UI 빌드 시작 (`feat/will-...` 브랜치)
- [ ] **박연선 (L2)**: `src/app/assets/page.tsx`에 자산 인벤토리 UI 빌드 시작 (`feat/assets-...` 브랜치)
- [ ] **이현주 (디자인)**: `src/design-system/tokens.ts`의 navy/gold 값 확정본으로 교체
- [ ] **써니 (키잡이)**: Railway 프로젝트 생성 후 이 GitHub 레포 연동 (Next.js 자동 감지, 빌드 커맨드 `npm run build`, 시작 커맨드 `npm run start`)

### 참고

- `npm run dev`로 로컬 실행, `npm run build`로 빌드 확인 완료.
- Next.js 14.2.35 사용 (보안 패치 최신 버전). 잔여 npm audit 경고(high, 자체 호스팅 이미지 최적화 관련)는 Next 15 업그레이드 시 해소 가능 — 데모 단계에서는 영향 적음.

---

## 6/15 (월) 새벽 — 상속 준비 진단 (Day1-2) 프로토타입

**작업자:** AI (키잡이 위임)

### 배경

써니님이 6/14 밤 구글드라이브에 올린 새 기획서(`temp_*.docx`)를 검토했습니다. 기존 전략 플랜과 결은 같지만, **"50대 중산층 타깃 5단계 퍼널(진단→상속세 시뮬레이터→유류분 계산기→AI 유언장 초안→결제)"**로 MVP를 훨씬 구체화한 버전입니다. 7일 빌드 로드맵 전체는 `docs/DECISIONS.md`에 정리해뒀습니다.

### 완료한 작업

- `/onboarding` 페이지를 **상속 준비 진단 (10문항)**으로 구현
  - 5개 카테고리(유언 준비 / 자산 파악 / 디지털 자산 / 세금·유류분 / 가족 소통) × 2문항
  - 답변(아니오/일부/예) → 카테고리별 점수 + 총점(100점 만점) + 취약 항목 시각화
  - 진단 로직은 `src/lib/diagnosis.ts`에 분리 (재사용 가능)
- `src/design-system/components.tsx`의 `Button`에 `onClick` prop 추가 (인터랙션 지원)
- 빌드·dev 서버 정상 동작 확인

### 🟠 검수 필요 — 아침에 확인해주세요

1. **새 기획서 기반 MVP 피벗 여부**: `docs/DECISIONS.md`의 "6/15 신규 기획서 — 7일 빌드 로드맵" 표 확인 후, 팀 동기화 때 이 방향으로 갈지 논의 필요
2. 진단 10문항 카피·점수 기준은 AI가 임의로 작성한 초안입니다. 기획(이화정)·전략(윤지목) 검수 필요
3. Day3(상속세 시뮬레이터)·Day4(유류분 계산기)·Day5(AI 유언장 초안)는 `src/app/will/`(김지미) 영역과 자연스럽게 이어집니다 — 폴더 분담 재확인 필요

---

## 6/15 (월) 밤 — End-to-end MVP 퍼널 프로토타입 완성

**작업자:** AI (키잡이 위임, 서비스 개발 에이전트 모드)

### 배경

써니님 요청: "디자인 컨셉 나오기 전까지 프로토타입으로 설문→결제까지 전체 플로우를 구현하고, 개별 데이터를 DB에 저장/조회할 수 있게 해달라." 김지미님(L1)과의 협업을 위해 전체 아키텍처 초안을 먼저 제시하는 목적입니다.

### 완료한 작업

1. **DB 셋업**: Prisma + SQLite. `prisma/schema.prisma`에 단일 `Submission` 모델 — 퍼널 단계별 데이터(진단 결과, 가족/자산, 상속세, 유류분, 유언장 초안, 결제상태)를 누적 저장. `.env.example` 추가.
2. **API**: `/api/submissions` (POST 생성/GET 목록), `/api/submissions/[id]` (GET 단건/PATCH 누적 업데이트)
3. **계산 로직**: `src/lib/inheritance.ts` — 한국 민법/상속세법 기반 단순화 룰 엔진 (상속세 누진세율, 법정상속분, 유류분 계산). `src/lib/will-draft.ts` — 입력 데이터 기반 유언장 초안 템플릿 생성기.
4. **퍼널 페이지** (전부 빌드·dev 서버 테스트 완료):
   - `/onboarding` — 진단 완료 시 Submission 생성, `localStorage`에 submissionId 저장 후 다음 단계로 이동
   - `/will/intake` — 가족 구성원 + 자산 목록 입력
   - `/will/tax` — 예상 상속세 시뮬레이션 결과
   - `/will/heirship` — 유언 배분 비율 입력 + 유류분 분쟁 위험 분석
   - `/will/draft` — AI(템플릿) 유언장 초안, 결제 전 블러 처리
   - `/will/payment` — 모의 결제 화면
5. **`/admin`** — 전체 제출 데이터를 테이블로 조회 (팀 검토용)
6. 홈(`/`)에 전체 퍼널 시작 카드 + Admin 링크 추가

### 🟠 검수 필요 — 아침에 확인해주세요

1. **DB 실행**: 로컬에서 처음 받으시는 분은 `npx prisma db push` 한 번 실행 필요 (SQLite 파일 생성, gitignore 처리됨)
2. **유언장 초안은 현재 템플릿 기반**입니다 (AI 생성 아님). Day5 계획대로 Claude API 연동으로 교체 예정 — `src/lib/will-draft.ts`의 `generateWillDraft()`만 교체하면 나머지 플로우는 그대로 재사용 가능
3. **김지미님(L1) 협업 포인트**: `/will/intake`, `/will/tax`, `/will/heirship`, `/will/draft`, `/will/payment`가 모두 `src/app/will/` 하위에 생성되어 기존 `src/app/will/page.tsx`(L1 placeholder)와 함께 존재합니다. 디자인/UX 방향 정해지면 이 구조를 기준으로 화면을 다듬으면 됩니다.
4. **자산 인벤토리(L2, 박연선)**: `/will/intake`의 자산 입력 폼이 L2 영역과 일부 중복될 수 있습니다 — 저녁 동기화에서 통합 방향 논의 필요
5. **계산 로직(`src/lib/inheritance.ts`)은 단순화된 근사치**입니다 (배우자공제 등 실제 세법보다 단순). 데모 목적 명시 필요, 추후 세무 전문가 검토 권장
