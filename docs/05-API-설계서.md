# 오이마켓 API 설계서

작성일 2026-12-20 · 1판 · 화면(24장)과 데이터 구조(`04`)를 잇는 요청·응답 정의

읽는 법
- 프로세스 번호(P1~P7, X1~X7)는 프로세스 정의서(`03`), 표 이름은 데이터 구조 설계서(`04`)를 따름
- 요청·응답은 핵심 항목만 적음. 열 이름은 `04`의 열과 같되 응답에서는 낙타 표기(`applyDeadline`)로 바꿈
- `[가정]`은 설계 과정에서 정한 값이며 14장에 모아 둠

---

## 1. 공통 규칙

| 항목 | 규칙 |
|---|---|
| 주소 | 모두 `/api` 아래. 자원은 복수형 명사, 상태를 바꾸는 행위는 `POST /…/{id}/행위` |
| 형식 | 요청·응답 모두 JSON(UTF-8). 사진 올리기만 `multipart/form-data` |
| 인증 | 로그인 시 내려 주는 세션 쿠키(`HttpOnly`, `Secure`, `SameSite=Lax`). 1장 끝의 '공개' 표시가 없는 요청은 모두 로그인 필요 |
| 위조 방지 | 상태를 바꾸는 요청은 `Origin` 머리말이 서비스 주소와 같아야 함 |
| 시각 | ISO 8601(UTC). 화면에서 한국 시간으로 바꿔 표시 |
| 글 식별 | 글은 주소에 `code`(8자)를 씀. 그 밖의 자원은 숫자 `id` |
| 목록 | `?cursor=…&limit=20`. 응답에 `nextCursor`(없으면 `null`) |
| 중복 요청 | 신청·수락·완료처럼 두 번 눌리면 안 되는 요청은 상태 조건부 갱신으로 막고, 이미 처리된 경우 `409 STATE_CHANGED`와 현재 상태를 돌려줌 |
| 요청 제한 | 로그인·인증 번호: 주소당 분당 10회. 그 밖의 쓰기: 회원당 분당 60회 |

### 응답 틀

```json
// 성공
{ "data": { … } }

// 실패
{ "error": { "code": "APPLY_LIMIT", "message": "진행 중인 신청은 5건까지 가능합니다", "detail": { "current": 5 } } }
```

`message`는 화면에 그대로 띄울 수 있는 문장으로 내려 줌

### 상태 코드

| 코드 | 쓰임 |
|---|---|
| 200 / 201 | 성공 / 생성 |
| 400 | 입력값 오류(`VALIDATION`, `detail.fields`에 항목별 사유) |
| 401 | 로그인 필요 |
| 403 | 권한 없음, 제한 중 |
| 404 | 없음. 숨김 글과 남의 건도 404로 답해 존재를 드러내지 않음 |
| 409 | 상태가 이미 바뀜, 중복 |
| 422 | 규칙 위반(한도 초과, 수정 불가 항목 등) |
| 429 | 요청 과다 |

### 이름과 실명

회원이 응답에 실릴 때는 항상 아래 꼴을 씀

```json
{ "id": 12, "nickname": "달빛고래", "workplace": "부산", "department": "고객지원팀",
  "grade": 2, "frame": "double", "title": "정리의 달인", "monthBadge": null }
```

`realName`은 **수락 이후의 약속 상대**와 **운영자 화면**의 응답에만 추가됨. 그 밖의 응답에는 항목 자체가 없음

### 로그인 없이 되는 요청

`POST /api/auth/*`(로그아웃 제외), `GET /api/meta` 뿐. 글 목록과 상세도 로그인이 필요함(직원 전용)

---

## 2. 화면과 요청의 연결

