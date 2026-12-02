'use client';

import { useEffect, useRef } from 'react';

const LEFT =
  'https://img.magnific.com/premium-photo/busy-city-crosswalk-with-skyline-view_124595-9782.jpg?semt=ais_hybrid&w=740&q=80';
const RIGHT = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_hqLG2TUQQ6rTXi9QsnzB0nYxJULDciJHGFkKzsJxIw&s=10';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function HeroReel() {
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = root.current;
    const card = main.current;
    const v = video.current;
    if (!el || !card || !v) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    v.src = window.innerWidth <= 900 ? '/media/hero-city-960.mp4' : '/media/hero-city.mp4';

    let target = 0;
    let current = 0;
    let frame = 0;
    const paint = (p: number) => el.style.setProperty('--p', p.toFixed(4));
    const measure = () => {
      target = clamp01(window.scrollY / (card.offsetHeight * 1.1));
    };
    const step = () => {
      current += (target - current) * 0.1;
      if (Math.abs(target - current) < 0.0005) current = target;
      paint(current);
      frame = current === target ? 0 : requestAnimationFrame(step);
    };
    const onScroll = () => {
      measure();
      if (reduce) {
        current = target;
        paint(current);
        return;
      }
      if (!frame) frame = requestAnimationFrame(step);
    };

    measure();
    current = target;
    paint(current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry || reduce) return;
        if (entry.isIntersecting) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.1 },
    );
    io.observe(card);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={root} className="reel">
      <figure className="reel-side reel-l">
        <img src={LEFT} alt="Busy city crosswalk with the skyline behind it" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      </figure>
      <div ref={main} className="reel-main">
        <video ref={video} poster="/media/hero-city.webp" muted loop playsInline preload="none" aria-hidden="true" />
      </div>
      <figure className="reel-side reel-r">
        <img src={RIGHT} alt="Pedestrians and traffic on a busy city street" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      </figure>
    </div>
  );
}
