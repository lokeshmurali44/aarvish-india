import React, {useEffect,useState} from 'react';
import {Origin} from './Origin.jsx';
import {categories} from './site.js';
import {Catalogue,imageSource,productImage} from './catalogue.js';
// Enquiries are emailed to Aarvish India through FormSubmit (formsubmit.co), which needs no
// server or account: the first enquiry sends a one-time activation link to the inbox.
const ENQUIRY_EMAIL = 'aarvishindia@gmail.com';
async function submitEnquiry(event, cleared) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('.form-status');
  if (button.dataset.state === 'sending') return;
  const fields = new FormData(form);
  const value = key => String(fields.get(key) || '').trim();
  const enquiry = {
    Name: value('buyer'),
    Company: value('company'),
    Email: value('email'),
    'Phone / WhatsApp': value('phone'),
    Product: value('product'),
    'Estimated quantity': value('quantity'),
    'Delivery destination': value('destination'),
    'Additional details': value('notes')
  };
  for (const key in enquiry) if (!enquiry[key]) delete enquiry[key];
  button.dataset.state = 'sending';
  status.textContent = '';
  status.dataset.tone = '';
  try {
    const response = await fetch('https://formsubmit.co/ajax/' + ENQUIRY_EMAIL, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      body: JSON.stringify({
        ...enquiry,
        _subject: 'Bulk pricing enquiry: ' + enquiry.Product + ' (' + enquiry.Name + ')',
        _replyto: enquiry.Email,
        _template: 'table',
        _captcha: 'false',
        // A hidden field people never see; bots that fill it are dropped by FormSubmit.
        _honey: value('_honey')
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || String(result.success) !== 'true') throw new Error(result.message || 'Not sent');
    button.dataset.state = 'sent';
    status.dataset.tone = 'ok';
    status.textContent = 'Thank you. Your enquiry has been sent, and we will reply to ' + enquiry.Email + '.';
    form.reset();
    cleared();
    setTimeout(() => {if (button.dataset.state === 'sent') delete button.dataset.state;}, 2600);
  } catch {
    // If the email service can't be reached, the enquiry opens in the buyer's own email app instead.
    delete button.dataset.state;
    status.dataset.tone = 'error';
    const body = Object.entries(enquiry).map(([key, text]) => key + ': ' + text).join('\r\n');
    const mail = 'mailto:' + ENQUIRY_EMAIL + '?subject=' + encodeURIComponent('Bulk pricing enquiry: ' + enquiry.Product)
      + '&body=' + encodeURIComponent('Hello Aarvish India, I would like to request bulk pricing.\r\n\r\n' + body);
    status.innerHTML = '';
    status.append('The enquiry could not be sent just now. ');
    const link = document.createElement('a');
    link.href = mail;
    link.textContent = 'Send it from your email app';
    status.append(link, ' or write to ' + ENQUIRY_EMAIL + '.');
  }
} 
// Banner headings have separate line breaks for desktop and phone.
// The inner span lets each line rise out of its own mask.
const set = (title, kind) => title.map(l => <span key={kind + l} className={'line line-' + kind}><span>{l}</span></span>);
const lines = (title, phone) => [...set(title, 'wide'), ...set(phone, 'phone')];
// Hero banners, shown in this order. The last one hands the pod over to the scroll journey.
const banners = [
  {id:'fresh', image:'hero-cardamom-range.jpg', phoneImage:'hero-cardamom-range-phone.webp', label:'Cardamom', alt:'Whole green cardamom pods, a bowl of ground cardamom, and a glass vial of pale yellow cardamom oil', title:['Green','cardamom','from Idukki'], phone:['Green cardamom','from Idukki'], lead:'Choose whole pods, husk-free powder or steam-distilled oil for bulk orders.', href:'#cardamom', cta:'Explore cardamom'},
  {id:'pepper', label:'Pepper', alt:'Black peppercorns in a stone bowl beside a fresh green pepper spike and white peppercorns in a brass dish', title:['Black gold','from Idukki','& Wayanad'], phone:['Black gold from','Idukki & Wayanad'], lead:'Black pepper MG 1, whole white pepper and green peppercorns in brine from Idukki and Wayanad.', href:'#pepper', cta:'Explore pepper'},
  {id:'moringa', label:'Moringa powder', alt:'Moringa powder in a stoneware bowl beside fresh moringa leaves and green capsules in a brass dish', title:['Moringa','grown in','Tamil Nadu'], phone:['Moringa grown','in Tamil Nadu'], lead:'Shade-dried moringa powder and vegan HPMC capsules for bulk trade.', href:'#moringa', cta:'Explore moringa'},
  {id:'nutrition', label:'Nutrition mix', alt:'Breakfast porridge in a terracotta bowl beside a brass bowl of multigrain nutrition mix', title:['Nourishing','blends, ready','for bulk'], phone:['Nourishing blends,','ready for bulk'], lead:'Premium Nutrition Mix of grains, millets, pulses and nuts, packed in 5 to 25 kg sizes.', href:'#nutrition', cta:'Explore nutrition'},
  {id:'cardamom', label:'Cardamom', alt:'Green cardamom in an engraved brass urli on an ivory tabletop', title:['From the','mountains to','Coimbatore'], phone:['From the mountains','to Coimbatore'], lead:'Follow a cardamom pod from the farms of Idukki to our packing team in Coimbatore.', href:'#origin', cta:'Discover our origins'}
];
function Banners() {
  return <section className="banners" aria-label="Featured products">
    {banners.map((b,i)=><article key={b.id} id={'banner-'+b.id} className={'banner banner-'+b.id}>
      <div className="banner-media">
        {/* A taller crop of the photo, where there is one, fills the taller photo area on phones. */}
        <picture>{b.phoneImage && <source media="(max-width:767px)" srcSet={imageSource(b.phoneImage)} width="1037" height="847"/>}<img className="banner-photo" src={imageSource(b.image ?? 'hero-'+b.id+'.jpg')} width="1672" height="941" alt={b.alt} fetchPriority={i===0?'high':undefined}/></picture>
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
<header className="site-header"><div className="wrap nav"><a href="#" aria-label="Aarvish India home"><img className="nav-logo" width="149" height="52" src={imageSource("logo-nav.png")} alt="Aarvish India"/></a><button hidden id="menu-toggle" aria-controls="main-nav" aria-expanded="false" aria-label="Navigation menu"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path className="hamburger" d="M3 6h18M3 12h18M3 18h18"/><path className="close-menu" d="m5 5 14 14M19 5 5 19"/></svg></button><nav id="main-nav" aria-label="Main navigation"><a href="#products">Products</a><a href="#about">About us</a><a href="#origin">Sourcing</a><a className="button" href="#contact">Trade enquiry ↗</a></nav></div></header>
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
<section id="contact" className="chapter trade"><div className="wrap chapter-layout">
<header><p className="eyebrow">Trade enquiries</p><h2>Request bulk pricing</h2><p>Tell us what you need and where it will be delivered. Submit the form and your enquiry is emailed straight to our team.</p>
<div className="contact-icons">
<a href="https://wa.me/919566933044" target="_blank" rel="noopener" aria-label="Contact Aarvish India on WhatsApp" title="WhatsApp"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5A11.85 11.85 0 0 0 1.9 17.8L.2 24l6.35-1.66A11.84 11.84 0 0 0 24 11.87c0-3.16-1.24-6.14-3.5-8.37ZM12.1 21.7a9.8 9.8 0 0 1-5-1.37l-.36-.22-3.77.99 1-3.68-.24-.38a9.8 9.8 0 1 1 8.37 4.66Zm5.4-7.36c-.3-.15-1.76-.87-2.03-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.18.2-.35.22-.65.07-1.77-.88-2.96-1.57-4.14-3.57-.31-.53.31-.49.89-1.65.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.91-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.48 1.88.81 2.62.88 3.56.74.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.19-.57-.34Z"/></svg></a>
<a href="mailto:aarvishindia@gmail.com" aria-label="Email Aarvish India" title="Email"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm.6 3.1 8.4 6.2 8.4-6.2-.9-1.2-7.5 5.5-7.5-5.5Z"/></svg></a>
</div></header>
<form id="trade-form" hidden={!ready} onSubmit={event=>submitEnquiry(event,()=>setEnquiryProduct(''))}>
<label>Your name<input name="buyer" autoComplete="name" required maxLength="100"/></label>
<label>Company (optional)<input name="company" autoComplete="organization" maxLength="120"/></label>
<label>Email<input name="email" type="email" autoComplete="email" required maxLength="160"/></label>
<label>Phone / WhatsApp (optional)<input name="phone" type="tel" autoComplete="tel" maxLength="40"/></label>
<label className="wide">Product<span className={'product-field'+(productImage(enquiryProduct)?' has-image':'')}>{/* The chosen product's picture sits inside the field, beside its name. */}{productImage(enquiryProduct) && <img key={enquiryProduct} width="48" height="36" src={imageSource(productImage(enquiryProduct))} alt=""/>}<select required name="product" value={enquiryProduct} onChange={e=>setEnquiryProduct(e.target.value)}><option value="">Select a product</option>{categories.flatMap(category=>category[3].map(([name])=><option key={name}>{name}</option>))}<option>Multiple products / general enquiry</option></select></span></label>
<label>Estimated quantity<input name="quantity" placeholder="e.g. 25 kg" required maxLength="80"/></label>
<label>Delivery destination<input name="destination" placeholder="City and country" required maxLength="140"/></label>
<label className="wide">Additional details (optional)<textarea name="notes" rows="3" maxLength="800" placeholder="Packaging, documentation or other requirements"></textarea></label>
<input className="form-trap" type="text" name="_honey" tabIndex="-1" autoComplete="off" aria-hidden="true"/>
<div className="wide"><button className="button" type="submit">Submit the form</button><p className="form-status" role="status" aria-live="polite"></p></div>
</form><noscript><p><a href="mailto:aarvishindia@gmail.com">Email Aarvish India</a> or <a href="https://wa.me/919566933044">enquire on WhatsApp</a>.</p></noscript></div></section>
</main>
<footer className="wrap"><a href="#" aria-label="Aarvish India home"><img width="145" height="52" src={imageSource("logo.svg")} alt="Aarvish India"/></a><span>Coimbatore, Tamil Nadu, India</span></footer>
{/* Round back-to-top button: shown once the banners are behind the visitor (main.js). */}
<a className="to-top" href="#" aria-label="Back to top" title="Back to top"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></a>
</>;
}
