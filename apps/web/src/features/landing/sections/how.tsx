export function How() {
  return (
    <section className="sec" id="how" aria-labelledby="how-h" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="how-h" className="h2 split">Live in a week, not a quarter.</h2>
          <p className="sub">Most teams take their first agent-answered call within five business days of signing.</p>
        </div>
        <div className="steps-wrap" id="steps">
          <span className="steps-line" aria-hidden="true"><i id="steps-fill" /></span>
          <ol className="steps">
            <li className="step">
              <span className="step-n" aria-hidden="true">1</span>
              <h3 className="h3">Bring your portfolio</h3>
              <p>Import from a spreadsheet or your current software. We check every row with you.</p>
              <div className="step-ui" aria-hidden="true">
                <ul className="imp">
                  <li><span>Properties</span><b>12</b></li>
                  <li><span>Units</span><b>1,486</b></li>
                  <li><span>Active leases</span><b>1,402</b></li>
                </ul>
                <div className="bar"><i /></div>
              </div>
            </li>
            <li className="step">
              <span className="step-n" aria-hidden="true">2</span>
              <h3 className="h3">Teach your agent</h3>
              <p>Office hours, emergency rules and who is on call.</p>
              <div className="step-ui" aria-hidden="true">
                <ul className="pol">
                  <li><span>Answer after hours</span><span className="tg" /></li>
                  <li><span>Dispatch vendors for urgent issues</span><span className="tg" /></li>
                  <li><span>Book tours without approval</span><span className="tg" /></li>
                  <li><span>Discuss lease breaks</span><span className="tg off" /></li>
                </ul>
              </div>
            </li>
            <li className="step">
              <span className="step-n" aria-hidden="true">3</span>
              <h3 className="h3">Forward your number</h3>
              <p>Point your office line at Daysaver. Every call lands on the right record.</p>
              <div className="step-ui" aria-hidden="true">
                <div className="fwd">
                  <div className="fwd-row">
                    <span><span className="mono">(512) 555-0100</span><small>Main office line</small></span>
                    <span className="livepill">Live</span>
                  </div>
                  <div className="fwd-row">
                    <span><span className="mono">(512) 555-0111</span><small>Maintenance line</small></span>
                    <span className="livepill">Live</span>
                  </div>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
