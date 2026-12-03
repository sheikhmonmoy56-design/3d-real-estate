export type PropertyListingType = 'sale' | 'rent';

export type PropertyCategory =
  | 'villa'
  | 'penthouse'
  | 'waterfront'
  | 'modern-estate'
  | 'architectural-pavilion';

export type PropertyStatus = 'available' | 'reserved' | 'sold' | 'rented';

export type ModelPresetKey =
  | 'villa-azure'
  | 'penthouse-celeste'
  | 'estate-sovereign'
  | 'pavilion-horizon';

export interface PropertyHotspot {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
}

export interface PropertyAgentInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  image: string;
}

export interface PropertyDTO {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  listingType: PropertyListingType;
  category: PropertyCategory;
  status: PropertyStatus;
  price: number;
  pricePeriod?: 'month' | 'year' | 'total';
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    neighborhood: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  specs: {
    bedrooms: number;
    bathrooms: number;
    areaSqFt: number;
    lotSqFt: number;
    yearBuilt: number;
    garageSpaces: number;
    floors: number;
  };
  features: string[];
  images: string[];
  modelUrl: string;
  modelPreset: ModelPresetKey;
  hotspots: PropertyHotspot[];
  featured: boolean;
  architectName: string;
  agent: PropertyAgentInfo;
  createdAt: string;
  updatedAt: string;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  avatar?: string;
  favorites: string[];
  createdAt: string;
}

export interface InquiryDTO {
  id: string;
  propertyId?: string;
  propertyTitle?: string;
  propertySlug?: string;
  userId?: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  inquiryType: 'property' | 'general' | 'private-viewing';
  status: 'new' | 'in-review' | 'responded' | 'archived';
  adminNotes?: string;
  createdAt: string;
}

export interface AppointmentDTO {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  propertyImage?: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  viewingMode: 'in-person' | 'virtual-3d';
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface PropertyFilterParams {
  q?: string;
  listingType?: PropertyListingType | 'all';
  category?: PropertyCategory | 'all';
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  city?: string;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'newest';
  page?: number;
  limit?: number;
}