| 화면 | 주로 쓰는 요청 |
|---|---|
| 로그인 | `POST /auth/login` |
| 가입 1~3 | `POST /auth/email-code`, `/auth/verify`, `/auth/signup`, `GET /auth/nickname-check` |
| 홈 | `GET /home` |
| 둘러보기·검색 | `GET /posts` |
| 물품 상세 | `GET /posts/{code}`, `GET·POST /posts/{code}/comments`, `PUT /posts/{code}/favorite` |
| 나눔 올리기 | `POST /uploads/photos`, `POST /posts`, `PATCH /posts/{code}`, `POST /posts/{code}/publish` |
| 나눔 신청(방식별 5종) | `GET /posts/{code}/apply-form`, `POST /posts/{code}/applications` |
| 받을 분 고르기 | `GET /posts/{code}/applications`, `POST /posts/{code}/pick` |
| 결과 발표 | `GET /posts/{code}/result` |
| 선정 수락 | `POST /applications/{id}/accept`, `/decline` |
| 채팅·약속 카드 | `GET /applications/{id}`, `GET·POST /applications/{id}/messages`, `POST /applications/{id}/appointments` |
| 배송 정보 입력 | `PUT·GET /applications/{id}/shipping`, `POST /applications/{id}/ship` |
| 내 나눔 | `GET /me/giving`, `GET /me/receiving`, `GET /chats` |
| 완료·포인트·감사 인사 | `POST /applications/{id}/confirm`, `POST /applications/{id}/thanks` |
| 나눔 랭킹 | `GET /rankings` |
| 프로필·꾸미기 | `GET·PATCH /me`, `GET /me/points` |
| 알림함 | `GET /notifications`, `POST /notifications/read` |
| 신고 | `POST /reports` |
| 운영자 | `GET /admin/summary`, `/admin/reports`, `/admin/users` 등 |

---

## 3. 가입과 계정 (P1, X7)

| 요청 | 하는 일 | 요청 항목 | 응답·오류 |
|---|---|---|---|
| `GET /meta` | 가입·등록 화면에 쓸 기본 자료 | | 근무지, 분류(주의 문구 포함), 허용 메일 도메인, 동의 문안 판 |
| `POST /auth/email-code` | 인증 번호 발송 | `email`, `purpose`(signup/reset) | `expiresAt`. `EMAIL_DOMAIN`(도메인 불일치), `EMAIL_TAKEN`(가입된 메일), `CODE_DAILY_LIMIT`(하루 5회) |
| `POST /auth/verify` | 인증 번호 확인 | `email`, `code` | `verifyToken`(30분 유효). `CODE_WRONG`(남은 횟수), `CODE_EXPIRED`, `CODE_LOCKED`(해제 시각) |
| `GET /auth/nickname-check` | 별명 중복 확인 | `?nickname=` | `available` |
| `POST /auth/signup` | 가입 완료 | `verifyToken`, `password`, `realName`, `nickname`, `workplaceId`, `department`, `consents[]` | 세션 쿠키 + 내 정보. `NICKNAME_TAKEN`, `CONSENT_REQUIRED` |
| `POST /auth/login` | 로그인 | `email`, `password` | 세션 쿠키 + 내 정보. `LOGIN_FAILED`(메일·비밀번호 구분 없이), `ACCOUNT_BANNED` |
| `POST /auth/logout` | 로그아웃 | | |
| `POST /auth/reset-password` | 비밀번호 재설정 | `verifyToken`, `password` | 기존 세션 전부 만료 |
| `GET /me` | 내 정보 | | 프로필, 포인트·등급·다음 등급까지, 실적, 이번 달 순위, 고를 수 있는 테두리·칭호와 잠금 사유, 걸려 있는 제한, 운영자 여부 |
| `PATCH /me` | 프로필·설정 수정 | `nickname`, `workplaceId`, `department`, `frame`, `title`, `rankHidden`, `notifyPush`, `notifyMail` | `COSMETIC_LOCKED`(등급 미달) |
| `PUT /me/avatar` | 프로필 사진 | 사진 파일 | |
| `POST /me/password` | 비밀번호 변경 | `current`, `next` | |
| `POST /me/push-subscriptions` | 웹 푸시 등록 | `endpoint`, `keys` | |
| `GET /me/withdrawal-check` | 탈퇴 전 진행 건 확인 | | 정리해야 할 글·신청 목록 |
| `POST /me/withdraw` | 탈퇴 | `password` | `HAS_ACTIVE_DEALS`(진행 건 있음) |

비밀번호 [가정]: 8자 이상, 영문과 숫자 포함

---

## 4. 홈과 탐색

### `GET /home`

홈 화면 한 번에 필요한 자료를 묶어 줌

