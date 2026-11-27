'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';

interface TopBarProps {
  visible?: boolean;
}

export function TopBar({ visible = false }: TopBarProps) {
  const scrollToDownload = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('store-download');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.header
      initial={{ y: -64, opacity: 0 }}
      animate={{
        y: visible ? 0 : -64,
        opacity: visible ? 1 : 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 24,
      }}
      className={`fixed top-0 left-0 right-0 z-[60] w-full bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.04)] ${
        visible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Kalyani Motors Logo (Left) */}
        <Link href="/" className="flex items-center gap-2 group transition-opacity hover:opacity-90">
          <div className="relative h-8 sm:h-9 w-28 sm:w-36">
            <Image
              src="/assets/logos/kalyani-motors.png"
              alt="Kalyani Motors Logo"
              fill
              priority
              className="object-contain object-left"
              sizes="(max-width: 640px) 112px, 144px"
            />
          </div>
        </Link>

        {/* Center / Right: Get App Pill & Maruti Suzuki Logo */}
        <div className="flex items-center gap-3 sm:gap-6">
          <a
            href="#store-download"
            onClick={scrollToDownload}
            className="inline-flex items-center justify-center px-4 py-1.5 text-xs font-bold tracking-wide text-white bg-purple-700 hover:bg-purple-800 rounded-full shadow-sm shadow-purple-900/30 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            Get App
          </a>

          {/* Maruti Suzuki Logo (Right) */}
          <div className="relative h-6 sm:h-7 w-28 sm:w-44">
            <Image
              src="/assets/logos/maruti-suzuki.png"
              alt="Maruti Suzuki Logo"
              fill
              priority
              className="object-contain object-right"
              sizes="(max-width: 640px) 112px, 176px"
            />
          </div>
        </div>
      </div>
    </motion.header>
  );
}
