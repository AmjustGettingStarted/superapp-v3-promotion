import React from 'react';
import Image from 'next/image';

interface PhoneFrameProps {
  className?: string;
  screenImage?: string;
  alt?: string;
  priority?: boolean;
  isCenter?: boolean;
}

export function PhoneFrame({
  className = '',
  screenImage = '/assets/screens/home.png',
  alt = 'Kalyani Motors App Screen',
  priority = false,
  isCenter = true,
}: PhoneFrameProps) {
  return (
    <div
      className={`relative select-none aspect-[488/1024] ${
        isCenter ? 'drop-shadow-[0_14px_28px_rgba(15,23,42,0.2)]' : ''
      } ${className}`}
    >
      <Image
        src={screenImage}
        alt={alt}
        fill
        quality={80}
        sizes="(max-width: 640px) 58vw, (max-width: 1024px) 280px, 320px"
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        className="object-contain"
      />
    </div>
  );
}
