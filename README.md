# Seoul, at your pace — Winter Adventures (v2)
서울을 방문하는 커플의 감성 만화 여행책. 기존 지도 중심 페이지를 교체하는 정적 사이트입니다.

## 기존 GitHub Pages에 배포
1. 압축 해제한 폴더를 엽니다. **ZIP 자체나 바깥 폴더가 아니라 내부 파일/폴더가 저장소 루트에 들어가야 합니다.**
2. https://github.com/WoongSick-Seong/guid-seul-sws 에 로그인해 Code 탭 → Add file → Upload files를 엽니다.
3. 폴더 안의 index.html, sw.js, css, js, data, editions, assets, manifest.webmanifest, README.md, SOURCES.md 등을 한꺼번에 드래그합니다. 동일 경로는 새 파일로 교체됩니다. 기존 .nojekyll 은 그대로 두고, 없으면 별도로 만들어 주세요.
4. Commit changes에서 메시지를 입력하고 main 브랜치에 커밋합니다. 보호 브랜치 설정이 있다면 새 브랜치를 만들고 Pull Request를 병합해야 합니다.
5. Settings → Pages → Deploy from a branch / main / (root)는 기존 값을 유지합니다. Actions 탭에서 Pages 배포 성공(초록색)을 확인합니다.
6. https://woongsick-seong.github.io/guid-seul-sws/ 를 새로고침합니다. 기존 서비스워커가 잠시 이전 화면을 표시하면 탭을 모두 닫고 열거나 Ctrl+F5(PC)를 시도하세요. 사이트 데이터 전체 삭제는 진행 기록을 지울 수 있으므로 백업부터 합니다.
7. 새 저장소나 커스텀 도메인 필요 없음. 기존 js/map.js, data/transit.json 등은 새 사이트에서 참조하지 않습니다. 기존 파일을 전부 지울 필요가 없습니다.
GitHub 웹 업로드는 회당 100개 파일, 파일당 25MiB 제한이 있습니다. 웹 화면에서 폴더 드래그가 되지 않으면 GitHub Desktop으로 클론 → 파일 덮어쓰기 → Commit to main → Push origin을 이용하세요.

## 핵심 동작
- 여행판별 10개 테마. 자유롭게 열고 접고 전환할 수 있습니다. 한 테마의 완료는 다른 테마의 상태를 바꾸지 않습니다.
- 테마 아래 홍실·청실과 작은 커플 아바타, 완료 시 한복 고름 및 포옹, 날씨에 맞춘 축하 애니메이션.
- 각 장소, 교통, 에티켓, 체험, 식사/선물 단계의 맨 아래 퀘스트 버튼과 도장. 필수 단계 완료 시 기념 카툰/전체 ZIP 다운로드. 선택형 한복 및 날짜 한정 행사로 완료가 막히지 않습니다.
- 2026.12.25~2027.01.11를 위한 여행 일정 참고 자료. 그 이후에도 장소/여행책/기록은 열람 가능. 종료된 행사에는 종료 상태 표시.
- 별도 지도 엔진/실시간 도착 API 없음. NAVER 검색 앱/웹 및 Google Directions 링크, Apple Maps 선택. 지도 앱 설치 여부나 기기별 앱 호출은 실제 기기에서 확인해야 합니다.
- 날씨는 Open-Meteo 비상업 무료 API의 현재/일별 예보. 기본 서울, 사용자가 선택한 경우에만 위치 요청(좌표 소수점 둘째 자리). 시간대, 강수/온도에 맞는 배경 및 옷차림. 실패 시 이전 정보는 저장값임을 표시.
- 회화 TTS와 복사/확대. 번역과 음성 통역은 Google Translate 또는 ChatGPT 앱/웹에서 사용. 이 가이드에서 마이크를 요청하거나 임의 문장을 번역하지 않으며 외부 음성 모드 자동 시작은 보장하지 않음.
- LocalStorage의 여행판+테마ID+단계ID 기준 기록, 자동 만료 없음. 사이트 데이터 삭제, 비공개 모드, 브라우저 저장소 정리/다른 기기로 이동 시 유실 가능. 설정의 백업/복원 기능으로 보호하세요.
- 첫 온라인 방문 후 서비스워커의 캐시 준비가 끝나면 가이드/그림을 오프라인 열람 가능. 외부 지도·날씨·번역은 인터넷 필요. 다운로드 ZIP은 외부 CDN 없는 자체 ZIP 작성 코드로 준비합니다. ZIP 안의 Our-Seoul-story.html을 압축 해제 후 열면 만화·장소 설명·도장을 함께 볼 수 있습니다.
- 이미지: 창작 커플의 일러스트, 실제 원본 사진/이름/계정/숙소 주소 등은 포함하지 않았습니다. 실존 친구를 참고한 일러스트이므로 공개 배포 전 당사자가 공개에 동의하는지 확인하는 것을 권장합니다. 장소별 실제 사진 및 리뷰는 외부 링크 중심, 일부 허가된 Wikimedia 사진 포함. 실제 표지판, 내부 구조, 축제 모습, 옷차림은 확인이 필요합니다.

