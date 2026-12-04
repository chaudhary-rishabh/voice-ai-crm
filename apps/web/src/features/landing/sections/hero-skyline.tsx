import type { CSSProperties } from 'react';
import { SkylineScene } from './skyline-scene';

const W = 1440;
const H = 560;

type Building = { x: number; w: number; h: number; roof?: 'tank' | 'mast' };

const BACK: Building[] = [
  { x: 60, w: 130, h: 430 },
  { x: 360, w: 100, h: 372 },
  { x: 470, w: 96, h: 300 },
  { x: 860, w: 110, h: 340 },
  { x: 1130, w: 120, h: 440 },
  { x: 1370, w: 90, h: 390 },
];

const FRONT: Building[] = [
  { x: -10, w: 160, h: 300 },
  { x: 140, w: 120, h: 384, roof: 'tank' },
  { x: 255, w: 170, h: 320 },
  { x: 420, w: 110, h: 252, roof: 'mast' },
  { x: 525, w: 140, h: 200 },
  { x: 660, w: 120, h: 128 },
  { x: 775, w: 150, h: 214, roof: 'tank' },
  { x: 920, w: 120, h: 292 },
  { x: 1035, w: 180, h: 362, roof: 'mast' },
  { x: 1210, w: 110, h: 270 },
  { x: 1315, w: 135, h: 332, roof: 'tank' },
];

const WIN = { w: 12, h: 16, gx: 10, gy: 14, px: 16, pt: 24, pb: 20 };

const CALLS = [
  {
    b: 2,
    r: 4,
    c: 2,
    side: 'l',
    unit: '1A, lease renewal',
    done: 'Tour booked for Thu, 10 AM',
    quote: 'Can I renew for another year and see the two-bed?',
    time: '11:12 PM',
  },
  {
    b: 6,
    r: 1,
    c: 2,
    side: 'm',
    unit: '3B, leak under the sink',
    done: 'Plumber on the way, 3:30 AM',
    quote: 'Water is coming out under my kitchen sink.',
    time: '2:47 AM',
  },
  {
    b: 8,
    r: 3,
    c: 4,
    side: 'r',
    unit: '5C, rent question',
    done: 'Balance sent by text',
    quote: 'How much do I still owe for this month?',
    time: '5:58 AM',
  },
] as const;

const CLOUDS = [
  { x: 250, y: 176, s: 1 },
  { x: 1090, y: 132, s: 1.25 },
  { x: 700, y: 236, s: 0.7 },
];

const rand = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function grid(b: Building) {
  const cols = Math.floor((b.w - 2 * WIN.px + WIN.gx) / (WIN.w + WIN.gx));
  const rows = Math.floor((b.h - WIN.pt - WIN.pb + WIN.gy) / (WIN.h + WIN.gy));
  const x0 = b.x + (b.w - (cols * WIN.w + (cols - 1) * WIN.gx)) / 2;
  const y0 = H - b.h + WIN.pt;
  return { cols, rows, x0, y0 };
}

function Roof({ b }: { b: Building }) {
  const top = H - b.h;
  if (b.roof === 'tank') {
    const cx = b.x + b.w * 0.7;
    return (
      <g>
        <rect x={cx - 14} y={top - 30} width="28" height="22" rx="3" />
        <path d={`M${cx - 14} ${top - 30} L${cx} ${top - 40} L${cx + 14} ${top - 30} Z`} />
        <rect x={cx - 12} y={top - 8} width="3" height="8" />
        <rect x={cx + 9} y={top - 8} width="3" height="8" />
      </g>
    );
  }
  if (b.roof === 'mast') {
    const cx = b.x + b.w * 0.3;
    return (
      <g>
        <rect x={cx - 1.5} y={top - 46} width="3" height="46" />
        <rect x={cx - 9} y={top - 30} width="18" height="2.5" />
        <circle cx={cx} cy={top - 48} r="3" className="skyline-beacon" />
      </g>
    );
  }
  return null;
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g className="skyline-cloud" transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="74" ry="16" />
      <ellipse cx="-26" cy="-10" rx="34" ry="18" />
      <ellipse cx="18" cy="-16" rx="40" ry="22" />
    </g>
  );
}

