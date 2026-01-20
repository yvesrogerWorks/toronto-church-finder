import { Youtube } from 'lucide-react';

type VideoSectionProps = {
  playlistId?: string;
  churchName: string;
};

export default function VideoSection({ playlistId, churchName }: VideoSectionProps) {
  // If no playlist ID, show placeholder
  if (!playlistId) {
    return (
      <div className="bg-muted rounded-xl p-8 text-center">
        <Youtube className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">
          No videos available for {churchName}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h3 className="font-display text-xl font-semibold mb-4">Latest from {churchName}</h3>
      <div className="aspect-video rounded-xl overflow-hidden shadow-lg">
        <iframe
          className="w-full h-full"
          src={`https://www.youtube.com/embed/videoseries?list=${playlistId}`}
          title={`${churchName} Videos`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
