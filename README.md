# kiosk-for-fuckbois

화나서 AI로 찍찍 싸버린 모임 돈 정산기

## 왜 만듦?

7명이서 놀았는데 다들 각자 계산해버리는 머저리 짓거리를 해버림

누구한테 얼마를 보내고 누구한테 얼마를 받아야 하는지 계산하다가  
서로 `니가해` 이 지@롤 하고 있음;;  
결국 각자 35번 송금쳐하는 기특한 상황이 나와버림(존경스러운 내 친구들)

여기서 누가 지니어스적인 생각을 함  
`어차피 서로 돈 주고받을 거 차액만 계산해서 보내면 되는 거 아님?`

그래서 만듦.

## 뭐 함?

- 사람 넣고
- 누가 얼마 썼는지 넣고
- 누가 같이 썼는지 체크하고
- 일의 자리, 십의 자리 버리고 싶으면 버리고
- 최적화된 송금 내역 복사해서 단톡에 던지면 끝

돈은 직접 보내십쇼. 여기서 송금까지 해주진 않습니다.

## 기술적으로 뭐 대단한 거 있음?

Next.js, React, TypeScript.

차액이 남은 사람이 16명 이하면 비트마스크 DP로 송금 횟수의 최솟값을 구하고, 그 이상은 그리디로 적당히 줄임.

DB 없음. 로그인 없음. 서버에 정산 내역 안 올림. LocalStorage에 저장함.

지금 이거에 DB까지 필요한가 싶음

## 실행

Node.js 22.13 이상 또는 24 LTS 권장.

```bash
npm ci
npm run dev
```

`localhost:3000` 접속하면 됨.

```bash
npm test
npm run build
```

정적 빌드 결과는 `out/`에 떨어짐.
npm 말고 yarn이나 pnpm으로 바꾸면서 공부겸 해볼까 생각중  
DB 붙인다면 Supabase하거나 vercel 내부에 DB 컨테이너 하나 띄울 수 있으면 거기다가 할듯?

## 코드 정리

codex -> 코드 찍찍싸니까 한줄로 적어버리는 기특한 놈임

```bash
npm run format      # Prettier로 정리
npm run lint        # ESLint 검사
npm run lint:fix    # 수정 가능한 건 알아서 고침
npm run check       # 포맷 + 린트 + 타입 검사 + 테스트
```

VS Code 쓰면 추천 확장 설치하고 저장하면 됨.

## 폴더 구조

한 파일에 다 때려 넣지 말고 FSD로

```text
app/                  # Next.js 라우팅
src/
  _app/               # 전역 스타일
  _pages/settlement/  # 정산 화면 조립, 화면 공통 상태
  widgets/            # 입력 영역, 요약, 개인별 정산, 송금 결과
  features/           # 참여자/지출 관리, 절사 설정, 복사, 완료 체크
  entities/meeting/   # 모임 모델, 정산 알고리즘, 로컬 저장소
  shared/             # 공통 UI와 유틸리티
```

Next.js 라우팅 폴더와 충돌하지 않도록 FSD의 app, pages는 각각 `_app`, `_pages`

각 슬라이스의 `ui`는 화면, `model`은 상태와 도메인 동작, `lib`는 계산/유틸리티. 필요한 것만 `index.ts`로 공개(export 했다는 말)

상위 레이어에서 하위 레이어로만 의존하고, 같은 레이어의 다른 슬라이스는 직접 참조하지 않음(App/Shared 제외).  
`npm run lint:architecture`로 확인 가능.
