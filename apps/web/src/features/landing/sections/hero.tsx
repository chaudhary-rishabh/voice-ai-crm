import { HeroSkyline } from './hero-skyline';
import { HeroStage } from './hero-stage';

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-bg" aria-hidden="true" />
      <HeroSkyline />
      <HeroStage />
    </section>
  );
}
