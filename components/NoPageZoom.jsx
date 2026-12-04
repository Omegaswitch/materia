'use client';
import { useEffect } from 'react';

// The page does not zoom: a pinch on a phone or a trackpad leaves the site at its size, since the pictures have their own
// zoom (click one). The viewport tag (maximum-scale=1, user-scalable=no) covers Android; iOS Safari ignores that tag, so its
// gesture events are cancelled here, as is the two-finger touchmove, and the ctrl+wheel a trackpad pinch sends on desktop
// (caught before the page-turner, so a pinch turns no page either). Keyboard and menu zoom (Ctrl/Cmd +/-) still work, for
// anyone who needs the text larger.
export default function NoPageZoom() {
  useEffect(() => {
    const stop = (e) => e.preventDefault();
    const pinch = (e) => { if (e.touches.length > 1) e.preventDefault(); };
    const wheel = (e) => { if (e.ctrlKey) { e.preventDefault(); e.stopImmediatePropagation(); } };
    const opts = { passive: false };
    document.addEventListener('gesturestart', stop, opts);
    document.addEventListener('gesturechange', stop, opts);
    document.addEventListener('touchmove', pinch, opts);
    addEventListener('wheel', wheel, { passive: false, capture: true });
    return () => {
      document.removeEventListener('gesturestart', stop);
      document.removeEventListener('gesturechange', stop);
      document.removeEventListener('touchmove', pinch);
      removeEventListener('wheel', wheel, { capture: true });
    };
  }, []);
  return null;
}
