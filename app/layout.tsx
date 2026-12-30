import type { Metadata } from 'next';
import './globals.css';
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const url = process.env.SITE_URL?.trim() || (host ? 'https://' + host : 'http://localhost:3000');
export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: '우리 다 나와? | 내 사진으로 보는 여행용 카메라 화각',
  description:
    '친구들과 찍은 사진에 GenRank의 여행용 카메라 추천을 적용해 보세요. 얼굴이 잘리는지, 얼마나 물러나야 모두 담기는지 기기에서 계산해요.',
  openGraph: {
    title: '우리 다 나와?',
    description: '같은 자리, 다른 카메라. 단체사진 속 네 친구가 모두 나오는 화각을 찾아보세요.',
    images: ['/cover.png'],
    locale: 'ko_KR',
    type: 'website',
  },
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="/fonts/index.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
