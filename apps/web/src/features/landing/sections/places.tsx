import { RemotePhoto } from '../media';

type DoorCard = { cls: string; src: string; alt: string; title: string; text: string };

const LEFT: DoorCard[] = [
  {
    cls: 'door-tall',
    src: 'https://img.magnific.com/premium-photo/oceanfront-homes-malibu-beach-california_165988-1235.jpg?semt=ais_hybrid&w=1200&q=80',
    alt: 'Oceanfront homes along Malibu beach with palm trees',
    title: 'Coastal homes',
    text: 'Storm prep, guest arrivals and beach access questions answered around the clock.',
  },
  {
    cls: 'door-short',
    src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQh7MLwzMrngB0H_SLzCVUCCD_EwxK2lKDuAmasMiuh9VXK6_5g347ZFRnr&s=10',
    alt: 'Row of houses on a neighborhood street',
    title: 'Single-family streets',
    text: 'Homes across town, one number, every caller matched to the right address.',
  },
];

const RIGHT: DoorCard[] = [
  {
    cls: 'door-short door-face',
    src: 'https://img.magnific.com/free-photo/playful-mood-smiling-young-adult-man-casual-clothes-holding-enthusiastic-school-age-daughter-back-woman-with-child-with-back-camera-courtyard-country-house_259150-59387.jpg?semt=ais_hybrid&w=1200&q=80',
    alt: 'Parents playing with their children in the courtyard of their house',
    title: 'Long-term residents',
    text: 'Pet requests, parking permits and renewals handled without a trip to the office.',
  },
  {
    cls: 'door-tall door-face',
    src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMhk3TVqoNidB6aeeTjs7UUHL5blxwt2qjDjwwg-2C3w&s=10',
    alt: 'Parents carrying their child on their shoulders in front of their home',
    title: 'Family homes',
    text: 'Yard, heating and appliance requests sent to the right vendor at any hour, day or night.',
  },
];

function Door({ door }: { door: DoorCard }) {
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
  return (
    <section className="sec doors-sec" id="places" aria-labelledby="places-h">
      <div className="wrap doors-wrap">
        <div className="doors-head">
          <h2 id="places-h" className="h2 split">Built for every door you manage.</h2>
          <p className="sub">Coastal homes, quiet streets and the families who live in them. Your agent learns the rules of each property.</p>
        </div>
        <div className="doors">
          <div className="doors-col doors-l">
            {LEFT.map((d) => (
              <Door key={d.title} door={d} />
            ))}
          </div>
          <div className="doors-col doors-r">
            {RIGHT.map((d) => (
              <Door key={d.title} door={d} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
