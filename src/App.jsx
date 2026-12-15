import React, {useEffect,useState} from 'react';
import {Origin} from './Origin.jsx';
import {categories} from './site.js';
import {Catalogue,imageSource} from './catalogue.js';
import {SiteHeader,EnquirySection,SiteFooter} from './chrome.jsx';
// Banner headings have separate line breaks for desktop and phone.
// The inner span lets each line rise out of its own mask.
const set = (title, kind) => title.map(l => <span key={kind + l} className={'line line-' + kind}><span>{l}</span></span>);
const lines = (title, phone) => [...set(title, 'wide'), ...set(phone, 'phone')];
// Hero banners, shown in this order. The last one hands the pod over to the scroll journey.
const banners = [
  {id:'fresh', product:'cardamom', label:'Cardamom', alt:'Whole green cardamom pods, a bowl of ground cardamom, and a glass vial of pale yellow cardamom oil', title:['Green','cardamom','from Idukki'], phone:['Green cardamom','from Idukki'], lead:'Choose whole pods, husk-free powder or steam-distilled oil for bulk orders.', href:'cardamom/', cta:'Explore cardamom'},
  {id:'pepper', product:'pepper', label:'Pepper', alt:'Black peppercorns in a stone bowl beside a fresh green pepper spike and white peppercorns in a brass dish', title:['Black gold','from Idukki','& Wayanad'], phone:['Black gold from','Idukki & Wayanad'], lead:'Black pepper MG 1, whole white pepper and green peppercorns in brine from Idukki and Wayanad.', href:'pepper/', cta:'Explore pepper'},
  {id:'moringa', product:'moringa', label:'Moringa powder', alt:'Moringa powder in a stoneware bowl beside fresh moringa leaves and green capsules in a brass dish', title:['Moringa','grown in','Tamil Nadu'], phone:['Moringa grown','in Tamil Nadu'], lead:'Shade-dried moringa powder and vegan HPMC capsules for bulk trade.', href:'moringa/', cta:'Explore moringa'},
  {id:'nutrition', product:'nutrition', label:'Nutrition mix', alt:'Breakfast porridge in a terracotta bowl beside a brass bowl of multigrain nutrition mix', title:['Nourishing','blends, ready','for bulk'], phone:['Nourishing blends,','ready for bulk'], lead:'Premium Nutrition Mix of grains, millets, pulses and nuts, packed in 5 to 25 kg sizes.', href:'nutrition/', cta:'Explore nutrition'},
  {id:'cardamom', image:'hero-product-range.jpg', label:'Our origins', alt:'A brass bowl of green cardamom beside black peppercorns, moringa powder and multigrain nutrition mix', title:['India’s','spices and','superfoods'], phone:['India’s spices','and superfoods'], lead:'Trace the origins of our cardamom, pepper, moringa powder and nutrition mix.', href:'#origin', cta:'Discover our origins'}
];
function Banners() {
  return <section className="banners" aria-label="Featured products">
    {banners.map((b,i)=><article key={b.id} id={'banner-'+b.id} className={'banner banner-'+b.id+(b.product?' range-art range-'+b.product:'')}>
      <div className={b.product ? "banner-media range-media" : "banner-media"}>
        <picture>
          {b.product && <source media="(max-width:767px)" srcSet={imageSource('catalogue-'+b.product+'-phone.webp')}/>}
          <img className="banner-photo" src={imageSource(b.image ?? 'catalogue-'+b.product+'.jpg')} width="1672" height="941" alt={b.alt} fetchPriority={i===0?'high':undefined}/>
        </picture>
        {b.id==='cardamom' && <img className="rim-pod" src={imageSource('travel-pod.png')} alt="" aria-hidden="true"/>}
      </div>
      <div className="wrap banner-copy"><div>
        <p className="eyebrow">{String(i+1).padStart(2,'0')} · {b.label}</p>
        {i === 0 ? <h1>{lines(b.title, b.phone)}</h1> : <h2>{lines(b.title, b.phone)}</h2>}
        <p className="lead">{b.lead}</p>
        <div className="actions"><a className="button" href={b.href}>{b.cta}</a><a className="text-link" href="#contact">Trade enquiry ↗</a></div>
      </div></div>
    </article>)}
    <i className="wipe-edge" aria-hidden="true"/>
    <nav className="banner-rail" aria-label="Featured product banners">{banners.map((b,i)=><a key={b.id} href={'#banner-'+b.id} aria-label={(i+1)+' of '+banners.length+': '+b.label}><i><b/></i></a>)}</nav>
  </section>;
}
export function App({onReady,animateProduct}) {
  const [ready,setReady]=useState(false);
  const [enquiryProduct,setEnquiryProduct]=useState('');
  useEffect(()=>setReady(true),[]);
  useEffect(()=>{if(ready) return onReady?.();},[ready,onReady]);
  return <>
<a className="skip" href="#main">Skip to content</a>
<div className="intro">
<SiteHeader/>
<Banners/>
</div>
<main id="main" onClick={event=>{const link=event.target.closest('[data-enquiry]');if(link)setEnquiryProduct(link.dataset.enquiry);}}>
<img className="travelling-pod" src={imageSource("travel-pod.png")} alt="" aria-hidden="true"/>
<section id="about" className="chapter about"><div className="wrap chapter-layout">
<header><p className="eyebrow">About us</p><h2>Meet Aarvish India</h2><i className="pod-waypoint" aria-hidden="true"/></header>
<div><p>From Coimbatore, we offer Indian spices and superfoods in bulk.</p><p>Explore whole spices, ground ingredients and nutrition blends. Compare their specifications, then speak with us about quantities, packaging and delivery.</p></div></div></section>
<Origin/>
{/* The category bar sticks only while the catalogue sections are on screen. */}
<div className="catalogue">
<div className="catalogue-nav" id="products"><nav className="wrap" aria-label="Product categories">{categories.map(([id,name])=><a key={id} href={'#'+id}>{name}</a>)}</nav></div>
<Catalogue interactive={ready} onChange={animateProduct}/>
</div>
<EnquirySection ready={ready} enquiryProduct={enquiryProduct} setEnquiryProduct={setEnquiryProduct}/>
</main>
<SiteFooter/>
</>;
}
