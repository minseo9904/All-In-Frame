import Studio from './studio';
import { getLatest } from '../lib/latest.ts';

// 요청마다 서버에서 그려, 첫 HTML에 이번 주 데이터가 들어가게 해요.
export const dynamic = 'force-dynamic';

export default async function Home() {
  // GenRank가 느리면 2.5초 뒤 화면부터 보내고, 브라우저가 이어서 받아요.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const data = await Promise.race([
    getLatest(process.env.GENRANK_API_KEY),
    new Promise<undefined>((resolve) => {
      timer = setTimeout(resolve, 2500);
    }),
  ]);
  clearTimeout(timer);
  return <Studio initial={data} />;
}
