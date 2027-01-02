<h1 align="center">
  <img src="public/favicon.svg" width="32" height="32" alt=""> 우리 다 나와?
</h1>

<p align="center">
  <strong>AI가 추천한 여행 카메라로 찍으면 양쪽 끝에 선 친구들도 다 나올까요?</strong><br>
  내 단체사진으로 카메라별 촬영 범위를 비교하고, 모두 담으려면 얼마나 물러나야 하는지 확인하세요.
</p>

<p align="center">
  <a href="https://all-in-frame.vercel.app/"><strong>바닷가 예시로 바로 체험하기</strong></a>
  &nbsp;·&nbsp;
  <a href="https://all-in-frame.vercel.app/guide">계산 방법과 카메라 사양</a>
  &nbsp;·&nbsp;
  <a href="https://www.genrank.com/ko-kr/q/electronics-cameras-best-general-2">GenRank 추천 원문</a>
</p>

[![우리 다 나와 실제 화면. 3 m 거리에서 리코 GR IIIx를 선택하면 네 명 중 가운데 두 명만 흰색 프레임에 들어오고, 1 m 뒤에서 보기를 제안합니다.](docs/screenshots/studio.png)](https://all-in-frame.vercel.app/?camera=gr-iiix)

## 휴대폰 화면

| 첫 화면 | 추천 기록과 비교표 | 조회 실패 안내 (확인용) |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile-first.png" width="260" alt="휴대폰 첫 화면. AI 6곳 중 4곳이 추천한 X100VI가 이 사진에서는 4명 중 2명만 담긴다는 문장, 예시 사진, 촬영 결과가 차례로 보입니다."> | <img src="docs/screenshots/mobile-record.png" width="260" alt="GenRank 추천 기록의 지난주 비교, 화각을 말한 AI, 카메라별 제품 페이지 링크가 있는 비교표"> | <img src="docs/screenshots/mobile-error.png" width="260" alt="GenRank에서 새 답을 받지 못했다는 안내와 다시 불러오기 버튼"> |

폭 500 px 브라우저에서 2027년 1월 2일에 찍은 화면입니다.

## 네 명을 한 장에 담는 두 가지 방법

바닷가 단체사진은 **3 m 거리에서 24 mm**로 찍었다고 가정합니다. 같은 자리에서 리코 GR IIIx(40 mm)로 바꾸면 원본의 가로와 세로가 각각 60%만 들어옵니다. 그래서 양 끝에 선 두 친구의 얼굴이 흰색 프레임을 벗어납니다.

| 뒤로 물러날 수 있다면 | 등 뒤가 벽이라면 |
| :---: | :---: |
| ![리코 GR IIIx로 1 m 뒤로 물러나 네 사람의 얼굴이 모두 흰색 프레임 안에 들어온 화면](docs/screenshots/gr-iiix-4m.png) | ![소니 RX100 VII로 바꿔 원래 위치에서 네 명을 모두 담은 화면](docs/screenshots/rx100-vii-3m.png) |
| **GR IIIx · 40 mm · 4 m** | **RX100 VII · 24 mm · 3 m** |
| **1 m 뒤에서 보기**를 누르면 같은 카메라로 네 명을 모두 담는 구도를 볼 수 있습니다. | **뒤에 벽이 있어요**를 켜고 여유 공간을 0 m로 두세요. 비교 결과에서 **RX100 VII**를 고르면 제자리에서도 네 명이 다 나옵니다. |

**모델명을 누르면** 해당 카메라가 선택된 상태로 예시 사진이 열립니다.

| 카메라 | 환산 초점거리 | 3 m에서 담기는 인원 | 더 물러날 거리 |
| --- | ---: | ---: | ---: |
| [소니 RX100 VII](https://all-in-frame.vercel.app/?camera=rx100-vii) | 24 mm | 4명 | 0 cm |
| [리코 GR IV](https://all-in-frame.vercel.app/?camera=gr-iv) | 28 mm | 4명 | 0 cm |
| [후지필름 X100VI](https://all-in-frame.vercel.app/?camera=x100vi) | 35 mm | 2명 | 50 cm |
| [리코 GR IIIx](https://all-in-frame.vercel.app/?camera=gr-iiix) | 40 mm | 2명 | 1 m |

## GenRank 추천을 내 사진에 적용하는 과정

[GenRank.com](https://www.genrank.com/ko-kr/q/electronics-cameras-best-general-2)에서 “**여행 가서 쓰기 좋은 똑딱이 카메라 추천해 줘**”라는 질문에 대한 AI별 답변을 가져옵니다. 각 답변에서 같은 모델을 한 번만 세고, 제조사 사양으로 확인한 초점거리를 연결합니다.

2026년 12월 27일 기준 네이버 AI 브리핑 답변에는 제품명 10개가 등장했습니다. 그중 사양을 확인한 **6대**를 바닷가 사진에 적용해 보니 **4대**가 제자리에서 네 명을 모두 담을 수 있었습니다.

<table>
  <tr>
    <th width="50%">데이터 보기 · 추천 모델과 사양</th>
    <th width="50%">카메라별 결과 비교 · 뒤쪽 여유 0 m</th>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/genrank.png" alt="GenRank 추천 기록에서 네이버 AI 브리핑의 카메라 6대와 GenRank 제품 페이지, 제조사 사양 링크를 보여 주는 화면"></td>
    <td valign="top"><img src="docs/screenshots/comparison.png" alt="RX100 VII, GR IV, PowerShot V1, TZ99는 제자리에서 촬영할 수 있고 X100VI는 50 cm, GR IIIx는 1 m가 더 필요한 비교표"></td>
  </tr>
</table>

**왜 RX100 VII를 추천했을까요?** AI 답변 6개를 모두 비교해 보니 소니 RX100 VII가 4개 답변에 등장했습니다. 제자리에서 네 명을 모두 담는 모델 중 가장 자주 언급된 카메라입니다. 추천 목록은 측정 주에 따라 달라질 수 있습니다.

## 내 사진으로 비교하기

여러 장을 넣으면 **제자리에서 모두 담을 수 있는 사진이 가장 많은 모델**을 먼저 보여 줍니다. 사진 수가 같을 때만 더 많은 AI 답변에 등장한 모델을 우선합니다.

1. **내 사진 불러오기**에서 장당 40 MB 이하의 사진을 최대 30장 선택합니다.
2. **얼굴 편집**에서 놓친 얼굴을 추가하거나 표시 위치와 크기를 고칩니다. 얼굴 표시가 없는 사진은 여러 장 비교에서 제외됩니다.
3. **촬영 조건**에서 원래 촬영 거리를 맞춥니다. 기본 거리는 3 m이며, 촬영 정보에서 환산 초점거리를 읽지 못하면 24 mm로 시작합니다.
4. **비교 결과**에서 모델을 선택하면 얼굴이 잘린 첫 사진을 확인할 수 있습니다. **결과 사진 저장**을 누르면 비교 화면을 JPEG로 내려받습니다.

> **사진은 브라우저에서만 분석합니다.** 사진과 얼굴 좌표를 서버로 전송하지 않습니다. 새로고침하면 불러온 사진과 얼굴 표시가 사라집니다. 직접 저장한 JPEG에는 얼굴이 포함됩니다.

<details>
<summary><strong>이동 거리는 어떻게 계산하나요?</strong></summary>

원본과 비교할 카메라의 초점거리는 모두 35 mm 환산값입니다. 줌 렌즈는 가장 넓게 찍을 수 있는 설정을 사용합니다.

- 같은 자리에서 담기는 가로·세로 비율은 `원본 초점거리 ÷ 비교할 초점거리`입니다.
- 사진 중심에서 가장 멀리 있는 얼굴 표시의 가장자리까지 포함하도록 필요한 촬영 거리를 계산합니다. 더 물러날 거리는 1 cm 단위로 올립니다.
- 바닷가 예시에서 네 명을 모두 담으려면 원본 너비의 80%가 필요합니다. 40 mm에서 필요한 거리는 `3 m × 0.8 × (40 ÷ 24) = 4 m`이므로 1 m 더 물러나면 됩니다.

모두 같은 거리에 서 있고 사진의 중심과 가로세로 비율이 유지된다고 가정합니다. 원본 밖의 풍경은 생성하지 않습니다. 얼굴을 기준으로 계산하기 때문에 전신이 잘릴 수 있고, 앞뒤로 선 사람이나 렌즈 왜곡, 사진을 자른 정도에 따라 실제 결과가 달라질 수 있습니다.

[계산 코드](lib/frame.ts) · [모델별 제조사 사양](https://all-in-frame.vercel.app/guide)

</details>

## 데이터를 보여 주는 방식

- 첫 화면은 서버에서 GenRank 답을 받아 그립니다. GenRank가 2.5초 안에 답하지 않으면 저장해 둔 예시를 먼저 보여 주고 브라우저가 이어서 받습니다.
- 받은 시각과 측정 주를 데이터 옆에 표시합니다.
- 응답에 제품 slug가 있으면 카메라마다 GenRank 제품 페이지로, 없으면 추천 질문 원문으로 연결합니다.
- 응답이 늦거나, 비었거나, 실패하면 결과 위에 안내를 띄우고 다시 불러올 수 있습니다. 서버는 갱신에 실패한 결과를 10분 동안 보관합니다.

안내 문구는 아래 주소에서 따로 확인할 수 있습니다. 문구만 띄우며 화면의 데이터는 바꾸지 않습니다.

- [느린 응답](https://all-in-frame.vercel.app/?demo=slow)
- [빈 결과](https://all-in-frame.vercel.app/?demo=empty)
- [조회 실패](https://all-in-frame.vercel.app/?demo=error)

## 다시 찾아올 이유

- **첫 줄:** 가장 많이 추천됐지만 지금 사진에서는 모두 담지 못하는 카메라를 알려 줍니다. AI 추천 수와 얼굴 위치 계산을 합친 결과입니다.
- **화각을 말한 AI:** 답변 원문에서 ‘화각’, ‘초점거리’, ‘광각’, ‘환산’, mm 범위를 말한 AI를 서버에서 셉니다. 원문은 브라우저로 보내지 않고 AI 이름과 수만 보냅니다.
- **지난주와 비교:** 같은 질문의 앞 주 결과를 `?week=`로 받아 새로 들어온 카메라와 빠진 카메라를 표시합니다. 받지 못하면 이 부분만 숨깁니다.
- **후보와 출발일:** 이 기기에만 저장합니다. 다시 열면 출발까지 남은 날과, 저장한 뒤 추천에서 빠진 후보를 알려 줍니다.
- **촬영 메모:** 카메라, 인원, 물러날 거리를 보냅니다. 사진은 담지 않습니다.

휴대폰에서는 사진, 결과, 카메라, 조건 순서로 배치하고 촬영 조건은 접어 둡니다.

## 로컬에서 실행하기

Node.js 24를 권장합니다. API 키가 없어도 2026년 12월 27일 기준 공개 답변 예시로 비교할 수 있습니다.

```sh
git clone https://github.com/minseo9904/All-In-Frame.git
cd All-In-Frame
npm ci
npm run setup
npm run dev
```

[localhost:3000](http://localhost:3000) 또는 터미널에 표시된 주소를 엽니다. `npm run setup`은 `.env.local`이 없을 때만 새로 만듭니다.

<details>
<summary><strong>GenRank API 연결과 배포</strong></summary>

1. 로컬에서는 `.env.local`의 `GENRANK_API_KEY=` 뒤에 키 값만 넣습니다. 키는 서버에서만 사용하며 Git에 커밋하지 않습니다.
2. `npm run check:api`로 연결을 확인합니다. 실행할 때마다 GenRank에 한 번 요청합니다.
3. 개발 서버를 다시 시작하고 **데이터 보기**에서 **API 연결됨**을 확인합니다.
4. Vercel 등 Next.js 서버를 지원하는 환경에 배포할 때는 서버 환경 변수에 `GENRANK_API_KEY`를 따로 등록합니다. 공유 링크의 기준 주소는 `SITE_URL`로 지정할 수 있습니다.

서버는 [GenRank API](https://www.genrank.com/data/api)에 다음 요청을 보냅니다.

```http
GET https://www.genrank.com/api/v2/questions/electronics-cameras-best-general-2/results?language=ko
```

브라우저는 [`/api/recommendations`](app/api/recommendations/route.ts)에서 측정 주, AI별 카메라 ID, 항목 수, 연결 상태를 읽습니다. 현재 제조사 사양을 등록한 모델은 [13종](lib/cameras.ts)입니다.

이번 주 응답은 서버 인스턴스 메모리에 한국 시간 기준 다음 일요일 0시까지 보관하고, 이후 첫 요청 때 갱신합니다. 정상 응답은 공유 캐시에도 최대 1시간 보관합니다. 갱신에 실패하면 이전 기록이나 예시를 표시하고 10분 뒤 다시 조회할 수 있습니다.

</details>

<details>
<summary><strong>테스트와 프로젝트 구성</strong></summary>

```sh
npm test
npm run typecheck
npm run build
npm start
```

테스트는 모의 응답을 사용하며 실제 API 키가 필요 없습니다. 촬영 범위, 뒷공간 제한, 카메라 식별, 추천 순서, 주간 갱신과 서버 응답을 검사합니다.

| 기능 | 관련 파일 |
| --- | --- |
| 비교 화면과 스타일 | [app/studio.tsx](app/studio.tsx) · [app/globals.css](app/globals.css) |
| 얼굴 감지, 촬영 정보, 영역 편집 | [lib/photo.ts](lib/photo.ts) · [app/finder.tsx](app/finder.tsx) |
| 화각 계산과 사진첩 추천 | [lib/frame.ts](lib/frame.ts) · [lib/pick.ts](lib/pick.ts) |
| 카메라 사양과 GenRank 연동 | [lib/cameras.ts](lib/cameras.ts) · [lib/latest.ts](lib/latest.ts) · [API 라우트](app/api/recommendations/route.ts) |
| 결과 이미지 저장 | [app/print.ts](app/print.ts) |
| 테스트 | [계산과 추천](tests/frame.test.mjs) · [API 응답](tests/api.test.mjs) |

</details>

## 사용한 기술과 자료

Next.js, React, TypeScript를 사용했습니다. 브라우저의 FaceDetector 또는 [Face-API와 Tiny Face Detector](public/local/face-api-LICENSE.txt)로 얼굴을 찾고, [exifr](public/local/exifr-LICENSE.txt)로 촬영 정보를 읽습니다. 아이콘은 [Lucide](https://lucide.dev/license), 글꼴은 [Noto Sans KR](public/fonts/LICENSE)을 사용했습니다.

위 화면은 [배포된 서비스](https://all-in-frame.vercel.app/)에서 예시 사진으로 직접 비교한 결과입니다. 바닷가 예시는 설명용 일러스트입니다. 화면 디자인, 예시 일러스트, 설명 문구, 프로그램과 테스트 작성에 OpenAI ChatGPT와 Codex를 활용했습니다.
