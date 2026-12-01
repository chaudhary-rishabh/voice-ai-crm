export function Logos() {
  return (
    <section className="logos" aria-label="Example customers (placeholder names)">
      <div className="wrap">
        <p className="logos-cap">Built for property teams managing 40 to 12,000 units.</p>
        <ul className="logo-row">
          <li className="lg lg-1">
            <svg viewBox="0 0 20 20">
              <path d="M3 16 10 4l7 12z" />
            </svg>
            Northgate Residential
          </li>
          <li className="lg lg-2">harbor&pine</li>
          <li className="lg lg-3">Cedarline</li>
          <li className="lg lg-4">BLUEBONNET HOMES</li>
          <li className="lg lg-5">
            <svg viewBox="0 0 20 20">
              <rect x="3" y="3" width="14" height="14" rx="3" />
              <path d="M3 10h14" />
            </svg>
            westmark/realty
          </li>
          <li className="lg lg-6">Oakhurst Rentals</li>
          <li className="lg lg-7">Saltbox Property Co.</li>
          <li className="lg lg-8">
            <svg viewBox="0 0 20 20">
              <circle cx="10" cy="10" r="7" />
              <path d="M10 3v14" />
            </svg>
            MERIDIAN LOFTS
          </li>
        </ul>
      </div>
    </section>
  );
}
