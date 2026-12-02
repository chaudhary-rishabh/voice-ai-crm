'use client';

import { useEffect, useRef, useState } from 'react';

const WIDTHS = [640, 960, 1400];

export function unsplash(id: string, width: number) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=72`;
}

export function Photo({ id, alt, sizes, eager = false }: { id: string; alt: string; sizes: string; eager?: boolean }) {
  return (
    <img
      src={unsplash(id, 960)}
      srcSet={WIDTHS.map((w) => `${unsplash(id, w)} ${w}w`).join(', ')}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

export function RemotePhoto({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" />;
}

export function LoopVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedByUser = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pausedByUser.current = true;
      setPaused(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && !pausedByUser.current) void video.play().catch(() => setPaused(true));
        else video.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      pausedByUser.current = false;
      setPaused(false);
      void video.play().catch(() => setPaused(true));
    } else {
      pausedByUser.current = true;
      setPaused(true);
      video.pause();
    }
  };

  return (
    <>
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" />
      <button type="button" className="vid-toggle" onClick={toggle} aria-label={paused ? `Play ${label}` : `Pause ${label}`}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          {paused ? <path d="M7 4.5v11l9-5.5z" fill="currentColor" /> : <path d="M6.5 4.5h2.5v11H6.5zM11 4.5h2.5v11H11z" fill="currentColor" />}
        </svg>
      </button>
    </>
  );
}
