import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';

export default function Page404() {
  return (
    <div className="flex-1 bg-slate-950 text-slate-100 flex items-center justify-center py-24 px-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-10 text-center shadow-2xl">
        <HelpCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h1 className="text-3xl font-black text-white mb-2">404 - Not Found</h1>
        <p className="text-slate-400 text-xs sm:text-sm mb-8 leading-relaxed max-w-xs mx-auto">
          The story page, novel series slug, or administrative route you tried to access does not exist on this platform.
        </p>
        <Link
          to="/"
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-3 rounded-lg text-xs leading-none transition-all block"
        >
          Return to Home Page
        </Link>
      </div>
    </div>
  );
}
