import { Church } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  return (
    <header className="gradient-hero text-primary-foreground py-12 md:py-16 lg:py-24 relative">
      <div className="absolute top-3 right-3 md:top-4 md:right-4">
        <ThemeToggle />
      </div>
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-3 mb-4 md:mb-6">
            <div className="p-2.5 md:p-3 bg-accent/20 rounded-xl">
              <Church className="h-6 w-6 md:h-8 md:w-8 text-accent" />
            </div>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-3 md:mb-4 animate-fade-in leading-tight">
            Toronto Church
            <span className="text-accent block mt-1 md:mt-2">Directory</span>
          </h1>
          <p className="text-base md:text-lg lg:text-xl text-primary-foreground/80 max-w-2xl mx-auto animate-slide-up px-2">
            Find your spiritual home in Toronto. Discover churches, service times, 
            and communities near you.
          </p>
        </div>
      </div>
    </header>
  );
}
