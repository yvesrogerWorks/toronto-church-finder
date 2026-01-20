import { useState } from 'react';
import { Search, Filter, X, ChevronDown, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export type FilterState = {
  searchQuery: string;
  showFavoritesOnly: boolean;
  denomination: string | null;
  languages: string[];
  ministryTypes: string[];
  serviceDays: string[];
  maxDistance: number;
};

type FilterPanelProps = {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableDenominations: string[];
  availableLanguages: string[];
  availableMinistryTypes: string[];
  favoritesCount?: number;
};

const serviceDaysOptions = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const distanceOptions = [
  { value: 1, label: '1 km' },
  { value: 2, label: '2 km' },
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 25, label: '25 km' },
  { value: 50, label: '50 km' },
  { value: 100, label: 'Any distance' },
];

export default function FilterPanel({
  filters,
  onFiltersChange,
  availableDenominations,
  availableLanguages,
  availableMinistryTypes,
  favoritesCount = 0,
}: FilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const activeFilterCount = [
    filters.searchQuery ? 1 : 0,
    filters.showFavoritesOnly ? 1 : 0,
    filters.denomination ? 1 : 0,
    filters.languages.length,
    filters.ministryTypes.length,
    filters.serviceDays.length,
    filters.maxDistance < 100 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, searchQuery: e.target.value });
  };

  const handleDenominationChange = (value: string) => {
    onFiltersChange({
      ...filters,
      denomination: value === 'all' ? null : value,
    });
  };

  const handleLanguageToggle = (language: string) => {
    const newLanguages = filters.languages.includes(language)
      ? filters.languages.filter((l) => l !== language)
      : [...filters.languages, language];
    onFiltersChange({ ...filters, languages: newLanguages });
  };

  const handleMinistryToggle = (ministry: string) => {
    const newMinistries = filters.ministryTypes.includes(ministry)
      ? filters.ministryTypes.filter((m) => m !== ministry)
      : [...filters.ministryTypes, ministry];
    onFiltersChange({ ...filters, ministryTypes: newMinistries });
  };

  const handleServiceDayToggle = (day: string) => {
    const newDays = filters.serviceDays.includes(day)
      ? filters.serviceDays.filter((d) => d !== day)
      : [...filters.serviceDays, day];
    onFiltersChange({ ...filters, serviceDays: newDays });
  };

  const handleDistanceChange = (value: number[]) => {
    onFiltersChange({ ...filters, maxDistance: value[0] });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      searchQuery: '',
      showFavoritesOnly: false,
      denomination: null,
      languages: [],
      ministryTypes: [],
      serviceDays: [],
      maxDistance: 100,
    });
  };

  const getDistanceLabel = (value: number) => {
    return value >= 100 ? 'Any distance' : `${value} km`;
  };

  return (
    <div className="w-full" role="search" aria-label="Church search and filters">
      {/* Church Search Input */}
      <div className="max-w-md mx-auto mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={filters.searchQuery}
            onChange={handleSearchChange}
            placeholder="Search churches by name or address..."
            className="pl-10 bg-card"
            aria-label="Search churches by name or address"
          />
          {filters.searchQuery && (
            <button
              onClick={() => onFiltersChange({ ...filters, searchQuery: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Show Favorites Only Toggle */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2">
          <Heart 
            className={`h-4 w-4 ${filters.showFavoritesOnly ? 'text-red-500 fill-red-500' : 'text-muted-foreground'}`} 
            aria-hidden="true"
          />
          <Label 
            htmlFor="favorites-toggle" 
            className="text-sm font-medium cursor-pointer select-none"
          >
            Show favorites only
          </Label>
          <Switch
            id="favorites-toggle"
            checked={filters.showFavoritesOnly}
            onCheckedChange={(checked) => 
              onFiltersChange({ ...filters, showFavoritesOnly: checked })
            }
            aria-describedby="favorites-count"
          />
          {favoritesCount > 0 && (
            <Badge variant="secondary" className="ml-1" id="favorites-count">
              {favoritesCount}
            </Badge>
          )}
        </div>
      </div>

      {/* Filter Toggle Button */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <Button
          variant={isExpanded ? 'default' : 'outline'}
          onClick={() => setIsExpanded(!isExpanded)}
          className="gap-2"
          aria-expanded={isExpanded}
          aria-controls="filter-panel"
        >
          <Filter className="h-4 w-4" aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
              <span className="sr-only">{activeFilterCount} active filters</span>
              <span aria-hidden="true">{activeFilterCount}</span>
            </Badge>
          )}
          <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
        </Button>
        
        {activeFilterCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-muted-foreground" aria-label="Clear all filters">
            <X className="h-4 w-4 mr-1" aria-hidden="true" />
            Clear all
          </Button>
        )}
      </div>

      {/* Filter Panel */}
      {isExpanded && (
        <div id="filter-panel" className="bg-card border border-border rounded-xl p-4 md:p-6 shadow-sm animate-scale-in" role="region" aria-label="Filter options">
          <div className="grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-5">
            {/* Denomination */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Denomination</Label>
              <Select
                value={filters.denomination || 'all'}
                onValueChange={handleDenominationChange}
              >
                <SelectTrigger className="w-full bg-card">
                  <SelectValue placeholder="All denominations" />
                </SelectTrigger>
                <SelectContent className="bg-card border border-border z-50">
                  <SelectItem value="all">All denominations</SelectItem>
                  {availableDenominations.map((denom) => (
                    <SelectItem key={denom} value={denom}>
                      {denom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Languages */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Languages</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between bg-card">
                    {filters.languages.length > 0
                      ? `${filters.languages.length} selected`
                      : 'Select languages'}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-56 bg-card border border-border z-50" align="start">
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {availableLanguages.map((language) => (
                      <div key={language} className="flex items-center space-x-2">
                        <Checkbox
                          id={`lang-${language}`}
                          checked={filters.languages.includes(language)}
                          onCheckedChange={() => handleLanguageToggle(language)}
                        />
                        <Label htmlFor={`lang-${language}`} className="text-sm cursor-pointer">
                          {language}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Ministry Types */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Ministries</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between bg-card">
                    {filters.ministryTypes.length > 0
                      ? `${filters.ministryTypes.length} selected`
                      : 'Select ministries'}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-56 bg-card border border-border z-50" align="start">
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {availableMinistryTypes.map((ministry) => (
                      <div key={ministry} className="flex items-center space-x-2">
                        <Checkbox
                          id={`ministry-${ministry}`}
                          checked={filters.ministryTypes.includes(ministry)}
                          onCheckedChange={() => handleMinistryToggle(ministry)}
                        />
                        <Label htmlFor={`ministry-${ministry}`} className="text-sm cursor-pointer">
                          {ministry}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Service Days */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Service Days</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between bg-card">
                    {filters.serviceDays.length > 0
                      ? `${filters.serviceDays.length} selected`
                      : 'Select days'}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-48 bg-card border border-border z-50" align="start">
                  <div className="space-y-2">
                    {serviceDaysOptions.map((day) => (
                      <div key={day} className="flex items-center space-x-2">
                        <Checkbox
                          id={`day-${day}`}
                          checked={filters.serviceDays.includes(day)}
                          onCheckedChange={() => handleServiceDayToggle(day)}
                        />
                        <Label htmlFor={`day-${day}`} className="text-sm cursor-pointer">
                          {day}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Distance */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Max Distance: {getDistanceLabel(filters.maxDistance)}
              </Label>
              <div className="pt-2 px-1">
                <Slider
                  value={[filters.maxDistance]}
                  onValueChange={handleDistanceChange}
                  min={1}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1 km</span>
                <span>Any</span>
              </div>
            </div>
          </div>

          {/* Active Filters Summary */}
          {activeFilterCount > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex flex-wrap gap-2">
                {filters.denomination && (
                  <Badge variant="secondary" className="gap-1">
                    {filters.denomination}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => onFiltersChange({ ...filters, denomination: null })}
                    />
                  </Badge>
                )}
                {filters.languages.map((lang) => (
                  <Badge key={lang} variant="secondary" className="gap-1">
                    {lang}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => handleLanguageToggle(lang)}
                    />
                  </Badge>
                ))}
                {filters.ministryTypes.map((ministry) => (
                  <Badge key={ministry} variant="secondary" className="gap-1">
                    {ministry}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => handleMinistryToggle(ministry)}
                    />
                  </Badge>
                ))}
                {filters.serviceDays.map((day) => (
                  <Badge key={day} variant="secondary" className="gap-1">
                    {day}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => handleServiceDayToggle(day)}
                    />
                  </Badge>
                ))}
                {filters.maxDistance < 100 && (
                  <Badge variant="secondary" className="gap-1">
                    Within {filters.maxDistance} km
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => onFiltersChange({ ...filters, maxDistance: 100 })}
                    />
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
