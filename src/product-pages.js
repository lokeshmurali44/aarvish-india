// Content for the product pages (cardamom/, pepper/, moringa/, nutrition/).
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
    heading: ['Green cardamom', 'from the Idukki', 'hills'],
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
        ['farm/cardamom-1-forest-well.jpg', 'A moss-covered stone well among dense tropical plants and trees', 'Shade, water and thick green cover'],
        ['farm/cardamom-2-pods-on-plant.jpg', 'Green cardamom capsules growing near the base of the plant', 'Pods grow near the base of the plant'],
        ['farm/cardamom-3-harvest.jpg', 'Hands picking ripe cardamom pods into a bamboo basket', 'Picked by hand when ripe'],
        ['farm/cardamom-4-drying.jpg', 'Fresh cardamom pods spread on wooden trays in a curing house', 'Cured on trays to keep their colour'],
      ],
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
        ['Graded', 'Pods are cleaned and sorted by size, so every lot you receive matches its stated grade.', 'farm/cardamom-step-3.jpg', 'Cardamom pods sorted by size through brass sieves into three piles'],
        ['Packed in Coimbatore', 'Our team in Coimbatore packs each order to your quantity and sends it on its way.', 'farm/cardamom-step-4.jpg', 'Cardamom weighed on a scale and packed into bags inside jute sacks'],
      ],
    },
    enquiry: {product: 'Green Cardamom', intro: 'Tell us the form, quantity and delivery destination. Submit the form and your enquiry is emailed straight to our team.'},
  },
  pepper: {
    id: 'pepper',
    name: 'Pepper',
    title: 'Black, White and Green Pepper from Idukki and Wayanad | Aarvish India',
    description: 'Bulk black pepper MG 1, whole white pepper and green peppercorns in brine from Idukki and Wayanad, packed in Coimbatore for trade buyers.',
    eyebrow: 'Pepper · Idukki and Wayanad',
    heading: ['Black gold from', 'Idukki and', 'Wayanad'],
    headingPhone: ['Black gold from', 'Idukki and Wayanad'],
    lead: 'Black pepper MG 1, whole white pepper and green peppercorns in brine, packed in Coimbatore for bulk orders.',
    hero: {image: 'hero-pepper.jpg',
      alt: 'Black peppercorns in a stone bowl beside a fresh green pepper spike and white peppercorns in a brass dish'},
    facts: [['Origin', 'Idukki and Wayanad'], ['Forms', 'Black, white, green'], ['Grade', 'MG 1'], ['Density', '550–600 g/L']],
    farm: {
      eyebrow: 'From the farm',
      heading: 'Grown on vines in the Kerala hills',
      text: 'Pepper vines climb the shade trees of Idukki and Wayanad estates, where monsoon rain and rich forest soil give the berries their heat and bold aroma.',
      photos: [
        ['farm/pepper-1-estate.jpg', 'Pepper vines climbing tall trees on a misty hillside estate', 'Vines climb the shade trees'],
        ['farm/pepper-2-spikes.jpg', 'Ripe pepper spikes hanging on a vine, berries turning from green to red', 'Berries ripen on long spikes'],
        ['farm/pepper-3-harvest.jpg', 'A farmer on a bamboo ladder picking pepper spikes into a cloth bag', 'Picked by hand from the ladder'],
        ['farm/pepper-4-drying.jpg', 'Pepper berries drying on woven mats in a farmhouse courtyard', 'Sun-dried until they turn black'],
      ],
    },
    forms: {
      eyebrow: 'One spice, three forms',
      heading: 'Choose the form you need',
      products: category('pepper')[3],
      images: [['black.jpg', 'Wrinkled black peppercorns'], ['white.jpg', 'Creamy white whole peppercorns'], ['brine.jpg', 'Green peppercorns in brine']],
    },
    steps: {
      eyebrow: 'How it reaches you',
      heading: 'From the vines to Coimbatore',
      list: [
        ['Picked by hand', 'Whole spikes are picked when the first berries turn red, so every lot ripens evenly.', 'farm/pepper-step-1.jpg', 'Hands picking a ripe pepper spike from the vine into a woven basket'],
        ['Sun-dried', 'The berries are spread on mats and dried in the sun until they turn black and wrinkled.', 'farm/pepper-step-2.jpg', 'Black peppercorns drying on a bamboo mat in the sun'],
        ['Cleaned and graded', 'Peppercorns are sieved, cleaned and checked for density, so each lot matches its stated grade.', 'farm/pepper-step-3.jpg', 'Peppercorns poured through a brass sieve, with a measure and scale for checking density'],
        ['Packed in Coimbatore', 'Our team in Coimbatore packs each order to your quantity and sends it on its way.', 'farm/pepper-step-4.jpg', 'Black pepper weighed on a scale and packed into bags inside jute sacks'],
      ],
    },
    enquiry: {product: 'Black Pepper MG 1', intro: 'Tell us the form, quantity and delivery destination. Submit the form and your enquiry is emailed straight to our team.'},
  },
  moringa: {
    id: 'moringa',
    name: 'Moringa',
    title: 'Moringa Powder and Capsules from Tamil Nadu | Aarvish India',
    description: 'Bulk shade-dried moringa powder and vegan HPMC moringa capsules from Tamil Nadu farms, packed in Coimbatore for trade buyers.',
    eyebrow: 'Moringa · Tamil Nadu',
    heading: ['Moringa grown', 'on Tamil Nadu', 'farms'],
    headingPhone: ['Moringa grown on', 'Tamil Nadu farms'],
    lead: 'Shade-dried moringa powder and vegan HPMC capsules, packed in Coimbatore for bulk orders.',
    hero: {image: 'hero-moringa.jpg',
      alt: 'Moringa powder in a stoneware bowl beside fresh moringa leaves and green capsules in a brass dish'},
    facts: [['Origin', 'Tamil Nadu farms'], ['Forms', 'Powder, capsules'], ['Fineness', '80–100 mesh'], ['Drying', 'Shade-dried']],
    farm: {
      eyebrow: 'From the farm',
      heading: 'Grown in the Tamil Nadu sun',
      text: 'Moringa trees grow fast in the warm red soil of Tamil Nadu. Young leaves are cut often and dried in the shade, which keeps their green colour.',
      photos: [
        ['farm/moringa-1-trees.jpg', 'Rows of young moringa trees on red soil under a clear sky', 'Rows of young trees in red soil'],
        ['farm/moringa-2-branch.jpg', 'A moringa branch with feathery leaves and long green pods', 'Feathery leaves and long pods'],
        ['farm/moringa-3-harvest.jpg', 'Hands holding fresh moringa sprigs over a basket of leaves', 'Leaves cut fresh by hand'],
        ['farm/moringa-4-drying.jpg', 'Moringa leaves drying on mesh trays under a thatched shed', 'Dried in the shade, never the sun'],
      ],
    },
    forms: {
      eyebrow: 'One leaf, two forms',
      heading: 'Choose the form you need',
      products: category('moringa')[3],
      images: [['moringa.jpg', 'Bright green moringa powder'], ['capsules.jpg', 'Green moringa capsules']],
    },
    steps: {
      eyebrow: 'How it reaches you',
      heading: 'From the farm to Coimbatore',
      list: [
        ['Cut fresh', 'Tender leaf sprigs are cut by hand in the cool of the morning, when the leaves are freshest.', 'farm/moringa-step-1.jpg', 'Hands cutting moringa sprigs from a young tree with a sickle'],
        ['Shade-dried', 'The leaves are spread thin on mesh trays and dried in the shade to keep their colour.', 'farm/moringa-step-2.jpg', 'Moringa leaves drying on a mesh tray in the shade'],
        ['Milled and sieved', 'Dried leaves are milled and sieved to 80–100 mesh for a smooth, even powder.', 'farm/moringa-step-3.jpg', 'Green moringa powder sieved into a steel bowl beside a tray of dried leaves'],
        ['Packed in Coimbatore', 'Our team in Coimbatore packs powder and capsules to your quantity and sends them on their way.', 'farm/moringa-step-4.jpg', 'Moringa powder weighed and packed into pouches beside a tray of capsules'],
      ],
    },
    enquiry: {product: 'Moringa Powder', intro: 'Tell us the form, quantity and delivery destination. Submit the form and your enquiry is emailed straight to our team.'},
  },
  nutrition: {
    id: 'nutrition',
    name: 'Nutrition mix',
    title: 'Premium Nutrition Mix in Bulk | Aarvish India',
    description: 'Premium Nutrition Mix of grains, millets, pulses and nuts for breakfast porridge, packed in Coimbatore in 5, 10, 20 and 25 kg sizes.',
    eyebrow: 'Nutrition mix · Tamil Nadu',
    heading: ['Nourishing', 'blends, ready', 'for bulk'],
    headingPhone: ['Nourishing blends,', 'ready for bulk'],
    lead: 'Premium Nutrition Mix of grains, millets, pulses and nuts, packed in Coimbatore in 5 to 25 kg sizes.',
    hero: {image: 'hero-nutrition.jpg',
      alt: 'Breakfast porridge in a terracotta bowl beside a brass bowl of multigrain nutrition mix'},
    facts: [['Made for', 'Breakfast porridge'], ['Blend', 'Grains, millets, pulses, nuts'], ['Pack', 'Food-grade inner'], ['Bulk sizes', '5 to 25 kg']],
    farm: {
      eyebrow: 'From the farm',
      heading: 'Grains and millets from the fields',
      text: 'Ragi, millets and pulses grow across the dry fields of Tamil Nadu. Village farmers harvest them, dry them in the sun and bring them in by the sack.',
      photos: [
        ['farm/nutrition-1-ragi.jpg', 'A field of ripe finger millet in golden evening light', 'Finger millet ready for harvest'],
        ['farm/nutrition-2-millet.jpg', 'Ripe pearl millet heads in a farm field', 'Pearl millet ripening in the sun'],
        ['farm/nutrition-3-drying.jpg', 'Millets and pulses drying on a village threshing floor beside jute sacks', 'Sun-dried on the threshing floor'],
        ['farm/nutrition-4-grains.jpg', 'Cupped hands holding a mix of grains, millets, pulses and groundnuts', 'Grains, pulses and nuts'],
      ],
    },
    forms: {
      eyebrow: 'One blend',
      heading: 'Made for a warm breakfast bowl',
      products: category('nutrition')[3],
      images: [['nutrition.jpg', 'Multigrain nutrition mix in a bowl']],
    },
    steps: {
      eyebrow: 'How it reaches you',
      heading: 'From the fields to Coimbatore',
      list: [
        ['Sourced', 'Grains, millets, pulses and nuts are bought in by the sack from farms across the region.', 'farm/nutrition-step-1.jpg', 'Open jute sacks of grains, millets, pulses and groundnuts in a grain store'],
        ['Cleaned', 'Each grain is winnowed and cleaned to take out husk, dust and stones.', 'farm/nutrition-step-2.jpg', 'Millets cleaned with a winnowing basket, the husk drifting away'],
        ['Blended', 'Measured portions are blended to one recipe, so every batch tastes the same.', 'farm/nutrition-step-3.jpg', 'Bowls of millets, pulses and nuts combined in a large steel mixing bowl'],
        ['Packed in Coimbatore', 'Our team in Coimbatore packs the mix in food-grade bags of 5, 10, 20 or 25 kg.', 'farm/nutrition-step-4.jpg', 'Nutrition mix weighed on a scale and packed into food-grade bags'],
      ],
    },
    enquiry: {product: 'Premium Nutrition Mix', intro: 'Tell us the quantity, pack size and delivery destination. Submit the form and your enquiry is emailed straight to our team.'},
  },
};

// Cards for the other categories at the foot of a product page. A category without its own
// page has its card open that category in the home page catalogue.
export const others = [
  ['cardamom', 'Cardamom', 'Pods, powder and oil from Idukki', 'hero-cardamom-range.jpg'],
  ['pepper', 'Pepper', 'Black, white and green pepper from Idukki and Wayanad', 'hero-pepper.jpg'],
  ['moringa', 'Moringa', 'Shade-dried powder and vegan capsules', 'hero-moringa.jpg'],
  ['nutrition', 'Nutrition mix', 'Grains, millets, pulses and nuts in bulk sizes', 'hero-nutrition.jpg'],
];
export const hasPage = id => id in pages;