export function HeroSkyline() {
  const calls = CALLS.map((call) => {
    const g = grid(FRONT[call.b]!);
    const x = g.x0 + call.c * (WIN.w + WIN.gx) + WIN.w / 2;
    const y = g.y0 + call.r * (WIN.h + WIN.gy) + WIN.h / 2;
    return { ...call, x, y };
  });

  return (
    <>
      <div className="wrap hero-copy">
        <p className="hero-note">
          <i aria-hidden="true" />
          Overnight, your agent handled 3 calls
        </p>
        <h1 id="hero-h" className="display split hero-title">
          Give your team back the day.
        </h1>
        <p className="hero-lede">
          Property management, CRM and AI voice agents that answer every call, day and night. One platform for US property teams.
        </p>
        <div className="cta-row hero-ctas">
          <a className="btn btn-primary magnetic" href="#demo" data-start-demo="">
            <span>
              <svg className="ic">
                <use href="#i-phone" />
              </svg>
              Call the agent
            </span>
          </a>
          <a className="btn btn-quiet magnetic" href="#cta">
            <span>Book a demo</span>
          </a>
        </div>
      </div>

      <div className="skyline">
        <SkylineScene>
          <svg className="skyline-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              <radialGradient id="sk-sun" cx="50%" cy="42%" r="60%">
                <stop offset="0" stopColor="#FFF3E4" />
                <stop offset=".35" stopColor="#FFC183" />
                <stop offset=".75" stopColor="#FF8536" />
                <stop offset="1" stopColor="#F2600F" />
              </radialGradient>
              <radialGradient id="sk-glow">
                <stop offset="0" stopColor="#FF8A3D" stopOpacity=".42" />
                <stop offset=".45" stopColor="#FFA662" stopOpacity=".16" />
                <stop offset="1" stopColor="#FFC08A" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="sk-front" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3A2417" />
                <stop offset="1" stopColor="#1E120A" />
              </linearGradient>
              <pattern id="sk-backwin" width="22" height="30" patternUnits="userSpaceOnUse">
                <rect x="6" y="8" width="10" height="13" rx="1" />
              </pattern>
              <filter id="sk-soft" x="-30%" y="-60%" width="160%" height="220%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            <g className="skyline-far">
              <g filter="url(#sk-soft)">
                {CLOUDS.map((c, i) => (
                  <Cloud key={i} {...c} />
                ))}
              </g>
              <g className="skyline-birds">
                {[
                  [0, 0],
                  [18, 9],
                  [34, -3],
                ].map(([dx, dy], i) => (
                  <path key={i} d={`M${dx} ${dy}q5 -5 10 0q5 -5 10 0`} style={{ '--d': `${i * -0.2}s` } as CSSProperties} />
                ))}
              </g>
            </g>

            <g className="skyline-sun-layer">
              <g className="skyline-rise">
                <circle cx="720" cy="430" r="430" fill="url(#sk-glow)" />
                <circle cx="720" cy="440" r="150" fill="url(#sk-sun)" className="skyline-sun" />
              </g>
            </g>

            <g className="skyline-back">
              {BACK.map((b, i) => (
                <g key={i}>
                  <rect x={b.x} y={H - b.h} width={b.w} height={b.h} />
                  <rect x={b.x + 10} y={H - b.h + 16} width={b.w - 20} height={b.h - 16} fill="url(#sk-backwin)" className="skyline-backwin" />
                </g>
              ))}
            </g>

            <g className="skyline-front">
              {FRONT.map((b, bi) => {
                const g = grid(b);
                const call = calls.find((c) => c.b === bi);
                return (
                  <g key={bi} className="skyline-b">
                    <g fill="url(#sk-front)">
                      <Roof b={b} />
                      <rect x={b.x} y={H - b.h} width={b.w} height={b.h} />
                    </g>
                    <rect x={b.x} y={H - b.h} width={b.w} height="2" className="skyline-edge" />
                    {Array.from({ length: g.rows * g.cols }, (_, k) => {
                      const r = Math.floor(k / g.cols);
                      const c = k % g.cols;
                      if (call && call.r === r && call.c === c) return null;
                      const seed = rand(bi * 131 + r * 17 + c * 7);
                      const lit = seed < 0.17;
                      const flick = !lit && seed < 0.19;
                      const cls = lit ? 'w lit' : flick ? 'w flick' : 'w';
                      return (
                        <rect
                          key={k}
                          x={g.x0 + c * (WIN.w + WIN.gx)}
                          y={g.y0 + r * (WIN.h + WIN.gy)}
                          width={WIN.w}
                          height={WIN.h}
                          rx="1.5"
                          className={cls}
                          style={
                            {
                              '--k': Math.floor(rand(bi * 977 + r * 31 + c * 13) * 24),
                              '--o': (0.55 + seed * 2.4).toFixed(2),
                            } as CSSProperties
                          }
                        />
                      );
                    })}
                    {call && (
                      <g className={`skyline-call call-${call.side}`}>
                        <circle cx={call.x} cy={call.y} r="16" className="skyline-ripple" />
                        <circle cx={call.x} cy={call.y} r="16" className="skyline-ripple r2" />
                        <rect x={call.x - WIN.w / 2} y={call.y - WIN.h / 2} width={WIN.w} height={WIN.h} rx="1.5" className="skyline-callwin" />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          {calls.map((c) => (
            <div
              key={c.side}
              className={`skyline-chip skyline-chip-${c.side}`}
              style={{ left: `${(c.x / W) * 100}%`, top: `${(c.y / H) * 100}%` } as CSSProperties}
              tabIndex={0}
              aria-label={`${c.time} call from ${c.unit}: ${c.done}`}
            >
              <div className="skyline-chip-bob">
                <div className="skyline-chip-card">
                  <div className="skyline-chip-main">
                    <span className="skyline-chip-ic" aria-hidden="true">
                      <svg className="ic">
                        <use href="#i-phone" />
                      </svg>
                    </span>
                    <span className="skyline-chip-t">
                      <b>{c.unit}</b>
                      <span>
                        <svg className="ic" aria-hidden="true">
                          <use href="#i-check" />
                        </svg>
                        {c.done}
                      </span>
                    </span>
                  </div>
                  <div className="skyline-chip-more" aria-hidden="true">
                    <div>
                      <p className="skyline-chip-q">&ldquo;{c.quote}&rdquo;</p>
                      <p className="skyline-chip-time">
                        <span className="mono">{c.time}</span>
                        Answered in under a second
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </SkylineScene>
      </div>
    </>
  );
}
