import { MapPin, Globe, Clock, Users, ExternalLink, Navigation } from 'lucide-react';
import type { Church } from '@/types/church';
import { useLocation } from '@/context/LocationContext';
import { calculateDistance, formatDistance, formatDay } from '@/utils/distance';
import SocialMediaLinks from './SocialMediaLinks';
import { Badge } from '@/components/ui/badge';
import FavoriteButton from './FavoriteButton';
import ShareButton from './ShareButton';
import VideoBadge from './VideoBadge';

type ChurchCardProps = {
  church: Church;
  onClick?: () => void;
};

export default function ChurchCard({ church, onClick }: ChurchCardProps) {
  const { referenceLocation } = useLocation();

  const distance = referenceLocation
    ? calculateDistance(
        referenceLocation.lat,
        referenceLocation.lng,
        church.coordinates.lat,
        church.coordinates.lng
      )
    : null;

  // Generate Google Maps directions URL
  const getDirectionsUrl = () => {
    const destination = encodeURIComponent(church.address);
    return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  };

  return (
    <article
      className="card-church cursor-pointer group focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:outline-none"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      aria-label={`View details for ${church.name}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start gap-2 sm:gap-4 mb-3 md:mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-foreground group-hover:text-accent transition-colors">
            {church.name}
          </h3>
          {church.venue && (
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Hosted at {church.venue}
            </p>
          )}
          {church.denomination && (
            <Badge variant="secondary" className="mt-2 text-xs">
              {church.denomination}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
          <ShareButton church={church} />
          <FavoriteButton churchId={church.id} size="sm" />
          {distance !== null && (
            <div className="bg-accent/10 text-accent px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap">
              {formatDistance(distance)}
            </div>
          )}
        </div>
      </div>

      {/* Address with Directions Link */}
      <div className="flex items-start gap-2 mb-3 md:mb-4 text-muted-foreground">
        <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm break-words">{church.address}</p>
          <a
            href={getDirectionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 text-xs text-accent hover:text-accent-dark active:opacity-70 transition-all font-medium mt-1.5 py-1"
            aria-label={`Get directions to ${church.name}`}
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            Get Directions
          </a>
        </div>
      </div>

      {/* Service Times */}
      <div className="mb-3 md:mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-medium text-foreground">Service Times</span>
        </div>
        <ul className="flex flex-wrap gap-1.5 sm:gap-2 ml-6" aria-label="Service times">
          {church.serviceTimes.map((service, index) => (
            <li
              key={index}
              className="bg-secondary text-secondary-foreground text-[10px] sm:text-xs px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-md"
            >
              {formatDay(service.day)} {service.start}
            </li>
          ))}
        </ul>
      </div>

      {/* Ministry Types */}
      <div className="mb-3 md:mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Users className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-medium text-foreground">Ministries</span>
        </div>
        <ul className="flex flex-wrap gap-1 sm:gap-1.5 ml-6" aria-label="Available ministries">
          {church.ministryTypes.slice(0, 3).map((ministry, index) => (
            <li key={index}>
              <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 sm:px-2">
                {ministry}
              </Badge>
            </li>
          ))}
          {church.ministryTypes.length > 3 && (
            <li>
              <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 sm:px-2">
                +{church.ministryTypes.length - 3} more
              </Badge>
            </li>
          )}
        </ul>
      </div>

      {/* Lead Pastor */}
      {church.leadPastor && (
        <p className="text-xs sm:text-sm text-muted-foreground mb-3 md:mb-4">
          <span className="font-medium text-foreground">Lead Pastor:</span> {church.leadPastor}
        </p>
      )}

      {/* Languages */}
      {church.languages && church.languages.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4 items-center">
          <Globe className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Languages spoken:</span>
          {church.languages.map((lang, index) => (
            <span key={index} className="text-xs text-muted-foreground">
              {lang}{index < church.languages!.length - 1 ? ',' : ''}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 md:pt-4 border-t border-border gap-2">
        {church.websiteUrl ? (
          <a
            href={church.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-accent hover:text-accent-dark active:opacity-70 transition-all font-medium py-1"
          >
            <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Visit Website
          </a>
        ) : (
          <span />
        )}
        
        <div className="flex items-center gap-2">
          {church.videos && church.videos.length > 0 && (
            <VideoBadge videos={church.videos} size="sm" />
          )}
          {church.socialLinks && (
            <SocialMediaLinks links={church.socialLinks} size="sm" />
          )}
        </div>
      </div>
    </article>
  );
}
