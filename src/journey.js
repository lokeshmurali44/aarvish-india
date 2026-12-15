import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import {stepThrough} from './steps.js';
import {buildRoute} from './route.js';
import {pinnedStop} from './catalogue.js';

// Where the pod rests on the urli's front rim in hero-product-range.jpg (share of the image),
// and its length as a share of the image width.
const RIM_POD = {x: .568, y: .706, width: .044};
// Landing spot on the bare brass just inside the plate's front rim (share of the frame).
const LAND_X = .64, LAND_Y = .745;
// Scroll distance for each banner change, as a share of the viewport height.
const BANNER_STEP = .8;

ScrollTrigger.config({ignoreMobileResize: true});

// Where an object-fit: cover image actually draws inside its box.
function coverBox(img) {
  const w = img.offsetWidth, h = img.offsetHeight;
  const nw = img.naturalWidth || +img.getAttribute('width'), nh = img.naturalHeight || +img.getAttribute('height');
  const s = Math.max(w / nw, h / nh), dw = nw * s, dh = nh * s;
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
  return {x: img.offsetLeft + (w - dw) * px, y: img.offsetTop + (h - dh) * py, w: dw, h: dh};
}
function docBox(el) {
  const r = el.getBoundingClientRect();
  return {x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height};
}

// Pins the intro and wipes from one banner to the next as the visitor scrolls.
// landing: the stops after the last banner (About us on the viewport bottom, the map, the catalogue
// at the top of the viewport, each catalogue product, then trade enquiries). exitDown: where the scroll after the
// last stop lands.
function buildBanners(mobile, {landing, exitDown, slow, covered}) {
  const intro = document.querySelector('.intro');
  const banners = gsap.utils.toArray('.banner');
  const rail = gsap.utils.toArray('.banner-rail a');
  const edge = intro.querySelector('.wipe-edge');
  const last = banners.length - 1;
  const image = i => banners[i].querySelector('.range-media, .banner-photo');
  const copy = i => banners[i].querySelector('.banner-copy');
  // Only the lines shown on this screen (two on phones, three on larger screens). Animating the
  // hidden set too would make the last heading's rise run past the end of the timeline, so the
  // banner stops would no longer line up with the scroll stops.
  const headingLines = i => banners[i].querySelectorAll(':is(h1,h2) ' + (mobile ? '.line-phone' : '.line-wide') + ' > span');
  const hidden = mobile ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)';
  const drift = mobile ? 'yPercent' : 'xPercent';
  intro.classList.add('banners-live');

  const timeline = gsap.timeline({defaults: {ease: 'none'}});
  timeline.addLabel('b0', 0);
  for (let i = 1; i <= last; i++) {
    const at = i - 1;
    timeline
      .fromTo(banners[i], {clipPath: hidden}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1}, at)
      // Parallax: each photo trails the wipe a little, so it moves slower than the banner edge and text.
      .fromTo(image(i), {[drift]: 6}, {[drift]: 0, duration: 1, ease: 'power1.out'}, at)
      .fromTo(image(i - 1), {[drift]: 0}, {[drift]: -3, duration: 1, immediateRender: false}, at)
      .fromTo(copy(i - 1), {autoAlpha: 1, y: 0}, {autoAlpha: 0, y: -24, duration: .3, immediateRender: false}, at)
      .fromTo(copy(i), {autoAlpha: 0, y: 28}, {autoAlpha: 1, y: 0, duration: .35}, at + .6)
      // The heading rises line by line out of its masks as the new banner settles.
      .fromTo(headingLines(i), {yPercent: 110}, {yPercent: 0, duration: .3, stagger: .06, ease: 'power3.out'}, at + .58);
    if (!mobile) timeline.fromTo(edge, {left: '100%', autoAlpha: 1}, {left: '0%', duration: 1, immediateRender: false}, at).set(edge, {autoAlpha: 0}, at + 1);
    timeline.addLabel('b' + i, i);
  }
  // Each banner sits at a whole number on the timeline, which must end at the last one.
  if (timeline.duration() > last) console.warn('Banner timeline runs past the last banner:', timeline.duration());
  timeline.eventCallback('onUpdate', () => {
    const p = timeline.progress() * last;
    rail.forEach((link, i) => {
      // A bar fills as the visitor scrolls past its banner; while its banner is shown it also fills slowly over time (CSS).
      link.style.setProperty('--fill', gsap.utils.clamp(0, 1, p - i));
      if (Math.round(p) === i) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
    });
  });

  const trigger = ScrollTrigger.create({
    trigger: intro, start: 'top top', end: () => '+=' + innerHeight * BANNER_STEP * last,
    // The wipe follows the step's own scroll exactly (no catch-up after the page stops), so a banner
    // step takes the same 0.6s as every other step on the site.
    pin: true, scrub: true, animation: timeline
  });
  // One wheel notch, trackpad swipe or touch swipe moves one step.
  const stepper = stepThrough(trigger, last + 1, {landing, exitDown, slow, covered});
  const jump = event => {
    event.preventDefault();
    const i = rail.indexOf(event.currentTarget);
    stepper.to(i);
  };
  rail.forEach(link => link.addEventListener('click', jump));
  return {trigger, cleanup() {
    stepper.kill();
    rail.forEach(link => {link.removeEventListener('click', jump); link.removeAttribute('aria-current'); link.style.removeProperty('--fill');});
    intro.classList.remove('banners-live');
  }};
}

