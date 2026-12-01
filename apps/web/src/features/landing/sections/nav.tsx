import { AuthButton } from '../auth-button';

export function Nav() {
  return (
    <header className="nav" id="top">
      <div className="nav-in wrap">
        <a className="brand" href="#main" aria-label="Daysaver, back to top">
          <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M6 21a10 10 0 0 1 20 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".45" />
            <path d="M3 21h26" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <g className="bm-sun">
              <circle cx="16" cy="31" r="2.6" fill="currentColor" />
            </g>
          </svg>
          <span>Daysaver</span>
        </a>
        <div className="nav-end">
          <span className="clock-pill" aria-hidden="true" title="Story time">
            <span className="cp-dot"><i className="moon" /><i className="sun" /></span>
            <span className="cp-time">2:47 AM</span>
          </span>
          <AuthButton mode="login" className="nav-signin">Sign in</AuthButton>
          <a className="btn btn-primary btn-sm magnetic" href="#cta"><span>Book a demo</span></a>
        </div>
      </div>
    </header>
  );
}
