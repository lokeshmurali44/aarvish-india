export const categories = [
  ['cardamom', 'Cardamom', 'One spice, three forms', [
    ['Green Cardamom', 'Bold whole pods', [['Origin', 'Idukki, Western Ghats'], ['Pod size', 'Up to 8 mm'], ['Moisture', '<11%'], ['Litre weight', '435 g/L']]],
    ['Cardamom Powder', 'Ground from bold green cardamom', [['Preparation', 'Husk-free'], ['Profile', 'Aromatic']]],
    ['Cardamom Oil', 'Steam-distilled from bold seeds', [['Colour', 'Pale yellow'], ['Documentation', 'Ask for the GC/MS report']]],
  ]],
  ['pepper', 'Pepper', 'Black Gold and beyond', [
    ['Black Pepper MG 1', 'Black Gold', [['Origin', 'Idukki and Wayanad'], ['Density', '550–600 g/L']]],
    ['Whole White Pepper', 'Creamy white whole pepper', [['Preparation', 'Skin removed'], ['Size', '4.5 mm+']]],
    ['Green Peppercorns in Brine', 'Whole green berries', [['Brine', '20% salt'], ['Berry size', '7–8 mm'], ['Shelf life', '24 months']]],
  ]],
  ['moringa', 'Moringa', 'Powder and capsules', [
    ['Moringa Powder', 'Shade-dried powder', [['Origin', 'Tamil Nadu farms'], ['Fineness', '80–100 mesh'], ['Shelf life', '18 months']]],
    ['Moringa Capsules', 'Vegan HPMC capsules', [['Shelf life', '24 months']]],
  ]],
  ['nutrition', 'Nutrition', 'Premium Nutrition Mix', [
    ['Premium Nutrition Mix', 'Blend for breakfast porridge', [['Ingredients', 'Grains, millets, pulses and nuts'], ['Packaging', 'Food-grade inner, moisture-resistant pack'], ['Bulk sizes', '5, 10, 20 and 25 kg']]],
  ]],
];
export function enquiry(product) {
  const message = product
    ? `Hello Aarvish India, I’m interested in ${product}. Could you share your bulk order details?`
    : 'Hello Aarvish India, I’d like to discuss a trade enquiry.';
  return 'https://wa.me/919566933044?text=' + encodeURIComponent(message);
}
