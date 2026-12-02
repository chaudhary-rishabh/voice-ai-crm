import { HeroReel } from './hero-reel';

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-glow" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div className="hero-orb-wrap" aria-hidden="true">
          <canvas id="hero-orb" />
        </div>
        <h1 id="hero-h" className="display split">Give your team back the day.</h1>
        <div className="hero-side">
          <p className="lede">
            Property management, CRM and AI voice agents that answer every call, day and night. One platform for US property teams.
          </p>
          <div className="cta-row">
            <a className="btn btn-primary magnetic" href="#demo" data-start-demo=""><span><svg className="ic"><use href="#i-phone" /></svg>Call the agent</span></a>
            <a className="btn btn-quiet magnetic" href="#cta"><span>Book a demo</span></a>
          </div>
        </div>
      </div>
      <HeroReel />
      <div className="wrap">
        <figure className="stage" id="stage" aria-labelledby="stage-desc">
          <figcaption id="stage-desc" className="sr-only">
            Animated example. At 2:47 AM a tenant, Maria Delgado, calls about water leaking under her kitchen sink. The Daysaver voice agent answers, helps her shut off the water, and fills in an urgent work order for 1420 Alder St, Unit 3B, assigning Lone Star Plumbing with a 3:30 AM arrival.
          </figcaption>
          <div className="stage-col st-call" aria-hidden="true">
            <div className="st-head">
              <span className="live"><i /><span className="live-txt">Incoming call</span></span>
              <span className="mono st-timer num">00:00</span>
            </div>
            <div className="orb-wrap">
              <canvas className="orb" id="orb" />
            </div>
            <div className="caller">
              <p className="caller-name">Maria Delgado</p>
              <p className="caller-meta">Tenant, Alder Street Apartments</p>
              <p className="mono caller-num">(512) 555-0143</p>
            </div>
            <div className="speaking">
              <span className="spk spk-ring">Ringing</span>
              <span className="spk spk-agent">Agent speaking</span>
              <span className="spk spk-tenant">Maria speaking</span>
            </div>
          </div>
          <div className="stage-col st-tx" aria-hidden="true">
            <div className="st-head"><span>Live transcript</span><span className="st-stamp">Tue, Oct 3, 2:47 AM</span></div>
            <div className="tx-viewport">
              <ol className="tx-list" id="hero-tx" />
            </div>
          </div>
          <div className="stage-col st-pms" aria-hidden="true">
            <div className="pms-bar">
              <span className="pms-dots"><i /><i /><i /></span>
              <span className="pms-title">Work orders</span>
              <span className="pms-tag">Alder Street Apartments</span>
            </div>
            <div className="pms-filters">
              <span className="chip on">Open{' '}<b>14</b></span>
              <span className="chip chip-urgent">
                Urgent{' '}
                <b className="cu-n"><span className="cu-0">0</span><span className="cu-1">1</span></b>
              </span>
              <span className="chip">Scheduled{' '}<b>6</b></span>
            </div>
            <div className="wo-list">
              <article className="wo-new" id="wo-new">
                <header>
                  <span className="mono wo-id">WO-4821<small>Plumbing</small></span>
                  <span className="wo-status">
                    <span className="s-draft"><i />Filling from call</span>
                    <span className="s-done">Vendor dispatched</span>
                  </span>
                </header>
                <dl className="wo-fields">
                  <div className="f" data-f="tenant">
                    <dt>Tenant</dt>
                    <dd><span className="ph" /><span className="v">Maria Delgado</span></dd>
                  </div>
                  <div className="f" data-f="unit">
                    <dt>Unit</dt>
                    <dd><span className="ph" /><span className="v">1420 Alder St, 3B</span></dd>
                  </div>
                  <div className="f f-wide" data-f="issue">
                    <dt>Issue</dt>
                    <dd>
                      <span className="ph" />
                      <span className="v">Active leak, kitchen sink supply line</span>
                    </dd>
                  </div>
                  <div className="f" data-f="priority">
                    <dt>Priority</dt>
                    <dd>
                      <span className="ph" />
                      <span className="v"><span className="pill pill-urgent">Urgent</span></span>
                    </dd>
                  </div>
                  <div className="f" data-f="vendor">
                    <dt>Vendor</dt>
                    <dd><span className="ph" /><span className="v">Lone Star Plumbing</span></dd>
                  </div>
                  <div className="f f-wide" data-f="eta">
                    <dt>Arrival</dt>
                    <dd>
                      <span className="ph" />
                      <span className="v">3:30 AM, tenant notified by text</span>
                    </dd>
                  </div>
                </dl>
                <footer className="wo-src">
                  <svg className="ic"><use href="#i-spark" /></svg>
                  Created by your voice agent during the call
                </footer>
              </article>
              <div className="wo-row">
                <span className="mono">WO-4819</span>
                <span className="t">HVAC not cooling<small>The Linden, 204</small></span>
                <span className="pill pill-line">Thu 9 AM</span>
              </div>
              <div className="wo-row">
                <span className="mono">WO-4817</span>
                <span className="t">Garbage disposal jammed<small>Alder St, 1A</small></span>
                <span className="pill pill-line">In progress</span>
              </div>
              <div className="wo-row">
                <span className="mono">WO-4812</span>
                <span className="t">Smoke detector chirping<small>Riverside Lofts, 5C</small></span>
                <span className="pill pill-line">Done</span>
              </div>
            </div>
            <div className="sms-toast" id="sms-toast">
              <svg className="ic"><use href="#i-msg" /></svg>
              <div><b>Text sent to Maria</b>Lone Star Plumbing is on the way. Expected 3:30 AM.</div>
            </div>
          </div>
        </figure>
        <div className="stage-caption">
          <span>A sample after-hours call, played in real time.</span>
          <button className="replay" type="button" id="hero-replay"><svg className="ic"><use href="#i-phone" /></svg>Replay the call</button>
        </div>
      </div>
    </section>
  );
}
