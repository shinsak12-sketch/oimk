# 오이마켓

'오늘의 이웃' 마켓. 직원들이 쓰지 않는 물건을 서로 무상으로 나누는 웹앱

## 문서

| 문서 | 내용 |
|---|---|
| `docs/01-나눔-프로세스-상세조사.md` | 벤치마킹 |
| `docs/02-서비스-기획서.md` | 기획 전반, 정책, 포인트 |
| `docs/03-프로세스-정의서.md` | 프로세스별 단계와 종료 조건 |
| `docs/04-데이터-구조-설계서.md` | 표 정의, 상태 전이, 정기 작업 |
| `docs/05-API-설계서.md` | 요청·응답, 오류, 개발 순서 |

## 구성

- Next.js(App Router) + TypeScript, PostgreSQL
- `app/api` 요청 처리, `lib` 서버 로직, `db/migrations` 데이터 구조, `components` 화면 부품
- 화면은 로그인 뒤 `/api`를 불러 채움

## 실행

```bash
cp .env.example .env.local
```

```bash
npm install
```

```bash
npm run migrate
```

```bash
npm run dev
```

PostgreSQL에 `citext`, `pg_trgm` 확장이 필요함. `MAIL_MODE=dev`에서는 인증 번호를 메일로 보내지 않고 서버 기록과 응답(`devCode`)으로 내려 줌

## 진행 상황

`docs/05` 15장의 7단계 가운데 1단계(뼈대, 데이터 구조, 가입·로그인, 공통 화면 틀)까지 완료
