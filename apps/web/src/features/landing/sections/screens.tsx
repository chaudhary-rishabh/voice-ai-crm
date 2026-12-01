export function Screens() {
  return (
    <section className="sec" id="screens" aria-labelledby="shots-h" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head">
          <div style={{ gridColumn: '1 / span 7' }}>
            <h2 id="shots-h" className="h2 split">What’s waiting for you in the morning.</h2>
          </div>
          <p className="sub">Real screens from the product, filled in by the agent overnight.</p>
        </div>
        <div className="shots">
          <figure className="shot shot-feat tilt">
            <span className="sheen" aria-hidden="true" />
            <div className="shot-img">
              <img src="/shots/call.webp" alt="Call record showing an emergency escalation, the transcript and five tool calls" width="1104" height="760" loading="lazy" decoding="async" />
            </div>
            <figcaption>
              <b>Every call, start to finish</b>
              <span>Transcript, summary and each step the agent took.</span>
            </figcaption>
          </figure>
          <div className="shots-stack">
            <figure className="shot tilt">
              <span className="sheen" aria-hidden="true" />
              <div className="shot-img">
                <img src="/shots/work-orders.webp" alt="Work order list with an emergency ceiling leak at the top" width="966" height="285" loading="lazy" decoding="async" />
              </div>
              <figcaption>
                <b>Repairs, already triaged</b>
                <span>Emergencies flagged before anyone opens the queue.</span>
              </figcaption>
            </figure>
            <figure className="shot tilt">
              <span className="sheen" aria-hidden="true" />
              <div className="shot-img">
                <img src="/shots/rent-calls.webp" alt="Rent call queue with skipped residents who already paid or opted out" width="966" height="356" loading="lazy" decoding="async" />
              </div>
              <figcaption>
                <b>Rent calls that check first</b>
                <span>Live balance, calling hours and opt-outs, every time.</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
