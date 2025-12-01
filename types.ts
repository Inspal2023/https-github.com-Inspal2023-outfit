export type OutfitStyle = 'Casual' | 'Business' | 'Night Out';

export interface Outfit {
  id: string;
  style: OutfitStyle;
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface GeneratedImageResponse {
  imageUrl: string;
}

export type ProcessingStatus = 'idle' | 'analyzing' | 'generating' | 'complete' | 'error';
