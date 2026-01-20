import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type FavoritesContextType = {
  favorites: string[];
  addFavorite: (churchId: string) => void;
  removeFavorite: (churchId: string) => void;
  isFavorite: (churchId: string) => boolean;
  toggleFavorite: (churchId: string) => void;
};

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const STORAGE_KEY = 'toronto-church-favorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Failed to save favorites:', error);
    }
  }, [favorites]);

  const addFavorite = (churchId: string) => {
    setFavorites((prev) => {
      if (prev.includes(churchId)) return prev;
      return [...prev, churchId];
    });
  };

  const removeFavorite = (churchId: string) => {
    setFavorites((prev) => prev.filter((id) => id !== churchId));
  };

  const isFavorite = (churchId: string) => favorites.includes(churchId);

  const toggleFavorite = (churchId: string) => {
    if (isFavorite(churchId)) {
      removeFavorite(churchId);
    } else {
      addFavorite(churchId);
    }
  };

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
