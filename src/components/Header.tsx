'use client';

import React from 'react';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="w-full py-4 bg-navy text-white">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <Link href="/home" className="font-display font-bold">Mukono Hostel Grid</Link>
        <nav>
          <Link href="/home" className="ml-4 text-sm">Browse</Link>
        </nav>
      </div>
    </header>
  );
}