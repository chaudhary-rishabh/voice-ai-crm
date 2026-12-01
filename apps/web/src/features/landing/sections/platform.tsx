export function Platform() {
  return (
    <section className="sec" id="platform" aria-labelledby="uni-h" style={{ paddingBlock: 0 }}>
      <div className="wrap">
        <div className="sec-head" style={{ marginBottom: 0 }}>
          <h2 id="uni-h" className="h2 split">Three products. One record.</h2>
          <p className="sub">
            Voice, PMS and CRM share one database. When a call ends, the work order, the ledger and the tenant's timeline are already updated.
          </p>
        </div>
      </div>
      <div className="uni-track" id="uni-track">
        <div className="uni-sticky">
          <div className="wrap">
            <div className="uni-stage" id="uni-stage">
              <div className="uni-say" aria-hidden="true">
                <p className="us-a">
                  <b>Most teams use three separate tools.</b>
                  {' '}Someone copies details from the phone system into the PMS and the CRM by hand.
                </p>
                <p className="us-b">
                  <b>Daysaver is one system.</b>
                  {' '}The call, the work order and Maria's timeline update together.
                </p>
              </div>
              <div className="uni-chrome" id="uni-chrome" aria-hidden="true">
                <svg className="brand-mark" viewBox="0 0 32 32">
                  <path d="M6 21a10 10 0 0 1 20 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".45" />
                  <path d="M3 21h26" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="24" cy="14" r="2.6" fill="currentColor" />
                </svg>
                <b>Daysaver</b>
                <span style={{ color: 'var(--dust-2)' }}>Alder Street Apartments</span>
                <span className="srch"><svg className="ic"><use href="#i-search" /></svg>Search tenants, units, calls</span>
              </div>
              <div className="uni-panels">
                <div className="upanel up-voice" data-u="0">
                  <span className="round" aria-hidden="true" />
                  <div className="up-h">
                    <svg className="ic"><use href="#i-wave" /></svg>
                    <b>Voice</b>
                    <span>Calls today</span>
                  </div>
                  <ul className="ucalls">
                    <li className="hot" id="u-src-a">
                      <span>Maria Delgado<small>Maintenance, after hours</small></span>
                      <span className="mono">2:47 AM</span>
                    </li>
                    <li className="m-hide">
                      <span>Priya Natarajan<small>Rent reminder, outbound</small></span>
                      <span className="mono">9:04 AM</span>
                    </li>
                    <li className="m-hide">
                      <span>Jordan Reyes<small>Leasing inquiry</small></span>
                      <span className="mono">1:06 PM</span>
                    </li>
                  </ul>
                  <div className="uwave m-hide" aria-hidden="true" id="uwave" />
                  <p className="u-sum m-hide">
                    <b>Summary:</b>
                    {' '}active leak under kitchen sink, water shut off, urgent plumber dispatched.
                  </p>
                </div>
                <div className="upanel up-pms" data-u="1">
                  <span className="round" aria-hidden="true" />
                  <div className="up-h">
                    <svg className="ic"><use href="#i-home" /></svg>
                    <b>PMS</b>
                    <span>Work order</span>
                  </div>
                  <div className="uwo" id="u-dst-a">
                    <div className="uwo-h">
                      <span className="mono">WO-4821</span>
                      <span className="pill pill-urgent">Urgent</span>
                    </div>
                    <dl>
                      <dt>Unit</dt>
                      <dd>1420 Alder St, 3B</dd>
                      <dt>Vendor</dt>
                      <dd>Lone Star Plumbing</dd>
                      <dt className="m-hide">Estimate</dt>
                      <dd className="m-hide">$340</dd>
                    </dl>
                    <div className="ust">
                      <i className="on" />
                      <i className="on" />
                      <i className="on" />
                      <i />
                    </div>
                    <div className="ust-l">
                      <span>Opened</span>
                      <span>Dispatched</span>
                      <span>On site</span>
                      <span>Closed</span>
                    </div>
                  </div>
                  <div className="uledger m-hide" id="u-led">
                    <span>Ledger note<small>Owner approval not needed under $500</small></span>
                    <span className="mono">$340.00</span>
                  </div>
                </div>
                <div className="upanel up-crm" data-u="2">
                  <span className="round" aria-hidden="true" />
                  <div className="up-h">
                    <svg className="ic"><use href="#i-user" /></svg>
                    <b>CRM</b>
                    <span>Contact</span>
                  </div>
                  <div className="uct">
                    <span className="av">MD</span>
                    <span><b>Maria Delgado</b><small>Tenant, Alder St 3B</small></span>
                  </div>
                  <div className="utags m-hide">
                    <span className="pill pill-line">Autopay on</span>
                    <span className="pill pill-line">Prefers text</span>
                    <span className="pill pill-line">Since 2022</span>
                  </div>
                  <ol className="utl">
                    <li className="hot" id="u-dst-b">
                      <span className="mono">2:47 AM</span>
                      <span>Called about a leak, handled by agent</span>
                    </li>
                    <li id="u-dst-c">
                      <span className="mono">2:48 AM</span>
                      <span>WO-4821 linked, plumber arriving 3:30</span>
                    </li>
                    <li className="m-hide"><span className="mono">9:12 AM</span><span>October rent paid, $1,650</span></li>
                  </ol>
                </div>
              </div>
              <svg className="uni-lines" id="uni-lines" aria-hidden="true" />
              <div className="uni-cap" aria-hidden="true">
                <span style={{ '--c': 'var(--tide)' }}>Call data</span>
                <span style={{ '--c': 'var(--gold)' }}>Records updated</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
