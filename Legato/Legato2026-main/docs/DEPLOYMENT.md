# DEPLOYMENT.md — Railway 배포 가이드

> Legato 2026 MVP 퍼널을 Railway에 배포하는 단계별 가이드입니다.
> DB는 SQLite(파일) → **PostgreSQL**로 전환했습니다 (Railway는 재배포 시 파일시스템이
> 초기화되어 SQLite 파일이 유지되지 않기 때문). `prisma/schema.prisma`의
> `datasource db { provider = "postgresql" }` 참고.

---

## 1. Railway 프로젝트 생성

1. https://railway.app 접속 → 로그인 (GitHub 계정 연동 권장)
2. **New Project** → **Deploy from GitHub repo**
3. `SeeYounsunny/Legato2026` 레포 선택
4. 배포할 브랜치 선택 (예: `main` 또는 현재 작업 브랜치 `claude/eloquent-cray-0o2bcg`)
   - Railway는 기본적으로 Nixpacks로 Next.js를 자동 인식해서
     `npm install` → `npm run build` → `npm run start`를 실행합니다.

## 2. PostgreSQL 추가

1. 프로젝트 대시보드에서 **+ New** → **Database** → **Add PostgreSQL**
2. 자동으로 Postgres 서비스가 생성되고, `DATABASE_URL` 등 환경변수가 발급됩니다.

## 3. 앱 서비스에 환경변수 연결

1. 앱 서비스(Next.js) 선택 → **Variables** 탭
2. **+ New Variable** → **Add Reference** → Postgres 서비스의 `DATABASE_URL` 선택
   - 이렇게 하면 Postgres의 연결 문자열이 앱 서비스의 `DATABASE_URL` 환경변수로 자동 주입됩니다.

## 4. 빌드 시 Prisma Client 생성 확인

- `package.json`에 다음이 반영되어 있어 별도 설정 없이 자동으로 동작합니다.
  ```json
  "build": "prisma generate && next build",
  "postinstall": "prisma generate"
  ```

## 5. DB 스키마 적용 — 자동화됨

`package.json`의 `start` 스크립트가 다음과 같이 설정되어 있어, **서버가 시작될 때마다
자동으로 `prisma db push`가 실행**됩니다. 별도로 Railway CLI나 수동 명령을 실행할
필요가 없습니다.

```json
"start": "prisma db push --accept-data-loss && next start"
```

- 처음 배포 시 `Submission` 테이블이 자동 생성됩니다.
- 이후 `prisma/schema.prisma`를 수정해서 재배포하면, 재시작 시점에 변경된 스키마가 자동
  반영됩니다.
- `--accept-data-loss`는 컬럼 삭제 등 데이터 손실 가능성이 있는 변경도 확인 없이
  진행한다는 의미입니다 (프로토타입 단계라 단순화; 운영 단계에서는 `prisma migrate
  deploy` + 마이그레이션 파일 방식으로 전환 권장).

## 6. 배포 확인

1. Railway가 발급한 도메인(예: `legato-2026.up.railway.app`)으로 접속
2. 홈 → "상속 준비 진단 시작하기" → 전체 퍼널(진단~결제) 진행
3. `/admin`에서 제출 데이터가 저장되는지 확인

## 7. (선택) 커스텀 도메인

- 앱 서비스 → **Settings → Networking → Custom Domain**에서 팀 도메인 연결 가능

---

## 로컬 개발 환경

로컬에서도 동일한 Postgres를 사용합니다. 두 가지 옵션:

### 옵션 A — 팀 공용 Railway Postgres에 연결 (가장 간단)

1. Railway Postgres 서비스 → **Variables** → `DATABASE_URL` 값 복사
2. `.env`에 붙여넣기 (`.env.example` 참고)
3. `npm install && npx prisma generate && npm run dev`

> ⚠️ 팀 전체가 같은 DB를 보게 됩니다. `/admin`에서 서로의 테스트 데이터가 섞여 보일 수 있어요 —
> 프로토타입 단계에서는 의도된 동작입니다 (다 같이 확인 가능).

### 옵션 B — 로컬 Postgres (Docker)

```bash
docker run --name legato-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=legato -p 5432:5432 -d postgres:16
```

`.env`의 `DATABASE_URL`을 `.env.example`의 기본값(`postgresql://postgres:password@localhost:5432/legato`)으로 두면 그대로 연결됩니다.

이후:
```bash
npx prisma db push
npm run dev
```

---

## 트러블슈팅

- **빌드 실패 (Prisma Client not generated)**: `postinstall`/`build` 스크립트가 `prisma generate`를
  포함하는지 확인 (이미 반영됨). Railway 빌드 로그에서 "Generated Prisma Client" 메시지 확인.
- **`P1001: Can't reach database`**: 앱 서비스의 `DATABASE_URL`이 Postgres 서비스의 Reference로
  올바르게 연결되어 있는지 (2~3단계) 확인.
- **테이블이 없다는 에러 (relation does not exist)**: 5단계 `prisma db push`를 아직 실행하지 않은
  경우입니다.
