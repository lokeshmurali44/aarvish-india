# Aarvish India

Open Aarvish-India-Website-Preview.html directly for the self-contained website. The dist folder is the production website and can be uploaded intact to a static web host.

## Development

Use Node.js 20.19+ or 22.12+. Run npm ci, then npm run dev. Product data lives in src/site.js. Run npm run catalogue after editing catalogue data during development. Run npm run build to regenerate the HTML, compile the production site, and create the offline preview file. Run npm run preview to serve the finished build.

The site uses React for its page components, product selection and enquiry form. It prerenders semantic product markup, Vite to bundle the website and GSAP for motion. The nine generated product images are illustrative. Verify capsule appearance and supplier specifications before publication.

## Fonts

Headings use Noto Serif and all other text uses Roboto. Both are open-source fonts (SIL Open Font License) installed as npm packages (@fontsource-variable/noto-serif and @fontsource-variable/roboto) and sent with the site, so every phone and computer shows the same type. The standalone preview file embeds their Latin files, so it works offline.

The sourcing map uses simplified Natural Earth 1:50m state and province geometry. Idukki and Wayanad markers locate the sourcing regions approximately. Tamil Nadu is highlighted at state level.