| 항목 | 내용 |
|---|---|
| `today` | 오늘의 나눔 1건(대표 사진, 사연 한 줄) |
| `fresh` | 새로 온 물건 6건 |
| `closingSoon` | 마감 24시간 이내 글 |
| `topGivers` | 이달의 나눔왕 상위 3명 |
| `myWorkplaceRank` | 우리 근무지 순위 |
| `totals` | 누적 나눔 건수, 참여 인원, 이번 달 건수 |
| `unread` | 읽지 않은 알림·채팅 수 |

### `GET /posts`

| 조건 | 값 |
|---|---|
| `q` | 제목·설명 검색어 |
| `category`, `workplace` | 번호 |
| `receive` | direct / dropoff / cvs / parcel(복수) |
| `method` | draw / nth / guess / quiz / mission / first |
| `condition` | new / like_new / used / flawed |
| `sort` | recent(기본) / closing |
| `status` | open(기본) / all |

응답의 글 한 건(목록용)

```json
{ "code": "k3f9x2ab", "title": "유아 식탁의자", "thumb": "/…/t.webp",
  "category": "유아동", "condition": "used", "method": "nth",
  "applyDeadline": "2026-12-21T09:00:00Z", "applicantCount": 9,
  "quantity": 1, "remaining": 1, "receive": ["direct", "cvs"],
  "author": { "nickname": "느린호수", "workplace": "서울 본사", "grade": 3 },
  "status": "open", "favorited": false }
```

### 글 상세와 부속

| 요청 | 하는 일 | 응답·오류 |
|---|---|---|
| `GET /posts/{code}` | 상세 | 글 전체, 사진, 받는 방법, 시간대, 협의 가능 표시, 운임, 작성자, 신청자 수, 관심 수, `viewer`(아래) |
| `PUT /posts/{code}/favorite` | 관심 켜고 끄기 | `on` |
| `GET /posts/{code}/comments` | 문의 댓글 | 댓글과 답글 |
| `POST /posts/{code}/comments` | 댓글·답글 쓰기 | `body`, `parentId`. 본인 것만 `DELETE /comments/{id}` |
| `PUT /me/category-subscriptions` | 관심 분류 설정 | `categoryIds[]` |

`viewer`는 보는 사람에 따라 화면의 버튼을 정하는 값

```json
{ "isAuthor": false, "canApply": true, "blockedReason": null,
  "myApplication": null }
```

`blockedReason`: OWN_POST / ALREADY_APPLIED / APPLY_LIMIT / RESTRICTED / CLOSED / LEFT_EARLIER(앞 회차에서 빠짐)

숨긴 숫자와 퀴즈 정답은 이 응답에 절대 싣지 않음. 퀴즈의 문제와 보기는 실음

---

## 5. 나눔 등록 (P2, X2, X5)

| 요청 | 하는 일 | 요청 항목 | 응답·오류 |
|---|---|---|---|
| `POST /uploads/photos` | 사진 올리기 | 사진 1장(10MB 이하) | `photoId`, `thumb`. 위치 정보 삭제와 축소는 서버에서 처리 |
| `POST /posts` | 임시 저장 글 생성 | 아래 본문(부분만 채워도 됨) | `code` |
| `PATCH /posts/{code}` | 수정 | 바꿀 항목 | `EDIT_LOCKED`(신청자가 생긴 뒤 잠긴 항목) |
| `POST /posts/check-words` | 금지 단어 검사 | `title`, `description` | 걸린 단어와 안내 문구(막지 않고 확인만 받음) |
| `POST /posts/{code}/publish` | 나눔 올리기 | | 필수 항목 검사 후 `open`. `RESTRICTED`(등록 제한 중) |
| `DELETE /posts/{code}` | 임시 저장 삭제 | | |
| `POST /posts/{code}/cancel` | 나눔 취소 | `reason` | `CANCEL_TOO_LATE`(약속 2시간 전 이후, 택배는 배송 정보 수령 뒤) |
| `POST /posts/{code}/extend` | 게시 14일 연장 | | |
| `POST /posts/{code}/reopen` | 다시 접수 | `applyDeadline` | 회차 증가, `open`으로 |
| `POST /posts/{code}/no-applicant` | 신청 0건 마감 뒤 선택 | `choice`: extend(새 마감) / first(선착순 전환) / close | |
| `POST /posts/{code}/repost` | 종료된 글 복사 | | 새 임시 저장 글의 `code` |

