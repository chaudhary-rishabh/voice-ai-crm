export function Voice() {
  return (
    <section className="sec spot-zone" id="voice" aria-labelledby="voice-h">
      <div className="spot-clip" aria-hidden="true">
        <div className="spot" />
      </div>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="voice-h" className="h2 split">An agent that answers on the first ring, at any hour.</h2>
          <p className="sub">
            Voice agents handle calls with tenants, owners and prospects. They know your properties and rules, and log every call in your PMS and CRM.
          </p>
        </div>
        <div className="demo" id="demo">
          <div className="console">
            <div className="con-top">
              <div className="scen" role="radiogroup" aria-label="Choose a demo call">
                <i className="hl" aria-hidden="true" />
                <button type="button" role="radio" aria-checked="true" data-s="maint">Maintenance</button>
                <button type="button" role="radio" aria-checked="false" data-s="lease" tabIndex={-1}>Leasing</button>
                <button type="button" role="radio" aria-checked="false" data-s="rent" tabIndex={-1}>Rent reminder</button>
              </div>
              <p className="scen-ctx" id="scen-ctx">Inbound call to Riverside Lofts, 11:42 PM</p>
            </div>
            <div className="wave-wrap">
              <canvas className="wave" id="wave" aria-hidden="true" />
              <button className="call-btn magnetic" type="button" id="call-btn" aria-describedby="scen-ctx">
                <span className="cb-ic"><svg className="ic"><use href="#i-phone" /></svg></span>
                <span className="cb-lb">
                  <span className="l-start">Call the agent</span>
                  <span className="l-end">End call</span>
                </span>
              </button>
              <div className="call-meta">
                <span className="mono" id="call-time">00:00</span>
                <span className="who-now" id="who-now" />
              </div>
            </div>
            <div className="dtx">
              <p className="dtx-empty" id="dtx-empty">Pick a scenario and start the call. The transcript appears here as the agent talks.</p>
              <ol className="tx-list" id="demo-tx" aria-hidden="true" />
            </div>
            <p className="sr-only" aria-live="polite" id="demo-live" />
          </div>
          <aside className="actions" aria-labelledby="act-h">
            <h3 id="act-h">What the agent did</h3>
            <p>Each step is written to the PMS or CRM as it happens.</p>
            <ol className="act-list" id="act-list" aria-live="polite">
              <li className="act-ph" aria-hidden="true"><i /><span><i /><i /></span></li>
              <li className="act-ph" aria-hidden="true"><i /><span><i /><i /></span></li>
              <li className="act-ph" aria-hidden="true"><i /><span><i /><i /></span></li>
            </ol>
          </aside>
        </div>
        <ul className="caps">
          <li>
            <svg className="ic"><use href="#i-phone" /></svg>
            <b>Answers in under a second</b>
            <span>Nights, weekends and holidays.</span>
          </li>
          <li>
            <svg className="ic"><use href="#i-globe" /></svg>
            <b>English and Spanish</b>
            <span>Switches mid-call when the caller does.</span>
          </li>
          <li>
            <svg className="ic"><use href="#i-shield" /></svg>
            <b>Knows a real emergency</b>
            <span>Gas, fire and flooding go straight to on-call.</span>
          </li>
          <li>
            <svg className="ic"><use href="#i-doc" /></svg>
            <b>Writes everything down</b>
            <span>Summary and next steps on every record.</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
