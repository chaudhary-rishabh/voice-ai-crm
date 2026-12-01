'use client';

import { useEffect } from 'react';
import { mountLanding } from './engine';

export function LandingEngine() {
  useEffect(() => {
    mountLanding();
  }, []);
  return null;
}
