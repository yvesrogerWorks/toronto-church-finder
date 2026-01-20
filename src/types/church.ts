export type ServiceTime = {
  day: string;
  start: string;
  end: string;
};

export type SocialLinks = {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  tiktok?: string;
  x?: string;
};

export type VideoLink = {
  platform: 'youtube' | 'tiktok' | 'instagram' | 'youtube-short';
  url: string;
  title?: string;
};

export type Church = {
  id: string;
  name: string;
  venue?: string;
  address: string;
  coordinates: { lat: number; lng: number };
  distance?: number;
  serviceTimes: ServiceTime[];
  ministryTypes: string[];
  leadPastor?: string;
  websiteUrl?: string;
  socialLinks?: SocialLinks;
  videos?: VideoLink[];
  videoPlaylistId?: string;
  denomination?: string;
  languages?: string[];
  contactEmail?: string;
  contactPhone?: string;
};

export type LocationState = {
  selectedLocation: { lat: number; lng: number; address: string } | null;
  userLocation: { lat: number; lng: number } | null;
};

export type ChurchFormData = {
  name: string;
  venue?: string;
  address: string;
  denomination?: string;
  serviceTimes: ServiceTime[];
  ministryTypes: string[];
  languages: string[];
  leadPastor?: string;
  contactEmail: string;
  contactPhone?: string;
  websiteUrl?: string;
  socialLinks?: SocialLinks;
};
