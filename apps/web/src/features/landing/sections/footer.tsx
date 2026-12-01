export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <a className="brand" href="#main" aria-label="Daysaver, back to top">
              <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
                <path d="M6 21a10 10 0 0 1 20 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".45" />
                <path d="M3 21h26" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="23.5" cy="17.5" r="2.6" fill="currentColor" />
              </svg>
              <span>Daysaver</span>
            </a>
            <p>Property management, CRM and AI voice agents for US property teams.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><a href="#day">Product</a></li>
              <li><a href="#voice">Voice agents</a></li>
              <li><a href="#platform">Platform</a></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h3>Company</h3>
            <ul>
              <li><a href="#">About</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Contact</a></li>
            </ul>
          </div>
          <div>
            <h3>Resources</h3>
            <ul>
              <li><a href="#">Help center</a></li>
              <li><a href="#">Security</a></li>
              <li><a href="#">API docs</a></li>
            </ul>
          </div>
          <div>
            <h3>Legal</h3>
            <ul>
              <li><a href="#">Privacy</a></li>
              <li><a href="#">Terms</a></li>
              <li><a href="#">Call recording policy</a></li>
            </ul>
          </div>
        </div>
        <div className="foot-base">
          <span>© 2026 Daysaver, Inc.</span>
          <span>Concept page. Customer names, people, quotes and figures are placeholders.</span>
        </div>
      </div>
    </footer>
  );
}
