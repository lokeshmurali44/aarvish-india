import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// Every load, refresh or hard refresh opens on the first hero banner: the browser must not restore
// the old scroll position, and a #section left in the address by the menu must not jump there.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
ScrollTrigger.clearScrollMemory('manual');
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
window.scrollTo(0, 0);

import React from 'react';
import {startJourney} from './journey.js';
import {hydrateRoot} from 'react-dom/client';
import {pinnedStop} from './catalogue.js';
import {App} from './App.jsx';

function animateProduct(asset) {
  requestAnimationFrame(()=>{
    const image=document.querySelector('#item-'+asset+' .product-art');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(image,{opacity:.4,y:8},{opacity:1,y:0,duration:.42,overwrite:true,clearProps:'opacity,transform'});
    }
    ScrollTrigger.refresh();
  });
}
function initializePage(){
const categories=[...document.querySelectorAll('.category')];
const menu = document.querySelector('#menu-toggle');
const nav = document.querySelector('#main-nav');
const mobile = matchMedia('(max-width:767px)');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = mobile.matches && !open;
  menu.hidden = !mobile.matches;
}
setMenu(false);
mobile.addEventListener('change',()=>setMenu(false));
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded') !== 'true'));
// Following a link closes the phone menu; opening the Products list inside it does not.
nav.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});
document.addEventListener('keydown', event=>{
  if(event.key==='Escape' && mobile.matches && !nav.hidden) {setMenu(false);menu.focus();}
});

