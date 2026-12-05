export type ListingMode = 'Buy' | 'Rent' | 'Private Lease';
export type PropertyCategoryType =
  | 'Modern Villa'
  | 'Sky Penthouse'
  | 'Waterfront Estate'
  | 'Glass Pavilion';

export interface LuxuryProperty {
  id: string;
  slug?: string;
  title: string;
  subtitle: string;
  description: string;
  location: string;
  state?: string;
  country?: string;
  neighborhood: string;
  address?: string;
  propertyType: PropertyCategoryType;
  mode: ListingMode;
  price: number;
  priceDisplay: string;
  beds: number;
  baths: number;
  areaSqFt: number;
  yearBuilt: number;
  parking?: number;
  architect: string;
  images: string[];
  features: string[];
  modelUrl?: string;
  agent: {
    name: string;
    role: string;
    phone: string;
    image: string;
  };
}

export const LUXURY_PROPERTIES: LuxuryProperty[] = [
  {
    id: 'prop-villa-azure',
    title: 'Villa Azure Cantilever',
    subtitle: 'Architectural Limestone & Glass Sanctuary Above Coastal Bluffs',
    description:
      'Suspended gracefully above the ocean horizon, Villa Azure Cantilever pairs post-tensioned white limestone slabs with floor-to-ceiling low-iron glass walls, an 80-foot zero-edge sapphire infinity pool, and landscaped Mediterranean terraces.',
    location: 'Malibu Coast, CA',
    neighborhood: 'Point Dume · Malibu',
    propertyType: 'Modern Villa',
    mode: 'Buy',
    price: 18500000,
    priceDisplay: '$18,500,000',
    beds: 6,
    baths: 8,
    areaSqFt: 9400,
    yearBuilt: 2025,
    architect: 'Atelier Valois & Partners',
    images: [
      '/images/villa-azure.jpg',
      '/images/interior-atrium.jpg',
      '/images/interior-suite.jpg',
    ],
    features: [
      '80-ft Zero-Edge Infinity Pool',
      'Motorized Glass Curtain Walls',
      'Subterranean 6-Car Gallery',
      'Thermal Wellness Spa & Sauna',
    ],
    agent: {
      name: 'Elena Vance',
      role: 'Managing Partner · Architectural Estates',
      phone: '+1 (310) 555-0194',
      image: '/images/agent-elena.jpg',
    },
  },
  {
    id: 'prop-penthouse-celeste',
    title: 'Penthouse Celeste Crown',
    subtitle: 'Full-Floor Sky Residence with Private Plunge Pool & 360° Vista',
    description:
      'Crowning Tribeca’s premier glass tower, Penthouse Celeste spans 7,800 interior square feet wrapped by landscaped sky terraces, brushed silver railings, and a heated infinity plunge pool overlooking the skyline.',
    location: 'Tribeca, New York',
    neighborhood: 'Tribeca · Manhattan',
    propertyType: 'Sky Penthouse',
    mode: 'Buy',
    price: 24900000,
    priceDisplay: '$24,900,000',
    beds: 5,
    baths: 6.5,
    areaSqFt: 7800,
    yearBuilt: 2026,
    architect: 'Kurokawa & Sterling Studio',
    images: [
      '/images/penthouse-celeste.jpg',
      '/images/interior-suite.jpg',
      '/images/interior-atrium.jpg',
    ],
    features: [
      'Heated Rooftop Sky Plunge Pool',
      'Private Dual-Elevator Vestibule',
      '22-ft Skylight Great Room',
      '24/7 White-Glove Concierge',
    ],
    agent: {
      name: 'Sophia Laurent',
      role: 'Director of Global Penthouses',
      phone: '+1 (212) 555-0148',
      image: '/images/agent-sophia.jpg',
    },
  },
  {
    id: 'prop-sovereign-estate',
    title: 'The Sovereign Waterfront Compound',
    subtitle: 'Twin-Pavilion Oceanfront Estate with Courtyard Reflecting Pool',
    description:
      'Set on a gated peninsula in Miami Beach, The Sovereign unites twin architectural limestone pavilions across a central glass skybridge and calm reflecting pool with unobstructed bayfront panoramas.',
    location: 'Miami Beach, FL',
    neighborhood: 'Star Island · Miami Beach',
    propertyType: 'Waterfront Estate',
    mode: 'Buy',
    price: 31500000,
    priceDisplay: '$31,500,000',
    beds: 8,
    baths: 10,
    areaSqFt: 14200,
    yearBuilt: 2025,
    architect: 'Studio Bellini Miami',
    images: [
      '/images/estate-sovereign.jpg',
      '/images/waterfront-cove.jpg',
      '/images/interior-atrium.jpg',
    ],
    features: [
      '110-ft Deepwater Yacht Berth',
      'Central Glazed Skybridge Atrium',
      'Reflecting Basin Courtyard',
      'Private Guest Pavilion',
    ],
    agent: {
      name: 'Marcus Sterling',
      role: 'Senior Waterfront Estate Director',
      phone: '+1 (305) 555-0172',
      image: '/images/agent-marcus.jpg',
    },
  },
  {
    id: 'prop-horizon-pavilion',
    title: 'Horizon Cliffside Glass Pavilion',
    subtitle: 'Sculptural Cantilevered Residence Overlooking Sapphire Waters',
    description:
      'Anchored gracefully above coastal sandstone bluffs, Horizon Cliffside Pavilion achieves effortless weightlessness with wraparound glass walls, brushed silver columns, and a 65-foot infinity lap pool.',
    location: 'Beverly Hills, CA',
    neighborhood: 'Trousdale Estates · Beverly Hills',
    propertyType: 'Glass Pavilion',
    mode: 'Buy',
    price: 7450000,
    priceDisplay: '$7,450,000',
    beds: 5,
    baths: 6,
    areaSqFt: 6950,
    yearBuilt: 2025,
    architect: 'Nordic Form Collective',
    images: [
      '/images/pavilion-horizon.jpg',
      '/images/interior-atrium.jpg',
      '/images/villa-azure.jpg',
    ],
    features: [
      '65-ft Cliffside Lap Pool',
      'Wraparound Acoustic Glazing',
      'Floating Walnut & Steel Staircase',
      'Smart Climate & Lighting Suite',
    ],
    agent: {
      name: 'Elena Vance',
      role: 'Managing Partner · Architectural Estates',
      phone: '+1 (310) 555-0194',
      image: '/images/agent-elena.jpg',
    },
  },
  {
    id: 'prop-lumina-cove',
    title: 'Lumina Marina Cove Villa',
    subtitle: 'Turnkey Waterfront Residence with Private Yacht Dock & Loggia',
    description:
      'Crafted for effortless coastal living, Lumina Marina Cove pairs crisp white stucco and silver architectural louvers with a private marina dock, courtyard water garden, and resort infinity terrace.',
    location: 'Miami Beach, FL',
    neighborhood: 'Sunset Islands · Miami Beach',
    propertyType: 'Waterfront Estate',
    mode: 'Rent',
    price: 48000,
    priceDisplay: '$48,000/mo',
    beds: 5,
    baths: 5.5,
    areaSqFt: 6200,
    yearBuilt: 2024,
    architect: 'Atelier Valois & Partners',
    images: [
      '/images/waterfront-cove.jpg',
      '/images/interior-suite.jpg',
      '/images/interior-atrium.jpg',
    ],
    features: [
      'Private 75-ft Yacht Slip',
      'Motorized Silver Sun Louvers',
      'Turnkey Italian Furnishings',
      'Weekly Concierge & Pool Service',
    ],
    agent: {
      name: 'Marcus Sterling',
      role: 'Senior Waterfront Estate Director',
      phone: '+1 (305) 555-0172',
      image: '/images/agent-marcus.jpg',
    },
  },
  {
    id: 'prop-aspen-crest',
    title: 'Crestline Modern Glass Residence',
    subtitle: 'Private Contemporary Sanctuary Framed by Alpine & Sky Vistas',
    description:
      'Designed for year-round serene retreats, Crestline blends radiant limestone flooring, expansive architectural glass walls, warm interior suites, and private terraced entertaining decks.',
    location: 'Aspen, CO',
    neighborhood: 'Red Mountain · Aspen',
    propertyType: 'Modern Villa',
    mode: 'Buy',
    price: 2950000,
    priceDisplay: '$2,950,000',
    beds: 4,
    baths: 4.5,
    areaSqFt: 4850,
    yearBuilt: 2025,
    architect: 'Vance & Associates',
    images: [
      '/images/interior-atrium.jpg',
      '/images/interior-suite.jpg',
      '/images/pavilion-horizon.jpg',
    ],
    features: [
      'Radiant Heated Limestone Floors',
      'Double-Height Marble Salon',
      'Heated Outdoor Lounge Deck',
      'Private 3-Car Heated Garage',
    ],
    agent: {
      name: 'Sophia Laurent',
      role: 'Director of Global Penthouses',
      phone: '+1 (212) 555-0148',
      image: '/images/agent-sophia.jpg',
    },
  },
  {
    id: 'prop-beverly-suite',
    title: 'Beverly Crest Sky Residence',
    subtitle: 'Sunlit Architectural Residence with Private Terrace & Gallery Wing',
    description:
      'An accessible entry into ELITE ESTATES’ curated architectural portfolio, featuring crisp white minimalism, custom silver hardware, and serene landscaped courtyard views.',
    location: 'Beverly Hills, CA',
    neighborhood: 'Beverly Crest · Los Angeles',
    propertyType: 'Sky Penthouse',
    mode: 'Buy',
    price: 920000,
    priceDisplay: '$920,000',
    beds: 2,
    baths: 2.5,
    areaSqFt: 2150,
    yearBuilt: 2025,
    architect: 'Atelier Valois & Partners',
    images: [
      '/images/interior-suite.jpg',
      '/images/penthouse-celeste.jpg',
      '/images/villa-azure.jpg',
    ],
    features: [
      'Custom Silver Architectural Trim',
      'Floor-to-Ceiling Terrace Sliders',
      '24-Hour Valet & Security',
      'Designer Marble Bath Suite',
    ],
    agent: {
      name: 'Elena Vance',
      role: 'Managing Partner · Architectural Estates',
      phone: '+1 (310) 555-0194',
      image: '/images/agent-elena.jpg',
    },
  },
  {
    id: 'prop-tribeca-lease',
    title: 'Hudson Terrace Glass Suite',
    subtitle: 'Executive Seasonal & Annual Lease in Iconic Glass Tower',
    description:
      'Available for immediate executive occupancy, offering museum-quiet acoustic glazing, sunlit panoramic living rooms, private terrace dining, and dedicated concierge support.',
    location: 'Tribeca, New York',
    neighborhood: 'North Tribeca · Manhattan',
    propertyType: 'Glass Pavilion',
    mode: 'Private Lease',
    price: 26500,
    priceDisplay: '$26,500/mo',
    beds: 3,
    baths: 3.5,
    areaSqFt: 3400,
    yearBuilt: 2025,
    architect: 'Kurokawa & Sterling Studio',
    images: [
      '/images/penthouse-celeste.jpg',
      '/images/interior-atrium.jpg',
      '/images/interior-suite.jpg',
    ],
    features: [
      'Private Sky Dining Loggia',
      'Turnkey Bespoke Interiors',
      'Direct Private Elevator Access',
      'Private Wine & Wellness Lounge',
    ],
    agent: {
      name: 'Sophia Laurent',
      role: 'Director of Global Penthouses',
      phone: '+1 (212) 555-0148',
      image: '/images/agent-sophia.jpg',
    },
  },
];