글 본문

```json
{ "title": "유아 식탁의자", "categoryId": 3, "condition": "used", "flawNote": null,
  "size": "medium", "quantity": 1, "perPersonLimit": 1, "description": "…",
  "photoIds": [81, 82],
  "method": "nth",
  "methodConfig": { "secretNumber": 37 },
  "applyDeadline": "2026-12-21T09:00:00Z",
  "receive": ["direct", "cvs"],
  "timeSlots": ["평일 점심", "평일 18시 이후"],
  "placeText": "서울 본사 1층 로비",
  "negotiable": { "method": true, "time": true, "place": true },
  "feePayer": "receiver", "feeEstimate": 3500 }
```

`methodConfig`의 꼴

| 방식 | 내용 |
|---|---|
| draw, first | 없음 |
| nth | `secretNumber`(1 이상) |
| guess | `secretNumber`(1~100) |
| quiz | `question`, `choices`(2~4개), `answer`(보기 번호) |
| mission | `prompt` |

`secretNumber`와 `answer`는 받아서 `post_secrets`에 따로 넣고, 작성자 본인에게도 다시 내려 주지 않음

---

## 6. 신청 (P3, X1)

| 요청 | 하는 일 | 요청 항목 | 응답·오류 |
|---|---|---|---|
| `GET /posts/{code}/apply-form` | 신청 화면 자료 | | 물품 요약, 방식별 안내(뽑기: 참여 인원 / N번째: 내가 될 순번 / 퀴즈: 문제와 보기 / 선착순: 남은 수량), 고를 수 있는 방법·시간대, 협의 가능 여부 |
| `POST /posts/{code}/applications` | 신청 | 아래 본문 | 신청 한 건. 선착순 조건 일치면 곧바로 `accepted` |
| `POST /applications/{id}/cancel` | 신청 취소 | `reason`(선정 뒤에는 필수) | `CANCEL_TOO_LATE` |

```json
{ "receiveKind": "cvs", "timeSlotId": null,
  "alt": null,
  "quantity": 1, "message": "조카가 곧 이유식을 시작합니다",
  "guessNumber": null, "quizChoice": null, "missionAnswer": null,
  "pledge": true }
```

- `alt`: 다른 제안을 할 때만 `{ "note": "토요일 오전에 직접 받고 싶습니다" }`. 협의 불가 항목에 제안하면 `NOT_NEGOTIABLE`
- 오류: `OWN_POST`, `ALREADY_APPLIED`, `APPLY_LIMIT`, `RESTRICTED`, `CLOSED`, `SOLD_OUT`(선착순 수량 소진), `PLEDGE_REQUIRED`
- N번째 신청자 화면의 '내가 될 순번'은 안내용이며, 실제 순번은 신청이 저장되는 순간 매겨져 응답의 `seq`로 돌아옴

---

## 7. 선정과 수락 (P4, X3)

| 요청 | 누가 | 하는 일 | 요청 항목 | 응답·오류 |
|---|---|---|---|---|
| `GET /posts/{code}/applications` | 나눔자 | 신청자 목록 | | 신청별 별명·소속·등급, 조건 일치 여부, 다른 제안, 한마디, 미션 답. 마감 전에는 숫자·퀴즈 답을 싣지 않음 |
| `POST /posts/{code}/pick` | 나눔자 | 조건 미션에서 선택 | `winnerIds[]`, `standbyIds[]`(2명까지) | `NOT_MISSION`, `NOT_CLOSED_YET` |
| `POST /posts/{code}/quiz-fallback` | 나눔자 | 퀴즈 정답자 0명일 때 | `choice`: draw_all / close | |
| `POST /applications/{id}/approve-alt` | 나눔자 | 선착순에서 다른 제안 수용 | | 곧바로 `accepted`. `SOLD_OUT` |
| `GET /posts/{code}/result` | 나눔자·신청자 | 결과 발표 | | 방식, 공개된 숫자·정답, 참여 인원, 내 결과(선정·예비 순번·미선정), 선정자 별명 |
| `POST /applications/{id}/accept` | 선정자 | 수락 | | `accepted`, 채팅 개설, 상대 실명 포함 |
| `POST /applications/{id}/decline` | 선정자 | 사양 | | 다음 순번으로 |
| `POST /applications/{id}/pass` | 나눔자 | 다음 사람에게 넘기기 | | 다음 순번 선정 또는 `needsChoice: true`(예비 없음). `PASS_NOT_OPEN`(열리는 시각) |

