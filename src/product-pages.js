// Content for the product pages (cardamom/, and later pepper/, moringa/, nutrition/).
// Specifications come from site.js, the same list the home page catalogue shows.
import {categories} from './site.js';

const category = id => categories.find(c => c[0] === id);

export const pages = {
  cardamom: {
    id: 'cardamom',
    name: 'Cardamom',
    title: 'Green Cardamom from Idukki | Aarvish India',
    description: 'Bulk green cardamom from Idukki: bold whole pods, husk-free powder and steam-distilled oil, packed in Coimbatore for trade buyers.',
    eyebrow: 'Cardamom · Idukki, Kerala',
    // Heading lines: three on larger screens, two on phones (each line rises out of its own mask).
    heading: ['Green cardamom', 'from the', 'Idukki hills'],
    headingPhone: ['Green cardamom from', 'the Idukki hills'],
    lead: 'Whole pods, husk-free powder and steam-distilled oil, packed in Coimbatore for bulk orders.',
    hero: {image: 'hero-cardamom-range.jpg', phoneImage: 'hero-cardamom-range-phone.webp',
      alt: 'Whole green cardamom pods in a brass bowl beside a dish of cardamom powder and a glass vial of cardamom oil'},
    facts: [['Origin', 'Idukki, Western Ghats'], ['Forms', 'Pods, powder, oil'], ['Pod size', 'Up to 8 mm'], ['Moisture', 'Below 11%']],
    farm: {
      eyebrow: 'From the farm',
      heading: 'Grown in the shade of the Western Ghats',
      text: 'Cardamom grows under the forest canopy of the Idukki hills, where cool mist and steady rain give the pods their deep green colour and strong aroma.',
      photos: [
        ['farm/cardamom-1-plantation.jpg', 'Cardamom plants under the forest canopy on a misty Idukki hillside', 'Plantations under forest shade'],
        ['farm/cardamom-2-pods-on-plant.jpg', 'Green cardamom capsules growing near the base of the plant', 'Pods grow near the base of the plant'],
        ['farm/cardamom-3-harvest.jpg', 'Hands picking ripe cardamom pods into a bamboo basket', 'Picked by hand when ripe'],
        ['farm/cardamom-4-drying.jpg', 'Fresh cardamom pods spread on wooden trays in a curing house', 'Cured on trays to keep their colour'],
      ],
      note: 'Photos are illustrations.',
    },
    forms: {
      eyebrow: 'One spice, three forms',
      heading: 'Choose the form you need',
      products: category('cardamom')[3],
      images: [['pods.jpg', 'Ridged green cardamom pods on aged brass'], ['powder.jpg', 'Ground cardamom powder in a shallow bowl'], ['oil.jpg', 'Pale yellow cardamom oil in a clear glass vial']],
    },
    steps: {
      eyebrow: 'How it reaches you',
      heading: 'From the hills to Coimbatore',
      list: [
        ['Picked by hand', 'Ripe capsules are picked from the base of each plant, in several rounds through the season.', 'farm/cardamom-step-1.jpg', 'Hands picking ripe green cardamom pods from the base of a plant'],
        ['Cured', 'The pods are dried in curing houses, which locks in their green colour and aroma.', 'farm/cardamom-step-2.jpg', 'Wooden racks of cardamom pods drying inside a curing house'],
        ['Graded', 'Pods are cleaned and sorted by size, so every lot matches its grade.', 'farm/cardamom-step-3.jpg', 'Cardamom pods sorted by size through brass sieves into three piles'],
        ['Packed in Coimbatore', 'Our team packs each order to your quantity and sends it on its way.', 'farm/cardamom-step-4.jpg', 'Cardamom weighed on a scale and packed into bags inside jute sacks'],
      ],
    },
    enquiry: {product: 'Green Cardamom', intro: 'Tell us the form, quantity and delivery destination. Submit the form and your enquiry is emailed straight to our team.'},
  },
};

// Cards for the other categories at the foot of a product page. Until a category has its own
// page, its card opens that category in the home page catalogue.
export const others = [
  ['cardamom', 'Cardamom', 'Pods, powder and oil from Idukki', 'hero-cardamom-range.jpg'],
  ['pepper', 'Pepper', 'Black, white and green pepper from Idukki and Wayanad', 'hero-pepper.jpg'],
  ['moringa', 'Moringa', 'Shade-dried powder and vegan capsules', 'hero-moringa.jpg'],
  ['nutrition', 'Nutrition mix', 'Grains, millets, pulses and nuts in bulk sizes', 'hero-nutrition.jpg'],
];
export const hasPage = id => id in pages;
