import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import {Observer} from 'gsap/Observer';

gsap.registerPlugin(Observer);

// A wheel event after this long a pause starts a new gesture. Trackpads keep sending wheel
// events for a second or more after a swipe; those count as the same gesture.
const QUIET_MS = 180;
const STEP_SECONDS = .6;
// Slow steps (see the slow option) take longer, with a softer ease.
const SLOW_SECONDS = 1.1;
// Two stops further apart than the visible screen have something taller than the screen between
// them; each swipe then moves this share of the visible screen until the rest fits.
const PAGE = .75;

// While a pinned section is on screen, each wheel notch, trackpad swipe or touch swipe moves
// exactly one step, up or down. Past the first or last step the same gesture carries the page out.
// Options, each a function returning a scroll position:
//   landing  - more stops after the last step, as a list (About us, the map, the catalogue, ...)
//   exitDown - where the gesture after the last stop lands
//   exitUp   - where the gesture before the first step lands
//   slow     - stops whose step to the next stop (and back) is slow, as a list
//   covered  - (scroll position) => pixels at the top of the screen hidden by a sticky bar there
export function stepThrough(trigger, steps, {landing, exitDown, exitUp, slow, covered} = {}) {
  // How much of the screen shows the page at a scroll position, and the most two stops can be apart
  // with everything between them fitting on the screen (a few pixels of slack).
  const visible = y => innerHeight - (covered ? covered(y) : 0);
  const tall = y => visible(y) + 4;
  // Whether anything worth reading (text, a picture, a form field, a button) lies in a band of
  // the page, given as document positions; empty padding there can be skipped.
  const CONTENT = 'main :is(p,li,dt,dd,h1,h2,h3,h4,img,input,textarea,select,button,summary,label,figcaption,a)';
  const contentIn = (top, bottom) => [...document.querySelectorAll(CONTENT)].some(el => {
    const box = el.getBoundingClientRect();
    if (!box.height || !box.width || el.closest('nav')) return false;
    const y = box.top + scrollY;
    return y < bottom - 4 && y + box.height > top + 4;
  });
  const last = steps - 1;
  const at = i => trigger.start + (trigger.end - trigger.start) * i / last;
  const stops = () => {
    const list = Array.from({length: steps}, (_, i) => at(i));
    // Stops not yet known (before measuring) are skipped.
    for (const y of landing ? landing() : []) if (Number.isFinite(y) && y > list[list.length - 1] + 1) list.push(y);
    return list;
  };
  const nearest = () => {
    const list = stops();
    let best = 0;
    list.forEach((y, i) => {if (Math.abs(y - scrollY) < Math.abs(list[best] - scrollY)) best = i;});
    return best;
  };
  // gestureAt: when the latest gesture began. stepAt: when the latest step was taken.
  // A gesture may take one step only, so a step needs a gesture that began after the last one.
  let gestureAt = 0, stepAt = -Infinity, lastWheel = -Infinity;
  let direct = false;
  let moving = false, leaving = false;
  // Trackpads send no pause between swipes: a new swipe shows up as a change of direction, or
  // as the scroll amount rising again once the last swipe's momentum has been fading. The rise
  // can be a sudden jump, or a gentle ramp from almost nothing when the fingers land mid-glide
  // (the glide stops and the new swipe builds up). Fading means at least six falling amounts in a
  // row, down to about a third of the peak, so the jitter of a slow drag doesn't count. peak is the
  // amount the fall started from; trough is the smallest amount since fading began.
  let lastSize = 0, lastSign = 0, shrinking = 0, peak = 0, trough = Infinity;
  // A turn or a rise must show in two amounts in a row to count as a new swipe. A single odd amount
  // is noise: a small backwards blip as the fingers lift off, or several amounts merged into one
  // when a frame runs long (while the next section's pictures load, say). Either used to read as
  // a second swipe and carry the page two sections. A clear turn (a mouse-wheel notch) counts at once.
  // suspect: when a possible new swipe showed up, waiting for the next amount to confirm it.
  let suspect = 0;
  const onWheel = event => {
    direct=false;
    const now = performance.now(), sign = Math.sign(event.deltaY);
    // Firefox reports mouse wheels in lines (or pages) rather than pixels.
    const size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight : 1);
    const paused = now - lastWheel >= QUIET_MS;
    const reversed = sign !== 0 && lastSign !== 0 && sign !== lastSign;
    const fading = shrinking >= 6 && lastSize <= peak * .35;
    const jump = fading && size > lastSize * 1.5 && size > 6;
    const ramp = fading && trough <= 4 && size >= Math.max(trough * 3, 10);
    if (!paused && !(reversed && size >= 40) && (reversed || jump || ramp) && !suspect) {
      // Held back: the amounts so far stay as they were, so the next one is judged against them.
      suspect = now; lastWheel = now;
      return;
    }
    // Here a turn or rise is either clear, or the second in a row: a new swipe.
    suspect = 0;
    if (paused || reversed || jump || ramp) {gestureAt = now; shrinking = 0; peak = size; trough = Infinity;}
    else if (size <= lastSize) {shrinking++; if (fading || (shrinking >= 6 && size <= peak * .35)) trough = Math.min(trough, size);}
    // Rising before any fade is the swipe still building up: the fall starts again from here.
    else if (!fading) {shrinking = 0; peak = size;}
    // Once fading, small rises are jitter.
    else trough = Math.min(trough, size);
    lastSize = size; lastSign = sign || lastSign; lastWheel = now;
  };
  let touching = false;
  const onTouch = () => {direct=false;gestureAt = performance.now(); touching = true;};
  const onTouchEnd = event => {if (!event.touches.length) touching = false;};
  addEventListener('wheel', onWheel, {passive: true, capture: true});
  addEventListener('touchstart', onTouch, {passive: true, capture: true});
  addEventListener('touchend', onTouchEnd, {passive: true, capture: true});
  addEventListener('touchcancel', onTouchEnd, {passive: true, capture: true});

  const scroller = {y: 0};
  const scrollTween = (target, duration, ease, done) => {
    scroller.y = scrollY;
    gsap.to(scroller, {
      y: target, duration, ease, overwrite: true,
      onUpdate: () => window.scrollTo({top: scroller.y, behavior: 'instant'}),
      onComplete: done
    });
  };
  // Swipes that arrive mid-step are remembered (up to two) and taken one by one as steps end.
  // A swipe the other way replaces them.
  let queued = 0;
  const go = (target, gentle = false) => {
    // A step replaces any exit still under way (its tween is overwritten and never completes).
    if (leaving) {leaving = false; take();}
    moving = true;
    scrollTween(target, gentle ? SLOW_SECONDS : STEP_SECONDS, gentle ? 'sine.inOut' : 'power2.inOut', () => {
      moving = false;
      if (queued) {const direction = Math.sign(queued); queued -= direction; stepAt = -Infinity; step(direction);}
    });
  };
  // Leaving the section: from the last banner this tips the pod off the rim.
  const leave = target => {
    release(); leaving = true; queued = 0;
    const duration = gsap.utils.clamp(.6, 1.1, Math.abs(target - scrollY) / 800);
    scrollTween(target, duration, 'power2.inOut', () => {leaving = false;});
  };

  const step = direction => {
    if (gestureAt <= stepAt || leaving) return;
    if (moving) {queued = Math.sign(queued) === direction ? gsap.utils.clamp(-2, 2, queued + direction) : direction; stepAt = performance.now(); return;}
    stepAt = performance.now();
    const list = stops(), y = scrollY, end = list[list.length - 1];
    // The next stop in the swipe's direction, from where the page is now (it may rest between
    // stops, part way through something taller than the screen).
    let next = direction > 0 ? list.findIndex(s => s > y + 2) : list.findLastIndex(s => s < y - 2);
    if (next === -1) next = direction > 0 ? list.length : -1;
    const down = exitDown && exitDown();
    // At the bottom of the page there is nothing further to scroll to.
    if (next >= list.length && end >= document.documentElement.scrollHeight - innerHeight - 1) return;
    if (next >= list.length) return leave(Number.isFinite(down) ? Math.max(end + 2, down) : end + innerHeight * .4);
    if (next < 0) {
      const up = exitUp && exitUp();
      if (Number.isFinite(up)) return leave(Math.min(trigger.start - 2, up));
      return trigger.start > 4 ? leave(Math.max(0, trigger.start - innerHeight * .4)) : undefined;
    }
    // Something taller than the screen before the next stop (an opened product, a long form):
    // move about three quarters of a screen at a time through it, so nothing is skipped, and
    // step to the stop once what is left fits on the screen.
    const target = list[next];
    const upper = Math.min(target, y), lower = Math.max(target, y);
    // The band of the page that would never be on screen: below the screen at the upper
    // position and hidden under the bar (or above the screen) at the lower one.
    if (lower - upper > tall(upper) && contentIn(upper + innerHeight, lower + (covered ? covered(lower) : 0))) {
      return go(y + direction * visible(upper) * PAGE);
    }
    // A step is slow when the upper of its two stops is one of the slow stops.
    const from = list[direction > 0 ? next - 1 : next];
    const gentle = (slow ? slow() : []).some(y => Math.abs(y - from) < 2);
    go(list[next], gentle);
  };

  const observer = Observer.create({
    target: window, type: 'wheel,touch', preventDefault: true, tolerance: 12, wheelSpeed: -1,
    onUp: () => step(1), onDown: () => step(-1)
  });
  observer.disable();
  // iPhones (Safari, and Chrome, which uses Safari's engine there) decide at the start of a touch
  // whether the browser scrolls the page; cancelling touch moves later doesn't stop it, so the
  // browser and the steps both move the page. While the steps are in charge the page is marked
  // steps-hold, whose CSS (touch-action:none) keeps the browser from scrolling from the first touch.
  // Turning it on also stops any glide the browser's own scroll was still making.
  const root = document.documentElement;
  const coarse = matchMedia('(pointer: coarse)').matches;
  let nativeAt = -Infinity;
  const take = () => {
    observer.enable();
    root.classList.add('steps-hold');
    // A glide still under way (a flick from the footer back up) is halted by briefly turning
    // off page scrolling, so it doesn't fight the step to the nearest stop.
    if (coarse && (touching || performance.now() - nativeAt < 120)) {
      const y = scrollY;
      root.style.overflow = 'hidden';
      requestAnimationFrame(() => {root.style.overflow = ''; window.scrollTo({top: y, behavior: 'instant'});});
    }
  };
  const release = () => {observer.disable(); root.classList.remove('steps-hold');};

  // The back-to-top button sets data-jumping on <html> while it scrolls the page up.
  const jumping = () => document.documentElement.dataset.jumping !== undefined;
  const cancelForLink = () => {
    gsap.killTweensOf(scroller);
    moving=false; leaving=false; queued=0; direct=true;
  };
  addEventListener('catalogue-navigation',cancelForLink);
  const settle = () => {
    if(direct) return;
    if (moving || leaving || !observer.isEnabled || jumping()) return;
    // Someone filling in the enquiry form: the browser scrolls the field above the keyboard.
    if (document.activeElement?.matches('input, textarea, select')) return;
    const list = stops(), y = scrollY;
    // Resting part way through something taller than the screen is fine: no snapping back.
    const below = list.findIndex(s => s >= y - 2), above = below - 1;
    if (below > 0 && list[below] - list[above] > tall(list[above]) && y - list[above] > 2 && list[below] - y > 2
      && contentIn(list[above] + innerHeight, list[below] + (covered ? covered(list[below]) : 0))) return;
    const target = list[nearest()];
    if (Math.abs(y - target) > 2) go(target);
  };
  // Only take over input while the section is pinned.
  const watch = () => {
    if (!moving && !leaving) nativeAt = performance.now();
    if (jumping()) {if (observer.isEnabled && !moving) release(); return;}
    const list = stops();
    const inside = scrollY >= list[0] - 1 && scrollY <= list[list.length - 1] + 1;
    if (inside && !observer.isEnabled && !leaving) {
      take();
      // A swipe or momentum that carried the page in doesn't count as a step; settle on the nearest one.
      if (touching || performance.now() - lastWheel < QUIET_MS) stepAt = performance.now();
      settle();
    } else if (!inside && observer.isEnabled && !moving) release();
  };
  addEventListener('scroll', watch, {passive: true});
  ScrollTrigger.addEventListener('refresh', watch);
  // Keyboard, scrollbar or a link can stop the page between steps.
  ScrollTrigger.addEventListener('scrollEnd', settle);
  watch();
  return {
    to: i => go(at(gsap.utils.clamp(0, last, i))),
    kill() {
      removeEventListener('catalogue-navigation',cancelForLink);
      gsap.killTweensOf(scroller);
      observer.kill(); root.classList.remove('steps-hold');
      removeEventListener('wheel', onWheel, {capture: true});
      removeEventListener('touchstart', onTouch, {capture: true});
      removeEventListener('touchend', onTouchEnd, {capture: true});
      removeEventListener('touchcancel', onTouchEnd, {capture: true});
      removeEventListener('scroll', watch);
      ScrollTrigger.removeEventListener('refresh', watch);
      ScrollTrigger.removeEventListener('scrollEnd', settle);
    }
  };
}