## 수정과 확장
- data/content.json: 독립적인 콘텐츠 ID, 장소명, 영어 설명, 한국어 이름, 실제 장소 링크, comic, dialogue, 도장 시안, 관련 식당 ID.
- data/venues.json: 실제 식당/카페 후보와 소스.
- data/events.json: 시작/종료일, 설명, 공식 링크, 선택형 일러스트.
- data/phrases.json: 상황별 회화.
- editions/winter-2026/themes.json: 테마 ID, 개요/완료 이미지, **steps의 ID와 콘텐츠 ref 매핑**. 한 장소가 여러 테마에 있어도 저장 상태는 서로 독립.
- editions/winter-2026/profile.json: 여행판 ID, 날짜, artPath/uiPath. 다른 여행판은 새 폴더에 테마/프로필을 만들고 artPath/uiPath를 별도 이미지 디렉터리로 설정, URL에 ?edition=새-ID 추가. 얼굴 교체는 새 이미지 제작이 필요합니다. 동일 테마를 수정할 때 이미 완료된 단계 ID는 가급적 유지하세요. 필수 단계를 추가하면 이전 완료 상태는 재평가됩니다.
- assets/art/ : 개별 4컷 만화(2x2 WebP) 및 기념 사진 일러스트.
- assets/ui/ : 기상별 캐릭터, 작은 캐릭터/고름.
- js/app.js : 화면과 데이터, 저장/퀘스트, 외부 링크, 날씨, 통역, 다운로드.
- js/zip.js : 외부 라이브러리 없이 브라우저 ZIP 작성.
- css/style.css : 반응형 디자인 및 애니메이션.
- sw.js : 정적 오프라인 캐시. 이미지/코드를 변경할 때 캐시 버전 및 CORE 목록을 갱신해야 합니다.
- tests/check-data.cjs, tests/smoke.cjs : 콘텐츠 매핑/파일 및 사용자 상태 테스트.
별도의 빌드/백엔드/키 없음. VS Code Live Server나 `python -m http.server 8000`으로 미리 볼 수 있습니다(HTML 더블클릭으로는 fetch/서비스워커 동작이 제한될 수 있음).

## 실제 테스트 환경
Playwright Chromium 모바일(390px) 및 데스크톱 화면, 테스트용 날씨 응답, LocalStorage 분리/새로고침, ZIP 파일 구성, 링크, 오프라인 로딩을 검증합니다. 실제 iPhone과 Android 지도 앱 실행, 모바일 다운로드 및 음성 인식은 실기기가 필요하며 동일하게 작동한다고 단정하지 않습니다.

## v2.0.2 수정 사항
- 지하철/버스/도보/티머니 공식 링크 및 일부 관광지·식당 외부 링크 수정.
- Korean 탭에 한국어/영어 음성 인식 언어 선택, 55개 저장 회화 및 별칭의 양방향 번역, 번역된 문장 읽기/복사, Google Translate 웹 링크, ChatGPT용 문장 복사 제공. 등록 회화 외의 번역은 외부 서비스로 실행됩니다.
- 기존 LocalStorage 버전/테마/단계 ID는 변경하지 않습니다. 서비스워커 캐시 버전을 갱신했으므로 새 배포 후 탭을 닫았다 열거나 Ctrl+F5로 다시 불러오세요. 저장 기록을 지우지 않도록 사이트 데이터 삭제는 하지 마세요.

## v2.0.3 수정 사항
- Korean 탭의 자체 음성 인식·텍스트 번역 입력창을 제거하고 Google Translate 및 ChatGPT Translate 두 외부 연결 버튼만 유지. 55개 회화 목록과 Listen/Copy/Show는 유지. 기존 저장 기록/테마/단계 ID는 유지.
