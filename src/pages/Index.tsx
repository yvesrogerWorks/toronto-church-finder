import { useMemo, useState, lazy, Suspense } from 'react';
import { LocationProvider, useLocation } from '@/context/LocationContext';
import { useFavorites } from '@/context/FavoritesContext';
import { sampleChurches } from '@/data/sampleChurches';
import { calculateDistance } from '@/utils/distance';
import type { Church } from '@/types/church';
import Header from '@/components/Header';
import SearchSection from '@/components/SearchSection';
import ChurchCard from '@/components/ChurchCard';
import LocationButton from '@/components/LocationButton';
import AddChurchForm from '@/components/AddChurchForm';
import StickyVideoWidget from '@/components/StickyVideoWidget';
import FilterPanel, { type FilterState } from '@/components/FilterPanel';
import FavoritesSection from '@/components/FavoritesSection';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Map } from 'lucide-react';

const MapSection = lazy(() => import('@/components/MapSection'));

// Extract unique values from churches for filter options
const getUniqueValues = (churches: Church[]) => {
  const denominations = new Set<string>();
  const languages = new Set<string>();
  const ministryTypes = new Set<string>();

  churches.forEach((church) => {
    if (church.denomination) denominations.add(church.denomination);
    church.languages?.forEach((lang) => languages.add(lang));
    church.ministryTypes.forEach((ministry) => ministryTypes.add(ministry));
  });

  return {
    denominations: Array.from(denominations).sort(),
    languages: Array.from(languages).sort(),
    ministryTypes: Array.from(ministryTypes).sort(),
  };
};

const initialFilters: FilterState = {
  searchQuery: '',
  showFavoritesOnly: false,
  denomination: null,
  languages: [],
  ministryTypes: [],
  serviceDays: [],
  maxDistance: 100,
};

function DirectoryContent() {
  const { referenceLocation, selectedLocation } = useLocation();
  const { favorites, isFavorite } = useFavorites();
  const [selectedChurch, setSelectedChurch] = useState<Church | null>(null);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [showMap, setShowMap] = useState(true);

  // Get available filter options
  const filterOptions = useMemo(() => getUniqueValues(sampleChurches), []);

  // Calculate distances and apply filters
  const filteredAndSortedChurches = useMemo(() => {
    let churches = [...sampleChurches];

    // Calculate distances
    if (referenceLocation) {
      churches = churches.map((church) => ({
        ...church,
        distance: calculateDistance(
          referenceLocation.lat,
          referenceLocation.lng,
          church.coordinates.lat,
          church.coordinates.lng
        ),
      }));
    }

    // Apply filters
    // Text search filter (name or address)
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase();
      churches = churches.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.address.toLowerCase().includes(query)
      );
    }

    // Favorites filter
    if (filters.showFavoritesOnly) {
      churches = churches.filter((c) => isFavorite(c.id));
    }

    // Denomination filter
    if (filters.denomination) {
      churches = churches.filter((c) => c.denomination === filters.denomination);
    }

    // Languages filter (church must have at least one of the selected languages)
    if (filters.languages.length > 0) {
      churches = churches.filter((c) =>
        c.languages?.some((lang) => filters.languages.includes(lang))
      );
    }

    // Ministry types filter (church must have at least one of the selected ministries)
    if (filters.ministryTypes.length > 0) {
      churches = churches.filter((c) =>
        c.ministryTypes.some((ministry) => filters.ministryTypes.includes(ministry))
      );
    }

    // Service days filter (church must have at least one service on selected days)
    if (filters.serviceDays.length > 0) {
      churches = churches.filter((c) =>
        c.serviceTimes.some((service) => filters.serviceDays.includes(service.day))
      );
    }

    // Distance filter
    if (filters.maxDistance < 100 && referenceLocation) {
      churches = churches.filter((c) => (c.distance || 0) <= filters.maxDistance);
    }

    // Sort by distance
    return churches.sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [referenceLocation, filters, isFavorite]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="py-6 md:py-8 lg:py-12 bg-secondary/50">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6 mb-4 md:mb-6">
            <div className="flex-1 w-full">
              <SearchSection />
            </div>
            <LocationButton />
          </div>
          
          {selectedLocation && (
            <p className="text-center text-xs sm:text-sm text-muted-foreground mb-4 md:mb-6 px-2">
              Showing churches near: <span className="font-medium break-words">{selectedLocation.address}</span>
            </p>
          )}

          {/* Filter Panel */}
          <FilterPanel
            filters={filters}
            onFiltersChange={setFilters}
            availableDenominations={filterOptions.denominations}
            availableLanguages={filterOptions.languages}
            availableMinistryTypes={filterOptions.ministryTypes}
            favoritesCount={favorites.length}
          />
        </div>
      </section>

      {/* Map Section with Toggle */}
      <section className="py-4 md:py-6">
        <div className="container mx-auto px-3 sm:px-4">
          {/* Map Toggle */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <Map className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="map-toggle" className="text-sm font-medium cursor-pointer">
              {showMap ? 'Hide Map' : 'Show Map'}
            </Label>
            <Switch
              id="map-toggle"
              checked={showMap}
              onCheckedChange={setShowMap}
            />
          </div>
          
          {/* Map Container with transition */}
          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              showMap ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <Suspense fallback={<div className="w-full h-[180px] md:h-[250px] bg-muted rounded-xl animate-pulse" />}>
              <MapSection churches={filteredAndSortedChurches} onMarkerClick={setSelectedChurch} />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="py-6 md:py-8 lg:py-12">
        <div className="container mx-auto px-3 sm:px-4">
          {/* Header - Stack on mobile */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 md:mb-8">
            <div>
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground">
                Churches Near You
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                {filteredAndSortedChurches.length} {filteredAndSortedChurches.length === 1 ? 'church' : 'churches'} found
                {filters.denomination || filters.languages.length > 0 || filters.ministryTypes.length > 0 || filters.serviceDays.length > 0 || filters.maxDistance < 100 || filters.showFavoritesOnly
                  ? ' (filtered)'
                  : ''}
              </p>
            </div>
            <FavoritesSection onChurchClick={setSelectedChurch} />
          </div>

          {filteredAndSortedChurches.length === 0 ? (
            <div className="text-center py-8 md:py-12 bg-muted/30 rounded-xl px-4">
              <p className="text-base md:text-lg text-muted-foreground mb-2">No churches match your filters</p>
              <p className="text-sm text-muted-foreground">Try adjusting your filter criteria</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAndSortedChurches.map((church) => (
                <div key={church.id} id={`church-${church.id}`}>
                  <ChurchCard
                    church={church}
                    onClick={() => setSelectedChurch(church)}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Add/Claim Church - Bottom of cards section */}
          <div className="mt-8 md:mt-12 flex justify-center">
            <AddChurchForm />
          </div>
        </div>
      </section>

      <footer className="py-8 md:py-12 border-t border-border bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Toronto Church Directory
          </p>
        </div>
      </footer>

      <StickyVideoWidget selectedChurch={selectedChurch} />
    </div>
  );
}

export default function Index() {
  return (
    <LocationProvider>
      <DirectoryContent />
    </LocationProvider>
  );
}
