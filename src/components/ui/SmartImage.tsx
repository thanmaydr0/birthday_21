import { type CSSProperties, useCallback, useState } from 'react';
import { type FocalPoint } from '@/content/photo-overrides';
import { type GeneratedPhoto } from '@/content/photos.generated';
import { type CuratedPhoto } from '@/content/photos.types';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';
import { Sparkle } from './Sparkle';

export interface SmartImageProps {
  photo: CuratedPhoto | GeneratedPhoto;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  aspectRatio?: number | 'auto';
  focalPoint?: FocalPoint;
  objectFit?: 'cover' | 'contain';
  className?: string;
  imgClassName?: string;
}

function isCuratedPhoto(photo: CuratedPhoto | GeneratedPhoto): photo is CuratedPhoto {
  return 'caption' in photo && 'focalPoint' in photo;
}

/**
 * Responsive WebP image with LQIP blur-up, reserved aspect ratio, focal-point crop, and error fallback.
 */
export function SmartImage({
  photo,
  alt,
  sizes = '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 32vw',
  priority = false,
  aspectRatio,
  focalPoint,
  objectFit = 'cover',
  className,
  imgClassName,
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const reducedMotion = useReducedMotion();

  const resolvedAlt =
    alt ?? (isCuratedPhoto(photo) ? photo.caption : photo.sourceName);
  const resolvedFocal =
    focalPoint ?? (isCuratedPhoto(photo) ? photo.focalPoint : { x: 50, y: 40 });
  const resolvedAspect =
    aspectRatio === 'auto'
      ? undefined
      : (aspectRatio ?? photo.aspectRatio);

  const srcSet = photo.variants.map((v) => `${v.src} ${v.width}w`).join(', ');
  const fallbackVariant =
    photo.variants.find((v) => v.width >= 960) ??
    photo.variants[photo.variants.length - 1];
  const fallbackSrc = fallbackVariant?.src ?? '';

  const handleLoad = useCallback(() => {
    setLoaded(true);
  }, []);

  const handleError = useCallback(() => {
    setErrored(true);
    setLoaded(true);
  }, []);

  const containerStyle: CSSProperties = {
    aspectRatio: resolvedAspect ? String(resolvedAspect) : undefined,
    backgroundColor: photo.dominantColor,
  };

  return (
    <div
      style={containerStyle}
      className={cn(
        'relative overflow-hidden bg-deep-plum/70 select-none',
        className,
      )}
    >
      {/* Tiny base64 LQIP blur layer */}
      {!errored && photo.lqip ? (
        <img
          src={photo.lqip}
          alt=""
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-lg',
            reducedMotion ? '' : 'transition-opacity duration-500 ease-luxe',
            loaded ? 'opacity-0' : 'opacity-100',
          )}
          style={{ objectPosition: `${resolvedFocal.x}% ${resolvedFocal.y}%` }}
        />
      ) : null}

      {/* Main responsive image */}
      {!errored && fallbackSrc ? (
        <img
          src={fallbackSrc}
          srcSet={srcSet || undefined}
          sizes={srcSet ? sizes : undefined}
          alt={resolvedAlt}
          width={photo.width}
          height={photo.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={handleLoad}
          onError={handleError}
          style={{ objectPosition: `${resolvedFocal.x}% ${resolvedFocal.y}%` }}
          className={cn(
            'relative z-10 h-full w-full',
            objectFit === 'cover' ? 'object-cover' : 'object-contain',
            reducedMotion ? '' : 'transition-opacity duration-700 ease-luxe',
            loaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      ) : (
        /* Graceful fallback using the photo's 4-color palette */
        <div
          role="img"
          aria-label={resolvedAlt}
          style={{
            background: `linear-gradient(145deg, ${photo.palette[0]} 0%, ${photo.palette[1]} 45%, ${photo.palette[2]} 100%)`,
          }}
          className="relative z-10 flex h-full w-full items-center justify-center p-4"
        >
          <Sparkle size="md" tone="champagne" />
        </div>
      )}
    </div>
  );
}
