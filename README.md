# 우리 다 나와?

여행용 카메라를 사거나 빌리기 전에, 전에 찍은 단체사진으로 **친구들의 얼굴이 전부 들어올지** 확인합니다. GenRank의 여행 카메라 추천 목록에 제조사 렌즈 사양과 사진 속 얼굴 위치를 연결했습니다.

![우리 다 나와? 단체사진 화각 비교](public/cover.png)

## 먼저 해 볼 것

첫 화면의 바닷가 사진을 24 mm로 3 m 거리에서 촬영했다고 가정합니다. 카메라를 바꾸면 흰색 프레임이 달라집니다.

| 카메라 | 35mm 환산 초점거리 | 현재 자리에서 담기는 얼굴 | 더 뒤로 갈 거리 |
| --- | --- | --- | --- |
| 소니 RX100 VII | 24 mm | 4명 | 0 cm |
| 리코 GR IIIx | 40 mm | 2명 | 100 cm |
| 리코 GR IV | 28 mm | 4명 | 0 cm |
| 후지필름 X100VI | 35 mm | 2명 | 50 cm |

GR IIIx에서 **1 m 뒤에서 보기**를 누른 뒤 원래 자리로 돌아옵니다. **뒤에 벽이 있어요**를 켜고 여유 공간을 50 cm로 바꿔 보세요. 비교 결과에서 그 공간에 맞는 카메라를 고를 수 있습니다.

사진을 여러 장 선택하면 각 모델로 원래 자리에서 모든 얼굴을 담을 수 있는 장수를 계산합니다. 동점일 때는 더 많은 AI 답변에 등장한 모델을 먼저 보여 줍니다. 모델을 누르면 얼굴이 잘린 첫 사진을 확인할 수 있습니다.

## 실행

처음 시작하는 분은 [설치와 GitHub 관리 안내](START_HERE.md)를 참고하세요. Node.js 24 LTS를 권장합니다.

```sh
npm ci
npm run setup
npm run dev
```

[http://localhost:3000](http://localhost:3000)을 엽니다. 포트가 이미 사용 중이면 터미널에 안내된 주소로 접속합니다.

- **예시로 사용** — 키가 없으면 2026년 12월 27일 측정 주의 공개 답변에서 확인한 카메라를 사용합니다.
- **내 키로 사용** — 처음 생성한 `.env.local`에서 `GENRANK_API_KEY=` 뒤에 키 값만 입력합니다. 서버를 재시작한 다음 **데이터 보기**에서 **API 연결됨**을 확인합니다. `npm run check:api`는 명령을 실행할 때 GenRank에 한 번 요청해 연결을 점검합니다.
- **배포** — Next.js 서버가 실행되는 호스팅에 연결하고 서버 환경 변수 `GENRANK_API_KEY`를 따로 등록합니다. 자체 도메인으로 공유할 때는 `SITE_URL`을 선택적으로 설정할 수 있습니다.

실제 키는 Git이 무시하는 `.env.local`에만 적습니다. 저장소에 포함되는 `.env.example`은 빈 양식으로 유지합니다.

## 데이터와 계산

출처: [GenRank.com](https://www.genrank.com/ko-kr/q/electronics-cameras-best-general-2) · [API 문서](https://www.genrank.com/data/api)

- 사용한 질문은 ‘여행 가서 쓰기 좋은 똑딱이 카메라 추천해 줘’입니다. 서버가 `GET https://www.genrank.com/api/v2/questions/electronics-cameras-best-general-2/results?language=ko`를 Bearer 방식으로 요청합니다.
- 브라우저는 `/api/recommendations`에서 측정 주, AI별 모델 ID, 항목 수와 상태를 읽습니다. 서버는 모델명을 정규화하고 중복을 제거합니다. 제조사 사양을 확인한 13종만 연결합니다. 개별 출처는 앱의 **데이터 보기 → 사양 보기** 및 **계산 방법과 자료 출처**에서 확인할 수 있습니다.
- 실행 중인 서버는 이번 주 추천 결과를 메모리에 보관하고 한국 시간 일요일에 주가 바뀐 뒤 첫 요청에서 다시 불러옵니다. 서버 인스턴스 교체 시 다시 조회될 수 있습니다. 정상 응답에 한해 공유 캐시가 최대 1시간 보관하도록 설정했습니다. 오류 시 이전 기록이나 예시로 전환하고 상태를 표시합니다.
- 모든 초점거리는 35mm 환산값입니다. 줌 카메라는 가장 넓은 화각을 사용합니다. 원본 초점거리를 목표 초점거리로 나눈 비율만큼 가로와 세로가 들어오며, 얼굴 사각형이 모두 포함되기 위한 이동 거리를 cm 단위로 올림합니다. 원본 밖 풍경은 생성하지 않습니다.
- 모든 사람이 같은 거리에 있고 동일한 중심, 화면 비율로 촬영한다고 가정합니다. 전신 포함 여부, 렌즈 왜곡, 원근감에 따라 실제 결과는 달라질 수 있습니다. 기본값은 거리 3 m, 환산 초점거리 정보가 없을 때 24 mm입니다.

## 사진 처리와 개인정보

사진은 장당 40 MB 이하로 최대 30장까지 선택합니다. 브라우저에서 읽은 사진과 얼굴 영역을 기기 안에서만 처리합니다. 사진이나 얼굴 좌표를 서버로 전송하지 않습니다. 잘못 찾은 얼굴은 직접 수정할 수 있고, 새로고침하면 선택한 사진이 사라집니다. 직접 내려받은 결과 이미지에는 얼굴이 포함됩니다.

## 프로젝트 구성

| 파일 | 바꿀 수 있는 내용 |
| --- | --- |
| [app/studio.tsx](app/studio.tsx) | 첫 화면, 버튼, 안내 문구, 비교 결과 |
| [app/globals.css](app/globals.css) | 색상, 간격, 모바일 화면 |
| [app/finder.tsx](app/finder.tsx) | 프레임 표시, 얼굴 편집 |
| [lib/cameras.ts](lib/cameras.ts) | 비교 대상, 제조사 사양 출처, 모델명 매칭 |
| [lib/frame.ts](lib/frame.ts) | 촬영 거리와 잘림 계산 |
| [lib/pick.ts](lib/pick.ts) | 개인 사진첩 기준 추천 |
| [lib/photo.ts](lib/photo.ts) | 촬영 정보 읽기와 얼굴 감지 |
| [lib/latest.ts](lib/latest.ts) | GenRank 요청, 주간 캐시, 오류 처리 |
| [app/api/recommendations/route.ts](app/api/recommendations/route.ts) | 서버 환경 변수와 응답 |
| [app/print.ts](app/print.ts) | 결과 JPEG 만들기 |

## 테스트와 도구

```sh
npm test
npm run typecheck
npm run build
npm start
```

테스트는 실제 키나 유료 요청 없이 가상 응답으로 작동합니다. 촬영 범위, 벽 제한, 카메라 식별, 주간 갱신, 추천 순서와 서버 응답을 검사합니다.

Next.js, TypeScript, React, [Lucide](https://lucide.dev/license), 브라우저 FaceDetector 또는 [Face-API와 Tiny Face Detector](public/local/face-api-LICENSE.txt), [exifr](public/local/exifr-LICENSE.txt), [Noto Sans KR](public/fonts/LICENSE)을 사용했습니다. 예시 일러스트, 설명 문구, 프로그램과 테스트 작성에 OpenAI ChatGPT와 Codex를 활용했습니다.
