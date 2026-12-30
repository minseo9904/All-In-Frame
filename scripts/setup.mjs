import { writeFileSync } from 'node:fs';

try {
  writeFileSync(new URL('../.env.local', import.meta.url), 'GENRANK_API_KEY=\n', { flag: 'wx', mode: 0o600 });
  console.log('프로젝트 폴더에 .env.local을 만들었어요. GENRANK_API_KEY= 뒤에 본인 키를 입력하고 저장하세요.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('이미 .env.local 파일이 있어 기존 내용을 그대로 두었어요.');
}
