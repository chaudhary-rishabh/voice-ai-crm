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
