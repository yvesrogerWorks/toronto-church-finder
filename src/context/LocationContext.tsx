import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { LocationState } from '@/types/church';

type LocationContextType = LocationState & {
  setSelectedLocation: (location: { lat: number; lng: number; address: string } | null) => void;
  setUserLocation: (location: { lat: number; lng: number } | null) => void;
  detectUserLocation: () => Promise<void>;
  isDetectingLocation: boolean;
  locationError: string | null;
  referenceLocation: { lat: number; lng: number } | null;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

// Default center: Toronto City Hall
const TORONTO_CENTER = { lat: 43.6532, lng: -79.3832 };

export function LocationProvider({ children }: { children: ReactNode }) {
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number; address: string } | null>({
    ...TORONTO_CENTER,
    address: 'Toronto, ON',
  });
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const detectUserLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      return;
    }

    setIsDetectingLocation(true);
    setLocationError(null);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const { latitude, longitude } = position.coords;
      setUserLocation({ lat: latitude, lng: longitude });
      setSelectedLocation({
        lat: latitude,
        lng: longitude,
        address: 'Your current location',
      });
    } catch (error) {
      if (error instanceof GeolocationPositionError) {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError('Location permission denied. Please enable location access.');
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError('Location information unavailable.');
            break;
          case error.TIMEOUT:
            setLocationError('Location request timed out.');
            break;
          default:
            setLocationError('An unknown error occurred.');
        }
      } else {
        setLocationError('Failed to detect location.');
      }
    } finally {
      setIsDetectingLocation(false);
    }
  }, []);

  // Reference location for distance calculations (user location takes priority)
  const referenceLocation = userLocation || selectedLocation;

  return (
    <LocationContext.Provider
      value={{
        selectedLocation,
        userLocation,
        setSelectedLocation,
        setUserLocation,
        detectUserLocation,
        isDetectingLocation,
        locationError,
        referenceLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
