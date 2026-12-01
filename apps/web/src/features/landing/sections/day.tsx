export function Day() {
  return (
    <section className="day" id="day" aria-labelledby="day-h">
      <div className="wrap day-intro">
        <h2 id="day-h" className="h2 split">A day with Daysaver</h2>
        <p className="sub">
          Follow one Tuesday at a 214-unit building in Austin, from a 2:47 AM emergency to the end of the workday. Scroll to move the clock.
        </p>
      </div>
      <div className="day-track" id="day-track">
        <div className="day-sticky">
          <div className="wrap">
            <div className="day-grid">
              <div className="day-clock" aria-hidden="true">
                <svg className="dial" viewBox="0 0 240 240">
                  <defs>
                    <radialGradient id="sunGlow">
                      <stop offset="0" stopColor="#FF8A3D" stopOpacity=".6" />
                      <stop offset="1" stopColor="#FF6A1A" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="moonGlow">
                      <stop offset="0" stopColor="#B4A293" stopOpacity=".4" />
                      <stop offset="1" stopColor="#B4A293" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <path className="ring-day" d="M20 120a100 100 0 0 1 200 0" fill="none" strokeWidth="1" />
                  <path className="ring-night" d="M20 120a100 100 0 0 0 200 0" fill="none" strokeWidth="1" strokeDasharray="2 4" />
                  <g id="dial-ticks" />
                  <line className="horizon" x1="0" y1="120" x2="240" y2="120" strokeWidth="1" />
                  <text x="120" y="54" textAnchor="middle">noon</text>
                  <text x="44" y="138" textAnchor="middle">6 AM</text>
                  <text x="196" y="138" textAnchor="middle">6 PM</text>
                  <g className="sun-g" id="sun-g">
                    <circle className="moon-glow" cx="120" cy="220" r="22" />
                    <circle className="sun-glow" cx="120" cy="220" r="26" />
                    <circle className="moon-b" cx="120" cy="220" r="7.5" />
                    <circle className="sun-b" cx="120" cy="220" r="9" />
                  </g>
                </svg>
                <div>
                  <p className="day-time num" id="day-time">
                    <span className="d">2</span>
                    <span className="colon">:</span>
                    <span className="d">4</span>
                    <span className="d">7</span>
                    <span className="ap">AM</span>
                  </p>
                  <p className="day-time-sub" id="day-time-sub">Tuesday, before sunrise</p>
                </div>
              </div>
              <div className="ch" data-ch="0">
                <div className="ch-copy">
                  <p className="ch-time">2:47 AM</p>
                  <h3 className="h3">The pipe bursts. You stay asleep.</h3>
                  <p>
                    Maria in 3B calls about water under her sink. Your agent answers on the first ring, talks her through the shutoff valve, opens an urgent work order and dispatches your on-call plumber. Nobody wakes you.
                  </p>
                </div>
                <div className="ch-scene">
                  <div className="sc-night">
                    <div className="phone m-hide">
                      <p className="ph-date">Tuesday, October 3</p>
                      <p className="ph-time">2:47</p>
                      <span className="ph-focus"><svg className="ic"><use href="#i-moon" /></svg>Sleep focus on</span>
                      <div className="ph-note s-step" data-at=".86">
                        <b><span>Daysaver</span><span>now</span></b>
                        1 urgent issue handled overnight. Details in your 7:00 AM briefing.
                      </div>
                      <span className="ph-home" />
                    </div>
                    <div className="win">
                      <div className="win-bar">
                        <span className="t">Agent activity</span>
                        <span className="r">Alder Street Apartments</span>
                      </div>
                      <ol className="log win-body">
                        <li className="s-step" data-at=".04">
                          <span className="mono">2:47:03</span>
                          <svg className="ic"><use href="#i-phone" /></svg>
                          <span>
                            Call answered on the first ring
                            <small>Maria Delgado, Unit 3B</small>
                          </span>
                        </li>
                        <li className="s-step" data-at=".16">
                          <span className="mono">2:47:38</span>
                          <svg className="ic"><use href="#i-drop" /></svg>
                          <span>
                            Triaged as an active leak
                            <small>Kitchen sink supply line</small>
                          </span>
                        </li>
                        <li className="s-step" data-at=".28">
                          <span className="mono">2:47:52</span>
                          <svg className="ic"><use href="#i-shield" /></svg>
                          <span>
                            Guided tenant to the shutoff valve
                            <small>Water flow stopped</small>
                          </span>
                        </li>
                        <li className="s-step" data-at=".42">
                          <span className="mono">2:48:10</span>
                          <svg className="ic"><use href="#i-doc" /></svg>
                          <span>
                            Work order WO-4821 opened
                            <small className="urgent">Priority: urgent</small>
                          </span>
                        </li>
                        <li className="s-step" data-at=".56">
                          <span className="mono">2:48:26</span>
                          <svg className="ic"><use href="#i-wrench" /></svg>
                          <span>
                            On-call vendor dispatched
                            <small>Lone Star Plumbing, arriving 3:30 AM</small>
                          </span>
                        </li>
                        <li className="s-step m-hide" data-at=".68">
                          <span className="mono">2:48:41</span>
                          <svg className="ic"><use href="#i-msg" /></svg>
                          <span>Arrival time texted to Maria</span>
                        </li>
                        <li className="s-step" data-at=".78">
                          <span className="mono">2:49:02</span>
                          <svg className="ic"><use href="#i-bell" /></svg>
                          <span>
                            Added to your morning briefing
                            <small>No call to you required</small>
                          </span>
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
              <div className="ch" data-ch="1">
                <div className="ch-copy">
                  <p className="ch-time">9:00 AM</p>
                  <h3 className="h3">Rent reminders go out by voice.</h3>
                  <p>
                    Daysaver calls every tenant with an open balance, in English or Spanish, texts a payment link, and logs each promise to pay in the ledger. You watch the number climb.
                  </p>
                </div>
                <div className="ch-scene">
                  <div className="win">
                    <div className="win-bar">
                      <span className="t">Rent reminders</span>
                      <span className="r">October, day 3</span>
                    </div>
                    <div className="win-body">
                      <div className="rent-head">
                        <div>
                          <p className="rent-big"><span id="rent-count">$0</span></p>
                          <p className="rent-of">collected of $61,400 due this morning</p>
                        </div>
                        <span className="pill pill-line">
                          <span className="mini-wave" style={{ color: 'var(--tide)' }}>
                            <i />
                            <i />
                            <i />
                            <i />
                          </span>
                          {' '}6 calls in progress
                        </span>
                      </div>
                      <div className="bar"><i id="rent-bar" /></div>
                      <ul className="calls">
                        <li data-r="0">
                          <span className="av">PN</span>
                          <span className="nm">Priya Natarajan<small>Unit 2A, $1,800</small></span>
                          <span className="st">
                            <span className="q">Queued</span>
                            <span className="c">
                              <span className="mini-wave">
                                <i />
                                <i />
                                <i />
                                <i />
                              </span>
                              Calling
                            </span>
                            <span className="p">Paid $1,800</span>
                          </span>
                        </li>
                        <li data-r="1">
                          <span className="av">MO</span>
                          <span className="nm">Marcus Okafor<small>Unit 4D, $2,150</small></span>
                          <span className="st">
                            <span className="q">Queued</span>
                            <span className="c">
                              <span className="mini-wave">
                                <i />
                                <i />
                                <i />
                                <i />
                              </span>
                              Calling
                            </span>
                            <span className="pr">Promise to pay, Fri</span>
                          </span>
                        </li>
                        <li data-r="2">
                          <span className="av">LS</span>
                          <span className="nm">Lucía Serrano<small>Unit 1C, $1,650, Spanish</small></span>
                          <span className="st">
                            <span className="q">Queued</span>
                            <span className="c">
                              <span className="mini-wave">
                                <i />
                                <i />
                                <i />
                                <i />
                              </span>
                              Llamando
                            </span>
                            <span className="p">Paid $1,650</span>
                          </span>
                        </li>
                        <li data-r="3">
                          <span className="av">TB</span>
                          <span className="nm">Tyler Benson<small>Unit 3F, $1,725</small></span>
                          <span className="st">
                            <span className="q">Queued</span>
                            <span className="c">
                              <span className="mini-wave">
                                <i />
                                <i />
                                <i />
                                <i />
                              </span>
                              Calling
                            </span>
                            <span className="vm">Voicemail, link texted</span>
                          </span>
                        </li>
                        <li data-r="4" className="m-hide">
                          <span className="av">AK</span>
                          <span className="nm">Aisha Khan<small>Unit 5B, $2,100</small></span>
                          <span className="st">
                            <span className="q">Queued</span>
                            <span className="c">
                              <span className="mini-wave">
                                <i />
                                <i />
                                <i />
                                <i />
                              </span>
                              Calling
                            </span>
                            <span className="p">Paid $2,100</span>
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              <div className="ch" data-ch="2">
                <div className="ch-copy">
                  <p className="ch-time">1:00 PM</p>
                  <h3 className="h3">A lead calls. A showing gets booked.</h3>
                  <p>
                    While your leasing agent is at lunch, the voice agent qualifies a prospect on move-in date, budget, pets and income, then books a tour straight into your calendar and CRM pipeline.
                  </p>
                </div>
                <div className="ch-scene">
                  <div className="win">
                    <div className="win-bar">
                      <span className="t">New lead</span>
                      <span className="r">CRM, The Linden</span>
                    </div>
                    <div className="win-body">
                      <div className="lead-top">
                        <span className="av">JR</span>
                        <span className="nm">
                          Jordan Reyes
                          <small>(737) 555-0182, called about the 2-bedroom listing</small>
                        </span>
                      </div>
                      <div className="stages" id="lead-stages">
                        <i className="hl" />
                        <span className="on">Inquiry</span>
                        <span>Qualified</span>
                        <span>Tour booked</span>
                      </div>
                      <ul className="qual">
                        <li data-q="0">
                          <span className="k">Move-in</span>
                          <span className="v">Nov 15</span>
                          <span className="ck"><svg className="ic"><use href="#i-check" /></svg></span>
                        </li>
                        <li data-q="1">
                          <span className="k">Budget</span>
                          <span className="v">Up to $2,100</span>
                          <span className="ck"><svg className="ic"><use href="#i-check" /></svg></span>
                        </li>
                        <li data-q="2">
                          <span className="k">Pets</span>
                          <span className="v">1 cat, allowed</span>
                          <span className="ck"><svg className="ic"><use href="#i-check" /></svg></span>
                        </li>
                        <li data-q="3">
                          <span className="k">Income</span>
                          <span className="v">3.3x rent</span>
                          <span className="ck"><svg className="ic"><use href="#i-check" /></svg></span>
                        </li>
                      </ul>
                      <div className="cal" aria-hidden="true">
                        <span />
                        <span className="hd">Thu 6</span>
                        <span className="hd">Fri 7</span>
                        <span className="hd">Sat 8</span>
                        <span className="hd c4">Sun 9</span>
                        <span className="tm">10 AM</span>
                        <span className="cell busy" />
                        <span className="cell" />
                        <span className="cell busy" />
                        <span className="cell c4" />
                        <span className="tm">11 AM</span>
                        <span className="cell" />
                        <span className="cell busy" />
                        <span className="cell slot" id="lead-slot"><span className="bk">Tour: J. Reyes, #204</span></span>
                        <span className="cell c4" />
                        <span className="tm m-hide">12 PM</span>
                        <span className="cell busy m-hide" />
                        <span className="cell m-hide" />
                        <span className="cell m-hide" />
                        <span className="cell c4 m-hide" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="ch" data-ch="3">
                <div className="ch-copy">
                  <p className="ch-time">6:00 PM</p>
                  <h3 className="h3">Close the laptop on time.</h3>
                  <p>
                    Every call, payment, repair and tour from today is already logged on the right record. Open Daysaver to see what got handled while you did the work only you can do.
                  </p>
                </div>
                <div className="ch-scene">
                  <div className="win">
                    <div className="win-bar"><span className="t">Today</span><span className="r">Tuesday, Oct 3</span></div>
                    <div className="win-body">
                      <p className="saved-h">
                        You saved{' '}
                        <span className="hrs" id="hrs">0.0</span>
                        {' '}hours today.
                      </p>
                      <p className="saved-sub">Handled by your voice agents and automations, not your team.</p>
                      <div className="stats">
                        <div className="ai"><b className="cnt" data-to="37">37</b><span>Calls answered</span></div>
                        <div className="ai"><b className="cnt" data-to="9">9</b><span>After-hours calls</span></div>
                        <div>
                          <b className="cnt" data-to="12">12</b>
                          <span>Work orders opened</span>
                        </div>
                        <div className="money">
                          <b className="cnt" data-to="48210" data-fmt="usd">$48,210</b>
                          <span>Rent collected</span>
                        </div>
                        <div className="m-hide"><b className="cnt" data-to="4">4</b><span>Tours booked</span></div>
                        <div className="m-hide"><b className="cnt" data-to="26">26</b><span>Follow-ups sent</span></div>
                      </div>
                      <div className="hours">
                        <div className="hours-bar">
                          <i style={{ flex: 2.4, background: 'var(--tide)' }} />
                          <i style={{ flex: 1.8, background: 'var(--gold)' }} />
                          <i style={{ flex: 1.4, background: '#FFC9A0' }} />
                          <i style={{ flex: 0.9, background: '#E2D3C7' }} />
                        </div>
                        <div className="hours-leg">
                          <span style={{ '--c': 'var(--tide)' }}>Phones 2.4h</span>
                          <span style={{ '--c': 'var(--gold)' }}>Rent follow-up 1.8h</span>
                          <span style={{ '--c': '#FFC9A0' }}>Leasing 1.4h</span>
                          <span style={{ '--c': '#E2D3C7' }}>Vendors 0.9h</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="day-rail-wrap">
                <i className="rail-fill" id="rail-fill" aria-hidden="true" />
                <ol className="day-rail" aria-label="Jump to a time of day">
                  <li>
                    <button type="button" data-jump="0" className="on">
                      <span className="mono">2:47 AM</span>
                      <span className="rl">Emergency call</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" data-jump="1">
                      <span className="mono">9:00 AM</span>
                      <span className="rl">Rent reminders</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" data-jump="2"><span className="mono">1:00 PM</span><span className="rl">New lead</span></button>
                  </li>
                  <li>
                    <button type="button" data-jump="3"><span className="mono">6:00 PM</span><span className="rl">Your day</span></button>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
