export function Metrics() {
  return (
    <section className="sec" aria-labelledby="met-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="met-h" className="h2 split">What a saved day looks like</h2>
          <p className="sub">Typical results for a mid-size property team. Yours will depend on your portfolio and call volume.</p>
        </div>
        <div className="metrics">
          <div className="metric">
            <p className="m-num"><span className="count" data-to="0.8" data-dec="1">0.8</span><span className="u">sec</span></p>
            <p className="m-lbl">median time to answer, day or night</p>
          </div>
          <div className="metric cool">
            <p className="m-num"><span className="count" data-to="41">41</span><span className="u">%</span></p>
            <p className="m-lbl">of tenant calls arrive after 6 PM or on weekends</p>
          </div>
          <div className="metric cool">
            <p className="m-num"><span className="count" data-to="94">94</span><span className="u">%</span></p>
            <p className="m-lbl">of calls resolved without a staff member</p>
          </div>
          <div className="metric warm">
            <p className="m-num"><span className="count" data-to="6.5" data-dec="1">6.5</span><span className="u">hrs</span></p>
            <p className="m-lbl">returned to each property manager, every day</p>
          </div>
        </div>
        <figure className="hourly">
          <figcaption className="hourly-head">
            <span className="hh-t">When tenants call, by hour of day</span>
            <span className="hh-k"><i className="k-ai" />After 6 PM and before 8 AM: answered by your agent</span>
            <span className="hh-k"><i className="k-team" />Office hours</span>
          </figcaption>
          <div className="hbars" role="img" aria-label="Bar chart of call volume by hour. Calls peak between 9 AM and 3 PM, but a steady share arrives between 6 PM and 8 AM, when the voice agent answers.">
            <i className="ah" style={{ '--v': 0.188, '--i': 0 }} />
            <i className="ah" style={{ '--v': 0.125, '--i': 1 }} />
            <i className="ah" style={{ '--v': 0.125, '--i': 2 }} />
            <i className="ah" style={{ '--v': 0.062, '--i': 3 }} />
            <i className="ah" style={{ '--v': 0.062, '--i': 4 }} />
            <i className="ah" style={{ '--v': 0.125, '--i': 5 }} />
            <i className="ah" style={{ '--v': 0.25, '--i': 6 }} />
            <i className="ah" style={{ '--v': 0.5, '--i': 7 }} />
            <i className="" style={{ '--v': 0.875, '--i': 8 }} />
            <i className="" style={{ '--v': 1, '--i': 9 }} />
            <i className="" style={{ '--v': 0.938, '--i': 10 }} />
            <i className="" style={{ '--v': 0.875, '--i': 11 }} />
            <i className="" style={{ '--v': 0.812, '--i': 12 }} />
            <i className="" style={{ '--v': 0.875, '--i': 13 }} />
            <i className="" style={{ '--v': 0.938, '--i': 14 }} />
            <i className="" style={{ '--v': 0.875, '--i': 15 }} />
            <i className="" style={{ '--v': 0.812, '--i': 16 }} />
            <i className="" style={{ '--v': 0.75, '--i': 17 }} />
            <i className="ah" style={{ '--v': 0.688, '--i': 18 }} />
            <i className="ah" style={{ '--v': 0.625, '--i': 19 }} />
            <i className="ah" style={{ '--v': 0.562, '--i': 20 }} />
            <i className="ah" style={{ '--v': 0.5, '--i': 21 }} />
            <i className="ah" style={{ '--v': 0.375, '--i': 22 }} />
            <i className="ah" style={{ '--v': 0.25, '--i': 23 }} />
          </div>
          <div className="hticks" aria-hidden="true">
            <span>12 AM</span>
            <span>6 AM</span>
            <span>Noon</span>
            <span>6 PM</span>
            <span>12 AM</span>
          </div>
        </figure>
        <p className="fine">Sample figures for illustration.</p>
      </div>
    </section>
  );
}
