'use client';
import { useEffect, useState, useRef, type ReactNode } from 'react';
import {
  Aperture,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  Footprints,
  Images,
  Info,
  Plus,
  RotateCcw,
  Ruler,
  ScanFace,
  ShieldCheck,
  X,
  ChartNoAxesColumn,
  Camera as CameraIcon,
  ImagePlus,
} from 'lucide-react';
import {
  cameras,
  example,
  source,
  question,
  byId,
  entitySlug,
  entityUrl,
  countByCamera,
  weeklyChange,
  type Data,
  type Camera,
} from '../lib/cameras';
import { evaluate, defaults, lengthText, clamp, type Setup } from '../lib/frame';
import { decodePhoto, demoShot, type Shot } from '../lib/photo';
import { Logo, BodyIcon } from './kit';
import Finder from './finder';
import { saveCard } from './print';
import { compareAlbum } from '../lib/pick';

type Pane = 'about' | 'report' | 'data' | 'full' | 'collection' | null;
function Popup({
  title,
  children,
  close,
  large = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  large?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={large ? 'pop big' : 'pop'}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="popContent">
        <div className="popHead apart">
          <h2>{title}</h2>
          <button aria-label="닫기" className="close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Field({
  label,
  num,
  min,
  max,
  unit,
  update,
}: {
  label: string;
  num: number;
  min: number;
  max: number;
  unit: string;
  update: (n: number) => void;
}) {
  const [val, setVal] = useState(String(num));
  useEffect(() => setVal(String(num)), [num]);
  const commit = () => {
    const n = Number(val);
    const change = val.trim() && Number.isFinite(n) ? clamp(Math.round(n * 100) / 100, min, max) : num;
    update(change);
    setVal(String(change));
  };
  return (
    <label className="num">
      <input
        aria-label={label}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="any"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
      />
      {unit}
    </label>
  );
}
function Range({
  min,
  max,
  n,
  onChange,
  name,
}: {
  min: number;
  max: number;
  n: number;
  name: string;
  onChange: (n: number) => void;
}) {
  return (
    <input
      className="range"
      aria-label={name}
      type="range"
      min={min}
      max={max}
      step={0.1}
      value={n}
      onChange={(e) => onChange(+e.target.value)}
      style={{ '--amount': ((n - min) * 100) / (max - min) + '%' } as React.CSSProperties}
    />
  );
}
function notice(data: Data) {
  return {
    sample: '공개 답변 예시',
    api: 'API 연결됨',
    error: '갱신 실패 · 예시 사용',
    empty: '일치하는 모델 없음 · 예시 사용',
    stale: '갱신 실패 · 이전 기록 사용',
  }[data.status];
}
const initialId = 'gr-iiix';
import { usePicks, SavedPicks } from './saved';
/** 서버와 브라우저에서 같은 글자가 나오도록 한국 시간을 직접 계산해요. */
function clock(iso: string) {
  const d = new Date(Date.parse(iso) + 9 * 3600000);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`;
}
type Demo = 'slow' | 'empty' | 'error';
function stateMessage(data: Data, loading: boolean, slow: boolean) {
  const week = data.week.replaceAll('-', '.');
  if (loading && slow) return `GenRank 응답이 늦어요. ${week} 기록을 먼저 보여 드리고 있어요.`;
  if (data.status === 'error')
    return `GenRank에서 새 답을 받지 못했어요. 아래는 ${week} 예시예요.`;
  if (data.status === 'empty')
    return `이번 답에서 사양을 확인한 카메라를 찾지 못했어요. 아래는 ${week} 예시예요.`;
  if (data.status === 'stale') return `새 답을 받지 못해 이전에 받은 ${week} 기록을 보여 드려요.`;
  if (!loading && data.status === 'sample')
    return `GenRank API가 연결되지 않아 ${week} 예시를 보여 드려요.`;
  return '';
}
function GenRankLink({ data, camera, short }: { data: Data; camera: Camera; short?: boolean }) {
  const slug = entitySlug(data, camera.id);
  return (
    <a href={slug ? entityUrl(slug) : source} target="_blank" rel="noreferrer">
      {short ? '' : 'GenRank '}
      {slug ? '제품 페이지' : '추천 원문'}
    </a>
  );
}
export default function Studio({ initial }: { initial?: Data }) {
  const [data, setData] = useState(initial ?? example),
    [loading, setLoading] = useState(initial?.status !== 'api');
  const [attempt, setAttempt] = useState(0),
    [slow, setSlow] = useState(false),
    [demo, setDemo] = useState<Demo | null>(null);
  const [rowIndex, setRowIndex] = useState(0),
    [chosen, choose] = useState(initialId);
  const [shots, setShots] = useState<Shot[]>(() => [demoShot()]);
  const [photoKey, setPhotoKey] = useState('sample'),
    [back, setBack] = useState(false),
    [edit, setEdit] = useState(false);
  const [pane, setPane] = useState<Pane>(null),
    [progress, setProgress] = useState(''),
    [toast, setToast] = useState(''),
    [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const picks = usePicks();
  const [openSettings, setOpenSettings] = useState(false),
    [allRows, setAllRows] = useState(false);
  const urls = useRef(new Set<string>()),
    fileInput = useRef<HTMLInputElement>(null),
    sequence = useRef(0);
  const [hasMore, setHasMore] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const hasReal = useRef(Boolean(initial?.fetchedAt));
  const row = data.rows[rowIndex] || data.rows[0];
  const supported = row.ids.map(byId);
  const showAll = hasMore || row.ids.indexOf(chosen) > 3;
  const visible = supported.slice(0, showAll ? supported.length : 4);
  const camera = supported.find((c) => c.id === chosen) || supported[0];
  const photo = shots.find((s) => s.key === photoKey) || shots[0];
  const custom = shots.filter((s) => !s.sample);
  const cfg = photo.setup;
  const result = evaluate(photo, camera.mm, back);
  const people = photo.faces.length;
  const usable = custom.length ? custom : [shots[0]];
  const analysed = usable.filter((s) => s.faces.length && !s.scanning);
  const quality = (c: Camera) => analysed.filter((s) => evaluate(s, c.mm).all).length;
  const comparison = compareAlbum(data.rows, photo.sample ? [photo] : analysed);
  const best = comparison[0];
  const votes = data.rows.filter((r) => r.name !== '직접 선택').length;
  const fitCount = comparison.filter((candidate) => candidate.matches === candidate.photos).length;
  const isAlbum = !photo.sample && analysed.length > 1;
  const available = supported.filter((c) => evaluate(photo, c.mm).possible);
  function setDataRow(n: number, current = data, selected?: string) {
    const list = current.rows[n].ids;
    setRowIndex(n);
    choose(selected && list.includes(selected) ? selected : list[0]);
    setBack(false);
    setHasMore(false);
  }
  useEffect(() => {
    const ac = new AbortController();
    fetch('/api/recommendations', { signal: ac.signal })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const fresh = (await res.json()) as Data;
        if (!fresh?.rows?.length) throw Error();
        // 실제 데이터를 이미 보여 주고 있으면 예시로 바꾸지 않아요.
        if (hasReal.current && !fresh.fetchedAt) throw Error();
        if (fresh.fetchedAt) hasReal.current = true;
        const target = new URLSearchParams(location.search).get('camera');
        const group = target ? fresh.rows.findIndex((r) => r.ids.includes(target)) : -1;
        if (!ac.signal.aborted) {
          setData(fresh);
          if (group !== -1 && target) setDataRow(group, fresh, target);
          else if (target && cameras.some((c) => c.id === target)) {
            setData({
              ...fresh,
              rows: [...fresh.rows, { name: '직접 선택', ids: [target], total: 1 }],
            });
            setRowIndex(fresh.rows.length);
            choose(target);
          } else if (fresh.status === 'api' || fresh.status === 'stale')
            setDataRow(0, fresh, initialId);
        }
      })
      .catch(() => {
        // 서버가 이미 실제 데이터를 그렸다면 지우지 않고 '이전 기록'으로 알려요.
        if (!ac.signal.aborted)
          setData((current) =>
            current.status === 'api' || current.status === 'stale'
              ? { ...current, status: 'stale' }
              : { ...example, status: 'error' },
          );
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });
    return () => ac.abort();
  }, [attempt]);
  useEffect(() => {
    const value = new URLSearchParams(location.search).get('demo');
    if (value === 'slow' || value === 'empty' || value === 'error') setDemo(value);
  }, []);
  useEffect(() => {
    setSlow(false);
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), 2500);
    return () => clearTimeout(timer);
  }, [loading, attempt]);
  useEffect(() => {
    const all = urls.current;
    return () => {
      sequence.current++;
      all.forEach((s) => URL.revokeObjectURL(s));
      all.clear();
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const i = setTimeout(() => setToast(''), 5000);
    return () => clearTimeout(i);
  }, [toast]);
  function resetView() {
    setBack(false);
    setEdit(false);
  }
  function selectShot(k: string) {
    if (!k) return;
    resetView();
    setPhotoKey(k);
  }
  function patch(key: string, change: Partial<Shot>) {
    setShots((old) => old.map((p) => (p.key === key ? { ...p, ...change } : p)));
  }
  function adjust(setup: Partial<Setup>) {
    setBack(false);
    patch(photo.key, {
      setup: { ...cfg, ...setup },
      manual: typeof setup.mm === 'number' ? true : photo.manual,
    });
  }
  function removeAll() {
    sequence.current++;
    setProgress('');
    selectShot('sample');
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current.clear();
    setShots([demoShot()]);
    setPane(null);
  }
  function dropOne(key: string) {
    const target = shots.find((p) => p.key === key);
    if (!target || target.sample) return;
    urls.current.delete(target.src);
    URL.revokeObjectURL(target.src);
    setShots((list) => list.filter((p) => p.key !== key));
    if (key === photo.key) selectShot(custom.find((p) => p.key !== key)?.key || 'sample');
    if (custom.length === 1) setPane(null);
  }
  function pick() {
    if (custom.length >= 30) {
      setPane('collection');
      return;
    }
    fileInput.current?.click();
  }
  async function addFiles(list: FileList | null) {
    if (!list?.length || progress || edit) return;
    const files = Array.from(list).slice(0, 30 - custom.length);
    if (!files.length) {
      setToast('사진은 한 번에 최대 30장까지 비교해요.');
      setPane('collection');
      return;
    }
    const batch = ++sequence.current;
    let okay = 0,
      skipped = 0;
    const overflow = list.length - files.length;
    setPane(null);
    resetView();
    for (const [idx, file] of files.entries()) {
      if (sequence.current !== batch) return;
      setProgress('사진 분석 중 ' + (idx + 1) + ' / ' + files.length);
      const key = batch + '-' + idx;
      try {
        const { record, analyse } = await decodePhoto(file, key);
        if (sequence.current !== batch) {
          URL.revokeObjectURL(record.src);
          return;
        }
        urls.current.add(record.src);
        setShots((prev) => [...prev, record]);
        if (!okay) selectShot(key);
        okay++;
        await new Promise((r) => setTimeout(r, 25));
        try {
          const faces = await analyse();
          if (sequence.current !== batch) return;
          patch(key, { faces, scanning: false, found: !!faces.length });
        } catch {
          if (sequence.current !== batch) return;
          patch(key, { error: true, scanning: false });
        }
      } catch {
        skipped++;
      }
    }
    if (sequence.current !== batch) return;
    setProgress('');
    if (skipped || overflow)
      setToast(
        [
          skipped
            ? skipped + '장을 열지 못했어요. 40MB 이하 JPG, PNG 또는 WebP로 다시 시도해 주세요.'
            : '',
          overflow ? '최대 30장까지 선택할 수 있어요.' : '',
        ]
          .filter(Boolean)
          .join(' '),
      );
    else if (okay > 1) setToast(okay + '장을 분석했어요. 비교 결과에서 한 번에 확인해 보세요.');
  }
  const setCamera = (c: Camera) => {
    choose(c.id);
    resetView();
  };
  const jump = () => {
    setPane(null);
    top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  function preview(c: Camera, n = rowIndex) {
    setDataRow(n, data, c.id);
    jump();
  }
  const summary = photo.scanning
    ? '얼굴을 찾고 있어요'
    : !people
      ? '얼굴을 표시해 주세요'
      : people === 1
        ? result.all
          ? '얼굴이 다 나와요'
          : '얼굴이 잘려요'
        : result.all
          ? '모두 나와요'
          : result.count === 0
            ? '모두 잘려요'
            : result.count + '명만 나와요';
  const advice = photo.scanning
    ? '사진은 이 기기에서만 분석해요.'
    : !people
      ? (photo.error ? '자동 인식이 어려워요. ' : '') + '얼굴 편집에서 사진 속 얼굴을 눌러 주세요.'
      : back
        ? '촬영 거리를 ' +
          lengthText(cfg.distance) +
          '에서 ' +
          lengthText(cfg.distance + result.back) +
          '로 바꿔 본 모습이에요.'
        : result.all
          ? result.scale > 1.001
            ? '원본보다 넓게 찍혀요. 사진 밖 풍경은 표시할 수 없어요.'
            : '지금 자리에서 ' +
              people +
              (people === 1
                ? '명의 얼굴이 프레임 안에 들어와요.'
                : '명의 얼굴이 모두 프레임 안에 들어와요.')
          : !result.possible
            ? '뒤로 갈 공간이 약 ' +
              lengthText(result.step - cfg.room) +
              ' 부족해요. 더 넓게 찍히는 카메라를 확인해 보세요.'
            : '약 ' +
              lengthText(result.step) +
              ' 더 물러나면 ' +
              (people === 1 ? '얼굴이 온전히 보여요.' : people + '명 모두 사진에 담겨요.');
  const cta = photo.scanning
    ? '분석 중…'
    : !people
      ? '얼굴 직접 표시하기'
      : back
        ? '원래 자리로 돌아가기'
        : result.all
          ? '다른 카메라와 비교'
          : !result.possible
            ? available.length
              ? '여기서 가능한 ' + available.length + '대 보기'
              : '더 넓은 화각 찾기'
            : lengthText(result.step) + ' 뒤에서 보기';
  function mainAction() {
    if (!people) {
      setEdit(true);
      jump();
      return;
    }
    if (!back && (result.all || !result.possible)) {
      setPane('report');
      return;
    }
    setBack(!back);
    const picture = top.current?.querySelector('.photoShell');
    if (picture && picture.getBoundingClientRect().top < 0)
      picture.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function save() {
    setSaving(true);
    try {
      await saveCard(photo, camera, back, data.week);
    } catch {
      setToast('저장에 실패했어요. 브라우저의 다운로드 설정을 확인해 주세요.');
    } finally {
      setSaving(false);
    }
  }
  const locator = <>출처: GenRank.com</>;
  const notify = demo
    ? stateMessage({ ...data, status: demo === 'slow' ? data.status : demo }, demo === 'slow', true)
    : stateMessage(data, loading, slow);
  const change = weeklyChange(data);
  const focal = data.focal;
  const focalLine = !focal
    ? ''
    : focal.models.length === focal.total
      ? `AI 답 ${focal.total}개 모두 화각을 말했어요.`
      : focal.models.length
        ? `AI 답 ${focal.total}개 중 ${focal.models.length}개만 화각을 말했어요.`
        : `AI 답 ${focal.total}개 모두 화각은 말하지 않았어요.`;
  const ranking = Array.from(countByCamera(data.rows), ([id, count]) => ({
    camera: byId(id),
    count,
    shot: evaluate(photo, byId(id).mm),
  })).sort((a, b) => a.shot.step - b.shot.step || b.count - a.count);
  async function share() {
    const plan = evaluate(photo, camera.mm);
    const where = plan.all
      ? '지금 자리에서 촬영'
      : plan.possible
        ? lengthText(plan.step) + ' 더 뒤에서 촬영'
        : '뒤 공간이 부족해요';
    const text = `[촬영 메모] ${camera.make} ${camera.label} (${camera.mm}mm) · ${people}명 · ${where}`;
    const url = location.origin + '/?camera=' + camera.id;
    try {
      if (navigator.share) await navigator.share({ title: '우리 다 나와?', text, url });
      else {
        await navigator.clipboard.writeText(text + '\n' + url);
        setToast('촬영 메모를 복사했어요.');
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setToast('메모를 보내지 못했어요.');
    }
  }
  function showPick(id: string) {
    const found = data.rows.findIndex((r) => r.ids.includes(id));
    if (found !== -1) preview(byId(id), found);
    else {
      setData({ ...data, rows: [...data.rows, { name: '직접 선택', ids: [id], total: 1 }] });
      setRowIndex(data.rows.length);
      choose(id);
      jump();
    }
  }
  // 가장 많이 추천됐는데 이 자리에서는 다 못 담는 카메라
  const missed = ranking.filter((r) => !r.shot.all).sort((a, b) => b.count - a.count)[0];
  function viewPick() {
    if (!best) return;
    if (!photo.sample && analysed.length) {
      const target =
        analysed.find((p) => evaluate(p, best.camera.mm).all && !evaluate(p, camera.mm).all) ||
        analysed.find((p) => evaluate(p, best.camera.mm).all);
      if (target) selectShot(target.key);
    }
    preview(best.camera, best.indices.includes(rowIndex) ? rowIndex : best.indices[0]);
  }
  return (
    <div
      className="app"
      onDragOver={(e) => {
        e.preventDefault();
        if (!progress && !edit) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.relatedTarget) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        addFiles(e.dataTransfer.files);
      }}
    >
      <header className="mast">
        <div className="wrap apart">
          <Logo />
          <nav aria-label="시뮬레이터 메뉴">
            <button
              className="quiet helpButton"
              aria-label="사용 방법"
              onClick={() => setPane('about')}
            >
              <CircleHelp /> <span>사용 방법</span>
            </button>
            <button className="quiet compareLink" disabled={edit} onClick={() => setPane('report')}>
              <ChartNoAxesColumn />
              비교 결과
            </button>
            <button className="import" disabled={!!progress || edit} onClick={pick}>
              <ImagePlus />
              {progress || '내 사진 불러오기'}
            </button>
          </nav>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif"
            multiple
            hidden
            ref={fileInput}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>
      </header>
      <main className="wrap" ref={top}>
        <h1 className="caption">여행 카메라를 고르기 전에 내 단체사진으로 비교해 보세요.</h1>
        {custom.length > 0 && (
          <div className="album">
            <div className="rail">
              {shots.map((s, i) => (
                <button
                  key={s.key}
                  aria-pressed={s.key === photo.key}
                  className="thumb"
                  disabled={edit}
                  onClick={() => selectShot(s.key)}
                  aria-label={s.name}
                >
                  <img src={s.thumb} alt="" />
                  <span>{s.sample ? '예시' : i}</span>
                </button>
              ))}
              {custom.length < 30 && (
                <button
                  className="addSmall"
                  aria-label="사진 추가"
                  disabled={!!progress || edit}
                  onClick={pick}
                >
                  <Plus />
                </button>
              )}
            </div>
            <button className="manage" disabled={edit} onClick={() => setPane('collection')}>
              <Images />
              사진 관리 {custom.length}
            </button>
          </div>
        )}
        {notify && (
          <div className="stateNotice" role="status">
            <p>
              {notify}
              {demo && <small>안내 문구 확인용 화면이에요. 아래 데이터는 바뀌지 않아요.</small>}
            </p>
            <button
              onClick={() => {
                setDemo(null);
                setLoading(true);
                setAttempt((n) => n + 1);
              }}
            >
              다시 불러오기
            </button>
          </div>
        )}
        {people > 0 && (
          <p className="headFact">
            <a href="#sourceTitle">
              {missed
                ? `AI ${votes}곳 중 ${missed.count}곳이 추천한 ${missed.camera.label}, 이 사진에선 ${
                    missed.shot.count
                      ? `${people}명 중 ${missed.shot.count}명만 담겨요.`
                      : '온전히 담기는 얼굴이 없어요.'
                  }`
                : `AI가 추천한 ${ranking.length}대 모두 이 자리에서 ${people}명을 담아요.`}
            </a>{' '}
            <span>
              <a href={source} target="_blank" rel="noreferrer">
                GenRank
              </a>{' '}
              · {data.week} {data.fetchedAt ? '측정' : '예시'}
            </span>
          </p>
        )}
        <SavedPicks picks={picks} data={data} scene={photo} onShow={showPick} />
        <div className="studio">
          <section className="viewer" aria-label="화각 미리보기">
            <Finder
              key={photo.key + (edit ? 'edit' : 'view')}
              photo={photo}
              back={back}
              camera={camera}
              edit={edit}
              setEdit={setEdit}
              onSave={(faces) => {
                patch(photo.key, { faces });
                setBack(false);
              }}
              onExpand={() => setPane('full')}
            />
            {!edit && (
              <div className="cameraBlock">
                <div className="apart camBar">
                  <h2>AI 추천 카메라</h2>
                  <label className="dropdown">
                    <select
                      aria-label="추천한 AI"
                      value={rowIndex}
                      onChange={(e) => setDataRow(+e.target.value)}
                    >
                      {data.rows.map((r, i) => (
                        <option value={i} key={r.name + i}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </label>
                </div>
                <div className="choices">
                  {visible.map((c) => (
                    <button
                      aria-pressed={c.id === camera.id}
                      key={c.id}
                      className="cameraPick"
                      onClick={() => setCamera(c)}
                    >
                      {c.id === camera.id && (
                        <span className="checked">
                          <Check strokeWidth={3} size={13} />
                        </span>
                      )}
                      <BodyIcon camera={c} />
                      <b>{c.label}</b>
                      <span>{c.mm} mm</span>
                    </button>
                  ))}
                </div>
                <p className="pickLink">
                  <span>
                    {camera.make} {camera.label} · <GenRankLink data={data} camera={camera} />
                  </span>
                  <button aria-pressed={picks.has(camera.id)} onClick={() => picks.toggle(camera.id, data)}>
                    {picks.has(camera.id) ? '후보에 담음' : '후보 담기'}
                  </button>
                </p>
                <div className="apart sourceRow">
                  <div>
                    <a target="_blank" href={source} rel="noreferrer">
                      {locator}
                    </a>
                    <span>
                      {' '}
                      · {data.week.replaceAll('-', '.')}{' '}
                      {loading
                        ? '확인 중'
                        : data.status === 'api'
                          ? '측정'
                          : data.status === 'stale'
                            ? '이전 기록'
                            : '예시'}
                    </span>
                  </div>
                  {supported.length > 4 && (
                    <button
                      className="more"
                      onClick={() => {
                        if (showAll && row.ids.indexOf(chosen) > 3) setCamera(supported[0]);
                        setHasMore(!showAll);
                      }}
                    >
                      {showAll ? '접기' : '전체 ' + supported.length + '대 보기'}{' '}
                      <ChevronDown className={showAll ? 'rotated' : ''} size={15} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
          <aside aria-label="촬영 조건 설정">
            <section className="outcome">
              <div className="apart">
                <span className="statusLabel">
                  <ScanFace size={20} />
                  촬영 결과
                </span>
                <button
                  aria-label="결과 사진 저장"
                  title="결과 사진 저장"
                  className="download"
                  disabled={saving || photo.scanning || edit}
                  onClick={save}
                >
                  <Download size={19} />
                </button>
              </div>
              <div aria-live="polite">
                <h2>
                  {people > 1 && (
                    <>
                      {people}명 {result.all || !result.count ? '' : '중 '}
                    </>
                  )}
                  <em>{summary}</em>
                </h2>
                <p>{advice}</p>
              </div>
              <button className="mainCTA" disabled={edit || photo.scanning} onClick={mainAction}>
                {!people ? (
                  <ScanFace />
                ) : !back && (result.all || !result.possible) ? (
                  <ChartNoAxesColumn />
                ) : (
                  <Footprints />
                )}
                {cta}
              </button>
              {people > 0 && (
                <button className="memo" disabled={edit || photo.scanning} onClick={share}>
                  촬영 메모 보내기
                </button>
              )}
            </section>
            <section className={openSettings ? 'settings open' : 'settings'}>
              <button
                className="settingsToggle"
                aria-expanded={openSettings}
                onClick={() => setOpenSettings(!openSettings)}
              >
                <span>
                  조건 바꾸기 · 거리 {lengthText(cfg.distance)} · 원본 {cfg.mm} mm
                </span>
                <ChevronDown className={openSettings ? 'rotated' : ''} size={16} />
              </button>
              <div className="apart">
                <h2>촬영 조건</h2>
                <button
                  className="reset"
                  disabled={edit}
                  onClick={() => {
                    patch(photo.key, {
                      setup: { ...defaults, mm: photo.originalMm ?? 24 },
                      manual: false,
                    });
                    setBack(false);
                  }}
                >
                  <RotateCcw size={15} />
                  초기화
                </button>
              </div>
              <div className="control">
                <div className="apart">
                  <label className="label">
                    <Ruler />
                    원래 촬영 거리
                  </label>
                  <Field
                    label="원래 촬영 거리(m)"
                    num={cfg.distance}
                    unit="m"
                    min={0.5}
                    max={10}
                    update={(distance) => adjust({ distance })}
                  />
                </div>
                <Range
                  name="원래 촬영 거리"
                  n={cfg.distance}
                  min={0.5}
                  max={10}
                  onChange={(distance) => adjust({ distance })}
                />
                <div className="apart ticks">
                  <span>0.5 m</span>
                  <span>10 m</span>
                </div>
              </div>
              <div className="control">
                <div className="apart">
                  <label className="label">
                    <Aperture />
                    원본 사진 초점거리
                  </label>
                  <Field
                    label="원본 사진 환산 초점거리(mm)"
                    min={5}
                    max={2000}
                    num={cfg.mm}
                    unit="mm"
                    update={(mm) => adjust({ mm })}
                  />
                </div>
                <p className="fine">
                  {photo.manual
                    ? '직접 입력한 35mm 환산값'
                    : photo.sample
                      ? '35mm 환산 기준 · 예시 사진'
                      : photo.metadata
                        ? '사진 정보에서 읽은 35mm 환산값'
                        : '촬영 정보가 없어 24 mm로 가정했어요.'}
                </p>
              </div>
              <div className="boundary">
                <div className="apart">
                  <label htmlFor="wall" className="label">
                    <span className="bricks">
                      <i />
                      <i />
                      <i />
                    </span>
                    뒤에 벽이 있어요
                  </label>
                  <input
                    type="checkbox"
                    role="switch"
                    id="wall"
                    checked={cfg.wall}
                    onChange={(e) => adjust({ wall: e.target.checked })}
                  />
                </div>
                {cfg.wall && (
                  <div className="room">
                    <div className="apart">
                      <span>물러날 수 있는 거리</span>
                      <b>{lengthText(cfg.room)}</b>
                    </div>
                    <Range
                      name="물러날 수 있는 거리"
                      min={0}
                      max={3}
                      n={cfg.room}
                      onChange={(room) => adjust({ room })}
                    />
                  </div>
                )}
              </div>
            </section>
            <button className="reportButton" onClick={() => setPane('report')} disabled={edit}>
              <ChartNoAxesColumn />
              {custom.length > 1 ? '내 사진 ' + custom.length + '장 비교' : '카메라별 결과 비교'}
            </button>
          </aside>
        </div>
        <section className="discovery" id="record">
          <div className="apart trace">
            <span className="label">
              <CameraIcon />
              GenRank 추천 기록
            </span>
            <button className="more" onClick={() => setPane('data')}>
              <Info size={16} />
              데이터 보기
            </button>
          </div>
          {best && best.matches > 0 && people > 0 ? (
            <div className="bestPick">
              <div>
                <h2>
                  {isAlbum
                    ? best.camera.label +
                      '로 찍으면 ' +
                      (best.matches === best.photos
                        ? best.photos + '장 모두 얼굴이 잘리지 않아요.'
                        : best.photos + '장 중 ' + best.matches + '장에 모든 얼굴이 나와요.')
                    : result.step > 0 && !back
                      ? best.camera.label +
                        '로 바꾸면 ' +
                        lengthText(result.step) +
                        ' 물러날 필요가 없어요.'
                      : '추천 카메라 ' +
                        comparison.length +
                        '대 중 ' +
                        fitCount +
                        '대는 이 자리에서 전부 담겨요.'}
                </h2>
                <p>
                  {votes}개 AI 답변 중 {best.indices.length}개에 {best.camera.make} {best.camera.label}{' '}
                  모델이 등장해요.{' '}
                  {isAlbum
                    ? '원래 자리에서 모두 나온 장수를 비교했어요. 동점일 때는 더 자주 추천된 모델을 골랐어요.'
                    : '모두 담기는 모델 중 가장 자주 추천된 카메라예요.'}{' '}
                  <GenRankLink data={data} camera={best.camera} />
                </p>
              </div>
              {camera.id !== best.camera.id && (
                <button disabled={edit} onClick={viewPick}>
                  {best.camera.label}로 보기
                </button>
              )}
            </div>
          ) : (
            <>
              <h2>
                {people
                  ? '현재 자리에서는 모든 얼굴을 담기 어려워요.'
                  : '내 사진에 맞는 카메라를 찾으려면 얼굴을 표시해 주세요.'}
              </h2>
              <p>
                {people
                  ? '카메라별 비교에서 필요한 거리를 살펴보세요.'
                  : 'AI 추천과 사진 속 얼굴 위치를 함께 비교해요.'}
              </p>
            </>
          )}
          <div className="fine">
            <a href={source} rel="noreferrer" target="_blank">
              {locator}
            </a>{' '}
            · {data.week} 측정 · {loading ? '업데이트 확인 중' : notice(data)}
            {data.fetchedAt && ` · ${clock(data.fetchedAt)}에 받음`}
          </div>
          {change && (
            <div className="change">
              <h3>지난주({change.week})와 비교</h3>
              {!change.added.length && !change.removed.length && (
                <p>추천된 카메라 목록이 같아요.</p>
              )}
              {(
                [
                  ['새로 들어온 카메라', change.added, data],
                  ['빠진 카메라', change.removed, { ...data, rows: data.previous!.rows }],
                ] as const
              ).map(
                ([title, ids, from]) =>
                  ids.length > 0 && (
                    <p key={title}>
                      <b>{title}</b>
                      {ids.map((id) => {
                        const slug = entitySlug(from, id);
                        return (
                          <a
                            key={id}
                            href={slug ? entityUrl(slug) : source}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {byId(id).label}
                          </a>
                        );
                      })}
                    </p>
                  ),
              )}
            </div>
          )}
          {focal && (
            <div className="change">
              <h3>{focalLine}</h3>
              <p>
                {focal.models.length > 0 && <>화각을 말한 AI: {focal.models.join(', ')}. </>}
                답에 ‘화각’, ‘초점거리’, ‘광각’, ‘환산’, mm 범위 같은 말이 있는지 센 결과예요.{' '}
                <a href={source} target="_blank" rel="noreferrer">
                  GenRank에서 원문 보기
                </a>
              </p>
            </div>
          )}
        </section>
        {people > 0 && (
          <section className="sourceTable" aria-labelledby="sourceTitle">
            <h2 id="sourceTitle">AI가 추천한 카메라 {ranking.length}대, 이 사진에서는</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">카메라</th>
                  <th scope="col">사진에</th>
                  <th scope="col">추천한 AI</th>
                  <th scope="col">GenRank</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map(({ camera: c, count, shot }, i) => (
                  <tr key={c.id} className={!allRows && i >= 5 ? 'extra' : undefined}>
                    <th scope="row">
                      <button onClick={() => preview(c, data.rows.findIndex((r) => r.ids.includes(c.id)))}>
                        {c.label}
                      </button>
                      <small>{c.mm} mm</small>
                    </th>
                    <td>
                      {shot.all
                        ? `${people}명 모두`
                        : `${people}명 중 ${shot.count}명`}
                      {!shot.all && <small>{lengthText(shot.step)} 뒤로</small>}
                    </td>
                    <td>
                      {votes}곳 중 {count}곳
                      {change && count !== (change.before.get(c.id) ?? 0) && (
                        <small>
                          {!change.before.has(c.id)
                            ? '새로 들어옴'
                            : `지난주 ${change.before.get(c.id)}곳`}
                        </small>
                      )}
                    </td>
                    <td>
                      <GenRankLink data={data} camera={c} short />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {ranking.length > 5 && (
              <button className="rowsToggle" aria-expanded={allRows} onClick={() => setAllRows(!allRows)}>
                {allRows ? '5대만 보기' : `전체 ${ranking.length}대 보기`}
              </button>
            )}
            <p className="fine">
              <a href={source} target="_blank" rel="noreferrer">
                {locator}
              </a>{' '}
              · “{question}” · {data.week} 측정
              {!data.fetchedAt && ' · 저장해 둔 예시'}
              {data.fetchedAt && ` · ${clock(data.fetchedAt)}에 받음`}
            </p>
          </section>
        )}
        <footer>
          <span>
            <ShieldCheck size={16} />
            개인 사진은 이 기기에서만 분석해요.
          </span>
          <a href="/guide" target="_blank" rel="noreferrer">
            계산 방법과 자료 출처
          </a>
        </footer>
      </main>
      {dragging && (
        <div className="drag">
          <ImagePlus size={42} />
          여기에 사진을 놓아 주세요
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
          <button aria-label="알림 닫기" onClick={() => setToast('')}>
            <X size={17} />
          </button>
        </div>
      )}
      {pane === 'full' && (
        <Popup
          title={camera.make + ' ' + camera.label + ' · ' + camera.mm + ' mm'}
          large
          close={() => setPane(null)}
        >
          <Finder
            full
            photo={photo}
            back={back}
            camera={camera}
            edit={false}
            setEdit={() => {}}
            onSave={() => {}}
            onExpand={() => setPane(null)}
          />
        </Popup>
      )}
      {pane === 'about' && (
        <Popup title="우리 다 나와? 사용 방법" close={() => setPane(null)}>
          <div className="prose">
            <h3>
              <CameraIcon />
              카메라를 바꿔 보세요
            </h3>
            <p>
              밝은 사각형이 사진에 담기는 범위예요. 초록색 표시는 얼굴이 모두 들어오고, 주황색 표시는
              얼굴 일부가 잘린다는 뜻이에요.
            </p>
            <h3>
              <Images />내 사진으로 확인해 보세요
            </h3>
            <p>
              최대 30장을 선택할 수 있어요. 얼굴을 자동으로 찾은 다음, 놓치거나 잘못 찾은 곳은 ‘얼굴
              편집’으로 수정해 주세요. 촬영 거리는 직접 맞추고, 촬영 정보가 없는 사진은 원본 초점거리도
              입력해 주세요.
            </p>
            <h3>
              <Footprints />
              물러날 공간을 정하세요
            </h3>
            <p>
              ‘뒤에서 보기’로 필요한 거리만큼 이동한 구도를 볼 수 있어요. 벽이 가깝다면 스위치를 켜고
              여유 공간을 지정해 보세요. 실제로 이동하기 전에는 주변을 확인하세요.
            </p>
            <h3>
              <ShieldCheck />
              개인 사진은 브라우저에만 남아요
            </h3>
            <p>
              새로고침하면 선택한 사진과 얼굴 표시가 지워져요. 저장 버튼을 누르면 얼굴이 포함된 비교
              사진이 기기에 다운로드돼요.
            </p>
            <a href="/guide" target="_blank" rel="noreferrer">
              촬영 범위 계산의 가정과 한계
            </a>
          </div>
          <button className="bottomBtn" onClick={() => setPane(null)}>
            확인했어요
          </button>
        </Popup>
      )}
      {pane === 'collection' && (
        <Popup title={'내 사진 ' + custom.length + '장'} close={() => setPane(null)}>
          <p className="muted">사진을 선택해 촬영 조건과 얼굴 위치를 개별로 조절하세요.</p>
          {custom.map((p) => (
            <div key={p.key} className="shotItem">
              <button
                onClick={() => {
                  selectShot(p.key);
                  jump();
                }}
              >
                <img alt="" src={p.thumb} />
                <span>
                  {p.name}
                  <small>
                    {p.scanning
                      ? '분석 중'
                      : p.faces.length
                        ? p.faces.length + '명 표시됨'
                        : '얼굴 확인 필요'}{' '}
                    · {p.setup.mm} mm
                  </small>
                </span>
              </button>
              <button className="close" aria-label={p.name + ' 삭제'} onClick={() => dropOne(p.key)}>
                <X />
              </button>
            </div>
          ))}
          <button className="bottomBtn" onClick={removeAll}>
            선택한 사진 모두 지우고 예시로 돌아가기
          </button>
        </Popup>
      )}
      {pane === 'report' && (
        <Popup title="카메라별 비교 결과" close={() => setPane(null)}>
          <p className="muted">
            {photo.sample ? '예시 사진' : photo.name} · {lengthText(cfg.distance)} 거리
            {cfg.wall ? ' · 뒤쪽 여유 ' + lengthText(cfg.room) : ''}
          </p>
          <p className="reportIntro">
            {people
              ? cfg.wall
                ? available.length
                  ? '이 공간에서 모두 담을 수 있는 카메라는 ' + available.length + '대예요.'
                  : '현재 목록에서 모두 담을 수 있는 카메라가 없어요.'
                : result.maximum + ' mm 이하로 찍으면 모두 담겨요.'
              : '얼굴을 표시한 뒤 결과를 확인해 주세요.'}
          </p>
          {people > 0 && (
            <>
              <div className="reportColumns reportTitle">
                <span>카메라</span>
                <span>원래 자리</span>
                <span>더 필요한 거리</span>
              </div>
              {[...supported]
                .sort((a, b) => evaluate(photo, a.mm).step - evaluate(photo, b.mm).step)
                .map((c) => {
                  const s = evaluate(photo, c.mm);
                  return (
                    <button
                      key={c.id}
                      className={
                        'reportColumns reportLine' + (camera.id === c.id ? ' selectedRow' : '')
                      }
                      onClick={() => preview(c)}
                    >
                      <span>
                        <b>{c.label}</b>
                        <small>{c.mm} mm</small>
                      </span>
                      <span>
                        {s.count} / {people}명
                      </span>
                      <span className={s.all ? 'yes' : s.possible ? '' : 'no'}>
                        {s.all ? '그대로 촬영' : lengthText(s.step)}
                        {!s.possible && <small>공간 부족</small>}
                      </span>
                    </button>
                  );
                })}
              {!available.length && (
                <p className="note">
                  다른 AI 답변에서 찾아보거나 친구들이 중앙으로 모이면 더 많은 카메라로 찍을 수 있어요.
                </p>
              )}
            </>
          )}
          {custom.length > 1 && (
            <>
              <h3 className="sectionTitle">사진첩에서 모두 나오는 장수</h3>
              <p className="muted">
                얼굴이 표시된 {analysed.length}장 기준 · 미표시 및 분석 중인{' '}
                {custom.length - analysed.length}장 제외
              </p>
              {analysed.length > 0 &&
                [...supported]
                  .sort((a, b) => quality(b) - quality(a))
                  .map((c) => (
                    <button
                      key={c.id}
                      className="albumResult"
                      onClick={() => {
                        const missed = analysed.find((p) => !evaluate(p, c.mm).all);
                        selectShot((missed || analysed[0]).key);
                        preview(c);
                      }}
                    >
                      <span>{c.label}</span>
                      <progress value={quality(c)} max={analysed.length} />
                      <span>
                        {quality(c)} / {analysed.length}장
                      </span>
                    </button>
                  ))}
              <p className="fine">모델을 누르면 얼굴이 잘린 첫 사진을 확인할 수 있어요.</p>
            </>
          )}
          <h3 className="sectionTitle">다른 AI가 추천한 카메라</h3>
          <div className="providers">
            {data.rows.map((r, i) => (
              <button key={r.name + i} aria-pressed={rowIndex === i} onClick={() => setDataRow(i)}>
                {r.name}
              </button>
            ))}
          </div>
          <p className="sourceText">
            <a href={source} target="_blank" rel="noreferrer">
              {locator}
            </a>{' '}
            · {data.week} · {notice(data)}
          </p>
          <button className="bottomBtn" onClick={() => setPane(null)}>
            사진으로 돌아가기
          </button>
        </Popup>
      )}
      {pane === 'data' && (
        <Popup title="GenRank 추천 기록" close={() => setPane(null)}>
          <div className="prose">
            <h3>“{question}”</h3>
            <p>
              <a href={source} rel="noreferrer" target="_blank">
                {locator}
              </a>{' '}
              · {data.week} 측정
            </p>
            <p>
              {notice(data)} ·{' '}
              {data.status === 'sample'
                ? '이 버전은 공개 질문에서 확인한 카메라 목록을 사용해요. '
                : data.status !== 'api'
                  ? '최근 답변을 불러오지 못해 저장된 기록을 표시해요. '
                  : ''}
              답변에 나온 순서대로 사양을 확인한 카메라만 연결했어요. 순서는 품질이나 판매 순위와
              무관해요.
            </p>
            <h3>
              {row.name} · {supported.length}대 비교
            </h3>
            <p>
              답변에 등장한 {row.total}개 이름 중 모델과 초점거리를 확인한 항목이에요. 줌 렌즈는 가장
              넓게 찍을 수 있는 초점거리를 사용해요.
            </p>
          </div>
          {supported.map((c) => (
            <div key={c.id} className="lineSource">
              <button onClick={() => preview(c)}>
                {c.make} {c.label} · {c.mm} mm
              </button>
              <GenRankLink data={data} camera={c} />
              <a href={'/camera/' + c.id} target="_blank" rel="noreferrer">
                사양 보기
              </a>
            </div>
          ))}
          <button className="bottomBtn" onClick={() => setPane('report')}>
            사진에 적용한 결과 보기
          </button>
        </Popup>
      )}
    </div>
  );
}
