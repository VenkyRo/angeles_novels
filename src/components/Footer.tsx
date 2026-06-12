import React from 'react';
import { Library } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white text-gray-500 py-8 border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Library className="h-5 w-5 text-amber-600" />
            <span className="text-gray-950 font-bold tracking-tight text-md">
              Novel<span className="text-amber-600">Threads</span>
            </span>
            <span className="text-xs text-gray-400 border-l border-gray-200 pl-3">Telugu Storytelling Platform</span>
          </div>
          
          <p className="text-xs text-gray-400 text-center md:text-right font-medium">
            © {new Date().getFullYear()} Novel Threads. All Telugu content and translation properties remain with their respected author.
          </p>
        </div>
      </div>
    </footer>
  );
}
