import { useState } from 'react';
import { imageLibrary } from '../../data/imageLibrary';

export default function OptimizedImage({ src, alt, className = '', fallback = imageLibrary.hero[0], loading = 'lazy', width, height, objectFit = 'cover' }) {
  const [loaded, setLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src || fallback);
  const handleError = () => {
    if (import.meta.env.DEV) console.warn(`CrustCraft image fallback used for: ${alt || 'decorative asset'}`);
    if (currentSrc !== fallback) setCurrentSrc(fallback);
  };
  return <span className={`image-shell ${loaded ? 'is-loaded' : ''} ${className}`} style={{ width, height }}>
    <span className="image-skeleton" />
    <img src={currentSrc} alt={alt} loading={loading} width={width} height={height} style={{ objectFit }} onLoad={() => setLoaded(true)} onError={handleError} />
  </span>;
}
