// Script for the product pages (cardamom/ and later the other categories). Unlike the home page,
// these pages scroll freely: they are for reading specifications, so nothing steps or pins.
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import {assets} from './catalogue.js';
import {pages} from './product-pages.js';
import {ProductPage} from './ProductPage.jsx';
import {stepThrough} from './steps.js';
gsap.registerPlugin(ScrollTrigger);

const root = document.getElementById('app');
const page = pages[root.dataset.page];
assets.root = '../';

// A reload starts again from the top of the page, as on the home page, rather than wherever the
// browser last was or at a product the visitor once came in on (cardamom/#form-oil).
// (ScrollTrigger keeps its own copy of this setting and would put back the browser's 'auto'.)
if ('scrollRestoration' in history) ScrollTrigger.clearScrollMemory('manual');
const reloaded = performance.getEntriesByType('navigation')[0]?.type === 'reload';
// The product the visitor came in on, if any (cardamom/#form-oil from the home page). The page
// lines it up itself once loaded, so the address drops the #form-oil straight away: the browser
// then stops scrolling to it on its own as images load, and a reload starts from the top.
const arrival = !reloaded && location.hash ? document.querySelector(`.form-card#${CSS.escape(location.hash.slice(1))}`) : null;
if (arrival || reloaded) history.replaceState(null, '', location.pathname + location.search);
if (!arrival && (reloaded || !location.hash)) scrollTo(0, 0);

// Runs once the page and its images have loaded (straight away if they already have).
const afterLoad = run => document.readyState === 'complete' ? setTimeout(run, 150) : addEventListener('load', () => setTimeout(run, 150), {once: true});

