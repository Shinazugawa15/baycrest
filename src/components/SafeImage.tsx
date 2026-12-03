import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { getImageRequestUrl } from '../game/imageCache';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackColor?: string;
  reloadKey?: number;
  retrySeed?: number;
  isBackground?: boolean;
}

const RETRY_DELAYS_MS = [350, 900, 1800];

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackColor = '#081f2d',
  reloadKey = 0,
  retrySeed = 0,
  isBackground = false,
}) => {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const retryTimer = useRef<number | null>(null);
  const imageSrc = getImageRequestUrl(src, reloadKey, Math.max(attempt, retrySeed));
  const currentRequest = useRef(imageSrc);
  currentRequest.current = imageSrc;

  useEffect(() => {
    setAttempt(retrySeed);
    setFailed(false);
    if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
    return () => {
      if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
    };
  }, [src, reloadKey, retrySeed]);

  const handleImageError = (request: string) => {
    // Ignore late load/error events from an image that has already been replaced.
    if (request !== currentRequest.current) return;

    if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);

    if (attempt < RETRY_DELAYS_MS.length) {
      retryTimer.current = window.setTimeout(
        () => setAttempt((current) => current + 1),
        RETRY_DELAYS_MS[attempt]
      );
      return;
    }

    setFailed(true);
    // Keep recovering from temporary WebView/file-read failures.
    retryTimer.current = window.setTimeout(() => {
      setFailed(false);
      setAttempt((current) => current + 1);
    }, 8000);
  };

  if (failed) {
    return (
      <div
        data-game-background={isBackground ? 'true' : undefined}
        className={`flex flex-col items-center justify-center text-slate-300 ${className}`}
        style={{ backgroundColor: fallbackColor }}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-8 h-8 opacity-60 mb-2" />
        {fallbackLabel && (
          <span className="text-xs font-medium tracking-wide opacity-80 px-3 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      key={imageSrc}
      data-game-background={isBackground ? 'true' : undefined}
      src={imageSrc}
      alt={alt}
      loading="eager"
      fetchPriority={isBackground ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => {
        if (imageSrc !== currentRequest.current) return;
        if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
        setFailed(false);
      }}
      onError={() => handleImageError(imageSrc)}
      className={className}
    />
  );
};
