import { useEffect, useRef, useState, useCallback } from 'react';
import type { Church } from '@/types/church';
import { useLocation } from '@/context/LocationContext';
import { calculateDistance, formatDistance } from '@/utils/distance';
import { MapPin } from 'lucide-react';

type MapSectionProps = {
  churches: Church[];
  onMarkerClick?: (church: Church) => void;
};

export default function MapSection({ churches, onMarkerClick }: MapSectionProps) {
  const { selectedLocation, referenceLocation } = useLocation();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [L, setL] = useState<any>(null);

  const center: [number, number] = selectedLocation
    ? [selectedLocation.lat, selectedLocation.lng]
    : [43.6532, -79.3832];

  // Dynamically import Leaflet
  useEffect(() => {
    const loadLeaflet = async () => {
      try {
        const leaflet = await import('leaflet');
        await import('leaflet/dist/leaflet.css');
        
        // Fix default marker icon
        delete (leaflet.Icon.Default.prototype as any)._getIconUrl;
        leaflet.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });
        
        setL(leaflet);
        setIsLoaded(true);
      } catch (error) {
        console.error('Failed to load Leaflet:', error);
      }
    };

    loadLeaflet();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !L || mapRef.current) return;

    const container = mapContainerRef.current;
    if (!container) return;

    mapRef.current = L.map(container).setView(center, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [isLoaded, L]);

  // Update center when location changes
  useEffect(() => {
    if (mapRef.current && isLoaded) {
      mapRef.current.flyTo(center, 13, { duration: 1 });
    }
  }, [center, isLoaded]);

  // Function to add markers
  const addMarkers = useCallback(() => {
    if (!mapRef.current || !L || !isLoaded) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Create custom church icon
    const churchIcon = L.divIcon({
      className: 'church-marker',
      html: `<div style="
        background: linear-gradient(135deg, hsl(38, 92%, 50%), hsl(38, 100%, 60%));
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
      ">
        <svg style="transform: rotate(45deg); width: 16px; height: 16px; fill: white;" viewBox="0 0 24 24">
          <path d="M18 7V4h-3V2h-2v2h-2V2H9v2H6v3H4v4h2v11h12V11h2V7h-2zm-2 13H8v-6h8v6zm0-8H8V9h8v3z"/>
        </svg>
      </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });

    // Add markers for each church
    churches.forEach((church) => {
      const distance = referenceLocation
        ? calculateDistance(
            referenceLocation.lat,
            referenceLocation.lng,
            church.coordinates.lat,
            church.coordinates.lng
          )
        : null;

      const marker = L.marker([church.coordinates.lat, church.coordinates.lng], { icon: churchIcon })
        .addTo(mapRef.current)
        .bindPopup(`
          <div style="min-width: 180px;">
            <h3 style="font-weight: 600; margin-bottom: 4px;">${church.name}</h3>
            ${distance !== null ? `<p style="font-size: 12px; color: #666; margin-bottom: 4px;">${formatDistance(distance)} away</p>` : ''}
            <p style="font-size: 11px; color: #888;">${church.address}</p>
          </div>
        `);

      marker.on('click', () => {
        onMarkerClick?.(church);
      });

      markersRef.current.push(marker);
    });
  }, [churches, L, isLoaded, referenceLocation, onMarkerClick]);

  // Add markers for churches
  useEffect(() => {
    addMarkers();
  }, [addMarkers]);

  if (!isLoaded) {
    return (
      <div className="w-full h-[180px] md:h-[250px] rounded-xl bg-muted flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <MapPin className="h-8 w-8 mx-auto mb-2 animate-pulse" />
          <p className="text-sm">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={mapContainerRef} 
      className="w-full h-[180px] md:h-[250px] rounded-xl overflow-hidden shadow-md border border-border"
    />
  );
}
