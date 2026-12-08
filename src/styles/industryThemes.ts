import { IndustryThemeId } from '../types';

export interface IndustryThemeConfig {
  id: IndustryThemeId;
  label: string;
  paletteDescription: string;
  accentHex: string;
  secondaryHex: string;
  badgeClass: string;
  headerGradient: string;
  borderAccent: string;
  defaultImage: string;
}

export const INDUSTRY_THEMES: Record<IndustryThemeId, IndustryThemeConfig> = {
  restaurant: {
    id: 'restaurant',
    label: 'Hotels & Restaurant',
    paletteDescription: 'Orange, Warm Cream & Espresso Brown',
    accentHex: '#EA580C',
    secondaryHex: '#78350F',
    badgeClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-300 border-orange-500/30',
    headerGradient: 'from-orange-500 via-amber-500 to-amber-900',
    borderAccent: 'border-l-4 border-l-orange-500',
    defaultImage: '/images/cat-hotel-food.jpg',
  },
  pharmacy: {
    id: 'pharmacy',
    label: 'Pharmacy & Medicines',
    paletteDescription: 'Clinical Turquoise & Pure White',
    accentHex: '#0D9488',
    secondaryHex: '#42DCC5',
    badgeClass: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    headerGradient: 'from-teal-500 via-cyan-500 to-emerald-600',
    borderAccent: 'border-l-4 border-l-teal-500',
    defaultImage: '/images/cat-pharmacy.svg',
  },
  automobile: {
    id: 'automobile',
    label: 'Automobile & Parts',
    paletteDescription: 'Deep Navy, Brushed Silver & Electric Blue',
    accentHex: '#2563EB',
    secondaryHex: '#94A3B8',
    badgeClass: 'bg-blue-600/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    headerGradient: 'from-slate-900 via-blue-800 to-cyan-500',
    borderAccent: 'border-l-4 border-l-blue-600',
    defaultImage: '/images/cat-automobile.svg',
  },
  camera: {
    id: 'camera',
    label: 'DSLR Camera & Optics',
    paletteDescription: 'Obsidian, Optical Amber & Cyan',
    accentHex: '#D97706',
    secondaryHex: '#42BDEB',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    headerGradient: 'from-zinc-900 via-slate-800 to-amber-600',
    borderAccent: 'border-l-4 border-l-amber-500',
    defaultImage: '/images/cat-camera.svg',
  },
  clothing: {
    id: 'clothing',
    label: 'Clothing & Boutique',
    paletteDescription: 'Ivory White, Warm Beige & Charcoal Black',
    accentHex: '#A8896C',
    secondaryHex: '#18181B',
    badgeClass: 'bg-stone-500/15 text-stone-700 dark:text-stone-300 border-stone-400/30',
    headerGradient: 'from-stone-800 via-stone-600 to-amber-200',
    borderAccent: 'border-l-4 border-l-stone-500',
    defaultImage: '/images/cat-clothing.jpg',
  },
  grocery: {
    id: 'grocery',
    label: 'Organic Grocery',
    paletteDescription: 'Emerald Green & Crisp White',
    accentHex: '#16A34A',
    secondaryHex: '#42DCC5',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    headerGradient: 'from-emerald-600 via-green-500 to-teal-400',
    borderAccent: 'border-l-4 border-l-emerald-500',
    defaultImage: '/images/cat-grocery.jpg',
  },
  barber: {
    id: 'barber',
    label: 'Barber & Salon',
    paletteDescription: 'Matte Black, Brushed Gold & Charcoal',
    accentHex: '#CA8A04',
    secondaryHex: '#18181B',
    badgeClass: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/35',
    headerGradient: 'from-neutral-950 via-neutral-800 to-amber-500',
    borderAccent: 'border-l-4 border-l-amber-500',
    defaultImage: '/images/cat-salon.jpg',
  },
  electronics: {
    id: 'electronics',
    label: 'Electronics & Tech',
    paletteDescription: 'Midnight Navy & Electric Cyan',
    accentHex: '#0284C7',
    secondaryHex: '#A66BFA',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    headerGradient: 'from-slate-950 via-indigo-900 to-sky-500',
    borderAccent: 'border-l-4 border-l-sky-500',
    defaultImage: '/images/cat-electronics.svg',
  },
};
