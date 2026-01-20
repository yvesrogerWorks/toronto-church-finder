import { Play, Youtube, Instagram } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VideoLink } from '@/types/church';

// Custom TikTok icon
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
  </svg>
);

type VideoBadgeProps = {
  videos?: VideoLink[];
  className?: string;
  size?: 'sm' | 'md';
};

const platformIcons = {
  youtube: Youtube,
  'youtube-short': Youtube,
  instagram: Instagram,
  tiktok: TikTokIcon,
};

const platformColors = {
  youtube: 'bg-red-500',
  'youtube-short': 'bg-red-500',
  instagram: 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600',
  tiktok: 'bg-black dark:bg-white dark:text-black',
};

export default function VideoBadge({ videos, className, size = 'md' }: VideoBadgeProps) {
  if (!videos || videos.length === 0) return null;

  // Get unique platforms
  const platforms = [...new Set(videos.map(v => v.platform))];
  const videoCount = videos.length;

  const isSmall = size === 'sm';

  return (
    <div 
      className={cn(
        "flex items-center gap-1 rounded-full bg-foreground/10 backdrop-blur-sm",
        isSmall ? "px-1.5 py-0.5" : "px-2 py-1 gap-1.5",
        className
      )}
      aria-label={`${videoCount} video${videoCount > 1 ? 's' : ''} available`}
    >
      <Play 
        className={cn(
          "text-foreground fill-foreground",
          isSmall ? "h-2.5 w-2.5" : "h-3 w-3"
        )} 
        aria-hidden="true" 
      />
      <span className={cn("font-medium text-foreground", isSmall ? "text-[10px]" : "text-xs")}>
        {videoCount}
      </span>
      <div className="flex -space-x-0.5">
        {platforms.slice(0, 3).map((platform) => {
          const Icon = platformIcons[platform];
          return (
            <div
              key={platform}
              className={cn(
                "rounded-full flex items-center justify-center",
                isSmall ? "h-3 w-3" : "h-4 w-4",
                platformColors[platform]
              )}
            >
              <Icon className={cn("text-white", isSmall ? "h-2 w-2" : "h-2.5 w-2.5")} />
            </div>
          );
        })}
      </div>
    </div>
  );
}