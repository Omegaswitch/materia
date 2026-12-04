'use client';
import { useEffect } from 'react';

// Click a render or kit picture to see it larger. Ported from GMK Liminal's gallery (src/lightbox.js): the picture itself
// travels from where it sits on the page to the middle of the screen, and back on close, so the eye follows one object
// instead of a pop-up appearing. Web Animations API, transform and opacity only; closing is the opening played backwards,
// so closing (or clicking again) halfway through stays smooth. Previous / Next, the arrow keys or a swipe step through the
// pictures of the same section.
// Materia's own: the picture itself is the opener (img.zoom), not a button laid over it, so "copy image" still lands on the
// picture; and while it is open no wheel, swipe or key reaches the page-turner (Pager.jsx) behind it.
const OPEN_MS = 760, CLOSE_RATE = 1.35, EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export default function Lightbox() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = document.createElement('div');
    box.className = 'lb'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Larger picture');
    box.innerHTML = '<div class="lb-back"></div><figure class="lb-fig"><div class="lb-frame"><img class="lb-img" alt=""></div></figure>'
      + '<button type="button" class="lb-close" aria-label="Close">Close</button>'
      + '<button type="button" class="lb-step lb-prev" aria-label="Previous picture">Prev</button>'
      + '<button type="button" class="lb-step lb-next" aria-label="Next picture">Next</button>';
    document.body.append(box);
    const back = box.querySelector('.lb-back'), frame = box.querySelector('.lb-frame'), img = box.querySelector('.lb-img');
    const closeBtn = box.querySelector('.lb-close'), steps = [...box.querySelectorAll('.lb-step')];

    let state = 'closed', anims = [], opener = null, group = [];
    const duration = reduced ? 1 : OPEN_MS;

    // shows the picture in the frame and builds the travel between its place on the page and the middle of the screen
    function show(thumb) {
      opener = thumb;
      const shown = thumb.getBoundingClientRect();
      const nw = thumb.naturalWidth || 1, nh = thumb.naturalHeight || 1;
      img.src = thumb.currentSrc || thumb.src; img.alt = thumb.alt;
      frame.style.setProperty('--ar', String(nw / nh));
      box.hidden = false;
      const to = frame.getBoundingClientRect();                   // where CSS puts it: centred, as large as fits
      const opts = { duration, easing: EASE, fill: 'both' };
      thumb.style.visibility = 'hidden';                          // the travelling copy stands in for it
      // the picture as the page shows it (object-fit: contain inside its box), grown to fill the frame
      const c = Math.min(shown.width / nw, shown.height / nh), cw = nw * c, ch = nh * c;
      const cl = shown.left + (shown.width - cw) / 2, ct = shown.top + (shown.height - ch) / 2;
      if (shown.bottom < 0 || shown.top > innerHeight) {          // off screen: it fades in where it is instead of travelling
        return [frame.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], opts),
          img.animate([{ transform: 'none' }, { transform: 'none' }], opts)];
      }
      return [
        frame.animate([{ transform: `translate(${cl - to.left}px, ${ct - to.top}px) scale(${cw / to.width}, ${ch / to.height})` }, { transform: 'none' }], opts),
        img.animate([{ transform: 'none' }, { transform: 'none' }], opts),
      ];
    }

    function open(thumb) {
      if (state !== 'closed') return;
      group = [...(thumb.closest('section') ?? document).querySelectorAll('img.zoom')];
      steps.forEach((s) => { s.hidden = group.length < 2; });
      state = 'open';
      const fade = { duration: duration * 0.5, delay: duration * 0.4, easing: 'ease-out', fill: 'both' };
      anims = [
        ...show(thumb),
        back.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'ease-out', fill: 'both' }),
        ...[closeBtn, ...steps].map((b) => b.animate([{ opacity: 0 }, { opacity: 1 }], fade)),
      ];
      closeBtn.focus({ preventScroll: true });
    }

    // the next or previous picture: a quick cross-fade in the frame; the close then travels back to that picture's place
    function step(dir) {
      if (state !== 'open' || group.length < 2) return;
      const next = group[(group.indexOf(opener) + dir + group.length) % group.length];
      let out = null;
      const swap = () => {
        out?.cancel();
        anims.slice(0, 2).forEach((a) => a.cancel());
        opener.style.visibility = '';
        const travel = show(next);
        travel.forEach((a) => a.finish());
        anims.splice(0, 2, ...travel);
        if (!reduced) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      };
      if (reduced) swap();
      else {
        out = img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
        out.finished.then(() => (state === 'open' ? swap() : out.cancel()), () => {});
      }
    }

    function close() {
      if (state !== 'open') return;
      state = 'closing';
      anims.forEach((a) => { a.updatePlaybackRate(CLOSE_RATE); a.reverse(); });
      anims[0].finished.then(() => {
        if (state !== 'closing') return;                          // opened again meanwhile
        anims.forEach((a) => a.cancel());
        box.hidden = true; state = 'closed';
        opener.style.visibility = '';
        opener.focus({ preventScroll: true }); opener = null;
      }, () => {});
    }

    // clicking again halfway through a close turns it round, smoothly
    function reopen() {
      state = 'open';
      anims.forEach((a) => { a.updatePlaybackRate(1); a.reverse(); });
    }

    const onClick = (e) => {
      const t = e.target;
      const zoom = t.closest?.('img.zoom');
      if (zoom && box.hidden) { e.preventDefault(); open(zoom); return; }
      const s = t.closest?.('.lb-step');
      if (s) { step(s.classList.contains('lb-prev') ? -1 : 1); return; }
      if (!box.hidden && box.contains(t) && (t.closest('.lb-close') || !t.closest('.lb-frame'))) { if (state === 'open') close(); else reopen(); }
    };
    const onKey = (e) => {
      if (box.hidden) {                                           // a focused picture opens on Enter or Space, like a button
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('img.zoom')) { e.preventDefault(); e.stopPropagation(); open(e.target); }
        return;
      }
      e.stopPropagation();                                        // the dialog is modal: the page-turner hears nothing
      if (e.key === 'Escape') { e.preventDefault(); if (state === 'open') close(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
      else if (e.key === 'Tab') {                                 // focus stays on the dialog's own buttons
        e.preventDefault();
        const ctl = [closeBtn, ...steps].filter((b) => !b.hidden), i = ctl.indexOf(document.activeElement);
        ctl[(i + (e.shiftKey ? -1 : 1) + ctl.length) % ctl.length].focus({ preventScroll: true });
      } else if (!['Enter', ' '].includes(e.key)) e.preventDefault();
    };
    let x0 = null;
    const onTouchStart = (e) => { e.stopPropagation(); x0 = e.touches.length === 1 ? e.touches[0].clientX : null; };
    const onTouchEnd = (e) => {
      e.stopPropagation();
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    };
    const hold = (e) => { e.preventDefault(); e.stopPropagation(); }; // the page behind stays put

    document.addEventListener('click', onClick);
    addEventListener('keydown', onKey, true);
    box.addEventListener('touchstart', onTouchStart, { passive: true });
    box.addEventListener('touchend', onTouchEnd);
    box.addEventListener('wheel', hold, { passive: false });
    box.addEventListener('touchmove', hold, { passive: false });
    return () => {
      document.removeEventListener('click', onClick);
      removeEventListener('keydown', onKey, true);
      anims.forEach((a) => a.cancel());
      box.remove();
    };
  }, []);
  return null;
}
