import { Heart } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { sampleChurches } from '@/data/sampleChurches';
import ChurchCard from './ChurchCard';
import type { Church } from '@/types/church';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type FavoritesSectionProps = {
  onChurchClick?: (church: Church) => void;
};

export default function FavoritesSection({ onChurchClick }: FavoritesSectionProps) {
  const { favorites } = useFavorites();
  
  const favoriteChurches = sampleChurches.filter((church) => 
    favorites.includes(church.id)
  );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="relative gap-2">
          <Heart className="h-4 w-4" />
          <span className="hidden sm:inline">Favorites</span>
          {favorites.length > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {favorites.length}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-destructive fill-destructive" />
            Your Favorite Churches
          </SheetTitle>
          <SheetDescription>
            {favorites.length === 0
              ? 'You haven\'t saved any favorites yet. Click the heart icon on any church to save it here.'
              : `You have ${favorites.length} saved ${favorites.length === 1 ? 'church' : 'churches'}`
            }
          </SheetDescription>
        </SheetHeader>
        
        <div className="mt-6 space-y-4">
          {favoriteChurches.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No favorites yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Start exploring and save churches you love!
              </p>
            </div>
          ) : (
            favoriteChurches.map((church) => (
              <ChurchCard
                key={church.id}
                church={church}
                onClick={() => onChurchClick?.(church)}
              />
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
