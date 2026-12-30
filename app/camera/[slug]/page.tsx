import { notFound } from 'next/navigation';
import { byId, source } from '../../../lib/cameras';
import { BodyIcon, Logo } from '../../kit';
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const cam = byId((await params).slug);
  if (!cam) return { title: '찾을 수 없는 카메라' };
  return {
    title: cam.make + ' ' + cam.label + ' 단체사진 화각 | 우리 다 나와?',
    description:
      '35mm 환산 ' + cam.mm + ' mm에서 단체사진에 담기는 범위와 필요한 촬영 거리를 확인하세요.',
    openGraph: { title: cam.make + ' ' + cam.label + '로 우리 다 나와?', images: ['/cover.png'] },
  };
}
export default async function Page({ params }: Props) {
  const c = byId((await params).slug);
  if (!c) notFound();
  return (
    <main className="guide">
      <Logo />
      <h1>
        {c.make} {c.label}
      </h1>
      <section>
        <BodyIcon camera={c} />
        <h2>
          35mm 환산 {c.mm}
          {c.tele > c.mm ? '–' + c.tele : ''} mm
        </h2>
        <p>
          {c.mm === c.tele
            ? '고정 초점거리 렌즈예요.'
            : '줌을 가장 넓게 설정한 ' + c.mm + ' mm 기준이에요.'}{' '}
          24 mm로 찍은 원본과 비교하면 같은 자리에서 가로폭의 약 {Math.round(2400 / c.mm)}%를 담을 수
          있어요. 원본보다 넓은 경우 원본 사진 바깥의 풍경은 미리 볼 수 없어요.
        </p>
        <p>
          <a href={c.url} target="_blank" rel="noreferrer">
            제조사 사양 확인
          </a>{' '}
          · <a href="/guide">계산 방법</a>
        </p>
      </section>
      <p>
        여행용 카메라 추천 질문{' '}
        <a href={source} target="_blank" rel="noreferrer">
          출처: GenRank.com
        </a>
      </p>
      <a className="guideCTA" href={'/?camera=' + c.id}>
        이 카메라로 비교하기
      </a>
    </main>
  );
}
