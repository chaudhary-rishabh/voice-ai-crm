export function Night() {
  return (
    <section className="sec night-sec" aria-labelledby="night-h">
      <div className="wrap">
        <div className="night">
          <figure className="night-art">
            <img
              src="https://static.vecteezy.com/system/resources/thumbnails/065/735/255/large/urban-night-scene-with-glowing-window-in-high-rise-building-against-dark-sky-photo.jpeg"
              alt="One window glowing in a dark high-rise at night"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </figure>
          <div className="night-copy">
            <p className="night-time mono">2:47 AM</p>
            <h2 id="night-h" className="night-h">The office is dark. The phones aren’t.</h2>
            <p className="night-p">
              A tenant calls about a leak. Your agent answers on the first ring, walks them through shutting off the water and has a plumber on the way before anyone on your team wakes up.
            </p>
            <div className="cta-row">
              <a className="btn btn-primary magnetic" href="#demo" data-start-demo="">
                <span><svg className="ic"><use href="#i-phone" /></svg>Call the agent</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
