export function Faq() {
  return (
    <section className="sec" id="faq" aria-labelledby="faq-h" style={{ paddingTop: 0 }}>
      <div className="wrap faq-grid">
        <div className="faq-side">
          <h2 id="faq-h" className="h2 split">Questions, answered</h2>
          <p className="sub">
            Something else on your mind?{' '}
            <a href="#cta">Book a demo</a>
            {' '}and ask us on the call.
          </p>
        </div>
        <div className="faq-list" id="faq-list">
          <div className="qa">
            <h3>
              <button className="qa-btn" type="button" aria-expanded="false" aria-controls="qa1" id="qb1">Does the voice agent replace my staff?<span className="pm" aria-hidden="true" /></button>
            </h3>
            <div className="qa-panel" id="qa1" role="region" aria-labelledby="qb1" hidden>
              <div className="in">
                <p>
                  No. It takes the repetitive calls: after-hours maintenance, rent reminders, showing requests and "is it still available". Anything that needs judgment, like a lease break or a dispute, goes to a person with a full summary attached.
                </p>
              </div>
            </div>
          </div>
          <div className="qa">
            <h3>
              <button className="qa-btn" type="button" aria-expanded="false" aria-controls="qa2" id="qb2">What happens in a real emergency?<span className="pm" aria-hidden="true" /></button>
            </h3>
            <div className="qa-panel" id="qa2" role="region" aria-labelledby="qb2" hidden>
              <div className="in">
                <p>
                  You define what counts as an emergency. For gas, fire, flooding or a lockout with a child inside, the agent tells the caller to contact 911 where appropriate, then calls your on-call staff until someone picks up, and logs every attempt.
                </p>
              </div>
            </div>
          </div>
          <div className="qa">
            <h3>
              <button className="qa-btn" type="button" aria-expanded="false" aria-controls="qa3" id="qb3">Can I bring my data from my current software?<span className="pm" aria-hidden="true" /></button>
            </h3>
            <div className="qa-panel" id="qa3" role="region" aria-labelledby="qb3" hidden>
              <div className="in">
                <p>
                  Yes. We import properties, units, leases, balances, vendors and contacts from spreadsheets or exports from most property management systems. Our team reviews the import with you before anything goes live.
                </p>
              </div>
            </div>
          </div>
          <div className="qa">
            <h3>
              <button className="qa-btn" type="button" aria-expanded="false" aria-controls="qa4" id="qb4">Do callers know they are talking to an AI?<span className="pm" aria-hidden="true" /></button>
            </h3>
            <div className="qa-panel" id="qa4" role="region" aria-labelledby="qb4" hidden>
              <div className="in">
                <p>
                  Yes. The agent introduces itself as an automated assistant for your property, and a caller can ask for a person at any time. Call recording notices follow the consent rules of each state you operate in.
                </p>
              </div>
            </div>
          </div>
          <div className="qa">
            <h3>
              <button className="qa-btn" type="button" aria-expanded="false" aria-controls="qa5" id="qb5">Which languages does the agent speak?<span className="pm" aria-hidden="true" /></button>
            </h3>
            <div className="qa-panel" id="qa5" role="region" aria-labelledby="qb5" hidden>
              <div className="in">
                <p>
                  English and Spanish today, switching mid-call when the caller does. Transcripts and summaries are saved in English for your team, with the original kept on the record.
                </p>
              </div>
            </div>
          </div>
          <div className="qa">
            <h3>
              <button className="qa-btn" type="button" aria-expanded="false" aria-controls="qa6" id="qb6">Is there a long-term contract?<span className="pm" aria-hidden="true" /></button>
            </h3>
            <div className="qa-panel" id="qa6" role="region" aria-labelledby="qb6" hidden>
              <div className="in">
                <p>
                  No. Monthly plans can be cancelled at any time, and annual plans include two months free. You can export all of your data whenever you like.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