const categoryNav = document.querySelector('.catalogue-nav');
const links = [...categoryNav.querySelectorAll('a')];
let pending = false;
function trackCategory() {
  pending = false;
  const boundary = categoryNav.offsetHeight + 40;
  let current = categories.find(section => {
    const bounds = section.getBoundingClientRect();
    return bounds.top <= boundary && bounds.bottom > boundary;
  });
  links.forEach(link=>{
    if(current && link.hash === '#'+current.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  // A gold underline slides to the current category.
  const on=links.find(link=>link.hasAttribute('aria-current')), bar=categoryNav.querySelector('nav');
  if(on){bar.style.setProperty('--ink-x',on.offsetLeft+'px');bar.style.setProperty('--ink-w',on.offsetWidth+'px');}
  bar.classList.toggle('has-ink',!!on);
}
function scheduleTracking() {
  if(!pending){pending=true;requestAnimationFrame(trackCategory);}
}
window.addEventListener('scroll',scheduleTracking,{passive:true});
window.addEventListener('resize',scheduleTracking);
document.addEventListener('toggle',scheduleTracking,true);
trackCategory();
// The pinned banners must exist before any other scroll trigger, so later triggers
// measure the page with the pin's extra scroll distance included.
const stopJourney = startJourney();
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
  gsap.from('.banner-fresh .banner-photo',{scale:1.04,duration:1.2,ease:'power2.out',clearProps:'scale'});
  if (!mobile.matches) {
    gsap.from('.banner-fresh .banner-copy > div > *',{y:22,autoAlpha:0,duration:.6,stagger:.08,ease:'power2.out',clearProps:'transform,opacity,visibility'});
    gsap.from('.banner-fresh h1 .line-wide > span',{yPercent:110,duration:.8,stagger:.1,delay:.15,ease:'power3.out',clearProps:'transform'});
  }
  // About: the two paragraphs follow the landing pod in, one after the other.
  gsap.from('#about .chapter-layout > div > p',{y:24,autoAlpha:0,duration:.6,stagger:.14,ease:'power2.out',clearProps:'transform,opacity,visibility',scrollTrigger:{trigger:'#about',start:'top 70%',once:true}});
  // Sourcing map: states fade in, then each place's ring pops and its picture drops on (CSS).
  ScrollTrigger.create({trigger:'#origin',start:'top 75%',once:true,onEnter:()=>document.querySelector('#origin').classList.add('map-in')});
  // Each category's gold ornament replays every time the visitor lands on the category, scrolling
  // down into it or back up into it. It starts 0.2s after the scroll has come to rest there, not
  // while the section is still sliding in: the lines grow out from the centre and the diamond spins in.
  const ORNAMENT_DELAY_MS=200;
  const ornaments=categories.map(section=>({section, ornament:section.querySelector('.ornament'), armed:true}));
  ornaments.forEach(o=>gsap.set(o.ornament,{scaleX:0}));
  const playOrnament=({ornament})=>gsap.timeline()
    .fromTo(ornament,{scaleX:0},{scaleX:1,duration:.7,ease:'power2.out',overwrite:true})
    .fromTo(ornament.querySelector('i'),{scale:0,rotation:-135},{scale:1,rotation:45,duration:.5,ease:'back.out(2)',overwrite:true},.15);
  const landOrnaments=()=>{
    ornaments.forEach(o=>{
      const r=o.ornament.getBoundingClientRect();
      // Landed: the page has stopped with the ornament itself on screen, in its upper 70% (phones
      // also stop part-way through a category, with the ornament out of sight above or below).
      const landed=r.top>=0 && r.bottom<=innerHeight*.7;
      if(landed && o.armed){o.armed=false; playOrnament(o);}
      // Once it is off screen, the ornament resets, ready to play on the next landing.
      else if((r.bottom<=0 || r.top>=innerHeight) && !o.armed){o.armed=true; gsap.killTweensOf(o.ornament); gsap.set(o.ornament,{scaleX:0});}
    });
  };
  // The last scroll event marks where the page stopped; the line starts 0.2s after it.
  let stopped;
  addEventListener('scroll',()=>{clearTimeout(stopped); stopped=setTimeout(landOrnaments,ORNAMENT_DELAY_MS);},{passive:true});
});

// Explicit product and enquiry links bypass the guided wheel sequence.
const navigate = event => {
  if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link=event.target.closest('a[href^="#"]');
  // Home (and the logo) in the header: straight back to the first banner.
  if(link && link.getAttribute('href')==='#' && link.closest('.site-header')){
    event.preventDefault();
    dispatchEvent(new Event('catalogue-navigation'));
    window.scrollTo({top:0,behavior:'instant'});
    ScrollTrigger.update();
    return;
  }
  if(!link || !/^#(?:item-|cardamom$|pepper$|moringa$|nutrition$|products$|contact$|about$|origin$)/.test(link.hash)) return;
  const target=document.getElementById(link.hash.slice(1));
  if(!target) return;
  event.preventDefault();
  dispatchEvent(new Event('catalogue-navigation'));
  const section=target.closest('.story-pinned');
  let top=target.getBoundingClientRect().top+scrollY;
  if(section && target.matches('.product')) {
    const items=[...section.querySelectorAll('.product')];
    top=pinnedStop(section,items.indexOf(target));
  } else if(target.matches('.category,.product')) top-=categoryNav.offsetHeight;
  else if(target===categoryNav) top=categoryNav.parentElement.getBoundingClientRect().top+scrollY;
  if(location.hash!==link.hash) history.pushState(null,'',link.hash);
  window.scrollTo({top,behavior:'instant'});
  ScrollTrigger.update();
  if(link.hasAttribute('data-enquiry')) document.querySelector('[name=buyer]').focus({preventScroll:true});
};
document.addEventListener('click',navigate);
const form = document.querySelector('#trade-form');
form.hidden = false;
// Back-to-top button: hidden on the banners, shown once the visitor has scrolled past them.
const toTop = document.querySelector('.to-top');
let topFrame = 0;
const placeToTop = () => {
  topFrame = 0;
  // The banners end when <main> reaches the bottom of the screen.
  const heroEnd = document.querySelector('#main').getBoundingClientRect().top + scrollY - innerHeight;
  toTop.classList.toggle('is-shown', scrollY > heroEnd + 2);
};
addEventListener('scroll', () => { if (!topFrame) topFrame = requestAnimationFrame(placeToTop); }, {passive: true});
addEventListener('resize', placeToTop);
placeToTop();
toTop.addEventListener('click', event => {
  event.preventDefault();
  // The scroll steppers stand aside (steps.js) until the page reaches the top.
  // A scroll step still under way would fight the jump, so it is stopped first.
  dispatchEvent(new Event('catalogue-navigation'));
  const root = document.documentElement;
  root.dataset.jumping = '';
  const done = () => {
    if (root.dataset.jumping === undefined) return;
    delete root.dataset.jumping;
    removeEventListener('scroll', check);
    dispatchEvent(new Event('scroll'));
  };
  const check = () => { if (scrollY < 2) done(); };
  addEventListener('scroll', check, {passive: true});
  setTimeout(done, 4000);
  scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  check();
});
// A field the browser rejects on submit gives a short shake.
form.addEventListener('invalid', event => {
  const field = event.target.closest('label');
  field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake');
}, true);
form.addEventListener('animationend', event => event.target.closest('label')?.classList.remove('shake'));
return () => {document.removeEventListener('click',navigate);stopJourney();};
}
hydrateRoot(document.getElementById('app'),React.createElement(App,{onReady:initializePage,animateProduct}));
