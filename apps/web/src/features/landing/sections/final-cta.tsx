import { AuthButton } from '../auth-button';

export function FinalCta() {
  return (
    <section className="final" id="cta" aria-labelledby="cta-h">
      <div className="sunset" id="sunset" aria-hidden="true">
        <div className="disc" />
        <div className="core" />
      </div>
      <div className="final-ground" aria-hidden="true" />
      <div className="horizon-line" aria-hidden="true" />
      <div className="wrap">
        <h2 id="cta-h" className="final-h split">It's 6:00 PM.<br />Go home on time.</h2>
        <p className="sub">See Daysaver running on your own portfolio in a 30-minute walkthrough. Bring your hardest after-hours call.</p>
        <div className="cta-row">
          <AuthButton mode="signup" className="btn btn-primary magnetic"><span>Try the product</span></AuthButton>
          <a className="btn btn-quiet magnetic" href="#demo" data-start-demo=""><span><svg className="ic"><use href="#i-phone" /></svg>Call the agent</span></a>
        </div>
        <p className="final-call">Or call our own agent, any time:{' '}<a href="tel:+17375550100" className="mono">(737) 555-0100</a></p>
      </div>
    </section>
  );
}