마감형 선정(뽑기·N번째·숫자 맞히기·퀴즈)은 요청이 아니라 정기 작업이 실행함

`pass`가 열리는 때: 선정 후 24시간 무응답 / 수락 후 3일 무응답 / 택배 배송 정보 3일 미입력. 신청 응답의 `passOpensAt`으로 화면이 버튼을 엶

---

## 8. 건 진행: 약속·전달·완료 (P5~P7)

### 건 한 건 보기

`GET /applications/{id}` · 당사자 두 사람만 볼 수 있음. 채팅 화면과 내 나눔의 상세가 이 응답을 씀

```json
{ "id": 204, "status": "accepted", "role": "receiver",
  "post": { "code": "k3f9x2ab", "title": "유아 식탁의자", "thumb": "…" },
  "partner": { "id": 7, "nickname": "느린호수", "realName": "박지호", "workplace": "서울 본사", "department": "총무팀", "grade": 3 },
  "appointment": { "confirmed": null, "pending": { "id": 51, "proposedByMe": false, "receiveKind": "cvs", "meetAt": "2026-12-22T09:00:00Z", "placeText": null, "feePayer": "receiver", "note": null } },
  "fixed": { "method": false, "time": false, "place": false },
  "delivery": null,
  "shippingEntered": false,
  "actions": ["accept_appointment", "propose_appointment", "no_deal", "cancel"],
  "passOpensAt": null, "autoDoneAt": null,
  "claim": null, "thanksWritten": false }
```

`actions`는 지금 누를 수 있는 버튼 목록. 화면은 상태를 직접 해석하지 않고 이 목록대로 버튼을 그림

### 약속

| 요청 | 하는 일 | 요청 항목 | 응답·오류 |
|---|---|---|---|
| `POST /applications/{id}/appointments` | 약속 제안·다시 제안 | `receiveKind`, `meetAt`, `placeText`, `feePayer`, `note` | 앞선 제안은 대체됨. `FIXED_FIELD`(협의 불가 항목 변경), `CHANGE_TOO_LATE`(확정 약속의 2시간 전 이후) |
| `POST /appointments/{id}/accept` | 약속 수락 | | `agreed`. 확정 뒤의 변경 제안이면 약속만 바뀜 |
| `POST /appointments/{id}/decline` | 변경 제안 거절 | | 기존 약속 유지 |
| `POST /applications/{id}/no-deal` | 합의가 어렵습니다 | | `no_deal`, 불이익 없음 |

수락 직후 시스템이 양쪽 신청 조건의 겹치는 부분으로 초안을 만들어 `appointment.pending`에 채워 둠

### 채팅

| 요청 | 하는 일 | 요청 항목 | 응답 |
|---|---|---|---|
| `GET /chats` | 채팅 목록 | | 건별 상대, 마지막 메시지, 읽지 않은 수 |
| `GET /applications/{id}/messages` | 메시지 불러오기 | `?after=메시지 번호` | 새 메시지, 건의 현재 `status`와 `actions`(바뀌었을 때만) |
| `POST /applications/{id}/messages` | 보내기 | `body` 또는 `photoId` | 메시지. 전화번호·주소 형태면 `contactWarning: true` |
| `POST /applications/{id}/read` | 읽음 처리 | `lastId` | |

1차는 화면이 열려 있는 동안 3초마다 `after`로 조회. 실시간 연결은 2차

### 전달

