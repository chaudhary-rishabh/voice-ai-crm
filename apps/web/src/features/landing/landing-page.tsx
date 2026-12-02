import { AuthModal } from './auth-modal';
import { LandingEngine } from './landing-engine';
import { Day } from './sections/day';
import { Faq } from './sections/faq';
import { Features } from './sections/features';
import { FinalCta } from './sections/final-cta';
import { Footer } from './sections/footer';
import { Hero } from './sections/hero';
import { How } from './sections/how';
import { IconSprite } from './sections/icon-sprite';
import { Logos } from './sections/logos';
import { Metrics } from './sections/metrics';
import { Night } from './sections/night';
import { Nav } from './sections/nav';
import { Places } from './sections/places';
import { Platform } from './sections/platform';
import { Pricing } from './sections/pricing';
import { Screens } from './sections/screens';
import { Sky } from './sections/sky';
import { Voice } from './sections/voice';

export function LandingPage() {
  return (
    <>
      <IconSprite />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Sky />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Logos />
        <Places />
        <Day />
        <Night />
        <Voice />
        <Features />
        <Platform />
        <Metrics />
        <How />
        <Screens />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <AuthModal />
      <LandingEngine />
    </>
  );
}
