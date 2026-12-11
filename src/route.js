import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import {VIEW_FULL, VIEW_PHONE, project, stops} from './Origin.jsx';

// The sourcing map: choosing a place on the map shows what is sourced there in the white card.
// The map itself does not animate; the travelling pod docks on Idukki as the visitor passes.
export function buildRoute() {
  const section = document.querySelector('#origin');
  const map = section.querySelector('.route-map');
  const svg = map.querySelector('svg');
  const mapPod = map.querySelector('.map-pod');
  const places = [...svg.querySelectorAll('.map-place')];
  const lands = [...svg.querySelectorAll('.land')];
  const cards = [...section.querySelectorAll('.route-card')];
  const icons = [...map.querySelectorAll('.map-icon')];
  const phone = matchMedia('(max-width: 767px)');
  let box = {x: 0, y: 0, w: 1, h: 1, mapX: 0, mapY: 0}, view = VIEW_FULL, stage = -1;

  // Where a map point sits, relative to the section and to the map box.
  function layout() {
    view = phone.matches ? VIEW_PHONE : VIEW_FULL;
    svg.setAttribute('viewBox', view.join(' '));
    const s = section.getBoundingClientRect(), r = svg.getBoundingClientRect(), m = map.getBoundingClientRect();
    box = {x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, mapX: r.left - m.left, mapY: r.top - m.top};
    const pod = locate(stops[0].point);
    gsap.set(mapPod, {left: box.mapX + pod.x, top: box.mapY + pod.y});
    // Each product picture sits on its place.
    icons.forEach(icon => {
      const p = locate(stops[icon.dataset.stop].point);
      gsap.set(icon, {left: box.mapX + p.x, top: box.mapY + p.y});
    });
  }
  function locate(point) {
    const [vx, vy, vw, vh] = view, scale = Math.min(box.w / vw, box.h / vh);
    const [px, py] = project(point).map((v, i) => v - (i ? vy : vx));
    return {x: (box.w - vw * scale) / 2 + px * scale, y: (box.h - vh * scale) / 2 + py * scale};
  }

  function choose(next) {
    if (next === stage) return;
    stage = next;
    cards.forEach((c, i) => c.classList.toggle('is-on', i === stage));
    const state = stops[stage].state;
    lands.forEach(l => l.classList.toggle('chosen', l.dataset.state === state));
    places.forEach((p, i) => {p.classList.toggle('chosen', i === stage); p.setAttribute('aria-pressed', i === stage);});
  }
  const pick = event => {
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    choose(places.indexOf(event.currentTarget));
  };
  places.forEach(p => {p.addEventListener('click', pick); p.addEventListener('keydown', pick);});
  // The pictures are mouse and touch targets too; the places themselves take keyboard focus.
  const pickIcon = event => choose(+event.currentTarget.dataset.stop);
  icons.forEach(icon => icon.addEventListener('click', pickIcon));
  // Hovering a place or its picture lifts both together (the picture sits on top of the ring).
  const hover = on => event => {
    const i = +event.currentTarget.dataset.stop;
    places[i].classList.toggle('is-hover', on);
    icons.forEach(icon => {if (+icon.dataset.stop === i) icon.classList.toggle('is-hover', on);});
  };
  const enter = hover(true), leave = hover(false);
  [...places, ...icons].forEach(el => {el.addEventListener('mouseenter', enter); el.addEventListener('mouseleave', leave);});

  section.classList.add('route-live');
  choose(0);
  layout();
  ScrollTrigger.addEventListener('refresh', layout);
  return {
    mapPod,
    // The scroll position where the section's top meets the top of the viewport.
    top: () => section.getBoundingClientRect().top + scrollY,
    // The scroll position where the section ends, which puts the catalogue at the top.
    bottom: () => section.getBoundingClientRect().bottom + scrollY,
    // Where the docked pod rests on Idukki, relative to the section.
    dock() {
      layout();
      const p = locate(stops[0].point);
      return {x: box.x + p.x, y: box.y + p.y};
    },
    cleanup() {
      ScrollTrigger.removeEventListener('refresh', layout);
      places.forEach(p => {p.removeEventListener('click', pick); p.removeEventListener('keydown', pick);});
      icons.forEach(icon => icon.removeEventListener('click', pickIcon));
      [...places, ...icons].forEach(el => {el.removeEventListener('mouseenter', enter); el.removeEventListener('mouseleave', leave); el.classList.remove('is-hover');});
      section.classList.remove('route-live');
      svg.setAttribute('viewBox', VIEW_FULL.join(' '));
      gsap.set(mapPod, {clearProps: 'left,top,visibility'});
      cards.forEach(c => c.classList.remove('is-on'));
    }
  };
}
