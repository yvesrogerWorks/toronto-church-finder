import { useState, useEffect, lazy, Suspense } from 'react';
import { Play, X, ChevronUp, ChevronDown, Youtube, Instagram, Church as ChurchIcon, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Church, VideoLink } from '@/types/church';

// Lazy load the social media embed components to avoid React instance conflicts
const YouTubeEmbed = lazy(() => 
  import('react-social-media-embed').then(mod => ({ default: mod.YouTubeEmbed }))
);
const TikTokEmbed = lazy(() => 
  import('react-social-media-embed').then(mod => ({ default: mod.TikTokEmbed }))
);
const InstagramEmbed = lazy(() => 
  import('react-social-media-embed').then(mod => ({ default: mod.InstagramEmbed }))
);

// Custom TikTok icon
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
  </svg>
);

type Video = {
  id: string;
  title: string;
  platform: 'youtube' | 'youtube-short' | 'tiktok' | 'instagram';
  url: string;
};

// Generate videos based on church
const getChurchVideos = (church: Church | null): Video[] => {
  if (!church) {
    return [];
  }

  const videos: Video[] = [];
  
  // Add videos from the videos array
  if (church.videos && church.videos.length > 0) {
    church.videos.forEach((video, index) => {
      videos.push({
        id: `${church.id}-video-${index}`,
        title: video.title || `${church.name} - Video ${index + 1}`,
        platform: video.platform,
        url: video.url,
      });
    });
  }

  // Fallback to social links if no videos array
  if (videos.length === 0) {
    if (church.socialLinks?.youtube) {
      videos.push({
        id: `${church.id}-youtube`,
        title: `${church.name} - YouTube`,
        platform: 'youtube',
        url: church.socialLinks.youtube,
      });
    }
    
    if (church.socialLinks?.instagram) {
      videos.push({
        id: `${church.id}-instagram`,
        title: `${church.name} - Instagram`,
        platform: 'instagram',
        url: church.socialLinks.instagram,
      });
    }
    
    if (church.socialLinks?.tiktok) {
      videos.push({
        id: `${church.id}-tiktok`,
        title: `${church.name} - TikTok`,
        platform: 'tiktok',
        url: church.socialLinks.tiktok,
      });
    }
  }

  return videos;
};

const platformIcons = {
  youtube: Youtube,
  'youtube-short': Youtube,
  instagram: Instagram,
  tiktok: TikTokIcon,
};

const platformColors = {
  youtube: 'text-red-500',
  'youtube-short': 'text-red-500',
  instagram: 'text-pink-500',
  tiktok: 'text-foreground',
};

const platformLabels = {
  youtube: 'YouTube',
  'youtube-short': 'YouTube Short',
  instagram: 'Instagram',
  tiktok: 'TikTok',
};

// Loading fallback for lazy-loaded embeds
function EmbedLoadingFallback() {
  return (
    <div className="aspect-video bg-primary/20 rounded-lg flex items-center justify-center animate-pulse">
      <Play className="h-8 w-8 text-primary-foreground/60" />
    </div>
  );
}

// Video embed component based on platform
function VideoEmbed({ video }: { video: Video }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="aspect-video bg-primary/20 rounded-lg flex flex-col items-center justify-center gap-2 p-4">
        <p className="text-sm text-primary-foreground/70 text-center">
          Unable to load video embed
        </p>
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
        >
          <ExternalLink className="h-4 w-4" />
          Watch on {platformLabels[video.platform]}
        </a>
      </div>
    );
  }

  try {
    switch (video.platform) {
      case 'youtube':
      case 'youtube-short':
        return (
          <Suspense fallback={<EmbedLoadingFallback />}>
            <div className="w-full overflow-hidden rounded-lg">
              <YouTubeEmbed 
                url={video.url} 
                width="100%" 
                height={180}
              />
            </div>
          </Suspense>
        );
      
      case 'tiktok':
        return (
          <Suspense fallback={<EmbedLoadingFallback />}>
            <div className="w-full overflow-hidden rounded-lg max-h-[300px] overflow-y-auto">
              <TikTokEmbed 
                url={video.url} 
                width="100%"
              />
            </div>
          </Suspense>
        );
      
      case 'instagram':
        return (
          <Suspense fallback={<EmbedLoadingFallback />}>
            <div className="w-full overflow-hidden rounded-lg max-h-[300px] overflow-y-auto">
              <InstagramEmbed 
                url={video.url} 
                width="100%"
              />
            </div>
          </Suspense>
        );
      
      default:
        return (
          <div className="aspect-video bg-primary/20 rounded-lg flex items-center justify-center">
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-accent hover:underline"
            >
              Watch video
            </a>
          </div>
        );
    }
  } catch {
    setHasError(true);
    return null;
  }
}

