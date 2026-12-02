import { LoopVideo } from '../media';

export function Night() {
  return (
    <section className="sec night-sec" aria-labelledby="night-h">
      <div className="wrap">
        <div className="night">
          <LoopVideo
            src="https://videos.pexels.com/video-files/9431584/9431584-hd_1280_720_25fps.mp4"
            poster="https://images.pexels.com/videos/9431584/apartment-buildings-asia-buildings-city-9431584.jpeg?auto=compress&cs=tinysrgb&w=1280"
            label="video of apartment windows lit up at night"
          />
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
