'use client';

import React from 'react';
import Image from 'next/image';

interface PhoneFrameProps {
  className?: string;
  screenImage?: string;
  isHome?: boolean;
  alt?: string;
  priority?: boolean;
}

export function PhoneFrame({
  className = '',
  screenImage = '/assets/screens/home.png',
  isHome: _isHome = false,
  alt = 'Kalyani Motors App Screen',
  priority = false,
}: PhoneFrameProps) {
  return (
    <div
      className={`relative select-none aspect-[488/1024] drop-shadow-[0_16px_36px_rgba(0,0,0,0.35)] ${className}`}
    >
      <Image
        src={screenImage}
        alt={alt}
        fill
        sizes="(max-width: 640px) 70vw, (max-width: 1024px) 300px, 380px"
        priority={priority}
        className="object-contain"
      />
    </div>
  );
}
