import { Logo } from '../kit';
import { cameras, question, source } from '../../lib/cameras';
export const metadata = {
  title: '화각을 계산하는 방법과 자료 출처 | 우리 다 나와?',
  description:
    '단체사진의 얼굴 위치와 35mm 환산 초점거리를 이용해 프레임과 촬영 거리를 계산하는 방법입니다.',
  openGraph: {
    title: '화각을 계산하는 방법과 자료 출처 | 우리 다 나와?',
    description: '단체사진에 누가 나올지 계산하는 방법과 자료 출처예요.',
    images: ['/cover.png'],
    locale: 'ko_KR',
    type: 'article',
  },
};
export default function Guide() {
  return (
    <main className="guide">
      <Logo />
      <h1>사진에 누가 나올지 어떻게 알까요?</h1>
      <section>
        <h2>밝은 사각형은 촬영할 수 있는 범위예요</h2>
        <p>
          카메라 중심과 사진 비율을 그대로 두고, 모든 사람이 같은 거리에 서 있다고 가정해요. 원본과
          비교할 카메라의 초점거리는 35mm 환산값이에요. 줌 카메라는 가장 넓은 화각을 기준으로 해요.
        </p>
        <p>
          예를 들어 24 mm로 찍은 장면은 같은 자리에서 40 mm로 찍으면 가로와 세로가 각각 60%만 들어와요.
          더 넓게 찍히는 경우에는 원본 밖의 모습까지 그려 내지 않아요.
        </p>
        <p>
          가로와 세로 중에서 얼굴 표시가 중심에서 더 멀리 떨어진 쪽을 기준으로 필요한 거리를 계산해요.
          네 명의 얼굴을 담으려면 원본 폭의 가운데 80%가 필요하고 처음 거리가 3 m라면, 40 mm로는 4 m가
          필요해요. 이때 예상 이동 거리는 1 m예요.
        </p>
      </section>
      <section>
        <h2>실제 촬영과 달라질 수 있어요</h2>
        <p>
          사진을 자르거나 보정한 경우, 앞뒤로 서 있는 경우, 렌즈 왜곡이나 센서 비율이 다른 경우에는
          오차가 있어요. 얼굴 표시가 프레임 안에 모두 들어오는지 판단하며 몸 전체와 주변 풍경까지
          보장하지 않아요. 촬영 전에 여유를 두세요.
        </p>
        <p>
          원래 촬영 거리는 자동으로 알 수 없어 처음에는 3 m로 설정해요. 촬영 정보에 35mm 환산 초점거리가
          없는 사진은 기본 24 mm로 표시해요. 실제 값에 맞게 변경할 수 있어요.
        </p>
        <p>
          얼굴 위치를 기기 안에서만 분석해요. 얼굴을 잘못 찾거나 놓치면 직접 추가하고 위치와 크기를 고쳐
          주세요. 파일은 한 장에 40 MB까지, 총 30장까지 선택할 수 있어요. 사진을 열 수 없으면 JPEG 또는
          PNG 파일로 바꿔 보세요.
        </p>
      </section>
      <section>
        <h2>카메라 추천과 제조사 사양</h2>
        <p>
          <a href={source} target="_blank" rel="noreferrer">
            {question}
          </a>
        </p>
        <p>
          출처: GenRank.com. 추천 순서와 측정 주는 비교 화면에서 확인할 수 있어요. API 연결 전에는
          2026년 12월 27일의 공개 답변을 사용해요. 제조사가 제공한 초점거리를 별도로 대조했어요.
        </p>
        {cameras.map((c) => (
          <div className="lineSource" key={c.id}>
            <a href={'/camera/' + c.id}>
              {c.make} {c.label}
            </a>
            <span>{c.mm} mm</span>
          </div>
        ))}
      </section>
      <section>
        <h2>사용한 도구</h2>
        <p>
          화면 디자인, 예시 일러스트, 자료 정리, 프로그램과 테스트 작성에 OpenAI ChatGPT와 Codex를
          사용했어요. 예시 사진은 설명을 위한 그림이에요.
        </p>
        <p>
          <a href="/local/face-api-LICENSE.txt">Face-API</a>와 Tiny Face Detector,{' '}
          <a href="/local/exifr-LICENSE.txt">exifr</a>, <a href="/fonts/LICENSE">Noto Sans KR</a>,{' '}
          <a href="https://lucide.dev/license">Lucide</a>를 사용했어요.
        </p>
      </section>
      <a className="guideCTA" href="/">
        사진 비교하기
      </a>
    </main>
  );
}
