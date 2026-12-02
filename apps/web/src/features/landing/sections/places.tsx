import { Photo, RemotePhoto } from '../media';

const PHOTOS = {
  highRise:
    'https://cf.bstatic.com/xdata/images/hotel/max1024x768/837541822.jpg?k=1f5b9b40351c485dcfaaadbb902774421320811f5ab3a7b83e9dc7418245bd18&o=',
  neighborhood:
    'https://media.istockphoto.com/id/1222685562/photo/laguna-niguel-california.jpg?s=612x612&w=0&k=20&c=ojYjOtetvdd-SCrsMcTPzMT8G5H0ouOwWDL0HSJd7QY=',
  moveIn:
    'https://media.istockphoto.com/id/1137444207/photo/portrait-of-happy-family-against-house.jpg?s=612x612&w=0&k=20&c=WEknWjUP9IN2ZlPjDW-9zGZNsSY6ZeM-ZQomrezk7ow=',
  garden:
    'https://media.istockphoto.com/id/1603446583/photo/family-hug-and-children-in-garden-or-portrait-in-new-home-for-summer-with-smile-in-sunshine.jpg?s=612x612&w=0&k=20&c=2jTsC_4jAWqnK3clTe7AMxNhFi_YrzmpVXiTOeq-v7M=',
  courtyard:
    'https://img.magnific.com/free-photo/playful-mood-smiling-young-adult-man-casual-clothes-holding-enthusiastic-school-age-daughter-back-woman-with-child-with-back-camera-courtyard-country-house_259150-59387.jpg?semt=ais_hybrid&w=1200&q=80',
  renewal: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMhk3TVqoNidB6aeeTjs7UUHL5blxwt2qjDjwwg-2C3w&s=10',
};

export function Places() {
  return (
    <section className="sec" id="places" aria-labelledby="places-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="places-h" className="h2 split">Built for every door you manage.</h2>
          <p className="sub">Towers, single-family homes and small buildings, and the families who live in them. Your agent learns the rules of each property.</p>
        </div>
        <div className="places">
          <figure className="place pl-a">
            <RemotePhoto src={PHOTOS.highRise} alt="Apartment living room with a sofa, coffee table and floor-to-ceiling windows over the city" />
            <figcaption>
              <b>High-rise apartments</b>
              <span>Elevator outages, noise complaints and amenity bookings logged with the floor and unit.</span>
            </figcaption>
          </figure>
          <figure className="place pl-b">
            <RemotePhoto src={PHOTOS.neighborhood} alt="Aerial view of a suburban neighborhood with palm trees and backyard pools" />
            <figcaption>
              <b>Single-family communities</b>
              <span>Homes across town, one number. Every caller is matched to the right address.</span>
            </figcaption>
          </figure>
          <figure className="place pl-c">
            <RemotePhoto src={PHOTOS.moveIn} alt="Family smiling together in front of their house" />
            <figcaption>
              <b>Move-in day</b>
              <span>Keys, utilities and Wi-Fi questions answered before the boxes are unpacked.</span>
            </figcaption>
          </figure>
          <figure className="place pl-d">
            <RemotePhoto src={PHOTOS.garden} alt="Father carrying two smiling children in the garden of their home" />
            <figcaption>
              <b>Family homes</b>
              <span>Yard, heating and appliance requests sent to the right vendor at any hour.</span>
            </figcaption>
          </figure>
          <figure className="place pl-e">
            <RemotePhoto src={PHOTOS.courtyard} alt="Parents playing with their children in the courtyard of a country house" />
            <figcaption>
              <b>Long-term residents</b>
              <span>Pet requests, parking permits and renewals handled without a trip to the office.</span>
            </figcaption>
          </figure>
          <figure className="place pl-f">
            <RemotePhoto src={PHOTOS.renewal} alt="Parents carrying their child on their shoulders in front of a house" />
            <figcaption>
              <b>Renewals that stick</b>
              <span>Offers go out 90 days early and residents can accept by phone.</span>
            </figcaption>
          </figure>
          <figure className="place pl-g">
            <Photo id="photo-1779431085067-b7a78f485afa" alt="Brick apartment building with a white outdoor staircase" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 25vw" />
            <figcaption>
              <b>Small multifamily</b>
              <span>Four units or forty, each owner gets the same answers and the same records.</span>
            </figcaption>
          </figure>
        </div>
        <p className="fine">Photography from Unsplash, iStock, Freepik and Booking.com.</p>
      </div>
    </section>
  );
}