type StickyVideoWidgetProps = {
  selectedChurch?: Church | null;
};

export default function StickyVideoWidget({ selectedChurch }: StickyVideoWidgetProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);

  // Update videos when selected church changes
  useEffect(() => {
    const churchVideos = getChurchVideos(selectedChurch || null);
    setVideos(churchVideos);
    setSelectedVideo(null);
    
    if (selectedChurch && churchVideos.length > 0) {
      setIsExpanded(true);
    }
  }, [selectedChurch]);

  // Don't show widget if no church selected or no videos
  if (!selectedChurch || videos.length === 0) {
    return null;
  }

  if (!isVisible) {
    return (
      <Button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 z-50 rounded-full h-12 w-12 p-0 shadow-lg active:scale-95 transition-transform"
        variant="default"
        aria-label="Show video widget"
      >
        <Play className="h-5 w-5" />
      </Button>
    );
  }

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 bg-primary text-primary-foreground rounded-xl shadow-2xl transition-all duration-300 ${
        isExpanded ? 'w-[320px] sm:w-80 max-h-[70vh]' : 'w-64'
      }`}
      style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)' }}
      role="complementary"
      aria-label="Video widget"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-primary-foreground/20">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <ChurchIcon className="h-4 w-4 text-accent flex-shrink-0" aria-hidden="true" />
          <span className="font-medium text-sm truncate text-primary-foreground">{selectedChurch.name}</span>
          <span className="text-xs text-primary-foreground/60 flex-shrink-0">
            ({videos.length} video{videos.length > 1 ? 's' : ''})
          </span>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 active:scale-90 transition-transform text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? 'Collapse widget' : 'Expand widget'}
            aria-expanded={isExpanded}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 active:scale-90 transition-transform text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            onClick={() => setIsVisible(false)}
            aria-label="Close video widget"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Video Content */}
      <div className={`overflow-y-auto ${isExpanded ? 'max-h-[calc(70vh-56px)]' : 'max-h-48'}`}>
        {selectedVideo ? (
          <div className="p-3">
            <button
              onClick={() => setSelectedVideo(null)}
              className="text-sm text-primary-foreground/70 hover:text-primary-foreground mb-3 flex items-center gap-1 active:opacity-70 transition-opacity py-1"
            >
              ← Back to videos
            </button>
            <VideoEmbed video={selectedVideo} />
            <p className="text-sm font-medium mt-3 text-primary-foreground">{selectedVideo.title}</p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {videos.map((video) => {
              const PlatformIcon = platformIcons[video.platform];
              return (
                <button
                  key={video.id}
                  onClick={() => setSelectedVideo(video)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-primary-foreground/10 active:bg-primary-foreground/20 transition-colors text-left"
                >
                  <div className="relative flex-shrink-0 h-10 w-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center">
                    <PlatformIcon className={`h-5 w-5 ${platformColors[video.platform]}`} />
                    <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-0.5 border border-primary-foreground/20">
                      <Play className="h-3 w-3 text-accent fill-accent" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-primary-foreground">{video.title}</p>
                    <span className="text-xs text-primary-foreground/60 capitalize">
                      {platformLabels[video.platform]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}