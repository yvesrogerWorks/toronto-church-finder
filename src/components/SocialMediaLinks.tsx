import { Facebook, Instagram, Youtube } from 'lucide-react';
import type { SocialLinks } from '@/types/church';

// Custom icons for platforms not in lucide
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
  </svg>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

type SocialMediaLinksProps = {
  links: SocialLinks;
  size?: 'sm' | 'md' | 'lg';
};

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

const buttonSizeClasses = {
  sm: 'p-1.5',
  md: 'p-2',
  lg: 'p-2.5',
};

export default function SocialMediaLinks({ links, size = 'md' }: SocialMediaLinksProps) {
  const iconClass = sizeClasses[size];
  const buttonClass = buttonSizeClasses[size];

  const socialPlatforms = [
    { key: 'facebook', url: links.facebook, Icon: Facebook, label: 'Facebook' },
    { key: 'instagram', url: links.instagram, Icon: Instagram, label: 'Instagram' },
    { key: 'youtube', url: links.youtube, Icon: Youtube, label: 'YouTube' },
    { key: 'tiktok', url: links.tiktok, Icon: TikTokIcon, label: 'TikTok' },
    { key: 'x', url: links.x, Icon: XIcon, label: 'X (Twitter)' },
  ];

  const activePlatforms = socialPlatforms.filter((p) => p.url);

  if (activePlatforms.length === 0) return null;

  return (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      {activePlatforms.map(({ key, url, Icon, label }) => (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${buttonClass} rounded-full text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors`}
          aria-label={label}
        >
          <Icon className={iconClass} />
        </a>
      ))}
    </div>
  );
}