| 요청 | 누가 | 하는 일 | 요청 항목 | 응답·오류 |
|---|---|---|---|---|
| `PUT /applications/{id}/shipping` | 수령자 | 배송 정보 입력 | `kind`, 편의점: `brand`·`store`·`phone` / 일반: `name`·`phone`·`zipcode`·`addr1`·`addr2`, `consent: true` | `CONSENT_REQUIRED` |
| `GET /applications/{id}/shipping` | 나눔자, 수령자 본인 | 발송 정보 보기 | | 삭제 뒤에는 404 |
| `POST /applications/{id}/handover` | 나눔자 | 전달 완료(직접) / 두고 왔습니다 | 두고 가기: `photoId` 필수 | `handed`. `PHOTO_REQUIRED` |
| `POST /applications/{id}/ship` | 나눔자 | 운송장 등록 | `carrier`, `trackingNo` | `handed`. `SHIPPING_MISSING` |
| `POST /applications/{id}/confirm` | 수령자 | 받았습니다 | | `done` + 적립 내역(아래) |

완료 응답. 완료 화면의 숫자 연출에 씀

```json
{ "status": "done",
  "points": { "gained": 1, "total": 187, "grade": 2, "gradeUp": false, "toNext": 63 },
  "giverPoints": { "gained": 13, "items": [ { "reason": "give_done", "delta": 10 }, { "reason": "cross_site", "delta": 3 } ] } }
```

### 감사 인사와 불이행

| 요청 | 누가 | 하는 일 | 요청 항목 | 응답·오류 |
|---|---|---|---|---|
| `POST /applications/{id}/thanks` | 수령자 | 감사 인사 | `body`, `compliments[]` | 적립 포인트. `ALREADY_WRITTEN` |
| `POST /applications/{id}/claims` | 약속을 지킨 쪽 | 불이행 제기 | | `CLAIM_TOO_EARLY`(약속 시각 30분 전) |
| `POST /claims/{id}/explain` | 상대 | 사정 설명 | `explanation` | 재약속은 약속 제안 요청으로 함께 보냄 |
| `POST /claims/{id}/settle` | 제기한 쪽 | 받아들임 | | 기록 없이 약속 협의로 복귀 |
| `POST /claims/{id}/confirm` | 제기한 쪽 | 받아들이지 않음 | | 불이행 확정, 제재 적용 |
| `POST /strikes/{id}/appeal` | 당사자 | 이의 제기(1회) | `body` | `ALREADY_APPEALED` |

---

## 9. 내 나눔, 포인트, 랭킹

| 요청 | 하는 일 | 응답 |
|---|---|---|
| `GET /me/giving` | 내가 올린 글 | `?tab=active/done`. 글별 상태, 신청자 수, 걸린 건의 요약과 '지금 할 일' |
| `GET /me/receiving` | 내가 신청한 건 | `?tab=active/done`. 건별 상태, 상대, '지금 할 일' |
| `GET /me/todo` | 지금 할 일 모음 | 수락 대기, 약속 응답, 배송 정보 입력, 수령 확인, 넘기기 가능 등 |
| `GET /me/points` | 포인트 내역 | 장부 목록, 등급 기준표 |
| `GET /me/strikes` | 내 불이행·제한 기록 | 본인만 열람 |
| `GET /users/{id}` | 다른 회원 프로필 | 별명·소속·등급·칭호·실적·받은 감사 인사·배지. 실명 없음 |
| `GET /rankings` | 랭킹 | `?type=monthly/workplace/hall&month=2026-12`. 순위 목록과 내 순위. 랭킹 비공개 회원은 목록에서 빠짐 |

'지금 할 일'은 건의 `actions` 가운데 내가 해야 할 첫 번째 것을 문장으로 풀어 준 값

---

## 10. 알림

| 요청 | 하는 일 | 응답 |
|---|---|---|
| `GET /notifications` | 알림함 | 종류, 제목, 본문, 열 화면(`link`), 읽음, 시각 |
| `POST /notifications/read` | 읽음 처리 | `ids[]` 또는 `all: true` |
| `GET /me/unread` | 읽지 않은 수 | 알림, 채팅 |

알림 종류

