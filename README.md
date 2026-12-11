# Aarvish India

Open Aarvish-India-Website-Preview.html directly for the self-contained website. The dist folder is the production website and can be uploaded intact to a static web host.

## Development

Use Node.js 20.19+ or 22.12+. Run npm ci, then npm run dev. Product data lives in src/site.js. Run npm run catalogue after editing catalogue data during development. Run npm run build to regenerate the HTML, compile the production site, and create the offline preview file. Run npm run preview to serve the finished build.

The site uses React for its page components, product selection and enquiry form. It prerenders semantic product markup, Vite to bundle the website and GSAP for motion. The nine generated product images are illustrative. Verify capsule appearance and supplier specifications before publication.

## Trajan Pro

For consistent web typography, enable Trajan Pro in your licensed Adobe Fonts web project and supply its project ID as AARVISH_ADOBE_KIT_ID when building. The site uses locally installed Trajan Pro where available and otherwise falls back to Georgia. The default standalone preview works offline. A configured Adobe web project needs internet access and a permitted site origin.

The sourcing map uses simplified Natural Earth 1:50m state and province geometry. Idukki and Wayanad markers locate the sourcing regions approximately. Tamil Nadu is highlighted at state level.
