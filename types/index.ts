export interface SearchState {
  location: string;
  propertyType: string;
  mode: string;
  priceRange: string;
}

export interface SearchOption {
  label: string;
  value: string;
  detail?: string;
}