| 종류 | 받는 사람 | 발생 |
|---|---|---|
| new_post | 관심 분류 설정자 | 글 등록 |
| applied | 나눔자 | 신청 접수 |
| selected / standby / rejected | 신청자 | 선정 결과 |
| turn_came | 예비 순번 | 앞 순번 이탈 |
| accepted / declined | 나눔자 | 선정자 응답 |
| pass_open | 나눔자 | 넘기기 열림 |
| appointment_proposed / appointment_agreed | 상대 | 약속 제안·확정 |
| meet_soon | 양쪽 | 약속 1시간 전 |
| shipping_entered / shipped / handed | 상대 | 전달 진행 |
| done / thanks | 나눔자 | 완료, 감사 인사 |
| claim_opened / claim_confirmed | 당사자 | 불이행 제기·확정 |
| idle_warning | 양쪽 | 7일 무동작 |
| expiring | 나눔자 | 게시 만료 2일 전 |
| no_applicant | 나눔자 | 신청 0건 마감 |
| grade_up / monthly_rank | 본인 | 등급 상승, 월간 순위 |
| report_result / restriction | 본인 | 신고 처리, 제한 적용 |
| comment | 나눔자, 댓글 작성자 | 문의 댓글·답글 |
| chat | 상대 | 새 메시지(화면을 보고 있지 않을 때만 푸시) |

---

## 11. 신고와 운영 (X6)

### 회원

| 요청 | 하는 일 | 요청 항목 | 오류 |
|---|---|---|---|
| `POST /reports` | 신고 | `targetType`, `targetId`, `reason`, `body` | `ALREADY_REPORTED` |
| `POST /reports/{id}/appeal` | 조치에 대한 이의(1회) | `body` | 조치를 받은 본인만 |

### 운영자 (`role = admin`만)

| 요청 | 하는 일 | 요청 항목 |
|---|---|---|
| `GET /admin/summary` | 처리할 신고, 진행 중 나눔, 이번 주 새 글, 제한 중 회원 수 | |
| `GET /admin/reports` | 신고 목록 | `?status=open` |
| `GET /admin/reports/{id}` | 신고 상세 | 대상 내용, 신고자, 같은 대상의 다른 신고 |
| `POST /admin/reports/{id}/ask` | 대상자에게 설명 요청 | `message` |
| `POST /admin/reports/{id}/resolve` | 조치 | `action`: none / hide / warn / restrict / ban, `days`, `note` |
| `POST /admin/posts/{code}/hide`, `/unhide` | 글 숨김·복구 | `note` |
| `GET /admin/restrictions` | 제한·정지 목록 | `?status=pending`(3회 누적 확정 대기) |
| `POST /admin/restrictions/{id}/confirm`, `/lift` | 이용 정지 확정·해제 | `note` |
| `GET /admin/appeals`, `POST /admin/appeals/{id}/decide` | 이의 검토 | `result`: upheld / overturned |
| `GET /admin/users` | 회원 검색 | `?q=`. 실명·메일 포함(열람 기록 남김) |
| `GET /admin/users/{id}` | 회원 상세 | 실적, 불이행·제한·신고 이력 |
| `GET /admin/claims/{id}/chat` | 불이행 이의 건의 채팅 열람 | 이의가 걸린 건만 |
| `GET /admin/admins`, `POST /admin/admins`, `DELETE /admin/admins/{userId}` | 운영자 목록·지정·해제 | `userId`. 만든 사람은 해제 불가 |
| `GET·POST·PATCH /admin/categories` | 분류 관리 | |
| `GET·POST·DELETE /admin/banned-words` | 금지 단어 관리 | |

운영자 공통 오류: `SELF_INVOLVED`(본인이 당사자인 건), `FOUNDER_PROTECTED`

---

## 12. 정기 작업 진입점

배포 환경의 예약 실행이 호출함. 머리말의 비밀값(`CRON_SECRET`)이 맞아야 실행됨

| 요청 | 주기 | 묶인 작업(`04` 13장) |
|---|---|---|
| `POST /cron/minute` | 1분 | 접수 마감과 선정, 푸시·메일 발송 |
| `POST /cron/frequent` | 10분 | 넘기기 열림 알림, 약속 1시간 전 알림 |
| `POST /cron/hourly` | 1시간 | 자동 완료, 불이행 확정 |
| `POST /cron/daily` | 매일 3시 | 조건 미션 전환, 무동작 정리, 게시 만료, 개인정보 삭제 |
| `POST /cron/monthly` | 매월 1일 0시 | 월간 순위 확정 |

각 작업은 여러 번 실행되어도 결과가 같도록 만듦. 예약 실행이 1분 단위를 지원하지 않는 환경이면 접수 마감은 '마감이 지난 글을 누가 열어 볼 때 그 자리에서 선정'하는 방식으로 보완함

