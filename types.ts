export interface Place {
  id: string;
  title: string;
  uri?: string;
  address?: string; 
  rating?: number;  
  userRatingCount?: number;
  description?: string; 
  photoUrl?: string;
  category?: 'food' | 'cafe' | 'sightseeing' | 'shopping' | 'nature' | 'gym';
  displayCategory?: string; // e.g. "Ramen", "French Cuisine"
}

export interface SearchState {
  query: string;
  isLoading: boolean;
  results: Place[];
  rawTextResponse: string;
  groundingSource: 'maps' | 'none';
  error: string | null;
}

export enum PlaceCategory {
  RESTAURANT = 'Restaurants',
  CAFE = 'Cafes',
  SIGHTSEEING = 'Sightseeing',
  SHOPPING = 'Shopping',
  NATURE = 'Nature & Parks',
  GYM = 'Fitness',
}