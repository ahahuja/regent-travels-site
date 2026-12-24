import type { Photo as Data } from '@/data/v3';

// A full-screen photo; phones get the smaller file where there is one.
export const Photo = ({ photo, alt = '' }: { photo: Data; alt?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className="v3-photo" src={photo.src} srcSet={photo.small && `${photo.small} 1100w, ${photo.src} 2200w`} sizes="100vw" alt={alt} loading="lazy" decoding="async" />
);
