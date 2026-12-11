import React from 'react';
import boundaries from './south-india.json';
import {imageSource} from './catalogue.js';

// Map views as SVG viewBoxes: the whole of southern India, and the Western Ghats close-up.
export const VIEW_FULL = [0, 0, 405, 365];
// Phones: a wide, short crop around the four places and their labels, so they read larger.
export const VIEW_PHONE = [38, 58, 360, 290];
export const VIEW_GHATS = [100, 120, 210, 190];
export const project = ([lon, lat]) => [(lon - 73.5) * 53, (14.5 - lat) * 54];

// The places on the map, in the order the route is drawn. icon: what the map shows there
// (Idukki gets the travelling cardamom pod itself).
export const stops = [
  {id:'idukki', name:'Idukki', region:'Kerala', state:'Kerala', point:[76.97,9.85], title:'Green cardamom and black pepper', text:'Grown in the cool, misty Cardamom Hills of the Western Ghats.', href:'#item-pods', action:'Explore cardamom'},
  {id:'wayanad', name:'Wayanad', region:'Kerala', state:'Kerala', point:[76.1,11.65], title:'Black pepper', text:'Pepper vines climb the shade trees of the Wayanad plateau.', href:'#pepper', action:'Explore pepper', icon:'map-pepper.png'},
  {id:'tamil-nadu', name:'Tamil Nadu', region:'India', state:'Tamil Nadu', point:[78.7,11.0], title:'Moringa', text:'Moringa leaves, shade-dried to keep their colour, for powder and capsules.', href:'#moringa', action:'Explore moringa', icon:'map-moringa.png'},
  {id:'coimbatore', name:'Coimbatore', region:'Tamil Nadu', state:'Tamil Nadu', point:[76.96,11.0], title:'Our base', text:'Bulk orders are prepared and dispatched from our base in Coimbatore.', href:'#contact', action:'Send a trade enquiry', icon:'map-base.png'}
];

// Labels sit beside each picture, centred on its ring; Coimbatore's sits centred underneath,
// clear of Tamil Nadu's on the same latitude.
const side = (x, textAnchor) => ({x, y: 0, textAnchor, dominantBaseline: 'central'});
const labelAt = {
  idukki: side(22, 'start'), wayanad: side(-15, 'end'),
  coimbatore: {x: 0, y: 17, textAnchor: 'middle', dominantBaseline: 'hanging'}, 'tamil-nadu': side(20, 'start')
};
const grid = {lon:[74,75,76,77,78,79,80,81], lat:[8,9,10,11,12,13,14]};

export function Origin() {
  return <section id="origin" className="origin route" aria-labelledby="route-title"><div className="wrap route-grid">
    <div className="route-copy">
      <p className="eyebrow">Sourcing</p>
      <h2 id="route-title">The spice route to Coimbatore</h2>
      <p className="route-intro">We source each crop where it grows best, from Kerala's misty hills to Tamil Nadu's plains, then pack every order in Coimbatore.</p>
      <ol className="route-cards">{stops.map((s, i) => <li key={s.id} id={'stop-' + s.id} className={'route-card' + (i === 0 ? ' is-on' : '')}>
        <small>{s.name} · {s.region}</small><h3>{s.title}</h3><p>{s.text}</p><a href={s.href}>{s.action} ↗</a>
      </li>)}</ol>
    </div>
    <div className="route-map">
      <svg viewBox={VIEW_FULL.join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map of southern India tracing the route from Idukki, Wayanad and Tamil Nadu to Coimbatore">
        <rect x="-300" y="-300" width="1000" height="1000" className="sea-fill"/>
        <g className="graticule">{grid.lon.map(l => <line key={'x' + l} x1={project([l, 0])[0]} x2={project([l, 0])[0]} y1="-300" y2="700"/>)}{grid.lat.map(l => <line key={'y' + l} y1={project([0, l])[1]} y2={project([0, l])[1]} x1="-300" x2="700"/>)}</g>
        {boundaries.map(([name, d]) => <path key={name} d={d} data-state={name} className={'land' + (name === 'Kerala' ? ' chosen' : '')}/>)}
        {stops.map((s, i) => { const [x, y] = project(s.point); return <g key={s.id} className={'map-place' + (i === 0 ? ' chosen' : '') + (s.id === 'coimbatore' ? ' base' : '')} data-stop={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} style={{'--d': i}} role="button" tabIndex="0" aria-label={s.name + ': ' + s.title}>
          {/* Coimbatore, the hub, gets a slowly turning dashed ring; every place gets a ripple behind its ring and a gold arc that draws around it when chosen. */}
          {s.id === 'coimbatore' && <circle r="15" className="hub-ring"/>}<circle r="10" className="ripple"/><circle r="10" className="halo"/><circle r="10" className="arc" pathLength="100"/><circle r="3.5" className="dot"/>
          <text {...labelAt[s.id]}>{s.name}</text></g>; })}
      </svg>
      <img className="map-pod" src={imageSource('travel-pod.png')} alt="" aria-hidden="true"/>
      {stops.map((s, i) => s.icon && <img key={s.id} className={'map-icon icon-' + s.id} style={{'--d': i}} data-stop={i} src={imageSource(s.icon)} alt="" aria-hidden="true"/>)}
      <span className="compass" aria-hidden="true">N</span>
    </div>
  </div></section>;
}
