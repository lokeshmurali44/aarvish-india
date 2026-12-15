import { createElement as h } from 'react';
import { useState,useEffect,useRef } from 'react';
import { categories } from './site.js';
import { hasPage } from './product-pages.js';

const presentation = [
  ['pods','Whole pods','Pod size','Ridged green cardamom pods on aged brass'],
  ['powder','Powder','Raw material','Ground cardamom powder in a shallow bowl'],
  ['oil','Oil','Extraction','Pale yellow cardamom oil in a clear glass vial'],
  ['black','Black pepper','Density','Wrinkled black peppercorns in a stone bowl'],
  ['white','White pepper','Size','Cream-coloured white peppercorns in a dark dish'],
  ['brine','Green pepper','Brine','Whole green peppercorns submerged in brine'],
  ['moringa','Powder','Fineness','Fine green moringa powder in a ceramic bowl'],
  ['capsules','Capsules','Capsule shell','Green botanical capsules on a saucer'],
  ['nutrition','Nutrition mix','Bulk sizes','Breakfast porridge beside a dish of nutrition mix']
];
// A product whose category has its own page links to that product on the page; the others ask for
// pricing until their page is built.
function ProductLink({name,asset,category}) {
  if(hasPage(category)) return h('a',{className:'button',href:category+'/#form-'+asset,'aria-label':'View full details of '+name},'View full details',h('span',{className:'button-arrow','aria-hidden':true},'→'));
  return h('a',{className:'button',href:'#contact','data-enquiry':name,'aria-label':'Request bulk pricing for '+name},'Request bulk pricing');
}
function SpecList({rows}) {
  return h('dl',null,rows.map(([key,value])=>h('div',{key},h('dt',null,key),h('dd',null,value))));
}
// The landed pod sits between the plate photo and a copy of the plate's front rim,
// so the rim hides the pod's underside as it drops in.
function CatchLayers() {
  return [h('img',{key:'pod',className:'caught-pod',src:imageSource('travel-pod.png'),alt:''}),
    h('img',{key:'rim',className:'bowl-rim',src:imageSource('pods.jpg'),alt:''})];
}
function ProductEntry({product,art,active,category}) {
  const [name,form,rows]=product;
  const [asset,,lead,alt]=art;
  const leadValue=rows.find(([key])=>key===lead)?.[1] ?? ({'Raw material':'Bold green cardamom','Extraction':'Steam-distilled from bold seeds','Capsule shell':'Vegan HPMC'})[lead];
  return h('article',{className:'product'+(active?' is-active':''),'data-product':asset,id:'item-'+asset},
    h('div',{className:'image-frame product-art'},h('img',{src:imageSource(asset+'.jpg'),width:480,height:360,alt,loading:'lazy'}),asset==='pods' && h(CatchLayers)),
    h('div',{className:'product-info'},h('h3',null,name),h('p',{className:'form'},form),
      h('p',{className:'lead-spec'},h('strong',null,lead),' · ',leadValue),
      h('details',null,h('summary',null,'Product specifications'),h(SpecList,{rows:rows.filter(([key])=>key!==lead)})),
      h(ProductLink,{name,asset,category})));
}
// Where the site's images live, relative to the current page: './' on the home page,
// '../' on a product page (set by that page before it renders).
export const assets = {root: './'};
export function imageSource(file) {
  return typeof document === 'undefined' ? assets.root+file : window.aarvishImages?.[file] || assets.root+file;
}
export function productImage(name) {
  const i=categories.flatMap(c=>c[3]).findIndex(p=>p[0]===name);
  return i<0?null:presentation[i][0]+'.jpg';
}
// On desktop each category's heading, tabs, picture and text stay pinned while each step of scroll
// swaps the product in place. Each product gets this share of a viewport height of scroll.
export const PIN_STEP=.6;
// Where pinned product i is showing: the catalogue bar sits on top, the section just under it.
export function pinnedStop(section,i) {
  const bar=document.querySelector('.catalogue-nav').offsetHeight;
  return section.getBoundingClientRect().top+scrollY-bar+i*innerHeight*PIN_STEP;
}
// One category: a sticky stage that match-cuts between its forms while their specs scroll past.
function ProductStory({category,arts}) {
  const [active,setActive]=useState(0);
  const [id,name,heading,products]=category;
  const [pinned,setPinned]=useState(false);
  // Which way the last product change went, so pictures wipe and text moves with the scroll.
  const [dir,setDir]=useState('');
  const shown=useRef(0), jumps=useRef(null);
  useEffect(()=>{
    // Pinning needs room for the heading and a picture: not on phones, nor on short landscape screens.
    const wide=matchMedia('(min-width: 768px) and (min-height: 600px)');
    const apply=()=>setPinned(wide.matches);
    apply();wide.addEventListener('change',apply);
    return ()=>wide.removeEventListener('change',apply);
  },[]);
  useEffect(()=>{
    let frame=0;
    const section=document.getElementById(id);
    const update=()=>{
      frame=0;
      let index=0;
      if(pinned){
        const bar=document.querySelector('.catalogue-nav').offsetHeight;
        section.style.setProperty('--bar',bar+'px');
        const progress=(scrollY-pinnedStop(section,0))/(innerHeight*PIN_STEP);
        index=Math.max(0,Math.min(products.length-1,Math.round(progress)));
      }
      else arts.forEach(([asset],i)=>{if(document.getElementById('item-'+asset).getBoundingClientRect().top<innerHeight*.56)index=i;});
      if(index!==shown.current){setDir(index>shown.current?'down':'up');shown.current=index;}
      setActive(index);
    };
    const request=()=>{if(!frame)frame=requestAnimationFrame(update);};
    window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);update();
    return ()=>{window.removeEventListener('scroll',request);window.removeEventListener('resize',request);cancelAnimationFrame(frame);};
  },[pinned]);
  // A gold underline slides under the active tab.
  useEffect(()=>{
    const nav=jumps.current;
    if(!nav)return;
    const place=()=>{const link=nav.children[active];nav.style.setProperty('--ink-x',link.offsetLeft+'px');nav.style.setProperty('--ink-w',link.offsetWidth+'px');nav.classList.add('has-ink');};
    place();addEventListener('resize',place);
    return ()=>removeEventListener('resize',place);
  },[active,pinned]);
  // Pinned, the tabs scroll to their product's step instead of to the (stacked) product.
  const single=products.length===1;
  return h('section',{id,className:['chapter','category','product-story',(id==='pepper'||id==='nutrition')&&'dark',id==='cardamom'&&'cardamom-story',single&&'story-single',pinned&&'story-pinned'].filter(Boolean).join(' '),style:pinned?{'--steps':products.length-1}:undefined,'data-dir':dir||undefined},h('div',{className:'wrap'},
    h('div',{className:'ornament','aria-hidden':true},h('i')),
    h('header',null,h('p',{className:'eyebrow'},name),h('h2',null,heading)),
    !single && h('nav',{ref:jumps,className:'chapter-jumps','aria-label':name+' forms'},arts.map(([asset,label],i)=>h('a',{key:asset,href:'#item-'+asset,'aria-current':active===i?'step':undefined},label))),
    h('div',{className:'story-sequence'},
      h('figure',{className:'story-stage','aria-hidden':true},
        arts.map(([asset],i)=>h('img',{key:asset,className:'stage-frame '+(active===i?'on':''),src:imageSource(asset+'.jpg'),alt:'',loading:i?'lazy':undefined})),
        id==='cardamom' && active===0 && h(CatchLayers),
        !single && h('span',{key:active,className:'stage-count'},(active+1)+' / '+products.length)),
      h('div',{className:'scroll-products'},products.map((product,i)=>h(ProductEntry,{key:product[0],product,art:arts[i],active:active===i,category:id}))))));
}
export function Catalogue() {
  let offset=0;
  return categories.map(category=>{
    const arts=presentation.slice(offset,offset+category[3].length);
    offset+=arts.length;
    return h(ProductStory,{key:category[0],category,arts});
  });
}
