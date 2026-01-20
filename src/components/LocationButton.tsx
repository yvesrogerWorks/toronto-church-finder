import { Navigation, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation } from '@/context/LocationContext';

export default function LocationButton() {
  const { detectUserLocation, isDetectingLocation, locationError, userLocation } = useLocation();

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        onClick={detectUserLocation}
        disabled={isDetectingLocation}
        variant={userLocation ? 'default' : 'outline'}
        className="gap-2 min-h-[48px] px-5 active:scale-95 transition-transform"
        aria-live="polite"
      >
        {isDetectingLocation ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Detecting...</span>
          </>
        ) : (
          <>
            <Navigation className="h-4 w-4" aria-hidden="true" />
            <span>{userLocation ? 'Location Found' : 'Use My Location'}</span>
          </>
        )}
      </Button>
      
      {locationError && (
        <p className="text-sm text-destructive text-center max-w-xs" role="alert">
          {locationError}
        </p>
      )}
    </div>
  );
}
