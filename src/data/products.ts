import type { BowlSizeOption, EngravingFontId, EngravingPosition, Product, ProductCategory } from '../types';

export const ASSETS = {
  heroBowls: '/src/assets/images/hero_coconut_bowls_1797693744989.jpg',
  classicBowl: '/src/assets/images/classic_coconut_bowl_1797693745319.jpg',
  largeSoupBowl: '/src/assets/images/large_soup_bowl_1797693747021.jpg',
  hangingPlanter: '/src/assets/images/hanging_planter_1797693745502.jpg',
  accessories: '/src/assets/images/coconut_accessories_1797693746251.jpg',
  overheadBowl: '/src/assets/images/coconut_bowl_overhead_1797693744397.jpg',
} as const;

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'All',
  'Classic Bowls',
  'Large Soup Bowls',
  'Planters',
  'Accessories',
];

export const BOWL_SIZE_OPTIONS: BowlSizeOption[] = [
  {
    id: 'small',
    label: 'Small',
    diameterCm: 12,
    radiusCm: 6,
    capacityMl: 450,
    basePrice: 100000,
    visualScale: 0.78,
  },
  {
    id: 'medium',
    label: 'Medium',
    diameterCm: 14,
    radiusCm: 7,
    capacityMl: 650,
    basePrice: 100000,
    visualScale: 0.89,
  },
  {
    id: 'large',
    label: 'Large',
    diameterCm: 16,
    radiusCm: 8,
    capacityMl: 900,
    basePrice: 100000,
    visualScale: 1.0,
  },
];

// Flat all-inclusive custom bowl pricing: 100.000₫ (includes interior art & front engraving + brand logo)
export const IMAGE_INLAY_FEE = 0;
export const ENGRAVING_FEE = 0;
export const FREE_SHIPPING_THRESHOLD = 150000;
export const STANDARD_SHIPPING_FEE = 20000;

