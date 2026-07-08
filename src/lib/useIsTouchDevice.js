import { useEffect, useState } from 'react';

/**
 * Detects touch / coarse-pointer devices (typical phones & tablets).
 * Used to short-circuit expensive scroll-linked animations and effects
 * (parallax transforms, backdrop blurs, large text-shadow blurs) that
 * run smoothly on desktop GPUs but stall mobile scroll.
 */
export default function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: none) and (pointer: coarse)');
    const update = () => setIsTouch(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return isTouch;
}
