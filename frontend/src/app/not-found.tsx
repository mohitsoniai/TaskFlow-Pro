'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors duration-300">
      
      {/* Header */}
      <header className="px-6 py-4 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm">
        <Link href="/" className="flex items-center gap-2 font-bold text-base">
          <div className="w-7.5 h-7.5 rounded bg-indigo-650 flex items-center justify-center text-white text-xs">TF</div>
          <span>TaskFlow Pro</span>
        </Link>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="max-w-md w-full p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl glass-card relative overflow-hidden"
        >
          {/* Decorative glowing background */}
          <div className="absolute top-[-10%] right-[-10%] w-48 h-48 bg-indigo-500/10 blur-[60px] rounded-full pointer-events-none" />

          <HelpCircle className="w-16 h-16 text-indigo-550 mx-auto animate-bounce" />
          <h2 className="text-5xl font-black mt-6 tracking-tight text-slate-900 dark:text-white">404</h2>
          <h3 className="text-lg font-extrabold mt-3">Page Not Found</h3>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            The board route or workspace console component you are searching for does not exist or has been shifted.
          </p>

          <Link
            href="/"
            className="mt-8 w-full h-11 bg-indigo-650 hover:bg-indigo-705 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-600/20"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back Home
          </Link>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-205 dark:border-slate-800/80 py-6 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
          <p className="font-semibold">Developed by MOHIT SWARNKAR</p>
          <p>&copy; {new Date().getFullYear()} MOHIT SWARNKAR. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