---

## 13. 오류 코드 총람

| 코드 | 상태 | 뜻 |
|---|---|---|
| VALIDATION | 400 | 입력값 오류 |
| UNAUTHENTICATED | 401 | 로그인 필요 |
| FORBIDDEN | 403 | 권한 없음 |
| RESTRICTED | 403 | 신청 또는 등록 제한 중(`detail.until`) |
| ACCOUNT_BANNED | 403 | 이용 정지 |
| NOT_FOUND | 404 | 없음 |
| STATE_CHANGED | 409 | 그사이 상태가 바뀜(`detail.status`) |
| EMAIL_TAKEN, NICKNAME_TAKEN | 409 | 중복 |
| ALREADY_APPLIED, ALREADY_WRITTEN, ALREADY_REPORTED, ALREADY_APPEALED | 409 | 이미 함 |
| SOLD_OUT | 409 | 수량 소진 |
| EMAIL_DOMAIN, CODE_WRONG, CODE_EXPIRED, CODE_LOCKED, CODE_DAILY_LIMIT, LOGIN_FAILED | 422 | 가입·로그인 |
| CONSENT_REQUIRED, PLEDGE_REQUIRED | 422 | 동의·확인 누락 |
| OWN_POST, APPLY_LIMIT, CLOSED, LEFT_EARLIER, NOT_NEGOTIABLE | 422 | 신청 불가 |
| EDIT_LOCKED, FIXED_FIELD | 422 | 바꿀 수 없는 항목 |
| CANCEL_TOO_LATE, CHANGE_TOO_LATE, CLAIM_TOO_EARLY, PASS_NOT_OPEN, NOT_CLOSED_YET | 422 | 시점이 맞지 않음(`detail.at`) |
| PHOTO_REQUIRED, SHIPPING_MISSING | 422 | 전달 조건 미충족 |
| HAS_ACTIVE_DEALS | 422 | 탈퇴 전 정리 필요 |
| COSMETIC_LOCKED | 422 | 등급 미달 |
| SELF_INVOLVED, FOUNDER_PROTECTED, NOT_MISSION | 422 | 운영·선정 규칙 |
| RATE_LIMITED | 429 | 요청 과다 |

---

## 14. 설계 과정에서 정한 값

| 번호 | 사항 | 정한 값 |
|---|---|---|
| 1 | 글 조회의 로그인 요구 | 목록·상세 모두 로그인 필요. 바깥에서는 아무것도 보이지 않음 |
| 2 | 비밀번호 규칙 | 8자 이상, 영문과 숫자 포함 |
| 3 | 사진 용량 | 장당 10MB 이하, 서버에서 긴 변 1600px로 축소 |
| 4 | 채팅 갱신 | 화면이 열린 동안 3초마다 조회 |
| 5 | 댓글 길이 | 300자 |
| 6 | 버튼 표시 | 서버가 `actions`로 내려 주고 화면은 그대로 그림 |
| 7 | 숨김·남의 건 접근 | 403이 아닌 404로 답함 |
| 8 | 운영자의 회원 검색 | 실명·메일을 보여 주되 열람할 때마다 기록 |

## 15. 개발 순서

요청이 약 110개이므로 흐름이 끊기지 않는 묶음으로 나누어 만듦

| 단계 | 범위 | 끝났을 때 되는 것 |
|---|---|---|
| 1 | 뼈대, 데이터 구조 반영, 가입·로그인, 공통 화면 틀 | 가입하고 들어와 빈 홈을 봄 |
| 2 | 글 등록·목록·상세·댓글·관심 | 물건을 올리고 둘러봄 |
| 3 | 신청, 선정 6종, 수락, 넘기기 | 받을 사람이 정해짐 |
| 4 | 약속 카드, 채팅, 전달 3종, 완료, 감사 인사 | 한 건이 끝까지 감 |
| 5 | 포인트·등급·랭킹, 프로필 꾸미기, 알림함 | 재미 요소가 붙음 |
| 6 | 취소·불이행·무동작 정리·만료, 신고, 운영자 | 예외와 운영이 돌아감 |
| 7 | 웹 푸시, 메일 발송, 설치형(PWA) 마무리, 배포 | 실제로 쓸 수 있음 |
