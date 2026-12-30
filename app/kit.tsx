import type { Camera } from '../lib/cameras';
export function Logo() {
  return (
    <a className="logo" href="/" aria-label="우리 다 나와? 처음으로">
      <img width="37" height="37" src="/favicon.svg" alt="" />
      우리 다 나와?
    </a>
  );
}
export function BodyIcon({ camera: c }: { camera: Camera }) {
  const silver = c.make === '후지필름',
    gr = c.make === '리코',
    kodak = c.id === 'fz55',
    sony = c.make === '소니';
  const id = 'lens' + c.id;
  const rid = 'url(#' + id;
  const x = silver ? 70 : gr ? 75 : 68;
  const radius = silver ? 25 : gr ? 24 : 28;
  const tone = silver ? '#d8d7d2' : kodak ? '#9a2f25' : gr ? '#242526' : '#202325';
  return (
    <svg viewBox="0 0 124 82" width="100" height="66" aria-hidden="true" className="miniCam">
      <defs>
        <linearGradient id={id + 'rim'} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#929596" />
          <stop offset=".22" stopColor="#1b1c1c" />
          <stop offset=".57" stopColor="#424546" />
          <stop offset="1" stopColor="#111416" />
        </linearGradient>
        <radialGradient id={id + 'glass'} cx=".42" cy=".42" r=".6">
          <stop stopColor="#476474" />
          <stop offset=".29" stopColor="#1a3038" />
          <stop offset=".61" stopColor="#0d161b" />
          <stop offset=".79" stopColor="#27424a" />
          <stop offset="1" stopColor="#060a0e" />
        </radialGradient>
        <linearGradient id={id + 'metal'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#f2f0eb" />
          <stop offset=".5" stopColor="#b8b8b6" />
          <stop offset="1" stopColor="#959797" />
        </linearGradient>
        <pattern id={id + 'grip'} width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 0h1v1H0z" fill="#666" opacity=".65" />
        </pattern>
      </defs>
      <ellipse cx="62" cy="75" rx="49" ry="3" fill="#1e241f" opacity=".13" />
      <g fill={silver ? '#9d9c99' : '#282828'}>
        <rect x="17" y={silver ? 5 : 9} width="16" height="7" rx="2" />
        <rect x="37" y={silver ? 4 : 9} width="19" height="9" rx="2" />
        {silver ? <rect x="61" y="6" width="13" height="7" rx="2" /> : null}
      </g>
      <rect x="6" y="12" width="112" height="60" rx="6" fill={tone} stroke="#0c0f12" strokeWidth=".9" />
      <rect x="8" y="15" width="108" height="54" rx="4" fill={kodak ? '#a4372d' : '#292c2e'} />
      <rect x="8" y="16" width="108" height="54" rx="5" fill={rid + 'grip)'} />
      <rect
        x="7"
        y="12"
        width="110"
        height={silver ? 17 : 4}
        rx="3"
        fill={rid + (silver ? 'metal)' : 'rim)')}
      />
      <rect x="8" y="68" width="108" height="3" rx="1" fill={silver ? '#939692' : '#151819'} />
      <path
        d={gr ? 'M9 19h19l7 51H10Z' : 'M10 23h15l7 44H10Z'}
        fill={rid + 'rim)'}
        opacity={sony ? 0.38 : 1}
      />
      {silver ? (
        <>
          <rect x="85" y="14" width="24" height="15" rx="3" fill="#191b1c" />
          <rect x="89" y="17" width="15" height="9" rx="2" fill="#434a48" />
          <rect x="44" y="17" width="15" height="8" rx="1" fill="#f8f6e9" />
          <circle cx="25" cy="34" r="5" fill="#151716" />
        </>
      ) : (
        <>
          <rect x="11" y="15" width="14" height="4" rx="1" fill="#515354" />
          <circle cx="99" cy="23" r="3.4" fill="#0d1111" stroke="#656765" />
        </>
      )}
      <g transform={'translate(' + x + ' 44)'}>
        <circle r={radius + 1} fill="#141719" />
        <circle r={radius} fill={rid + 'rim)'} />
        <circle r={radius - 3} fill="#191c1d" stroke="#696c6e" strokeWidth=".8" />
        <circle r={radius - 7} fill="#0b1014" stroke="#454849" strokeWidth="1.7" />
        <circle r={radius - 10} fill={rid + 'glass)'} stroke="#64686b" strokeWidth=".6" />
        <circle r="7" fill="#091119" />
        <circle r="3.6" cx="-5" cy="-6" fill="#a8d4d2" opacity=".45" />
        <path d="M6 9l3-3" stroke="#657aaa" strokeWidth="2" strokeLinecap="round" />
      </g>
      {gr ? (
        <text x="15" y="31" fontSize="9" fontWeight="800" fill="#eee" letterSpacing=".1">
          GR
        </text>
      ) : null}
      {sony ? <rect x="101" y="54" width="9" height="9" rx="1" fill="#3666ac" /> : null}
    </svg>
  );
}
