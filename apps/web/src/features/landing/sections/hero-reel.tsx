'use client';

import { useEffect, useRef, useState } from 'react';

const LEFT =
  'https://img.magnific.com/premium-photo/busy-city-crosswalk-with-skyline-view_124595-9782.jpg?semt=ais_hybrid&w=740&q=80';
const RIGHT = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_hqLG2TUQQ6rTXi9QsnzB0nYxJULDciJHGFkKzsJxIw&s=10';

export function HeroReel() {
  const main = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [spread, setSpread] = useState(false);

  useEffect(() => {
    const v = video.current;
    const card = main.current;
    if (!v || !card) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    v.src = window.innerWidth <= 900 ? '/media/hero-city-960.mp4' : '/media/hero-city.mp4';

    let frame = 0;
    const check = () => {
      frame = 0;
      const rect = card.getBoundingClientRect();
      setSpread(window.scrollY >= rect.height * 0.5 && rect.top < window.innerHeight * 0.85);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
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
    <div className={spread ? 'reel spread' : 'reel'}>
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
