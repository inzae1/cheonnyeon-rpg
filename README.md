# 천년 : 역사의 균열 v0.9.37

고조선 배경 한국풍 픽셀 RPG. 기존 17개 맵과 1차 8종·2차 24종을 유지합니다.

## 시작
https://inzae1.github.io/cheonnyeon-rpg/

첫 화면을 누르면 게스트로 시작합니다. 새 캐릭터는 Lv.1 수련생이며 Lv.10·30에 전직합니다.
이름, 머리색, 수련복을 정하고 대기·걷기·공격을 미리 볼 수 있습니다. 수련복·머리색 변경은 수련생에 적용되며 전직 후에는 직업 고유 외형을 사용합니다.
캐릭터는 저장 영역당 3명입니다. 기존 v9.36 이하 캐릭터는 게스트 슬롯으로 가져오며 원본 백업을 남깁니다.
설정 → 캐릭터 선택으로 돌아가 다른 캐릭터를 선택하거나 생성합니다.

## Google 로그인 설정 (필수)
제공받은 공개 웹 클라이언트 ID를 google-config.js에 적용했습니다. 비밀키는 사용하지 않습니다.
Google Cloud Console → Google Auth Platform → 클라이언트 → 해당 웹 클라이언트의 **승인된 JavaScript 원본**에 다음을 추가해야 합니다.

https://inzae1.github.io

경로 /cheonnyeon-rpg/ 는 원본에 포함하지 않습니다. 로컬 개발은 http://localhost:8765 를 별도로 등록합니다.
동의 화면이 테스트 상태면 로그인할 계정을 테스트 사용자로 등록해야 할 수 있습니다.
file:// HTML에서는 Google 로그인을 제공하지 않으며 웹사이트 링크를 안내합니다.

공식 Google Identity Services 버튼을 사용합니다. 응답의 서명(RS256), 발급자, 대상 클라이언트 ID, 만료 시간, nonce를 브라우저에서 검증합니다.
Google 계정은 Google sub 기준으로 게스트와 별도 캐릭터 영역을 사용합니다. 액세스·ID 토큰을 로컬 저장소나 GitHub에 저장하지 않습니다.
**게임 진행은 Google 로그인 여부와 관계없이 현재 브라우저에만 저장됩니다. 서버 계정·클라우드 저장·기기 간 동기화·랭킹 인증 기능은 없습니다.** 보호된 서버 기능을 추가할 때는 서버에서 토큰을 다시 검증해야 합니다.

설정 근거:
- https://developers.google.com/identity/gsi/web/guides/display-button
- https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

## 로컬 실행
python3 -m http.server 8765
그다음 http://localhost:8765 를 엽니다. 서버나 인증 없이 게스트 플레이가 가능합니다.
별도 제공하는 cheonnyeon-v9-37.html은 파일 하나로 오프라인 게스트 실행이 가능합니다.

## 조작
WASD·방향키 이동, Space 공격, 1~4 스킬, R 물약, T AUTO. 모바일은 터치 조작.
수련생은 기본 공격으로 사냥하며 첫 전직 후 직업 스킬을 사용합니다.

## 빌드
python3 build_standalone.py

## 저장 주의
브라우저 데이터 삭제·시크릿 모드 종료 시 게스트 및 Google 캐릭터 저장이 사라질 수 있습니다.
시작 화면의 저장 안내에서 JSON 파일을 내보내고 웹사이트에서 가져올 수 있습니다. 기존 로컬 파일 저장은 GitHub Pages로 자동 이동하지 않습니다. 서로 다른 브라우저·파일·웹사이트 저장 영역이 다릅니다.
실제 계정 선택·동의 절차는 사용자 조작과 승인된 원본 설정이 필요하므로 자동 검사와 구분합니다.
