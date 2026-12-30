import { useState } from 'react';
import { Plane } from 'lucide-react';
import type { SilhouetteType } from '../types/museum';
import { AircraftSilhouette } from './AircraftSilhouette';

interface MuseumPhotoProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackSilhouette?: SilhouetteType;
  fallbackLabel?: string;
}

export function MuseumPhoto({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackSilhouette,
  fallbackLabel,
}: MuseumPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    if (fallbackSilhouette) {
      return (
        <div className="w-full h-full blueprint-grid flex items-center justify-center p-5">
          <AircraftSilhouette type={fallbackSilhouette} view="side" className="w-full h-24" />
        </div>
      );
    }
    return (
      <div className="w-full h-full blueprint-grid flex flex-col items-center justify-center gap-2 p-4 text-slate-400">
        <Plane className="w-7 h-7 opacity-50" />
        {fallbackLabel && <span className="text-[11px] font-mono-tech text-center line-clamp-1">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
