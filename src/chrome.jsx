import React, {useEffect,useRef,useState} from 'react';
import {categories} from './site.js';
import {imageSource,productImage} from './catalogue.js';
import {others,hasPage} from './product-pages.js';
// The parts every page shares: header, trade enquiry form, footer and back-to-top button.
// home: the path back to the home page ('' on the home page itself, '../' on a product page).
// Enquiries are emailed to Aarvish India through FormSubmit (formsubmit.co), which needs no
// server or account: the first enquiry sends a one-time activation link to the inbox.
const ENQUIRY_EMAIL = 'aarvishindia@gmail.com';
export async function submitEnquiry(event, cleared) {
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
// Products in the header: a button with an arrow that opens every category. On desktop it drops
// down as a panel (it also opens on hover); inside the phone menu it opens in place.
// A category with its own page links there; the others open their section on the home page.
// Small product photos for the list (the banner photos are far larger than it needs).
const MENU_THUMBS={cardamom:'pods.jpg',pepper:'black.jpg',moringa:'moringa.jpg',nutrition:'nutrition.jpg'};
function ProductsMenu({home,current}) {
  const [open,setOpen]=useState(false);
  const box=useRef(null), hover=useRef(0);
  useEffect(()=>{
    if(!open)return;
    const outside=event=>{if(!box.current.contains(event.target))setOpen(false);};
    const escape=event=>{if(event.key==='Escape'){setOpen(false);box.current.querySelector('button').focus();event.stopPropagation();}};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape,true);
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape,true);};
  },[open]);
  const desktop=()=>matchMedia('(min-width:768px) and (hover:hover)').matches;
  const enter=()=>{if(desktop()){clearTimeout(hover.current);setOpen(true);}};
  const leave=()=>{if(desktop()){clearTimeout(hover.current);hover.current=setTimeout(()=>setOpen(false),180);}};
  return <div className={'products-menu'+(open?' is-open':'')} ref={box} onMouseEnter={enter} onMouseLeave={leave}
    onBlur={event=>{if(!box.current.contains(event.relatedTarget))setOpen(false);}}>
    <button type="button" className={'products-toggle'+(current?' is-current':'')} aria-expanded={open} aria-controls="products-list" onClick={()=>setOpen(!open)}>Products<svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg></button>
    <div id="products-list" className="products-panel">
      <ul>{others.map(([id,name,text,image])=><li key={id}><a href={hasPage(id)?home+id+'/':home+'#'+id} aria-current={id===current?'page':undefined} onClick={()=>setOpen(false)}>
        <img src={imageSource(MENU_THUMBS[id]||image)} alt="" width="64" height="48" loading="lazy"/><span><strong>{name}</strong><small>{text}</small></span></a></li>)}</ul>
      <a className="products-all" href={home+'#products'} onClick={()=>setOpen(false)}>View all products <span aria-hidden="true">→</span></a>
    </div>
  </div>;
}
// current: the product page being shown (its id), so the menu can mark where the visitor is.
export function SiteHeader({home='',current=''}) {
  return <header className="site-header"><div className="wrap nav"><a href={home||"#"} aria-label="Aarvish India home"><img className="nav-logo" width="149" height="52" src={imageSource("logo-nav.png")} alt="Aarvish India"/></a><button hidden id="menu-toggle" aria-controls="main-nav" aria-expanded="false" aria-label="Navigation menu"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path className="hamburger" d="M3 6h18M3 12h18M3 18h18"/><path className="close-menu" d="m5 5 14 14M19 5 5 19"/></svg></button><nav id="main-nav" aria-label="Main navigation"><a href={home||"#"} aria-current={home?undefined:"page"} className={home?undefined:"is-current"}>Home</a><ProductsMenu home={home} current={current}/><a href={home+"#about"}>About us</a><a href={home+"#origin"}>Sourcing</a><a className="button" href="#contact">Trade enquiry ↗</a></nav></div></header>;
}
const DEFAULT_INTRO='Tell us what you need and where it will be delivered. Submit the form and your enquiry is emailed straight to our team.';
// reset: the product the form returns to after a sent enquiry (a product page keeps its own product).
export function EnquirySection({ready,enquiryProduct,setEnquiryProduct,intro=DEFAULT_INTRO,reset=''}) {
  return <>
<section id="contact" className="chapter trade"><div className="wrap chapter-layout">
<header><p className="eyebrow">Trade enquiries</p><h2>Request bulk pricing</h2><p>{intro}</p>
<div className="contact-icons">
<a href="https://wa.me/919566933044" target="_blank" rel="noopener" aria-label="Contact Aarvish India on WhatsApp" title="WhatsApp"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5A11.85 11.85 0 0 0 1.9 17.8L.2 24l6.35-1.66A11.84 11.84 0 0 0 24 11.87c0-3.16-1.24-6.14-3.5-8.37ZM12.1 21.7a9.8 9.8 0 0 1-5-1.37l-.36-.22-3.77.99 1-3.68-.24-.38a9.8 9.8 0 1 1 8.37 4.66Zm5.4-7.36c-.3-.15-1.76-.87-2.03-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.18.2-.35.22-.65.07-1.77-.88-2.96-1.57-4.14-3.57-.31-.53.31-.49.89-1.65.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.91-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.48 1.88.81 2.62.88 3.56.74.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.19-.57-.34Z"/></svg></a>
<a href="mailto:aarvishindia@gmail.com" aria-label="Email Aarvish India" title="Email"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm.6 3.1 8.4 6.2 8.4-6.2-.9-1.2-7.5 5.5-7.5-5.5Z"/></svg></a>
</div></header>
<form id="trade-form" hidden={!ready} onSubmit={event=>submitEnquiry(event,()=>setEnquiryProduct(reset))}>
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
</>;
}
// Aarvish India's social media pages: put each profile's full address in url.
// An icon is only shown once its address is filled in.
export const SOCIAL = [
  {name:'Facebook', url:'https://www.facebook.com/share/19VoCwrrwS/', icon:<path d="M13.5 22v-8h2.8l.5-3.5h-3.3V8.4c0-1 .3-1.7 1.8-1.7H17V3.6c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.5H7.2V14H10v8Z"/>},
  {name:'X', url:'https://x.com/aarvishindia', icon:<path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8Zm-1.1 16.2h1.7L7.4 4.7H5.6Z"/>},
  {name:'Instagram', url:'https://www.instagram.com/aarvishindia/', icon:<><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.3" cy="6.7" r="1.3"/></>},
  {name:'YouTube', url:'https://www.youtube.com/@AARVISHINDIA', icon:<path fillRule="evenodd" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3Z"/>},
  {name:'Telegram', url:'https://t.me/aarvishindia', icon:<path d="M21.5 3.6 2.9 10.8c-1.3.5-1.2 1.3-.2 1.6l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.5-1.5ZM9.9 14.3l-.6 4-1.4-4.6 10.7-6.7Z"/>},
];
function SocialLinks() {
  const shown = SOCIAL.filter(s => s.url || PREVIEW_SOCIAL);
  if (!shown.length) return null;
  return <ul className="social" aria-label="Aarvish India on social media">{shown.map(s =>
    <li key={s.name}><a href={s.url || '#'} target="_blank" rel="noopener" aria-label={'Aarvish India on ' + s.name} title={s.name}><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">{s.icon}</svg></a></li>)}</ul>;
}
// Set to true to show every icon, even one with no address yet, while reviewing the layout.
const PREVIEW_SOCIAL = false;
export function SiteFooter({home=''}) {
  useEffect(() => {
    const button = document.querySelector('.to-top');
    const root = document.documentElement;
    const update = () => {
      const distance = root.scrollHeight - root.clientHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      button.style.setProperty('--scroll-progress', progress * 100 + '%');
    };
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <>
<footer className="wrap"><a href={home||"#"} aria-label="Aarvish India home"><img width="145" height="52" src={imageSource("logo.svg")} alt="Aarvish India"/></a><SocialLinks/><span>Coimbatore, Tamil Nadu, India</span></footer>
{/* Round back-to-top button: shown once the visitor has scrolled down a little. */}
<a className="to-top" href="#" aria-label="Back to top" title="Back to top"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></a>
</>;
}
