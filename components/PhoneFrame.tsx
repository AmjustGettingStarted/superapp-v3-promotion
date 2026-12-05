import React from 'react';
import Image from 'next/image';

interface PhoneFrameProps {
  className?: string;
  screenImage?: string;
  alt?: string;
  priority?: boolean;
}

export function PhoneFrame({
  className = '',
  screenImage = '/assets/screens/img3.png',
  alt = 'Kalyani Motors App Screen',
  priority = false,
}: PhoneFrameProps) {
  return (
    <div className={`relative select-none aspect-[928/2092] ${className}`}>
      <Image
        src={screenImage}
        alt={alt}
        fill
        quality={80}
        sizes="(max-width: 640px) 58vw, (max-width: 1024px) 240px, 280px"
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        className="object-contain"
      />
    </div>
  );
}
