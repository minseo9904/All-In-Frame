import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { requestRecommendations } from '../lib/latest.ts';

const env = new URL('../.env.local', import.meta.url);
if (existsSync(env)) loadEnvFile(env);
const key = process.env.GENRANK_API_KEY?.trim();

if (!key) {
  console.error('등록된 키가 없어요. npm run setup 후 .env.local 파일에 키를 입력해 주세요.');
  process.exitCode = 1;
} else {
  try {
    const { data, httpStatus } = await requestRecommendations(key);
    if (data) {
      const count = new Set(data.rows.flatMap(row => row.ids)).size;
      console.log(`GenRank 연결 성공 · ${data.week} 측정 · 답변 ${data.rows.length}개 · 카메라 ${count}대`);
    } else {
      const tip = [401, 403].includes(httpStatus)
        ? '키 값과 접근 권한을 확인해 주세요. Bearer 접두어는 코드가 자동으로 붙여요.'
        : httpStatus === 429 ? '호출 한도를 확인한 뒤 다시 시도해 주세요.'
        : httpStatus === 200 ? '응답은 받았지만 연결 가능한 카메라가 없어요.'
        : '잠시 후 다시 시도해 주세요.';
      console.error(`HTTP ${httpStatus} · ${tip}`);
      process.exitCode = 1;
    }
  } catch {
    console.error('연결 시간이나 응답 형식에 문제가 있어요. 네트워크와 API 상태를 확인해 주세요.');
    process.exitCode = 1;
  }
}
