import { LoopVideo, Photo } from '../media';

const pexels = (id: number, file: string) => `https://videos.pexels.com/video-files/${id}/${file}`;
const poster = (id: number, name: string) => `https://images.pexels.com/videos/${id}/${name}.jpeg?auto=compress&cs=tinysrgb&w=1280`;

export function Places() {
  return (
    <section className="sec" id="places" aria-labelledby="places-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="places-h" className="h2 split">Built for every door you manage.</h2>
          <p className="sub">Garden communities, towers, single-family homes and walk-ups. Your agent learns the rules of each property.</p>
        </div>
        <div className="places">
          <figure className="place pl-a">
            <LoopVideo
              src={pexels(33835970, '14359681_1280_720_60fps.mp4')}
              poster={poster(33835970, 'pexels-photo-33835970')}
              label="aerial video of a garden apartment community"
            />
            <figcaption>
              <b>Garden communities</b>
              <span>Gate codes, pool hours and package rooms, answered for every building on the map.</span>
            </figcaption>
          </figure>
          <figure className="place pl-b">
            <Photo id="photo-1624204386084-dd8c05e32226" alt="Modern apartment building with glass balconies reflecting a pink evening sky" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 40vw" />
            <figcaption>
              <b>Mid- and high-rise</b>
              <span>Elevator outages and noise complaints logged with the floor and unit.</span>
            </figcaption>
          </figure>
          <figure className="place pl-c">
            <Photo id="photo-1555636222-cae831e670b3" alt="Quiet suburban street lined with single-family homes, palm trees and lawns" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 40vw" />
            <figcaption>
              <b>Single-family rentals</b>
              <span>Homes across town, one number. Every caller is matched to the right address.</span>
            </figcaption>
          </figure>
          <figure className="place pl-d">
            <Photo id="photo-1788493293698-12897138216d" alt="Row of brownstone houses with stoops and potted plants along a city street" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 33vw" />
            <figcaption>
              <b>Urban walk-ups</b>
              <span>Radiators, buzzers and leaks in older buildings go straight to your vendors.</span>
            </figcaption>
          </figure>
          <figure className="place pl-e">
            <LoopVideo
              src={pexels(40369656, '17250286_1280_720_30fps.mp4')}
              poster={poster(40369656, 'pexels-photo-40369656')}
              label="aerial video of an apartment complex pool"
            />
            <figcaption>
              <b>Amenity-rich communities</b>
              <span>Tours booked and amenity rules explained before your leasing team logs in.</span>
            </figcaption>
          </figure>
          <figure className="place pl-f">
            <Photo id="photo-1779431085067-b7a78f485afa" alt="Brick apartment building with a white outdoor staircase" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 100vw, 33vw" />
            <figcaption>
              <b>Small multifamily</b>
              <span>Four units or forty, each owner gets the same answers and the same records.</span>
            </figcaption>
          </figure>
        </div>
        <p className="fine">Photography from Unsplash. Video from Pexels.</p>
      </div>
    </section>
  );
}
