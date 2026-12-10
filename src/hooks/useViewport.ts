/**
 * Viewport, Orientation & Touch Capability Hook
 * Detects portrait vs landscape, mobile/tablet breakpoints, and coarse pointer input.
 */

import { useEffect, useState } from 'react';

export interface ViewportState {
  width: number;
  height: number;
  isPortrait: boolean;
  isMobile: boolean;
  isCompactLandscape: boolean;
  hasTouch: boolean;
}

function getViewportState(): ViewportState {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const height = typeof window !== 'undefined' ? window.innerHeight : 720;
  const isPortrait = height > width;
  const isMobile = width < 768 || (height < 520 && width < 960);
  const isCompactLandscape = !isPortrait && height < 520;
  const hasTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches);

  return {
    width,
    height,
    isPortrait,
    isMobile,
    isCompactLandscape,
    hasTouch,
  };
}

export function useViewport(): ViewportState {
  const [state, setState] = useState<ViewportState>(getViewportState);

  useEffect(() => {
    const update = () => setState(getViewportState());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return state;
}
