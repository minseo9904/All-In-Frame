import type { Shot } from '../lib/photo';
import type { Camera } from '../lib/cameras';
import { evaluate, lengthText } from '../lib/frame';
export async function saveCard(photo: Shot, cam: Camera, back: boolean, week: string) {
  const { scale, count, step, possible } = evaluate(photo, cam.mm, back);
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d')!;
  const img = new Image();
  img.src = photo.src;
  await img.decode();
  const ratio = Math.min(1080 / photo.width, 802 / photo.height),
    width = ratio * photo.width,
    height = ratio * photo.height,
    x = (1200 - width) / 2,
    y = 535 - height / 2;
  ctx.fillStyle = '#142c24';
  ctx.fillRect(0, 0, 1200, 1200);
  ctx.fillStyle = '#d5fa77';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('우리 다 나와?', 60, 85);
  ctx.fillStyle = 'white';
  ctx.textAlign = 'right';
  ctx.font = '34px sans-serif';
  ctx.fillText(cam.make + ' ' + cam.label + '  /  ' + cam.mm + ' mm', 1140, 85);
  ctx.drawImage(img, x, y, width, height);
  const inset = (1 - Math.min(1, scale)) / 2;
  ctx.fillStyle = '#041813aa';
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.rect(x + width * inset, y + height * inset, width * (1 - 2 * inset), height * (1 - 2 * inset));
  ctx.fill('evenodd');
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.strokeRect(
    x + width * inset,
    y + height * inset,
    width * (1 - 2 * inset),
    height * (1 - 2 * inset),
  );
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d5fa77';
  ctx.font = 'bold 47px sans-serif';
  ctx.fillText(
    photo.faces.length === 1
      ? count
        ? '얼굴이 다 나와요'
        : '얼굴이 잘려요'
      : photo.faces.length
        ? count === photo.faces.length
          ? count + '명 모두 나와요'
          : count
            ? photo.faces.length + '명 중 ' + count + '명만 나와요'
            : photo.faces.length + '명 모두 잘려요'
        : '예상 촬영 범위',
    60,
    1014,
  );
  ctx.fillStyle = 'white';
  ctx.font = '30px sans-serif';
  ctx.fillText(
    '촬영 거리 ' +
      lengthText(photo.setup.distance + (back && possible ? step : 0)) +
      (step && !back ? '   ·   모두 담으려면 약 ' + lengthText(step) + ' 더 필요해요' : ''),
    60,
    1081,
  );
  ctx.fillStyle = '#bac9c0';
  ctx.font = '24px sans-serif';
  ctx.fillText('출처: GenRank.com   /   ' + week + ' 측정   /   촬영 범위는 예상치예요.', 60, 1150);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.93));
  if (!blob) throw new Error();
  const el = document.createElement('a');
  el.href = URL.createObjectURL(blob);
  el.download = 'uri-frame-' + cam.id + '.jpg';
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(el.href), 20000);
}
