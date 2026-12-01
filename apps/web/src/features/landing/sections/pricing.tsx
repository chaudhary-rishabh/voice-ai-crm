export function Pricing() {
  return (
    <section className="sec spot-zone" id="pricing" aria-labelledby="price-h" style={{ paddingTop: 0 }}>
      <div className="spot-clip" aria-hidden="true">
        <div className="spot" />
      </div>
      <div className="wrap">
        <div className="sec-head" style={{ marginBottom: 0 }}>
          <h2 id="price-h" className="h2 split">Pricing that grows with your doors</h2>
          <div className="sub" style={{ maxWidth: 'none' }}>
            <p>Every plan includes the PMS, the CRM and a voice agent. No setup fees.</p>
            <div className="bill" style={{ marginTop: '20px' }}>
              <span className="mo-lbl on-lbl" id="lbl-mo">Monthly</span>
              <button className="switch" type="button" role="switch" aria-checked="false" aria-labelledby="lbl-annual" id="bill-switch" />
              <span id="lbl-annual">Annual</span>
              <span className="save">2 months free</span>
            </div>
          </div>
        </div>
        <div className="plans" id="plans">
          <article className="plan tilt">
            <span className="sheen" aria-hidden="true" />
            <div className="plan-h">
              <h3>Starter</h3>
            </div>
            <p className="for">For independent managers getting their nights back.</p>
            <div className="price">
              <span className="cur">$</span>
              <span className="odo" data-m="249" data-y="207" aria-hidden="true" />
              <span className="per">/ month</span>
              <span className="sr-only price-sr">$249 per month, billed monthly</span>
            </div>
            <div className="billed"><span className="mo">Billed monthly</span><span className="yr">$2,490 billed yearly</span></div>
            <div className="plan-units">
              <span><span>Units</span><b>Up to 150</b></span>
              <span><span>Voice minutes</span><b>1,000 / mo</b></span>
            </div>
            <a className="btn btn-quiet magnetic" href="#cta"><span>Start with Starter</span></a>
            <ul>
              <li>
                <svg className="ic"><use href="#i-check" /></svg>
                <span><b>PMS and CRM</b>{' '}for every unit</span>
              </li>
              <li><svg className="ic"><use href="#i-check" /></svg><span>Inbound voice agent, 24/7</span></li>
              <li><svg className="ic"><use href="#i-check" /></svg><span>Rent reminders by text</span></li>
              <li><svg className="ic"><use href="#i-check" /></svg><span>Email support</span></li>
            </ul>
          </article>
          <article className="plan feat tilt">
            <span className="sheen" aria-hidden="true" />
            <div className="plan-h">
              <h3>Growth</h3>
              <span className="pill pill-gold">Most teams pick this</span>
            </div>
            <p className="for">For growing portfolios that run leasing in-house.</p>
            <div className="price">
              <span className="cur">$</span>
              <span className="odo" data-m="649" data-y="541" aria-hidden="true" />
              <span className="per">/ month</span>
              <span className="sr-only price-sr">$649 per month, billed monthly</span>
            </div>
            <div className="billed"><span className="mo">Billed monthly</span><span className="yr">$6,490 billed yearly</span></div>
            <div className="plan-units">
              <span><span>Units</span><b>Up to 750</b></span>
              <span><span>Voice minutes</span><b>5,000 / mo</b></span>
            </div>
            <a className="btn btn-primary magnetic" href="#cta"><span>Start with Growth</span></a>
            <ul>
              <li><svg className="ic"><use href="#i-check" /></svg><span>Everything in Starter</span></li>
              <li>
                <svg className="ic"><use href="#i-check" /></svg>
                <span><b>Outbound rent reminder calls</b></span>
              </li>
              <li>
                <svg className="ic"><use href="#i-check" /></svg>
                <span>Leasing agent that books tours</span>
              </li>
              <li>
                <svg className="ic"><use href="#i-check" /></svg>
                <span>Owner portal and statements</span>
              </li>
              <li><svg className="ic"><use href="#i-check" /></svg><span>Priority support</span></li>
            </ul>
          </article>
          <article className="plan tilt">
            <span className="sheen" aria-hidden="true" />
            <div className="plan-h">
              <h3>Portfolio</h3>
            </div>
            <p className="for">For multi-site operators with custom workflows.</p>
            <div className="price">
              <span className="cur">$</span>
              <span className="odo" data-m="1490" data-y="1242" aria-hidden="true" />
              <span className="per">/ month</span>
              <span className="sr-only price-sr">$1,490 per month, billed monthly</span>
            </div>
            <div className="billed"><span className="mo">Billed monthly</span><span className="yr">$14,900 billed yearly</span></div>
            <div className="plan-units">
              <span><span>Units</span><b>Up to 3,000</b></span>
              <span><span>Voice minutes</span><b>20,000 / mo</b></span>
            </div>
            <a className="btn btn-quiet magnetic" href="#cta"><span>Talk to sales</span></a>
            <ul>
              <li><svg className="ic"><use href="#i-check" /></svg><span>Everything in Growth</span></li>
              <li>
                <svg className="ic"><use href="#i-check" /></svg>
                <span><b>Custom voices and call scripts</b></span>
              </li>
              <li><svg className="ic"><use href="#i-check" /></svg><span>SSO and audit logs</span></li>
              <li><svg className="ic"><use href="#i-check" /></svg><span>API access and webhooks</span></li>
              <li><svg className="ic"><use href="#i-check" /></svg><span>A named success manager</span></li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
