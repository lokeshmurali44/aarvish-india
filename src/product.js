// Script for the product pages (cardamom/ and later the other categories). Unlike the home page,
// these pages scroll freely: they are for reading specifications, so nothing steps or pins.
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import {assets} from './catalogue.js';
import {pages} from './product-pages.js';
import {ProductPage} from './ProductPage.jsx';
gsap.registerPlugin(ScrollTrigger);

const root = document.getElementById('app');
const page = pages[root.dataset.page];
assets.root = '../';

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
  nav.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && !nav.hidden) {setMenu(false); menu.focus();}
  });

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
    .from('.page-hero .crumbs, .page-hero .eyebrow', {y: 14, autoAlpha: 0, duration: .5, stagger: .06, clearProps: 'all'})
    .from('.page-hero h1 ' + kind + ' > span', {yPercent: 110, duration: .8, stagger: .09, clearProps: 'transform'}, .1)
    .from('.page-hero .lead, .page-hero .actions', {y: 18, autoAlpha: 0, duration: .6, stagger: .08, clearProps: 'all'}, .35)
    .from('.page-hero-photo img', {scale: 1.06, autoAlpha: 0, duration: 1.3, ease: 'power2.out', clearProps: 'all'}, 0)
    .from('.facts > div', {y: 16, autoAlpha: 0, duration: .5, stagger: .07, clearProps: 'all'}, .55);

  // Section headings, cards and steps rise in as they reach the screen.
  gsap.set('.reveal, .form-card, .step-list li, .more-card, .farm-note', {autoAlpha: 0});
  const show = items => gsap.fromTo(items, {y: 28, autoAlpha: 0}, {y: 0, autoAlpha: 1, duration: .7, stagger: .1, ease: 'power2.out', clearProps: 'all'});
  for (const selector of ['.reveal', '.form-card', '.step-list li', '.more-card', '.farm-note'])
    ScrollTrigger.batch(selector, {start: 'top 88%', once: true, onEnter: show});

  // Farm photos: each opens from the bottom like a window blind, the picture easing back to size.
  ScrollTrigger.batch('.farm-photo', {start: 'top 85%', once: true, onEnter: items => {
    gsap.fromTo(items.map(i => i.querySelector('.farm-frame')), {clipPath: 'inset(100% 0% 0% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1, stagger: .12, ease: 'power3.inOut', clearProps: 'clipPath'});
    gsap.fromTo(items.map(i => i.querySelector('img')), {scale: 1.15}, {scale: 1, duration: 1.4, stagger: .12, ease: 'power2.out', clearProps: 'transform'});
    gsap.fromTo(items.map(i => i.querySelector('figcaption')), {autoAlpha: 0, y: 8}, {autoAlpha: 1, y: 0, duration: .5, stagger: .12, delay: .6, clearProps: 'all'});
  }});
  // The large plantation photo drifts slightly slower than the page.
  gsap.fromTo('.farm-photo-1 img', {yPercent: -4}, {yPercent: 4, ease: 'none', scrollTrigger: {trigger: '.farm-photo-1', start: 'top bottom', end: 'bottom top', scrub: true}});
  // The step numbers' gold rule draws across as the steps arrive.
  ScrollTrigger.batch('.step-list li', {start: 'top 88%', once: true, onEnter: items =>
    gsap.fromTo(items.map(i => i.querySelector('.step-number')), {'--rule': 0}, {'--rule': 1, duration: .9, stagger: .1, ease: 'power2.out', delay: .2})});
  // Each step photo settles from a slight zoom as its step arrives.
  ScrollTrigger.batch('.step-photo img', {start: 'top 92%', once: true, onEnter: items =>
    gsap.from(items, {scale: 1.14, duration: 1.3, stagger: .1, ease: 'power3.out', clearProps: 'scale'})});
}

hydrateRoot(root, React.createElement(ProductPage, {page, onReady: initializePage}));