function initializePage() {
  const mobile = matchMedia('(max-width:767px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Phone menu: the same button and panel as the home page.
  const menu = document.querySelector('#menu-toggle'), nav = document.querySelector('#main-nav');
  const setMenu = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.hidden = mobile.matches && !open;
    menu.hidden = !mobile.matches;
  };
  setMenu(false);
  mobile.addEventListener('change', () => setMenu(false));
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {if (event.target.closest('a')) setMenu(false);});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && !nav.hidden) {setMenu(false); menu.focus();}
  });

  // A link within the page (or back to top) scrolls the page itself; the section stepper (desktop)
  // stands aside until the visitor's next wheel or swipe, as on the home page.
  document.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]')) dispatchEvent(new Event('catalogue-navigation'));
  }, true);

  // Enquiry links fill in the product, then put the cursor in the first field.
  const form = document.querySelector('#trade-form');
  form.hidden = false;
  document.addEventListener('click', event => {
    if (event.target.closest('[data-enquiry]')) setTimeout(() => form.querySelector('[name=buyer]').focus({preventScroll: true}), 600);
  });
  form.addEventListener('invalid', event => {
    const field = event.target.closest('label');
    field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake');
  }, true);
  form.addEventListener('animationend', event => event.target.closest('label')?.classList.remove('shake'));

  // Back-to-top: shown once the hero is behind the visitor.
  const toTop = document.querySelector('.to-top');
  const hero = document.querySelector('.page-hero');
  const placeToTop = () => toTop.classList.toggle('is-shown', hero.getBoundingClientRect().bottom < 0);
  addEventListener('scroll', placeToTop, {passive: true});
  placeToTop();
  toTop.addEventListener('click', event => {
    event.preventDefault();
    scrollTo({top: 0, behavior: reduced.matches ? 'auto' : 'smooth'});
  });

  if (reduced.matches) return;
  const kind = mobile.matches ? '.line-phone' : '.line-wide';
  // Hero: the heading rises line by line, the photo settles in, the facts follow.
  gsap.timeline({defaults: {ease: 'power3.out'}})
    .from('.page-hero .eyebrow', {y: 14, autoAlpha: 0, duration: .5, stagger: .06, clearProps: 'all'})
    .from('.page-hero h1 ' + kind + ' > span', {yPercent: 110, duration: .8, stagger: .09, clearProps: 'transform'}, .1)
    .from('.page-hero .lead, .page-hero .actions', {y: 18, autoAlpha: 0, duration: .6, stagger: .08, clearProps: 'all'}, .35)
    .from('.page-hero-photo img', {scale: 1.06, autoAlpha: 0, duration: 1.3, ease: 'power2.out', clearProps: 'all'}, 0)
    .from('.facts > div', {y: 16, autoAlpha: 0, duration: .5, stagger: .07, clearProps: 'all'}, .55);

  // Section headings, cards and steps rise in as they reach the screen.
  const REVEAL = '.step-list li, .more-card';
  gsap.set(REVEAL, {autoAlpha: 0});
  const show = items => {
    items = items.filter(item => !item.dataset.shown);
    items.forEach(item => item.dataset.shown = '');
    if (items.length) gsap.fromTo(items, {y: 28, autoAlpha: 0}, {y: 0, autoAlpha: 1, duration: .7, stagger: .1, ease: 'power2.out', clearProps: 'all'});
  };
  for (const selector of REVEAL.split(', '))
    ScrollTrigger.batch(selector, {start: 'top 88%', once: true, onEnter: show});
  // A visit that opens part-way down (cardamom/#form-pods from the home page) lands with these
  // already in view, where their scroll triggers never fire: show them once the page has settled.
  const sweep = () => show(gsap.utils.toArray(REVEAL).filter(item => item.getBoundingClientRect().top < innerHeight * .88));
  ScrollTrigger.addEventListener('refresh', sweep);
  afterLoad(sweep);

  // Farm photos: each opens from the bottom like a window blind, the picture easing back to size.
  ScrollTrigger.batch('.farm-photo', {start: 'top 85%', once: true, onEnter: items => {
    gsap.fromTo(items.map(i => i.querySelector('.farm-frame')), {clipPath: 'inset(100% 0% 0% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1, stagger: .12, ease: 'power3.inOut', clearProps: 'clipPath'});
    // The zoom runs on --zoom (the CSS scale), apart from the drift on --py (the CSS translate), so
    // neither interrupts the other and nothing jumps when the zoom ends.
    gsap.fromTo(items.filter(i => !i.matches('.farm-photo-1')).map(i => i.querySelector('img')), {'--zoom': 1.15}, {'--zoom': 1, duration: 1.4, stagger: .12, ease: 'power2.out'});
    gsap.fromTo(items.map(i => i.querySelector('figcaption')), {autoAlpha: 0, y: 8}, {autoAlpha: 1, y: 0, duration: .5, stagger: .12, delay: .6, clearProps: 'all'});
  }});
  // The plantation photo starts close in on the plants and pulls back to show the whole estate as
  // the visitor scrolls through the section, drifting slightly slower than the page as it goes.
  gsap.fromTo('.farm-photo-1 img', {scale: 1.32, yPercent: -4}, {scale: 1, yPercent: 4, ease: 'none', scrollTrigger: {trigger: '.farm-photo-1', start: 'top bottom', end: 'bottom 30%', scrub: .5}});
  // Each step photo settles from a slight zoom as its step arrives.
  ScrollTrigger.batch('.step-photo img', {start: 'top 92%', once: true, onEnter: items =>
    gsap.fromTo(items, {'--zoom': 1.14}, {'--zoom': 1, duration: 1.3, stagger: .1, ease: 'power3.out'})});

  scrollAnimation();
}

// Effects tied to the scroll position: they move with the visitor's scrolling and play backwards
// when they scroll back up.
function scrollAnimation() {
  const media = gsap.matchMedia();

  // As on the home page, each wheel notch, trackpad swipe or touch swipe moves one step. Desktop
  // steps a whole section at a time: the hero, the farm, the forms, the steps, the enquiry form,
  // then the end of the page. Phones stop more often within a section, each swipe bringing up as
  // much new as fits on the screen and ending on the section's end (see phoneStops). Anything taller than
  // the screen is read through about three quarters of a screen at a time first.
  media.add({phone: '(max-width:767px)', desktop: '(min-width:768px) and (min-height:600px)'}, context => {
    const {phone, desktop} = context.conditions;
    if (!phone && !desktop) return;
    const top = element => element.getBoundingClientRect().top + scrollY;
    const bottom = () => document.documentElement.scrollHeight - innerHeight;
    const pick = selectors => selectors.flatMap(s => [...document.querySelectorAll(s)]);
    // On phones each card and step sits a little below the top edge of the screen, not against it.
    const GAP = 20;
    // Where an item sits on the page, without the lift of its entrance animation.
    const box = el => {const r = el.getBoundingClientRect(), y = Number(gsap.getProperty(el, 'y')) || 0; return {top: r.top + scrollY - y, bottom: r.bottom + scrollY - y};};
    // Phones: each swipe brings up as much new as fits on the screen. A section starts at its top;
    // from there each stop puts the first item not yet wholly seen (a photo with its caption, a
    // card, a step) near the top, or, once the rest of the section fits, lines the section's end
    // up with the bottom of the screen, so no stop leaves something cut off below.
    const phoneStops = () => {
      const list = [];
      for (const [section, items] of [['#farm', '.farm-photo'], ['#forms', '.form-card'], ['#process', '.step-list li'], ['#contact'], ['.more']]) {
        const el = document.querySelector(section);
        if (!el) continue;
        const boxes = items ? [...el.querySelectorAll(items)].map(box) : [];
        const end = boxes.length ? Math.max(...boxes.map(b => b.bottom)) + GAP : top(el) + el.offsetHeight;
        let y = top(el);
        list.push(y);
        for (let guard = 0; guard < 20 && end > y + innerHeight; guard++) {
          // The first item running past the bottom of the screen; one taller than the screen
          // itself is read through by the stepper, so the stop goes on to the item after it.
          const hidden = boxes.filter(b => b.bottom > y + innerHeight && b.top - GAP > y + 1);
          const next = hidden.length ? hidden[0].top - GAP : end - innerHeight;
          // The section end also wins when it is only a nudge further (a fifth of a screen) and skips nothing.
          const last = end - innerHeight;
          const to = end - next <= innerHeight || (last - next < innerHeight * .2 && last <= y + innerHeight) ? last : next;
          // A move this small would feel like nothing happened. A few pixels: this stop moves down
          // to show the whole section; a little more: the next section comes instead.
          if (to - y < 48) {list[list.length - 1] = to; break;}
          if (to - y < innerHeight * .15) break;
          y = to;
          // Close to the foot of the page, the last stop (the very bottom) does it instead.
          if (y >= bottom() - innerHeight * .25) break;
          list.push(y);
        }
      }
      return [...list, bottom()];
    };
    const stops = phone
      ? phoneStops
      : () => [...pick(['#forms', '#process', '#contact', '.more']).map(top), bottom()];
    // On phones, reveal the entire facts grid before moving on to the farm.
    // The hero's bottom padding gives the last row room above the screen edge.
    const hero = document.querySelector('.page-hero');
    const first = ScrollTrigger.create({start: 0, end: () => {
      const heroEnd = top(hero) + hero.offsetHeight;
      if (phone && heroEnd > innerHeight) return heroEnd - innerHeight;
      return top(document.querySelector('#farm'));
    }});
    const stepper = stepThrough(first, 2, {landing: () => stops().map(y => Math.min(y, bottom())).sort((x, y) => x - y)});
    // Opened at one product (cardamom/#form-oil): stay there rather than settle on a section.
    if (arrival) dispatchEvent(new Event('catalogue-navigation'));
    return () => {stepper.kill(); first.kill();};
  });

  // Every screen size: each section's head plays its landing as it comes into view (the eyebrow
  // and heading rise, the introduction follows) and resets once it has left, so it plays again on
  // every return, scrolling down or up.
  for (const head of gsap.utils.toArray('.section-head, .trade .chapter-layout > header')) {
    const eyebrow = head.querySelector('.eyebrow'), heading = head.querySelector('h2');
    const rise = head.querySelector('.rise');
    const intro = [...head.querySelectorAll(':scope > p:not(.eyebrow), :scope > .contact-icons')];
    const hide = () => {
      gsap.killTweensOf([eyebrow, heading, rise, ...intro].filter(Boolean));
      gsap.set(eyebrow, {autoAlpha: 0, y: 10});
      if (rise) gsap.set(rise, {yPercent: 110}); else gsap.set(heading, {autoAlpha: 0, y: 24});
      gsap.set(intro, {autoAlpha: 0, y: 14});
    };
    const play = () => {
      const landing = gsap.timeline({defaults: {ease: 'power2.out'}});
      landing.to(eyebrow, {autoAlpha: 1, y: 0, duration: .45}, .1)
        .to(rise || heading, rise ? {yPercent: 0, duration: .85, ease: 'power3.out'} : {autoAlpha: 1, y: 0, duration: .7}, .18)
        .to(intro, {autoAlpha: 1, y: 0, duration: .6, stagger: .1}, .38);
    };
    hide();
    ScrollTrigger.create({trigger: head, start: 'top 90%', end: 'bottom top', onEnter: play, onEnterBack: play, onLeave: hide, onLeaveBack: hide});
  }

  // The gold ornaments, as on the home page: each draws out (the lines grow from the centre and the
  // diamond spins in) 0.2s after the page comes to rest with it in the upper 70% of the screen,
  // never while the section is still sliding in, and resets once it is off screen.
  const ORNAMENT_DELAY_MS = 200;
  const ornaments = gsap.utils.toArray('.section-head .ornament').map(ornament => ({ornament, diamond: ornament.querySelector('i'), armed: true}));
  const resetOrnament = o => {gsap.killTweensOf([o.ornament, o.diamond]); gsap.set(o.ornament, {scaleX: 0}); gsap.set(o.diamond, {scale: 0, rotation: -135});};
  ornaments.forEach(resetOrnament);
  const landOrnaments = () => ornaments.forEach(o => {
    const r = o.ornament.getBoundingClientRect();
    const landed = r.top >= 0 && r.bottom <= innerHeight * .7;
    const gone = r.bottom <= 0 || r.top >= innerHeight;
    if (landed && o.armed) {
      o.armed = false;
      gsap.timeline({defaults: {ease: 'power2.out'}})
        .fromTo(o.ornament, {scaleX: 0}, {scaleX: 1, duration: .7})
        .fromTo(o.diamond, {scale: 0, rotation: -135}, {scale: 1, rotation: 45, duration: .5, ease: 'back.out(2)'}, .15);
    } else if (gone && !o.armed) {o.armed = true; resetOrnament(o);}
  });
  // The last scroll event marks where the page stopped; the line starts 0.2s after it.
  let stopped;
  addEventListener('scroll', () => {clearTimeout(stopped); stopped = setTimeout(landOrnaments, ORNAMENT_DELAY_MS);}, {passive: true});
  setTimeout(landOrnaments, ORNAMENT_DELAY_MS);

  // Hero: as the visitor scrolls away, the copy lifts and fades a little faster than the page while
  // the photo sinks and grows slightly, so the two separate in depth.
  media.add('(min-width:768px)', () => {
    gsap.timeline({scrollTrigger: {trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: .4}})
      .to('.page-hero-copy', {yPercent: -18, autoAlpha: .15, ease: 'none'}, 0)
      .to('.page-hero-photo', {yPercent: 3, scale: 1.03, ease: 'none'}, 0);
  });
  media.add('(max-width:767px)', () => {
    // Phones: the copy sits above the photo; it lifts and fades as it leaves the top of the screen.
    gsap.to('.page-hero-copy', {y: -40, autoAlpha: .2, ease: 'none', scrollTrigger: {trigger: '.page-hero-copy', start: 'top top', end: 'bottom top', scrub: .4}});
  });

  // Framed photos drift a little slower than the page.
  for (const image of gsap.utils.toArray('.farm-photo:not(.farm-photo-1) img, .step-photo img'))
    gsap.fromTo(image, {'--py': '-10%'}, {'--py': '0%', ease: 'none', scrollTrigger: {trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: true}});


  // The three forms arrive with the scroll: each card rises into place and its gold frame draws
  // around the photo. On wide screens they come in turn, pods first; stacked on phones, each card
  // follows its own position.
  const formIn = (card, from = {}) => gsap.timeline({defaults: {ease: 'none'}})
    .fromTo(card, {y: 70, autoAlpha: 0}, {y: 0, autoAlpha: 1, duration: .6, ...from}, 0)
    .fromTo(card.querySelector('.form-card-art'), {'--draw': 0}, {'--draw': 1, duration: .7}, .25)
    .fromTo(card.querySelectorAll('.form-card dl > div'), {autoAlpha: 0, x: -10}, {autoAlpha: 1, x: 0, duration: .25, stagger: .08}, .55);
  media.add('(min-width:768px)', () => {
    const cards = gsap.timeline({scrollTrigger: {trigger: '.form-cards', start: 'top 92%', end: 'top 35%', scrub: .6}});
    gsap.utils.toArray('.form-card').forEach((card, i) => cards.add(formIn(card), i * .35));
  });
  media.add('(max-width:767px)', () => {
    for (const card of gsap.utils.toArray('.form-card'))
      gsap.timeline({scrollTrigger: {trigger: card, start: 'top 95%', end: 'top 45%', scrub: .5}}).add(formIn(card));
  });

  // Arriving at one form (cardamom/#form-oil from the home page). Phones line that card up; the
  // browser does so while it is still lowered for its entrance, so line it up again once it has
  // risen into place. Wide screens show the whole forms section, one of their usual stops, with
  // all three cards.
  if (arrival) afterLoad(() => {
    dispatchEvent(new Event('catalogue-navigation'));
    let top;
    if (matchMedia('(max-width:767px)').matches) {
      // The card's resting place: where it is now, less the part of its entrance still to come.
      top = arrival.getBoundingClientRect().top + scrollY - gsap.getProperty(arrival, 'y') - parseFloat(getComputedStyle(arrival).scrollMarginTop);
    } else top = document.getElementById('forms').getBoundingClientRect().top + scrollY;
    scrollTo({top, behavior: 'instant'});
  });

  // The journey line through the steps: on wide screens each step's rule draws in turn as the
  // visitor scrolls, and its number warms from faint to gold as the line reaches it.
  // Phones: the timeline's line draws down through the stacked steps, and each number fills with
  // gold as the line reaches it.
  media.add('(max-width:767px)', () => {
    const list = document.querySelector('.step-list');
    const numbers = gsap.utils.toArray('.step-number');
    // How far down the line each number sits (0 at the first, 1 at the end of the line).
    let reach = [];
    const measure = () => reach = numbers.map(n => n.closest('li').offsetTop / Math.max(1, list.offsetHeight - 40));
    const lit = numbers.map(() => false);
    const light = progress => numbers.forEach((n, i) => {
      const on = progress >= reach[i] - .001;
      if (on !== lit[i]) {lit[i] = on; gsap.to(n, {'--lit': on ? 1 : 0, duration: .3, overwrite: true});}
    });
    measure();
    gsap.set(numbers, {'--lit': 0});
    gsap.fromTo(list, {'--journey': 0}, {'--journey': 1, ease: 'none', scrollTrigger: {trigger: list, start: 'top 60%', end: 'bottom 60%', scrub: .5,
      onRefresh: self => {measure(); light(self.progress);}, onUpdate: self => light(self.progress)}});
  });
  // Wide screens: the section rests as one screen, so rather than following the scroll (which
  // never reaches the end of the list) the line draws through all the steps, from 01 to the last,
  // each time the section arrives, and resets once it has gone, like the section headings.
  media.add('(min-width:901px)', () => {
    const numbers = gsap.utils.toArray('.step-number');
    const line = gsap.timeline({paused: true, defaults: {ease: 'none'}});
    numbers.forEach((number, i) => line
      .fromTo(number, {color: '#c28c1755'}, {color: '#c28c17', duration: .25}, i * .45)
      .fromTo(number, {'--rule': 0}, {'--rule': 1, duration: .45}, i * .45));
    line.progress(0);
    ScrollTrigger.create({trigger: '.step-list', start: 'top 85%', end: 'bottom top',
      onEnter: () => line.restart(true, false), onEnterBack: () => line.restart(true, false),
      onLeave: () => line.pause(0), onLeaveBack: () => line.pause(0)});
  });
}

hydrateRoot(root, React.createElement(ProductPage, {page, onReady: initializePage}));