export function startJourney() {
  const pod = document.querySelector('.travelling-pod');
  const rimPod = document.querySelector('.rim-pod');
  const heroImage = document.querySelector('.banner-cardamom .banner-photo');
  const cardamom = document.querySelector('#cardamom');
  const stage = cardamom.querySelector('.story-stage');
  const main = document.querySelector('main');
  const origin = document.querySelector('#origin');
  let mobile = false, heroTrigger;
  const route = buildRoute();
  // Scroll positions (px past the end of the banners) and places for each keyframe.
  let keys = {}, stops = {}, travel = 1, startScale = 1, dockScale = .7, landScale = .54, aboutScale = 2.6;
  const waypointLine = document.querySelector('.pod-waypoint');
  const ABOUT_TILT = -20;

  // The scroll position where the bottom of About meets the bottom of the viewport.
  const aboutLanding = () => {const a = docBox(document.querySelector('#about')); return a.y + a.h - innerHeight;};

  function measure() {
    const m = docBox(main), heroEnd = heroTrigger.end, vh = innerHeight;
    const toMain = p => ({x: p.x - m.x, y: p.y - m.y});
    // The banner sits at the top of the viewport when its pin ends, at scroll position heroEnd.
    const cover = coverBox(heroImage);
    const rim = {x: cover.x + cover.w * RIM_POD.x, y: cover.y + cover.h * RIM_POD.y};
    gsap.set(rimPod, {left: rim.x, top: rim.y, width: cover.w * RIM_POD.width});
    startScale = parseFloat(getComputedStyle(rimPod).width) / parseFloat(getComputedStyle(pod).width);
    // The rim pod lives inside .banner-media, which on mobile starts partway down the banner.
    const media = heroImage.closest('.banner-media');

    const stacked = !cardamom.classList.contains('story-pinned');
    const frame = stacked ? cardamom.querySelector('#item-pods .product-art') : stage;
    const f = docBox(frame);
    // The sticky stage moves with the viewport; use its stationary place in the section.
    const endY = stacked ? f.y + f.h * LAND_Y : docBox(cardamom.querySelector('.story-sequence')).y + stage.offsetHeight * LAND_Y;
    const end = {x: f.x + f.w * LAND_X, y: endY};
    // Beside About the pod rests on the gold line, in the space between the end of the heading and
    // the text column. On desktop the pod and line are centred in that gap and sized to fit it (with
    // a little room each side), so the pod never covers the heading, whatever its font and width.
    const tilt = Math.abs(ABOUT_TILT) * Math.PI / 180;
    // Width of the tilted pod's outline, per pixel of pod width.
    const tiltedWidth = Math.cos(tilt) + (pod.offsetHeight / (pod.offsetWidth || 1)) * Math.sin(tilt);
    let aboutWidth = mobile ? 96 : 150;
    if (!mobile) {
      const about = document.querySelector('#about');
      const words = document.createRange();
      words.selectNodeContents(about.querySelector('h2'));
      const textRight = words.getBoundingClientRect().right + scrollX;
      const column = docBox(about.querySelector('.chapter-layout > div')).x;
      const gap = column - textRight;
      aboutWidth = gsap.utils.clamp(80, 150, (gap - 24) / tiltedWidth);
      // The line sits under the pod, as wide as the pod, centred in the gap.
      gsap.set(waypointLine, {width: aboutWidth, x: 0});
      const natural = docBox(waypointLine);
      gsap.set(waypointLine, {x: textRight + gap / 2 - (natural.x + natural.w / 2)});
    }
    const waypoint = docBox(waypointLine);
    aboutScale = aboutWidth / (pod.offsetWidth || 1);
    const aboutHeight = (pod.offsetWidth * Math.sin(tilt) + pod.offsetHeight * Math.cos(tilt)) * aboutScale;
    // The pod docks on Idukki as the sourcing section reaches the top of the viewport, and stays
    // there (moving with the page) for a short stretch before setting off for the products.
    // pod is at the same screen spot when the pin starts and when it ends.
    const dock = route.dock(), originX = origin.getBoundingClientRect().left + scrollX, originTop = route.top();
    stops = {
      start: toMain({x: media.offsetLeft + rim.x, y: heroEnd + media.offsetTop + rim.y}),
      about: toMain({x: waypoint.x + waypoint.w / 2, y: waypoint.y - aboutHeight / 2 - 26}),
      dockIn: toMain({x: originX + dock.x, y: originTop + dock.y}),
      dockOut: toMain({x: originX + dock.x, y: originTop + dock.y}),
      end: toMain(end)
    };
    landScale = (frame.clientWidth * .125) / parseFloat(getComputedStyle(pod).width);
    dockScale = parseFloat(getComputedStyle(route.mapPod).width) / parseFloat(getComputedStyle(pod).width);

    let endScroll = end.y - vh * .56;
    // Explore products must arrive at a settled catalogue: finish the landing by the time
    // the catalogue nav reaches the top of the viewport.
    if (!mobile) endScroll = Math.min(endScroll, docBox(document.querySelector('#products')).y);
    travel = Math.max(1, endScroll - heroEnd);
    const dockIn = originTop - heroEnd, dockOut = dockIn + vh * .35;
    keys = {
      dockIn, dockOut,
      // One scroll from the last banner brings About up to rest on the bottom of the viewport.
      about: gsap.utils.clamp(240, dockIn - 260, aboutLanding() - heroEnd),
      tip: Math.min(Math.max(dockOut + 80, travel - 210), travel - 130),
      handoff: travel - 110
    };
  }

  const progress = {value: 0};
  function draw() {
    if (!stops.start) return; // not measured yet
    // Phones keep only the scroll-step animations: no travelling pod. The pod stays on the rim,
    // the gold line stays drawn and the product picture shows its landed pod.
    if (mobile) {
      gsap.set(pod, {opacity: 0});
      route.mapPod.style.visibility = 'visible'; // a still cardamom pod on Idukki
      rimPod.style.visibility = '';
      cardamom.classList.add('is-landed');
      gsap.set(waypointLine, {scaleX: 1});
      return;
    }
    const px = progress.value * travel;
    const {start, about, dockIn, dockOut, end} = stops;
    const s = landScale, s0 = startScale, d = dockScale, k = keys;
    const frames = [
      [0, start, -15, s0],
      [95, {x: start.x + 5, y: start.y - 5}, -26, s0],             // rocks back on the rim
      [230, {x: start.x - 16, y: start.y + 40}, 25, s0 * 1.05],    // rolls over and drops
      [k.about, about, ABOUT_TILT, aboutScale],                     // rests on the gold line beside About
      [k.about + 50, about, ABOUT_TILT, aboutScale],
      [k.dockIn, dockIn, 145, d],                                   // settles on Idukki on the map
      [k.dockOut, dockOut, 145, d],
      [k.tip, {x: end.x + 44, y: end.y - 150}, 160, s],             // tips forward over the plate
      [k.handoff, {x: end.x + 8, y: end.y - 42}, 175, s],
      [travel - 55, {x: end.x, y: end.y + 14}, 182, s],             // dips behind the front rim
      [travel - 26, {x: end.x, y: end.y - 6}, 179, s],              // one small bounce
      [travel, end, 180, s]
    ];
    const i = frames.findIndex(f => f[0] >= px);
    const a = frames[Math.max(0, (i < 0 ? frames.length - 1 : i) - 1)], b = frames[i < 0 ? frames.length - 1 : i];
    const u = b[0] === a[0] ? 0 : gsap.utils.clamp(0, 1, (px - a[0]) / (b[0] - a[0]));
    const mix = (x, y) => x + (y - x) * u;
    const x = mix(a[1].x, b[1].x), y = mix(a[1].y, b[1].y), rotation = mix(a[2], b[2]), scale = mix(a[3], b[3]);
    if (![x, y, rotation, scale].every(Number.isFinite)) return;
    const started = px > .5, caught = px >= k.handoff, docked = px >= k.dockIn && px <= k.dockOut;
    cardamom.classList.toggle('is-landed', caught);
    // Until the visitor scrolls past the last banner, the pod rests on the rim inside the banner;
    // while the map is pinned, the map's own pod stands in for it.
    rimPod.style.visibility = started ? 'hidden' : '';
    route.mapPod.style.visibility = docked ? 'visible' : 'hidden';
    // The gold line draws out as the pod comes down onto it.
    gsap.set(waypointLine, {scaleX: gsap.utils.clamp(0, 1, (px - k.about + 160) / 140)});
    // Match the rendered anchors, including sticky and transformed ancestors.
    let drawX=x, drawY=y;
    const anchor = (element, origin, weight) => {
      if (!element || !weight) return;
      const r=element.getBoundingClientRect(), m=main.getBoundingClientRect();
      drawX+=(r.left+r.width/2-m.left-origin.x)*weight;
      drawY+=(r.top+r.height/2-m.top-origin.y)*weight;
    };
    if (px<95) anchor(rimPod,start,1-px/95);
    if (px>=k.about+50 && px<k.tip) {
      const weight=px<k.dockIn?(px-k.about-50)/(k.dockIn-k.about-50):px<=k.dockOut?1:(k.tip-px)/(k.tip-k.dockOut);
      anchor(route.mapPod,dockIn,gsap.utils.clamp(0,1,weight));
    }
    // The sticky bowl may have moved since refresh. Use its current landing point
    // for both layers, tapering the correction in before the swap.
    if (px>k.tip) {
      const bowl = cardamom.classList.contains('story-pinned') ? stage : cardamom.querySelector('#item-pods .product-art');
      const r=bowl.getBoundingClientRect(), m=main.getBoundingClientRect();
      const weight=gsap.utils.clamp(0,1,(px-k.tip)/(k.handoff-k.tip));
      drawX+=(r.left+r.width*LAND_X-m.left-end.x)*weight;
      drawY+=(r.top+r.height*LAND_Y-m.top-end.y)*weight;
    }
    gsap.set(pod, {x:drawX, y:drawY, rotation, scale, opacity: started && !caught && !docked ? 1 : 0, xPercent: -50, yPercent: -50});
    // Past the handoff the landed pod carries the drop, and its contact shadow tightens.
    const lift = caught ? Math.max(0, end.y - y) : 0;
    gsap.set(document.querySelectorAll('.caught-pod'), {
      x: caught ? x - end.x : 0, y: caught ? y - end.y : 0, rotation: caught ? rotation : 180, xPercent: -50, yPercent: -50,
      filter: `drop-shadow(1px ${2 + lift * .12}px ${1.5 + lift * .08}px rgba(30,20,0,${Math.max(.15, .55 - lift * .008)}))`
    });
  }

  const mm = gsap.matchMedia();
  mm.add({mobile: '(max-width:767px)', motion: '(prefers-reduced-motion: no-preference)'}, context => {
    if (!context.conditions.motion) return;
    mobile = context.conditions.mobile;
    // Created in page order, so each later trigger measures with the earlier pins in place.
    // Both are unknown (NaN) until the pins exist and the journey has been measured.
    // After the last banner: About us, then the sourcing map. Unknown (NaN) until measured.
    const aboutStop = () => heroTrigger ? heroTrigger.end + keys.about : NaN;
    // In each catalogue section (cardamom, pepper, moringa, nutrition) each scroll brings up one
    // product. On desktop the section is pinned and its products swap in place; on phones the
    // section heading, then each product, comes up under the catalogue bar.
    const bar = document.querySelector('.catalogue-nav');
    const categoryStops = () => [...document.querySelectorAll('.category')].flatMap(section => {
      const items = [...section.querySelectorAll('.scroll-products .product')];
      if (section.classList.contains('story-pinned')) return items.map((_, i) => pinnedStop(section, i));
      return fillStops(section, items);
    });
    // Phones, as on the product pages: each swipe brings up as much new as fits under the bar.
    // A section starts at its heading; each later stop puts the first product not yet wholly seen
    // just under the bar, or, once the rest of the section fits, lines the end of its last product
    // up with the bottom of the screen. A move of under a fifth of a screen goes straight to the end.
    const fillStops = (section, items) => {
      const covered = bar.offsetHeight, GAP = 24;
      // Measured without the lift of a product's entrance animation.
      const boxes = items.map(el => {const b = docBox(el), lift = Number(gsap.getProperty(el, 'y')) || 0; return {top: b.y - lift, bottom: b.y + b.h - lift};});
      const end = Math.max(...boxes.map(b => b.bottom)) + GAP;
      const box = docBox(section);
      // A section that fits under the bar whole (nutrition, with one product) is centred there:
      // from its ornament to the end of its last product, kept within the section's own background.
      const head = docBox(section.querySelector('.ornament') || section.querySelector('h2')).y;
      const lastItem = items[items.length - 1];
      const content = end - GAP - parseFloat(getComputedStyle(lastItem).paddingBottom) - head;
      if (content <= innerHeight - covered)
        return [gsap.utils.clamp(box.y - covered, box.y + box.h - innerHeight, head - covered - (innerHeight - covered - content) / 2)];
      let y = box.y - covered;
      const list = [y];
      for (let guard = 0; guard < 20 && end > y + innerHeight; guard++) {
        const hidden = boxes.filter(b => b.bottom > y + innerHeight && b.top - covered > y + 1);
        const next = hidden.length ? hidden[0].top - covered : end - innerHeight;
        const last = end - innerHeight;
        const to = end - next <= innerHeight || (last - next < innerHeight * .2 && last + covered <= y + innerHeight) ? last : next;
        // A move this small would feel like nothing happened. A few pixels: this stop moves down
        // to show the whole section; a little more: the next section comes instead.
        if (to - y < 48) {list[list.length - 1] = to; break;}
        if (to - y < innerHeight * .15) break;
        y = to;
        list.push(y);
      }
      return list;
    };
    // Last, one scroll shows the trade enquiry section and the footer together (the category bar
    // has scrolled away with the catalogue): the bottom of the page, or the top of the enquiry
    // section if both don't fit on the screen (phones).
    const enquiryStop = () => Math.min(
      document.documentElement.scrollHeight - innerHeight,
      docBox(document.querySelector('#contact')).y);
    const banners = buildBanners(mobile, {
      // The catalogue bar sits straight after the sourcing section; it is measured from the
      // section, because the bar itself is sticky. One scroll up from there returns to the map.
      // On phones the enquiry section is taller than the screen: one more swipe lands at the very
      // bottom, the rest of the form with its Send button and the footer, rather than a short nudge.
      landing: () => [aboutStop(), route ? route.top() : NaN, route ? route.bottom() : NaN, ...categoryStops(), enquiryStop(),
        document.documentElement.scrollHeight - innerHeight],
      // Desktop: the step between the map and the catalogue is slower, so the eye can follow the
      // cardamom pod flying from Idukki into the product bowl.
      slow: () => (!mobile && route ? [route.top()] : []),
      // Through the catalogue the sticky catalogue bar covers the top of the screen; by the trade
      // enquiry section it has scrolled away with the catalogue.
      covered: y => (route && y >= route.bottom() - 2 && y < docBox(document.querySelector('#contact')).y - 2 ? bar.offsetHeight : 0)
    });
    heroTrigger = banners.trigger;

    if (mobile) {
      gsap.fromTo(rimPod,{rotation:-15},{rotation:-25,repeat:1,yoyo:true,duration:.19,scrollTrigger:{start:()=>heroTrigger.end-2,once:true}});
      gsap.fromTo('#origin [data-stop="0"] .halo',{scale:1},{scale:1.24,transformOrigin:'center',duration:.22,repeat:1,yoyo:true,scrollTrigger:{trigger:origin,start:'top 55%',once:true}});
      gsap.fromTo('#item-pods .caught-pod',{y:-8,rotation:170},{y:0,rotation:180,duration:.38,ease:'back.out(1.3)',scrollTrigger:{trigger:'#item-pods .product-art',start:'center 85%',once:true}});
    }
    const tween = gsap.to(progress, {value: 1, ease: 'none', onUpdate: draw, scrollTrigger: {
      start: () => {measure(); return heroTrigger.end;},
      end: () => heroTrigger.end + travel,
      scrub: true, onRefresh: draw
    }});
    // Measure again once every pin exists, so each one accounts for the ones above it.
    const settle = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(settle);
      tween.kill(); banners.cleanup();
      gsap.set(pod, {opacity: 0});
      gsap.set(waypointLine, {clearProps: 'transform,width'});
      gsap.set('.caught-pod', {clearProps: 'transform,filter'});
      rimPod.style.visibility = '';
      route.mapPod.style.visibility = '';
    };
  });
  return () => { mm.revert(); route.cleanup(); };
}
