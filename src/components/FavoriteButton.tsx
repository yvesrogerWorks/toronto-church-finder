import { Heart } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type FavoriteButtonProps = {
  churchId: string;
  className?: string;
  size?: 'sm' | 'default';
};

export default function FavoriteButton({ churchId, className, size = 'default' }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(churchId);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(churchId);
  };

  return (
    <Button
      variant="ghost"
      size={size === 'sm' ? 'sm' : 'default'}
      onClick={handleClick}
      className={cn(
        'transition-all duration-200 active:scale-90 min-h-[44px] min-w-[44px]',
        favorited && 'text-destructive hover:text-destructive',
        className
      )}
      aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={favorited}
    >
      <Heart
        className={cn(
          'h-5 w-5 transition-all duration-200',
          size === 'sm' && 'h-4 w-4',
          favorited && 'fill-current animate-scale-in'
        )}
      />
    </Button>
  );
}
