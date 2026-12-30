'use client';
import { useState, useRef, type PointerEvent } from 'react';
import {
  ScanFace,
  Maximize2,
  Minimize2,
  Check,
  Trash2,
  Undo2,
  Plus,
  Minus,
  Image as ImageIcon,
} from 'lucide-react';
import { normalizeFace, type Face, evaluate, clamp } from '../lib/frame';
import type { Shot } from '../lib/photo';
import type { Camera } from '../lib/cameras';

type Props = {
  photo: Shot;
  camera: Camera;
  back: boolean;
  full?: boolean;
  edit: boolean;
  setEdit: (value: boolean) => void;
  onExpand: () => void;
  onSave: (boxes: Face[]) => void;
};
export default function Finder({
  photo,
  camera,
  back,
  full = false,
  edit,
  setEdit,
  onExpand,
  onSave,
}: Props) {
  const [draft, setDraft] = useState<Face[]>(photo.faces);
  const [active, setActive] = useState(-1);
  const move = useRef<{ n: number; x: number; y: number; box: Face } | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const [undo, setUndo] = useState<Face[][]>([]);
  const boxes = edit ? draft : photo.faces;
  const result = evaluate(photo, camera.mm, back);
  const touch = (e: PointerEvent<HTMLDivElement>) => {
    const r = area.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  function memo() {
    setUndo((h) => [...h.slice(-20), draft]);
  }
  function add(e: PointerEvent<HTMLDivElement>) {
    if (!edit || e.button !== 0 || e.target !== area.current) return;
    const { x, y } = touch(e);
    const w = 0.12 * Math.min(1, photo.height / photo.width),
      h = ((w * photo.width) / photo.height) * 1.14;
    memo();
    setDraft([...draft, normalizeFace({ x: x - w / 2, y: y - h / 2, w, h })]);
    setActive(draft.length);
  }
  function start(e: PointerEvent<HTMLDivElement>, n: number) {
    if (!edit || e.button !== 0) return;
    e.stopPropagation();
    memo();
    const p = touch(e);
    setActive(n);
    move.current = { n, ...p, box: draft[n] };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!edit || !move.current) return;
    const { n, x, y, box } = move.current,
      p = touch(e);
    const updated = normalizeFace({ ...box, x: box.x + p.x - x, y: box.y + p.y - y });
    setDraft((xs) => xs.map((v, i) => (i === n ? updated : v)));
  }
  function resize(scale: number) {
    if (active < 0 || !draft[active]) return;
    memo();
    const b = draft[active],
      w = clamp(b.w * scale, 0.015, 0.98),
      h = clamp(b.h * scale, 0.015, 0.98);
    const updated = normalizeFace({ x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h });
    setDraft(draft.map((v, i) => (i === active ? updated : v)));
  }
  function begin() {
    setDraft(photo.faces);
    setActive(-1);
    setUndo([]);
    move.current = null;
    setEdit(true);
  }
  const showPicture = photo.width / photo.height;
  return (
    <>
      <div
        className={
          'photoShell' +
          (full ? ' wide' : '') +
          (edit ? ' editing' : '') +
          (!photo.sample && !edit ? ' customShot' : '')
        }
        style={{ '--aspect': String(showPicture) } as React.CSSProperties}
      >
        <div
          className="scene"
          style={{ aspectRatio: showPicture }}
          ref={area}
          onPointerDown={add}
          onPointerMove={drag}
          onPointerCancel={() => (move.current = null)}
          onPointerUp={() => (move.current = null)}
        >
          <img
            className="art"
            draggable="false"
            src={photo.src}
            alt={photo.sample ? '바닷가에서 찍은 네 친구의 단체사진 예시' : photo.name}
          />
          {!edit && (
            <div className="crop" style={{ inset: (1 - Math.min(1, result.scale)) * 50 + '%' }}>
              <i />
              <i />
              <i />
              <i />
            </div>
          )}
          {boxes.map((f, n) => (
            <div
              key={n}
              className={
                'faceBox ' +
                (edit ? (active === n ? 'chosen' : 'free') : result.included[n] ? 'inside' : 'outside')
              }
              style={{
                left: f.x * 100 + '%',
                top: f.y * 100 + '%',
                width: f.w * 100 + '%',
                height: f.h * 100 + '%',
              }}
              onPointerDown={(e) => start(e, n)}
              role={edit ? 'button' : undefined}
              tabIndex={edit ? 0 : undefined}
              aria-label={edit ? n + 1 + '번째 얼굴 선택' : undefined}
              onKeyDown={(e) => {
                if (edit && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  setActive(n);
                }
              }}
            >
              <i />
              <i />
              <i />
              <i />
            </div>
          ))}
        </div>
        {!edit && (
          <>
            <div className="hud">
              <span className="hudTag">
                <span className="targetDot" />
                {camera.label}
                <b>{camera.mm} mm</b>
              </span>
              <button
                className="toolbtn"
                type="button"
                title={full ? '확대 닫기' : '사진 크게 보기'}
                aria-label={full ? '확대 닫기' : '사진 크게 보기'}
                onClick={onExpand}
              >
                {full ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
            <div className="hud bottom">
              <span className="imageTag">
                <ImageIcon size={15} />
                {photo.sample ? '예시 사진' : photo.name}
              </span>
              {!full && (
                <button className="hudEdit" type="button" onClick={begin} disabled={photo.scanning}>
                  <ScanFace size={17} />
                  {photo.scanning ? '얼굴 찾는 중…' : '얼굴 편집'}
                </button>
              )}
            </div>
          </>
        )}
      </div>
      {edit && (
        <div className="editor">
          <div className="apart">
            <strong>얼굴 {draft.length}개</strong>
            <button className="editCancel" onClick={() => setEdit(false)}>
              취소
            </button>
          </div>
          <p>얼굴을 누르면 표시가 추가돼요. 표시를 끌어 위치를 맞추고 크기를 조절하세요.</p>
          <div className="rowTools">
            <button
              aria-label="되돌리기"
              title="되돌리기"
              disabled={!undo.length}
              onClick={() => {
                setDraft(undo[undo.length - 1]);
                setActive(-1);
                setUndo(undo.slice(0, -1));
              }}
            >
              <Undo2 />
            </button>
            <button
              aria-label="얼굴 영역 작게"
              title="작게"
              disabled={active < 0}
              onClick={() => resize(0.86)}
            >
              <Minus />
            </button>
            <button
              aria-label="얼굴 영역 크게"
              title="크게"
              disabled={active < 0}
              onClick={() => resize(1.16)}
            >
              <Plus />
            </button>
            <button
              aria-label="선택한 얼굴 삭제"
              title="표시 삭제"
              disabled={active < 0}
              onClick={() => {
                memo();
                setDraft(draft.filter((b, n) => n !== active));
                setActive(-1);
              }}
            >
              <Trash2 />
            </button>
            <button
              className="saveEdit"
              onClick={() => {
                onSave(draft);
                setEdit(false);
              }}
            >
              <Check />
              완료
            </button>
          </div>
        </div>
      )}
    </>
  );
}
