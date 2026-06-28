import { useRef, useEffect } from 'react';

interface FadingVideoProps {
  src: string | string[];
  className?: string;
  style?: React.CSSProperties;
}

export function FadingVideo({ src, className, style }: FadingVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const srcIndex = useRef(0);
  const sources = Array.isArray(src) ? src : [src];
  const isTransitioning = useRef(false);
  const animationRef = useRef<number>();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Start with opacity 0
    video.style.opacity = '0';
    video.src = sources[srcIndex.current];
    video.load();

    const fade = (startOpacity: number, endOpacity: number, duration: number) => {
      const startTime = performance.now();
      return new Promise<void>((resolve) => {
        const step = (currentTime: number) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const currentOpacity = startOpacity + (endOpacity - startOpacity) * progress;
          if (video) video.style.opacity = currentOpacity.toString();

          if (progress < 1) {
            animationRef.current = requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        animationRef.current = requestAnimationFrame(step);
      });
    };

    const handleLoadedData = () => {
      video.play().catch(() => {}); // Autoplay might be blocked
      fade(0, 1, 500).then(() => {
        isTransitioning.current = false;
      });
    };

    const handleTimeUpdate = () => {
      if (!video.duration || isTransitioning.current) return;
      const remainingTime = video.duration - video.currentTime;
      if (remainingTime <= 0.55) {
        isTransitioning.current = true;
        fade(1, 0, 550);
      }
    };

    const handleEnded = () => {
      if (sources.length === 1) {
        video.currentTime = 0;
        video.play().catch(() => {});
        fade(0, 1, 500).then(() => {
          isTransitioning.current = false;
        });
      } else {
        srcIndex.current = (srcIndex.current + 1) % sources.length;
        video.src = sources[srcIndex.current];
        video.load(); // This will trigger loadeddata
      }
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      className={className}
      style={style}
      autoPlay
      muted
      playsInline
      preload="auto"
    />
  );
}