export function formatVnd(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString('vi-VN')}₫`;
}

export const ENGRAVING_FONTS: Array<{
  id: EngravingFontId;
  label: string;
  family: string;
  weight: string;
  tracking: string;
}> = [
  {
    id: 'script',
    label: 'Rustic Script',
    family: "'Dancing Script', cursive",
    weight: '700',
    tracking: '0.01em',
  },
  {
    id: 'sans',
    label: 'Minimalist Sans',
    family: "'Plus Jakarta Sans', sans-serif",
    weight: '600',
    tracking: '0.08em',
  },
  {
    id: 'serif',
    label: 'Classic Serif',
    family: "'Cormorant Garamond', Georgia, serif",
    weight: '700',
    tracking: '0.05em',
  },
];

export const ENGRAVING_POSITIONS: Array<{
  id: EngravingPosition;
  label: string;
}> = [
  { id: 'rim-bottom', label: 'Curved Bottom Rim' },
  { id: 'rim-top', label: 'Curved Top Rim' },
  { id: 'center', label: 'Centered Base' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'classic-smooth-bowl',
    name: 'Classic Hand-Polished Coconut Bowl',
    category: 'Classic Bowls',
    price: 45000,
    image: ASSETS.classicBowl,
    imageAlt: 'Classic handcrafted smooth brown coconut shell bowl on cream linen',
    shortTag: 'Bestseller',
    dimensions: '14 cm dia × 6.5 cm high',
    weight: '115 g',
    capacity: '650 ml',
    material: '100% reclaimed coconut shell, cold-pressed virgin coconut oil finish',
    description:
      'Turned from mature orchard shells rescued after harvest, sanded silky-smooth on the inside and finished solely with organic coconut oil for a natural warm luster.',
    careInstructions: [
      'Hand wash gently with lukewarm water and mild soap.',
      'Dry upright with a soft cloth—avoid dishwashers and soaking.',
      'Refresh the satin sheen every 15–20 uses with coconut oil.',
      'Best suited for cool to warm dishes up to 60°C.',
    ],
    ecoImpact: 'Diverts 1 mature coconut shell from agricultural waste and saves ~420 g CO₂ versus ceramic firing.',
    customizable: true,
    defaultBowlSize: 'medium',
  },
  {
    id: 'classic-natural-duo',
    name: 'Sunrise Artisan Bowl Pair',
    category: 'Classic Bowls',
    price: 50000,
    image: ASSETS.overheadBowl,
    imageAlt: 'Overhead view of empty natural coconut shell bowl showing rich wood grain',
    shortTag: 'Set of 2',
    dimensions: '13–14 cm dia × 6 cm high each',
    weight: '220 g (pair)',
    capacity: '600 ml each',
    material: 'Reclaimed coconut shells with hand-carved rim bevel',
    description:
      'Two naturally matched bowls selected for complementary wood grain contours. Balanced flat bases keep them steady on linen tables for smoothie bowls, fruit, or snacks.',
    careInstructions: [
      'Rinse immediately after serving rich berries or turmeric.',
      'Never microwave, bake, or refrigerate long-term.',
      'Condition seasonally with food-safe beeswax or coconut oil.',
    ],
    ecoImpact: 'Handcrafted in small coastal batches supporting family-owned shell artisans.',
    customizable: true,
    defaultBowlSize: 'small',
  },
  {
    id: 'jumbo-soup-bowl',
    name: 'Deep Jumbo Coconut Soup Bowl',
    category: 'Large Soup Bowls',
    price: 48000,
    image: ASSETS.largeSoupBowl,
    imageAlt: 'Deep jumbo handcrafted coconut soup bowl with carved dark palm wood ladle',
    shortTag: 'Deep Cut',
    dimensions: '16 cm dia × 9 cm high',
    weight: '185 g',
    capacity: '950 ml',
    material: 'Thick-walled king coconut shell with raised natural foot ring',
    description:
      'Generously proportioned for ramen, hearty curries, broth soups, and family grain bowls. Cut slightly above the equator of oversized shells and stabilized with a carved wooden base.',
    careInstructions: [
      'Safe for warm soups and stews; let boiling broths cool slightly for 1 minute before pouring.',
      'Hand wash and towel dry promptly.',
      'Avoid abrasive steel wool or harsh citrus detergents.',
    ],
    ecoImpact: 'Upcycles extra-large shells often discarded as fuel, finished plastic- and resin-free.',
    customizable: true,
    defaultBowlSize: 'large',
  },
  {
    id: 'ramen-shell-vessel',
    name: 'Hearth Broth Shell & Ladle Set',
    category: 'Large Soup Bowls',
    price: 50000,
    image: ASSETS.heroBowls,
    imageAlt: 'Handcrafted coconut bowls with carved wood spoon on travertine and sand linen',
    shortTag: 'Chef Favorite',
    dimensions: '16 cm bowl · 22 cm ladle',
    weight: '245 g (set)',
    capacity: '900 ml',
    material: 'Thick reclaimed shell paired with sustainable coconut palm wood',
    description:
      'Our deep dining shell accompanied by a hand-carved ladle angled for effortless sipping. Rich organic striation ensures no two vessels ever look alike.',
    careInstructions: [
      'Wash bowl and ladle separately by hand with warm soapy water.',
      'Oil both pieces with virgin coconut oil to preserve deep espresso color.',
      'Store in a cool, airy cupboard away from direct heater vents.',
    ],
    ecoImpact: '100% biodegradable end-of-life materials harvested without cutting down living palms.',
    customizable: true,
    defaultBowlSize: 'large',
  },
  {
    id: 'macrame-hanging-planter',
    name: 'Jute Hanging Coconut Planter',
    category: 'Planters',
    price: 45000,
    image: ASSETS.hangingPlanter,
    imageAlt: 'Coconut shell hanging planter suspended with braided jute rope holding trailing green plant',
    shortTag: 'Eco Decor',
    dimensions: '14 cm dia · 65 cm total hang',
    weight: '160 g',
    capacity: '550 ml soil volume',
    material: 'Unvarnished coconut shell with drainage hole & hand-braided natural jute rope',
    description:
      'Breathable organic shell walls keep succulents, pothos, and string-of-pearls roots healthy. Finished with a single precision drainage hole and triple-strand knotted jute sling.',
    careInstructions: [
      'Add a thin layer of river pebbles at the base for effortless drainage.',
      'Hang indoors near bright indirect light or on sheltered porches.',
      'Mist foliage directly and let excess water drain before re-hanging.',
    ],
    ecoImpact: 'Zero synthetic pots or plastic cords; fully compostable jute suspension.',
  },
  {
    id: 'tabletop-pot-holder',
    name: 'Nested Shell Pot Holder',
    category: 'Planters',
    price: 42000,
    image: ASSETS.classicBowl,
    imageAlt: 'Handcrafted rustic brown coconut shell plant pot holder on neutral sand backdrop',
    dimensions: '12 cm dia × 7.5 cm high',
    weight: '125 g',
    capacity: '450 ml nursery pot fit',
    material: 'Raw-textured exterior coconut shell with oiled interior rim',
    description:
      'Designed as a natural cachepot to cradle standard 4-inch herb pots, air plants, or small trailing ferns while concealing plain plastic grower cups.',
    careInstructions: [
      'Keep liner pot slightly raised or wipe standing water from the shell interior.',
      'Brush exterior gently with a dry bristle brush to keep fibers crisp.',
    ],
    ecoImpact: 'Replaces single-use glazed ceramic planters with lightweight zero-kiln shells.',
  },
  {
    id: 'palm-cutlery-duo',
    name: 'Carved Coconut Wood Spoon & Fork',
    category: 'Accessories',
    price: 40000,
    image: ASSETS.accessories,
    imageAlt: 'Artisanal coconut wood spoon, fork, coasters, and rattan bowl stand on cream linen',
    shortTag: 'Zero Waste',
    dimensions: '19 cm length each',
    weight: '48 g (set)',
    material: 'Reclaimed mature coconut palm wood, satin oil finish',
    description:
      'Ergonomically balanced dining utensils carved from naturally dense, dark-streaked palm timber that is too old to bear fruit. Gentle on coconut shells and ceramic glazes alike.',
    careInstructions: [
      'Hand wash and dry immediately; never leave soaking in a sink.',
      'Oil lightly when wood begins to look matte.',
    ],
    ecoImpact: 'Crafted from reclaimed orchard timber with naturally speckled dark grain.',
  },
  {
    id: 'shell-coaster-stand-kit',
    name: 'Shell Coasters & Woven Bowl Stand',
    category: 'Accessories',
    price: 44000,
    image: ASSETS.accessories,
    imageAlt: 'Two round coconut shell coasters paired with a woven rattan bowl stand',
    dimensions: '9.5 cm coasters (×2) · 13 cm stand',
    weight: '140 g (set)',
    material: 'Pressed coconut shell disks & hand-woven natural rattan',
    description:
      'Protect wood dining tables with two concave coconut coasters plus a braided rattan cradle that elevates round-bottom bowls securely during prep or serving.',
    careInstructions: [
      'Wipe coasters clean with a damp cloth after condensation.',
      'Keep rattan stand dry and store flat.',
    ],
    ecoImpact: 'Every piece utilizes trim remnants left over from bowl carving—near-zero studio waste.',
  },
];
