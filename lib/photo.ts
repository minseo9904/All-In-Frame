import { defaults, normalizeFace, sampleFaces, type Face, type Scene } from './frame';
export type Shot = Scene & {
  key: string;
  originalMm?: number;
  src: string;
  thumb: string;
  name: string;
  width: number;
  height: number;
  found: boolean;
  metadata: boolean;
  manual: boolean;
  sample: boolean;
  scanning: boolean;
  error: boolean;
};
export const demoShot = (): Shot => ({
  key: 'sample',
  src: '/jeju.svg',
  thumb: '/jeju.svg',
  name: '바닷가에서',
  width: 900,
  height: 600,
  found: true,
  metadata: true,
  manual: false,
  sample: true,
  scanning: false,
  error: false,
  faces: sampleFaces,
  setup: defaults,
});
type Rect = { x: number; y: number; width: number; height: number };
type DetectorLib = {
  tf: { ready: () => Promise<void>; setBackend: (name: string) => Promise<boolean> };
  nets: { tinyFaceDetector: { loadFromUri: (path: string) => Promise<void> } };
  TinyFaceDetectorOptions: new (options: object) => object;
  detectAllFaces: (img: HTMLCanvasElement, options: object) => Promise<{ box: Rect }[]>;
};
type Libs = {
  exifr?: { parse: (file: File, settings: object) => Promise<{ FocalLengthIn35mmFormat?: number }> };
  faceapi?: DetectorLib;
  FaceDetector?: new (o: object) => {
    detect: (i: HTMLCanvasElement) => Promise<{ boundingBox: Rect }[]>;
  };
};
const libraries = () => window as unknown as Libs;
const scripts = new Map<string, Promise<void>>();
function loadScript(name: string) {
  if (scripts.has(name)) return scripts.get(name)!;
  const ready = new Promise<void>((ok, fail) => {
    const script = document.createElement('script');
    script.onload = () => ok();
    script.onerror = () => fail(new Error('load failed'));
    script.src = '/local/' + name + '.js';
    document.head.appendChild(script);
  });
  scripts.set(name, ready);
  return ready;
}
export async function metadata(file: File) {
  try {
    await loadScript('exifr');
    const props = await libraries().exifr?.parse(file, {
      pick: ['FocalLengthIn35mmFormat'],
      gps: false,
    });
    const f = Number(props?.FocalLengthIn35mmFormat);
    if (f >= 5 && f <= 2000) return Math.round(f);
  } catch {}
  return 0;
}
let model: Promise<DetectorLib> | undefined;
async function loadModel() {
  if (!model)
    model = (async () => {
      await loadScript('face-api');
      const lib = libraries().faceapi!;
      try {
        if (!(await lib.tf.setBackend('webgl'))) await lib.tf.setBackend('cpu');
      } catch {
        await lib.tf.setBackend('cpu');
      }
      await lib.tf.ready();
      await lib.nets.tinyFaceDetector.loadFromUri('/local');
      return lib;
    })().catch((e) => {
      model = undefined;
      throw e;
    });
  return model;
}
async function scan(canvas: HTMLCanvasElement): Promise<Face[]> {
  let boxes: Rect[] = [];
  const native = libraries().FaceDetector;
  if (native) {
    try {
      boxes = (await new native({ fastMode: false, maxDetectedFaces: 30 }).detect(canvas)).map(
        (e) => e.boundingBox,
      );
    } catch {}
  }
  if (!boxes.length) {
    const lib = await loadModel();
    const opts = new lib.TinyFaceDetectorOptions({ inputSize: 512, scoreThreshold: 0.34 });
    try {
      boxes = (await lib.detectAllFaces(canvas, opts)).map((d) => d.box);
    } catch {
      await lib.tf.setBackend('cpu');
      boxes = (await lib.detectAllFaces(canvas, opts)).map((d) => d.box);
    }
  }
  return boxes
    .filter((b) => Number.isFinite(b.x + b.y + b.width + b.height) && b.width > 1 && b.height > 1)
    .map((b) =>
      normalizeFace({
        x: b.x / canvas.width,
        y: b.y / canvas.height,
        w: b.width / canvas.width,
        h: b.height / canvas.height,
      }),
    )
    .sort((a, b) => a.x - b.x);
}
export async function decodePhoto(file: File, key: string) {
  if (file.size > 40 * 1024 * 1024) throw new Error('40MB 초과');
  if (
    !/^image\/(jpe?g|png|webp|avif|heic|heif|bmp)$/i.test(file.type) &&
    !/\.(jpe?g|png|webp|avif|heic|heif|bmp)$/i.test(file.name)
  )
    throw new Error('파일 형식');
  const original = URL.createObjectURL(file);
  const img = new Image();
  img.src = original;
  try {
    await img.decode();
  } finally {
    URL.revokeObjectURL(original);
  }
  const scale = Math.min(1, 1560 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#eee';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const small = document.createElement('canvas');
  small.width = 132;
  small.height = 96;
  const ratio = Math.max(132 / canvas.width, 96 / canvas.height);
  small
    .getContext('2d')!
    .drawImage(
      canvas,
      (132 - canvas.width * ratio) / 2,
      (96 - canvas.height * ratio) / 2,
      canvas.width * ratio,
      canvas.height * ratio,
    );
  const mm = await metadata(file);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.91));
  if (!blob) throw new Error('사진을 열 수 없어요');
  const record: Shot = {
    key,
    originalMm: mm || 24,
    src: URL.createObjectURL(blob),
    thumb: small.toDataURL('image/jpeg', 0.8),
    name: file.name,
    width: canvas.width,
    height: canvas.height,
    found: false,
    metadata: mm > 0,
    manual: false,
    sample: false,
    scanning: true,
    error: false,
    faces: [],
    setup: { ...defaults, mm: mm || 24 },
  };
  async function analyse() {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        scan(canvas),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('timeout')), 14000);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  return { record, analyse };
}
