import { Search, Loader2 } from 'lucide-react';
import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocation } from '@/context/LocationContext';

type Suggestion = {
  place_id: string;
  description: string;
  lat: number;
  lng: number;
};

// Toronto area suggestions for demo
const torontoSuggestions: Suggestion[] = [
  { place_id: '1', description: 'Downtown Toronto, ON', lat: 43.6532, lng: -79.3832 },
  { place_id: '2', description: 'North York, Toronto, ON', lat: 43.7615, lng: -79.4111 },
  { place_id: '3', description: 'Scarborough, Toronto, ON', lat: 43.7764, lng: -79.2318 },
  { place_id: '4', description: 'Etobicoke, Toronto, ON', lat: 43.6205, lng: -79.5132 },
  { place_id: '5', description: 'Yorkville, Toronto, ON', lat: 43.6709, lng: -79.3931 },
  { place_id: '6', description: 'The Annex, Toronto, ON', lat: 43.6683, lng: -79.4052 },
  { place_id: '7', description: 'Kensington Market, Toronto, ON', lat: 43.6547, lng: -79.4008 },
  { place_id: '8', description: 'Liberty Village, Toronto, ON', lat: 43.6375, lng: -79.4195 },
  { place_id: '9', description: 'Leslieville, Toronto, ON', lat: 43.6622, lng: -79.3289 },
  { place_id: '10', description: 'High Park, Toronto, ON', lat: 43.6465, lng: -79.4637 },
];

export default function SearchSection() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { setSelectedLocation } = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on query
  const filterSuggestions = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      const filtered = torontoSuggestions.filter((s) =>
        s.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSuggestions(filtered.length > 0 ? filtered : torontoSuggestions.slice(0, 5));
      setIsLoading(false);
    }, 200);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(true);
    filterSuggestions(value);
  };

  const handleSelectSuggestion = (suggestion: Suggestion) => {
    setQuery(suggestion.description);
    setSelectedLocation({
      lat: suggestion.lat,
      lng: suggestion.lng,
      address: suggestion.description,
    });
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
    }
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className="relative w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          {isLoading ? (
            <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />
          ) : (
            <Search className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => query && setShowSuggestions(true)}
          placeholder="Enter your address or postal code to find nearby churches"
          className="input-search"
          aria-label="Search for churches"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-expanded={showSuggestions && suggestions.length > 0}
        />
      </form>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <ul
          id="search-suggestions"
          className="absolute z-50 w-full mt-2 bg-card rounded-lg border border-border shadow-lg overflow-hidden animate-scale-in"
          role="listbox"
        >
          {suggestions.map((suggestion) => (
            <li
              key={suggestion.place_id}
              onClick={() => handleSelectSuggestion(suggestion)}
              className="px-4 py-3 cursor-pointer hover:bg-muted transition-colors border-b border-border last:border-b-0"
              role="option"
            >
              <div className="flex items-center gap-3">
                <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-foreground">{suggestion.description}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
