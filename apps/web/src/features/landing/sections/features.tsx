import { Photo } from '../media';

export function Features() {
  return (
    <section className="sec spot-zone" id="features" aria-labelledby="feat-h" style={{ paddingTop: 0 }}>
      <div className="spot-clip" aria-hidden="true">
        <div className="spot" />
      </div>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="feat-h" className="h2 split">The PMS and CRM your agents write to.</h2>
          <p className="sub">Rent, leases, maintenance, leads and owners in one system, shared by your team and your voice agents.</p>
        </div>
        <div className="bento">
          <article className="tile tile-a tilt" data-play="">
            <span className="sheen" aria-hidden="true" />
            <div className="tile-h">
              <div>
                <h3>Rent collection</h3>
                <p>
                  ACH, card and cash-network payments post to the ledger automatically, with late fees applied by your rules.
                </p>
              </div>
              <span className="tag">PMS</span>
            </div>
            <div className="tile-ui rt" aria-hidden="true">
              <div>
                <p className="rt-total"><span id="rt-total">$184,320</span><small>collected of $196,500 for October</small></p>
                <div className="bar"><i id="rt-bar" style={{ transform: 'scaleX(.938)' }} /></div>
                <div className="rt-split">
                  <span>ACH{' '}<b>78%</b></span>
                  <span>Card{' '}<b>17%</b></span>
                  <span>Other{' '}<b>5%</b></span>
                </div>
              </div>
              <div className="feed">
                <ul id="rt-feed">
                  <li>
                    <span>Maria Delgado<small>Alder St, 3B, ACH</small></span>
                    <span className="amt">$1,650</span>
                  </li>
                  <li>
                    <span>Owen Fitzgerald<small>The Linden, 112, card</small></span>
                    <span className="amt">$1,940</span>
                  </li>
                  <li>
                    <span>Grace Liu<small>Riverside Lofts, 2E, ACH</small></span>
                    <span className="amt">$2,275</span>
                  </li>
                  <li>
                    <span>Daniel Ortiz<small>Alder St, 6C, ACH</small></span>
                    <span className="amt">$1,580</span>
                  </li>
                </ul>
              </div>
            </div>
          </article>
          <article className="tile tile-b tilt" data-play="">
            <span className="sheen" aria-hidden="true" />
            <div className="tile-media">
              <Photo id="photo-1676210133055-eab6ef033ce3" alt="Technician repairing the pipes under a kitchen sink" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 30vw" />
            </div>
            <div className="tile-h">
              <div>
                <h3>Work orders</h3>
                <p>From the call to the vendor to the invoice.</p>
              </div>
              <span className="tag">PMS</span>
            </div>
            <div className="tile-ui" aria-hidden="true">
              <div className="kb">
                <div className="kb-col">
                  <span>New</span>
                  <div className="kc" style={{ visibility: 'hidden' }} />
                  <div className="kc">Leaky faucet<small>Linden 310</small></div>
                </div>
                <div className="kb-col">
                  <span>Scheduled</span>
                  <div className="kc">AC filter<small>Alder 2B</small></div>
                  <div className="kc">Door lock<small>Riverside 4A</small></div>
                </div>
                <div className="kb-col">
                  <span>Done</span>
                  <div className="kc">Outlet<small>Alder 5F</small></div>
                </div>
                <div className="kc kc-move">Sink leak<small>Alder 3B</small></div>
              </div>
            </div>
          </article>
          <article className="tile tile-c tilt" data-play="">
            <span className="sheen" aria-hidden="true" />
            <div className="tile-media">
              <Photo id="photo-1741156386380-0236c72eb6f9" alt="New resident holding house keys at the front door" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 30vw" />
            </div>
            <div className="tile-h">
              <div>
                <h3>Leasing pipeline</h3>
                <p>Every inquiry, tour and application in one view.</p>
              </div>
              <span className="tag tag-crm">CRM</span>
            </div>
            <div className="tile-ui" aria-hidden="true">
              <ul className="pipe">
                <li>
                  <span>Inquiries</span>
                  <span className="b"><i style={{ '--v': 1 }} /></span>
                  <span className="n">42</span>
                </li>
                <li>
                  <span>Qualified</span>
                  <span className="b"><i style={{ '--v': 0.43 }} /></span>
                  <span className="n">18</span>
                </li>
                <li>
                  <span>Tours</span>
                  <span className="b"><i style={{ '--v': 0.21 }} /></span>
                  <span className="n">9</span>
                </li>
                <li>
                  <span>Applied</span>
                  <span className="b"><i style={{ '--v': 0.12 }} /></span>
                  <span className="n">5</span>
                </li>
                <li>
                  <span>Signed</span>
                  <span className="b"><i style={{ '--v': 0.07 }} /></span>
                  <span className="n">3</span>
                </li>
              </ul>
              <p className="pipe-note"><svg className="ic"><use href="#i-spark" /></svg>7 tours booked by your agent this week</p>
            </div>
          </article>
          <article className="tile tile-d tilt" data-play="">
            <span className="sheen" aria-hidden="true" />
            <div className="tile-media">
              <Photo id="photo-1781249144368-e8e1c457482a" alt="Bright apartment living room with a sofa and kitchen bar" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 30vw" />
            </div>
            <div className="tile-h">
              <div>
                <h3>Lease renewals</h3>
                <p>Offers go out 90 days before expiry.</p>
              </div>
              <span className="tag">PMS</span>
            </div>
            <div className="tile-ui" aria-hidden="true">
              <ul className="renew">
                <li>
                  <span>Grace Liu, 2E<small>Expires Jan 31, +3.5%</small></span>
                  <span className="tg" style={{ '--d': '0s' }} />
                </li>
                <li>
                  <span>Owen Fitzgerald, 112<small>Expires Feb 14, +3.0%</small></span>
                  <span className="tg" style={{ '--d': '.6s' }} />
                </li>
                <li>
                  <span>Daniel Ortiz, 6C<small>Expires Feb 28, +4.0%</small></span>
                  <span className="tg" style={{ '--d': '1.2s' }} />
                </li>
              </ul>
            </div>
          </article>
          <article className="tile tile-e tilt" data-play="">
            <span className="sheen" aria-hidden="true" />
            <div className="tile-media">
              <Photo id="photo-1768913573621-c411ebe8db9d" alt="Apartment towers with swimming pools at dusk" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 30vw" />
            </div>
            <div className="tile-h">
              <div>
                <h3>Owner statements</h3>
                <p>Monthly reports owners actually read.</p>
              </div>
              <span className="tag">PMS</span>
            </div>
            <div className="tile-ui" aria-hidden="true">
              <div className="os-fig">
                <span>Income<b>$48,900</b></span>
                <span>Expenses<b>$11,240</b></span>
                <span className="net">To owner<b>$37,660</b></span>
              </div>
              <div className="spark">
                <span className="spark-w">
                  <svg viewBox="0 0 200 80" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#FF8A3D" stopOpacity=".3" />
                        <stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path className="ar" d="M0 62 L18 58 L36 60 L54 50 L72 52 L90 44 L108 46 L126 36 L144 38 L162 28 L180 24 L200 16 L200 80 L0 80z" />
                    <path className="ln" d="M0 62 L18 58 L36 60 L54 50 L72 52 L90 44 L108 46 L126 36 L144 38 L162 28 L180 24 L200 16" />
                  </svg>
                </span>
              </div>
            </div>
          </article>
          <article className="tile tile-f tilt" data-play="">
            <span className="sheen" aria-hidden="true" />
            <div className="tile-h">
              <div>
                <h3>Follow-ups that write themselves</h3>
                <p>After each call the agent drafts the next step and assigns it to the right person.</p>
              </div>
              <span className="tag tag-crm">CRM</span>
            </div>
            <div className="tile-ui" aria-hidden="true">
              <ul className="fu">
                <li>
                  <span className="cb"><svg className="ic" style={{ '--d': '.2s' }}><use href="#i-check" /></svg></span>
                  <span>Send parking info to Jordan Reyes<small>Before Saturday's tour</small></span>
                  <span className="by-ai"><svg className="ic"><use href="#i-spark" /></svg>Drafted by agent</span>
                </li>
                <li>
                  <span className="cb"><svg className="ic" style={{ '--d': '1.2s' }}><use href="#i-check" /></svg></span>
                  <span>
                    Confirm repair with Maria Delgado
                    <small>After Lone Star Plumbing closes WO-4821</small>
                  </span>
                  <span className="by-ai"><svg className="ic"><use href="#i-spark" /></svg>Drafted by agent</span>
                </li>
                <li>
                  <span className="cb"><svg className="ic" style={{ '--d': '2.2s' }}><use href="#i-check" /></svg></span>
                  <span>Call Marcus Okafor if unpaid Friday<small>Promise to pay, $2,150</small></span>
                  <span className="by-ai"><svg className="ic"><use href="#i-spark" /></svg>Drafted by agent</span>
                </li>
              </ul>
            </div>
          </article>
          <article className="tile tile-g tilt" data-play="">
            <span className="sheen" aria-hidden="true" />
            <div className="tile-h">
              <div>
                <h3>One timeline per person</h3>
                <p>Calls, payments, repairs and messages on a single record for every tenant, owner and lead.</p>
              </div>
              <span className="tag tag-crm">CRM</span>
            </div>
            <div className="tile-ui" aria-hidden="true">
              <div className="ct-head">
                <span className="av">MD</span>
                <span><b>Maria Delgado</b><small>Tenant since 2022, Alder St 3B</small></span>
              </div>
              <ol className="tl">
                <li style={{ '--i': 0, '--c': 'var(--tide)' }}>Called after hours about a leak<small>2:47 AM</small></li>
                <li style={{ '--i': 1, '--c': 'var(--gold)' }}>WO-4821 opened, urgent<small>2:48 AM</small></li>
                <li style={{ '--i': 2, '--c': 'var(--tide)' }}>Texted plumber arrival time<small>2:48 AM</small></li>
                <li style={{ '--i': 3, '--c': 'var(--gold)' }}>October rent paid, $1,650<small>9:12 AM</small></li>
              </ol>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
