import { RemotePhoto } from '../media';

const DOORS = [
  {
    cls: 'door-tall',
    src: 'https://cf.bstatic.com/xdata/images/hotel/max1024x768/837541822.jpg?k=1f5b9b40351c485dcfaaadbb902774421320811f5ab3a7b83e9dc7418245bd18&o=',
    alt: 'Apartment living room with a sofa, coffee table and floor-to-ceiling windows over the city',
    title: 'High-rise apartments',
    text: 'Elevator outages, noise complaints and amenity bookings logged with the floor and unit.',
  },
  {
    cls: 'door-short',
    src: 'https://media.istockphoto.com/id/1222685562/photo/laguna-niguel-california.jpg?s=612x612&w=0&k=20&c=ojYjOtetvdd-SCrsMcTPzMT8G5H0ouOwWDL0HSJd7QY=',
    alt: 'Aerial view of a suburban neighborhood with palm trees and backyard pools',
    title: 'Single-family communities',
    text: 'Homes across town, one number, every caller matched to the right address.',
  },
  {
    cls: 'door-short door-face',
    src: 'https://media.istockphoto.com/id/1137444207/photo/portrait-of-happy-family-against-house.jpg?s=612x612&w=0&k=20&c=WEknWjUP9IN2ZlPjDW-9zGZNsSY6ZeM-ZQomrezk7ow=',
    alt: 'Family smiling together in front of their house',
    title: 'Move-in day',
    text: 'Keys, utilities and Wi-Fi questions answered before the boxes are unpacked.',
  },
  {
    cls: 'door-tall door-face',
    src: 'https://media.istockphoto.com/id/1603446583/photo/family-hug-and-children-in-garden-or-portrait-in-new-home-for-summer-with-smile-in-sunshine.jpg?s=612x612&w=0&k=20&c=2jTsC_4jAWqnK3clTe7AMxNhFi_YrzmpVXiTOeq-v7M=',
    alt: 'Father carrying two smiling children in the garden of their home',
    title: 'Family homes',
    text: 'Yard, heating and appliance requests sent to the right vendor at any hour, day or night.',
  },
];

function Door({ door }: { door: (typeof DOORS)[number] }) {
  return (
    <figure className={`door ${door.cls}`}>
      <RemotePhoto src={door.src} alt={door.alt} />
      <figcaption>
        <b>{door.title}</b>
        <span>{door.text}</span>
      </figcaption>
    </figure>
  );
}

export function Places() {
  const [a, b, c, d] = DOORS as [(typeof DOORS)[number], (typeof DOORS)[number], (typeof DOORS)[number], (typeof DOORS)[number]];
  return (
    <section className="sec doors-sec" id="places" aria-labelledby="places-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="places-h" className="h2 split">Built for every door you manage.</h2>
          <p className="sub">Towers, single-family homes and the families who live in them. Your agent learns the rules of each property.</p>
        </div>
        <div className="doors">
          <div className="doors-col doors-l">
            <Door door={a} />
            <Door door={b} />
          </div>
          <div className="doors-col doors-r">
            <Door door={c} />
            <Door door={d} />
          </div>
        </div>
      </div>
    </section>
  );
}
