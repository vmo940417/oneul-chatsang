# 오늘찻상 작업 안내

정적 PWA. 답변은 한국어. 목적은 차를 **맛있게** 마시는 것이고, 효능과 주의점은 보조.

## 배포
- 저장소 `vmo940417/oneul-chatsang`, 브랜치 `main`. GitHub Pages(main, 루트)를 켜면 https://vmo940417.github.io/oneul-chatsang/ 에 배포
- 앱 파일을 바꾸면 `sw.js`의 CACHE(`oneulchatsang-v…`)와 `app.js`의 APP_VERSION을 함께 올림 (현재 v24, `index.html`·`sw.js`의 `?v=24`도 같이)
- 새 파일은 `index.html`과 `sw.js`의 SHELL에 추가

## 검사 (둘을 병렬 실행)
- `node tests/rules.js` : 자료·점수 규칙. `node tests/rules.js report`는 상황별 상위 추천 목록. 규칙이나 자료를 바꾸면 읽어 볼 것
- `NODE_PATH=$(npm root -g) node tests/app.js` : 화면. 사진은 `tests/out/`

## 구조
- `data.js` 음료 32종·출처·상황 목록, `data-more.js` 120종(한 줄에 한 음료, 형식은 파일 맨 위), `health.js` 알레르기·질환·약 목록과 검색(오늘밥상에서 그대로 옮김), `rules.js` 점수·안전·검색(화면과 분리), `app.js` 화면, `style.css` 밥상에서 가져온 부품 + 찻상 전용
- 화면 배치와 버튼 위치는 오늘밥상과 같게 유지: 홈(검색 → 음성/분류 버튼 → 내 상태 카드 → 최근 → 추천. 몸 상태를 먼저 넣고 추천을 보게 하려는 사용자 결정이니 추천을 위로 올리지 말 것), 상황(카드 → 피할 음료 → 추천), 결과, 찻장, 설정. 부품 이름(`mine mrow pkr bsw rail pk mc fits act stp ob`)도 밥상과 같음. 찻상에만 있는 것: 카페인 줄, 마신 기록, 우리는 법(타이머는 정신없다는 사용자 결정으로 뺐으니 다시 넣지 말 것), 맛 취향. 화면을 고칠 때 밥상 `index.html`을 먼저 볼 것
- 시작 화면은 `index.html` 맨 앞 `#splash`와 `style.css` 끝. 그림은 `tests/tools/splash.py 원본사진`으로 만들고, 문구를 바꾸면 `splash/font.woff2`(쓰는 글자만 담김)도 다시 만들 것. 자동 검사 브라우저(webdriver)에서는 나오지 않음
- 아래에서 올라오는 시트는 `SHEET`에 내용을 더하고 `openSheet('이름')`으로 연다(첫 안내 ob, 상황 state, 찻장 추가 add, 향 알림 exp, 공유 share). 뒤로 가기로 닫히도록 주소 기록을 하나 쌓음. 입력란이 있는 시트(ob·state·add)는 키보드에 안 가리게 위에 붙임(`fitSheet`)
- 설정 메뉴 순서는 밥상과 같고(고치기 전에 밥상 원격 최신본의 `renderSet` 확인), 찻상에만 있는 마신 기록은 맨 끝
- 앱 사용법 사진 `howto/`는 `tests/tools/howto.js`로 다시 만듦. 화면을 바꾸면 함께 갱신
- 휴대폰 뒤로 가기를 이어서 네 번 누르면 종료, 세 번째에 안내 팝업(v19, `BACK_EXIT`, 세 앱 공통)
- 색 테마는 `UIS.style`과 `style.css` 맨 위 `data-style`
- 평가(`fb`)는 점수에 넣지 않음: 별로는 추천에서 빼고, 좋았어요는 같은 점수일 때 앞에 둠
- 오늘 상황(`now`)은 새벽 4시 기준 하루만 저장
- 검색해서 고르기는 `PK`, 말풍선 목록은 `BUB`에 항목을 더하면 됨
- 건강 정보에서 나온 이유는 '건강 관련 이유 보기'를 눌렀을 때만 보임(`reasons`)
- 저장 키 `oneulchatsang.v1`. 술상·밥상과 주소(origin)가 같아 localStorage와 캐시를 함께 쓰므로 `localStorage.clear()`나 다른 앱의 캐시를 지우는 코드는 금지
- 저장 내용은 `clean()`이 아는 값만 골라 읽음(백업 복원도 같음). 새 항목을 저장하면 `fresh()`, `clean()`, `privacy.html`을 함께 고침
- 마신 기록 `log`: `{i:음료 id, t:시각, c:잔}` 60일 보관. 오늘 합계와 권고량(`limitOf`)이 점수에 반영됨. 개봉일은 `open`, 향 좋은 기간은 `rules.js`의 FRESH
- 점수: 상황 40, 맛·취향 30, 음식 15, 계절·시간 15. 고르지 않은 항목은 0.7로 계산. 안전은 위험(점수 없음)과 상한(cap)으로 먼저 적용

## 규칙
- 술, 술이 든 음료, 논알코올 술은 넣지 않음
- 효능은 치료·예방 표현 금지. 연구(`r`, 출처 필수)와 전통(`t`)을 구분하고, 근거를 못 찾으면 넣지 않음
- 카페인은 출처가 있으면 출처 키, 없으면 `est`(화면에 '추정' 표시)
- 건강 관련 주의 문구를 더하거나 고치면 `tests/tools/sources.py`에도 근거를 적고 실행해 `sources.html`을 다시 만듦. 빠지면 `tests/rules.js`가 실패함
- 스토어에 올리기 전에 `node tests/store-check.js`를 실행하고 실패가 없어야 함
- 약·질환 규칙은 밥상 규칙을 바탕으로 했고 의사·약사 검토를 받지 않음. 출시 전 검토 필요
- 화면 문구는 처음 보는 사람도 바로 알아듣게: '띄우세요·부딪혀요·냉침·개다' 같은 말 대신 언제, 무엇을, 어떻게 하는지 씀. 약은 쓰임새를 함께 적음(예: 디곡신(심장약))
- 타이머와 장보기 기능은 사용자 요청으로 뺐음. 다시 넣지 말 것
- 요청 없이 PR을 만들지 않음

## 남은 단계
- 추정(`est`) 카페인 수치의 출처 찾기: cspi.org, health.kdca.go.kr, news.seoul.go.kr 원문은 작업 환경 네트워크에서 막혀 있었음
- 안드로이드 빌드. 플레이스토어 문안과 이미지는 `store/`에 있음(화면을 바꾸면 `tests/tools/store.js`로 이미지를 다시 만들 것)
