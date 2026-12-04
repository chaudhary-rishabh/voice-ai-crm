'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';

export type CallSpot = { x: number; y: number; unit: string; place: string };

type Scenario = { issue: string; working: string; done: string; quote: string };

type Call = {
  id: number;
  spot: CallSpot;
  cx: number;
  dx: number;
  s: Scenario;
  born: number;
  time: string;
  answer: string;
  counted: boolean;
  hover: boolean;
  leaving: number;
};

const SCENE_W = 1440;
const SCENE_H = 560;
const RING = 2400;
const WORK = 5000;
const DONE = 8200;
const EXIT = 900;
const CHIP_W = 264;
const START_COUNT = 1284;

const SCENARIOS: Scenario[] = [
  { issue: 'leak under the sink', working: 'Dispatching a plumber', done: 'Plumber arriving in 40 min', quote: 'Water is coming out under my kitchen sink.' },
  { issue: 'lease renewal', working: 'Pulling up renewal terms', done: 'Renewal sent to sign', quote: 'Can I renew for another year at the same rate?' },
  { issue: 'rent balance', working: 'Checking the ledger', done: 'Balance sent by text', quote: 'How much do I still owe for this month?' },
  { issue: 'locked out', working: 'Calling the on-call locksmith', done: 'Locksmith there in 20 min', quote: 'I locked myself out and my phone is dying.' },
  { issue: 'tour request', working: 'Checking open slots', done: 'Tour booked for Thu, 10 AM', quote: 'Is the two-bed still available to see?' },
  { issue: 'no hot water', working: 'Filing an urgent work order', done: 'Technician booked for 8 AM', quote: "There's been no hot water since last night." },
  { issue: 'noise complaint', working: 'Logging the complaint', done: 'Manager notified for 9 AM', quote: 'The unit above is really loud right now.' },
  { issue: 'missing package', working: 'Checking the parcel log', done: 'Locker code sent by text', quote: "My delivery says it arrived but I can't find it." },
  { issue: 'AC not cooling', working: 'Running quick checks', done: 'HVAC tech booked for 9 AM', quote: 'The AC is running but the air is warm.' },
  { issue: 'guest parking', working: 'Issuing a guest pass', done: 'Guest pass sent by text', quote: 'My sister is visiting. Where can she park?' },
  { issue: 'move-out notice', working: 'Recording the notice', done: 'Move-out checklist sent', quote: "I'm moving out at the end of next month." },
  { issue: 'paying rent', working: 'Creating a payment link', done: 'Payment link sent', quote: 'Can I pay rent with a card tonight?' },
  { issue: 'smoke alarm chirping', working: 'Booking maintenance', done: 'Battery swap booked, 10 AM', quote: 'My smoke alarm keeps chirping every minute.' },
  { issue: 'pet policy', working: 'Looking up the pet rules', done: 'Pet policy sent by text', quote: 'Can I bring home a small dog?' },
  { issue: 'clogged drain', working: 'Walking through a quick fix', done: 'Fixed on the call', quote: "My bathroom sink won't drain." },
  { issue: 'late fee', working: 'Reviewing the account', done: 'Waiver sent to the manager', quote: 'Why was I charged a late fee?' },
  { issue: 'heater out', working: 'Filing an urgent work order', done: 'Technician booked for 7 AM', quote: "The heater stopped working and it's freezing." },
  { issue: 'key fob', working: 'Checking gate access', done: 'New fob ready at the office', quote: 'My key fob stopped opening the gate.' },
  { issue: 'roommate on lease', working: 'Starting an application', done: 'Application link sent', quote: 'Can I add my partner to the lease?' },
  { issue: 'dishwasher leak', working: 'Filing a work order', done: 'Repair booked for 11 AM', quote: 'The dishwasher is leaving a puddle.' },
];

const tally = { n: START_COUNT, listeners: new Set<() => void>() };

function bump() {
  tally.n += 1;
  tally.listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  tally.listeners.add(l);
  return () => {
    tally.listeners.delete(l);
  };
}

export function CallCounter() {
  const n = useSyncExternalStore(
    subscribe,
    () => tally.n,
    () => START_COUNT,
  );
  return (
    <b key={n} className="hero-count">
      {n.toLocaleString('en-US')}
    </b>
  );
}

const clock = { m: 23 * 60 + 6 };

