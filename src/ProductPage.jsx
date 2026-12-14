import React, {useEffect,useState} from 'react';
import {imageSource} from './catalogue.js';
import {SiteHeader,EnquirySection,SiteFooter} from './chrome.jsx';
import {others,hasPage} from './product-pages.js';

// One product page (cardamom/ and, later, the other categories), built from its content in
// product-pages.js. Pages sit one folder below the home page, so links home start with '../'.
const HOME = '../';

// A heading whose lines each rise out of their own mask (product.js): one set of line breaks for
// larger screens and one for phones, only one set shows (style.css).
function Lines({wide, phone}) {
  const set = (lines, kind) => lines.map(l => <span key={kind + l} className={'line line-' + kind}><span>{l}</span></span>);
  return <>{set(wide, 'wide')}{set(phone, 'phone')}</>;
}

const formsLink = n => n > 1 ? 'See the ' + (['two', 'three', 'four'][n - 2] || n) + ' forms ↓' : 'See the product ↓';

function Hero({page}) {
  const {hero} = page;
  return <section className="page-hero" aria-labelledby="page-title">
    <div className="wrap page-hero-copy">
      <nav className="crumbs" aria-label="Breadcrumb"><a href={HOME}>Home</a><span aria-hidden="true">/</span><span aria-current="page">{page.name}</span></nav>
      <p className="eyebrow">{page.eyebrow}</p>
      <h1 id="page-title"><Lines wide={page.heading} phone={page.headingPhone}/></h1>
      <p className="lead">{page.lead}</p>
      <div className="actions"><a className="button" href="#contact" data-enquiry={page.enquiry.product}>Request bulk pricing</a><a className="text-link" href="#forms">{formsLink(page.forms.products.length)}</a></div>
    </div>
    <figure className="page-hero-photo">
      <picture>{hero.phoneImage && <source media="(max-width:767px)" srcSet={imageSource(hero.phoneImage)} width="1037" height="847"/>}<img src={imageSource(hero.image)} width="1672" height="941" alt={hero.alt} fetchPriority="high"/></picture>
    </figure>
    <dl className="wrap facts">{page.facts.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
  </section>;
}

function Farm({farm}) {
  return <section id="farm" className="page-section farm" aria-labelledby="farm-title">
    <div className="wrap">
      <header className="section-head reveal"><p className="eyebrow">{farm.eyebrow}</p><h2 id="farm-title">{farm.heading}</h2><p>{farm.text}</p></header>
      <div className="farm-grid">{farm.photos.map(([file, alt, caption], i) =>
        <figure key={file} className={'farm-photo farm-photo-' + (i + 1)}>
          <div className="farm-frame"><img src={imageSource(file)} width="1400" height="933" alt={alt} loading="lazy" decoding="async"/></div>
          <figcaption>{caption}</figcaption>
        </figure>)}
      </div>
      <p className="farm-note">{farm.note}</p>
    </div>
  </section>;
}

function Forms({forms}) {
  return <section id="forms" className="page-section forms" aria-labelledby="forms-title">
    <div className="wrap">
      <header className="section-head reveal"><p className="eyebrow">{forms.eyebrow}</p><h2 id="forms-title">{forms.heading}</h2></header>
      <div className="form-cards">{forms.products.map(([name, form, specs], i) =>
        <article key={name} className="form-card" id={'form-' + forms.images[i][0].replace('.jpg', '')}>
          <div className="form-card-art"><img src={imageSource(forms.images[i][0])} width="480" height="360" alt={forms.images[i][1]} loading="lazy" decoding="async"/></div>
          <div className="form-card-body">
            <p className="form-card-index">{String(i + 1).padStart(2, '0')}</p>
            <h3>{name}</h3>
            <p className="form-card-form">{form}</p>
            <dl>{specs.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
            <a className="button" href="#contact" data-enquiry={name} aria-label={'Request bulk pricing for ' + name}>Request bulk pricing</a>
          </div>
        </article>)}
      </div>
    </div>
  </section>;
}

function Steps({steps}) {
  return <section id="process" className="page-section steps" aria-labelledby="steps-title">
    <div className="wrap">
      <header className="section-head reveal"><p className="eyebrow">{steps.eyebrow}</p><h2 id="steps-title">{steps.heading}</h2></header>
      <ol className="step-list">{steps.list.map(([title, text, image, alt], i) =>
        <li key={title}>{image && <div className="step-photo"><img src={imageSource(image)} alt={alt} width="1000" height="667" loading="lazy" decoding="async"/></div>}<span className="step-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{text}</p></li>)}
      </ol>
    </div>
  </section>;
}

function More({current}) {
  return <section className="page-section more" aria-labelledby="more-title">
    <div className="wrap">
      <header className="section-head reveal"><p className="eyebrow">Explore more</p><h2 id="more-title">More from Aarvish India</h2></header>
      <div className="more-cards">{others.filter(([id]) => id !== current).map(([id, name, text, image]) =>
        <a key={id} className="more-card" href={hasPage(id) ? HOME + id + '/' : HOME + '#' + id}>
          <span className="more-card-art"><img src={imageSource(image)} width="1672" height="941" alt="" loading="lazy" decoding="async"/></span>
          <span className="more-card-name">{name} <span aria-hidden="true">→</span></span>
          <span className="more-card-text">{text}</span>
        </a>)}
      </div>
    </div>
  </section>;
}

export function ProductPage({page, onReady}) {
  const [ready, setReady] = useState(false);
  const [enquiryProduct, setEnquiryProduct] = useState(page.enquiry.product);
  useEffect(() => setReady(true), []);
  useEffect(() => {if (ready) return onReady?.();}, [ready, onReady]);
  return <>
<a className="skip" href="#main">Skip to content</a>
<div className="intro product-intro">
<SiteHeader home={HOME}/>
<Hero page={page}/>
</div>
<main id="main" className={'product-page product-' + page.id} onClick={event => {const link = event.target.closest('[data-enquiry]'); if (link) setEnquiryProduct(link.dataset.enquiry);}}>
<Farm farm={page.farm}/>
<Forms forms={page.forms}/>
<Steps steps={page.steps}/>
<EnquirySection ready={ready} enquiryProduct={enquiryProduct} setEnquiryProduct={setEnquiryProduct} intro={page.enquiry.intro} reset={page.enquiry.product}/>
<More current={page.id}/>
</main>
<SiteFooter home={HOME}/>
</>;
}