function nextTime() {
  clock.m += 2 + Math.floor(Math.random() * 7);
  if (clock.m >= 24 * 60 + 6 * 60 + 40) clock.m = 23 * 60 + 2;
  const m = clock.m % (24 * 60);
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  return `${h % 12 || 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

const pickOne = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]!;

export function SkylineCalls({ spots }: { spots: CallSpot[] }) {
  const root = useRef<HTMLDivElement>(null);
  const calls = useRef<Call[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const el = root.current;
    const clip = el?.closest<HTMLElement>('.skyline');
    if (!el || !clip) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const recentSpots: string[] = [];
    const recentScenes: Scenario[] = [];
    let seq = 0;

    const spawn = (t: number, age: number): boolean => {
      const scene = el.getBoundingClientRect();
      const box = clip.getBoundingClientRect();
      const left = Math.max(box.left, 0);
      const right = Math.min(box.right, window.innerWidth);
      const sx = scene.width / SCENE_W;
      const sy = scene.height / SCENE_H;
      const max = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;
      const lowest = window.innerWidth <= 720 ? 330 : 0;
      if (calls.current.filter((c) => !c.leaving).length >= max) return false;

      const half = CHIP_W / 2 + 12;
      const place = (spot: CallSpot) => {
        const px = scene.left + spot.x * sx;
        const center = Math.min(Math.max(px, left + half), right - half);
        return { px, dx: center - px, cx: center - scene.left };
      };
      const open = spots.filter((spot) => {
        const { px, cx } = place(spot);
        if (px < left + 28 || px > right - 28 || spot.y < lowest) return false;
        if (recentSpots.includes(spot.unit + spot.place)) return false;
        return calls.current.every((c) => Math.abs(c.cx - cx) > CHIP_W + 18 || Math.abs((c.spot.y - spot.y) * sy) > 130);
      });
      if (!open.length) return false;

      const spot = pickOne(open);
      const { dx, cx } = place(spot);
      const s = pickOne(SCENARIOS.filter((x) => !recentScenes.includes(x)));
      recentSpots.push(spot.unit + spot.place);
      recentScenes.push(s);
      if (recentSpots.length > 8) recentSpots.shift();
      if (recentScenes.length > 8) recentScenes.shift();

      calls.current.push({
        id: ++seq,
        spot,
        cx,
        dx,
        s,
        born: t - age,
        time: nextTime(),
        answer: (0.6 + Math.random() * 0.3).toFixed(1),
        counted: age >= WORK,
        hover: false,
        leaving: 0,
      });
      return true;
    };

    if (reduce) {
      const t = performance.now();
      for (let i = 0; i < 3; i++) spawn(t, WORK + 1);
      setTick(t);
      return;
    }

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
    });
    io.observe(el);

    const start = performance.now();
    spawn(start, RING + 700);
    spawn(start, 500);
    let next = start + 2600;
    const timer = window.setInterval(() => {
      const t = performance.now();
      calls.current = calls.current.filter((c) => !c.leaving || t - c.leaving < EXIT);
      for (const c of calls.current) {
        const age = t - c.born;
        if (!c.counted && age >= WORK) {
          c.counted = true;
          bump();
        }
        if (!c.leaving && !c.hover && age >= DONE) c.leaving = t;
      }
      if (visible && !document.hidden && t >= next) {
        next = spawn(t, 0) ? t + 2200 + Math.random() * 1000 : t + 400;
      }
      setTick(t);
    }, 120);

    return () => {
      window.clearInterval(timer);
      io.disconnect();
      calls.current = [];
    };
  }, [spots]);

  const hold = (c: Call) => {
    c.hover = true;
    c.leaving = 0;
  };
  const release = (c: Call) => {
    c.hover = false;
    const t = performance.now();
    if (t - c.born > DONE - 2200) c.born = t - (DONE - 2200);
  };

  return (
    <div ref={root} className="skyline-calls" aria-hidden="true">
      {calls.current.map((c) => {
        const age = tick - c.born;
        const phase = age < RING ? 'ring' : age < WORK ? 'work' : 'done';
        const icon = phase === 'ring' ? '#i-phone' : phase === 'work' ? '#i-wave' : '#i-check';
        const title = phase === 'ring' ? `${c.spot.unit} is calling` : `${c.spot.unit}, ${c.s.issue}`;
        const sub = phase === 'ring' ? 'Answering' : phase === 'work' ? c.s.working : c.s.done;
        return (
          <div
            key={c.id}
            className={`skyline-call is-${phase}${c.leaving ? ' is-out' : ''}`}
            style={{ left: `${(c.spot.x / SCENE_W) * 100}%`, top: `${(c.spot.y / SCENE_H) * 100}%` } as CSSProperties}
          >
            <span className="skyline-rings">
              <i />
              <i />
              <i />
            </span>
            <span className="skyline-win" />
            <div
              className="skyline-chip"
              style={{ '--dx': `${Math.round(c.dx)}px` } as CSSProperties}
              onMouseEnter={() => hold(c)}
              onMouseLeave={() => release(c)}
            >
              <div className="skyline-chip-card">
                <div className="skyline-chip-main">
                  <span className="skyline-chip-ic">
                    <svg key={icon} className="ic">
                      <use href={icon} />
                    </svg>
                  </span>
                  <span className="skyline-chip-t">
                    <b key={title}>{title}</b>
                    <span key={phase} className="skyline-chip-s">
                      {phase === 'done' ? (
                        <svg className="ic">
                          <use href="#i-check" />
                        </svg>
                      ) : null}
                      <span className="skyline-chip-txt">{sub}</span>
                      {phase === 'done' ? null : (
                        <span className="skyline-dots">
                          <i />
                          <i />
                          <i />
                        </span>
                      )}
                    </span>
                  </span>
                </div>
                <div className="skyline-chip-more">
                  <div>
                    <p className="skyline-chip-q">&ldquo;{c.s.quote}&rdquo;</p>
                    <p className="skyline-chip-time">
                      <span className="mono">{c.time}</span>
                      {c.spot.place}, answered in {c.answer} s
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
