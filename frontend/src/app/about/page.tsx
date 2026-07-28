'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Code2, 
  Database, 
  Globe, 
  Cpu, 
  Terminal, 
  Settings, 
  Mail
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export default function AboutPage() {
  const { theme } = useAuthStore();

  const skills = [
    { name: 'Next.js', category: 'Frontend', level: 'Expert' },
    { name: 'NestJS', category: 'Backend', level: 'Expert' },
    { name: 'TypeScript', category: 'Language', level: 'Expert' },
    { name: 'Prisma ORM', category: 'Database', level: 'Expert' },
    { name: 'PostgreSQL', category: 'Database', level: 'Expert' },
    { name: 'Socket.IO', category: 'Realtime', level: 'Expert' },
    { name: 'Tailwind CSS', category: 'Styling', level: 'Expert' },
    { name: 'React', category: 'Frontend', level: 'Expert' },
    { name: 'Node.js', category: 'Backend', level: 'Expert' },
    { name: 'AI Integration', category: 'Innovation', level: 'Advanced' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors duration-300">
      
      {/* Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link 
            href="/" 
            className="flex items-center gap-2 text-sm font-semibold hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <span className="font-bold text-sm tracking-wide">Developer Profile</span>
        </div>
      </header>

      {/* Main Profile Card Section */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl border border-slate-200 dark:border-slate-800 p-8 md:p-12 shadow-xl glass-card relative overflow-hidden"
        >
          {/* Decorative glowing blobs */}
          <div className="absolute top-[-20%] right-[-10%] w-72 h-72 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />
          <div className="absolute bottom-[-10%] left-[-10%] w-72 h-72 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none" />

          <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
            {/* Left Side: Initial / Graphic avatar */}
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white font-extrabold text-3xl md:text-5xl shadow-lg shadow-indigo-600/25 border border-white/20 select-none flex-shrink-0">
              MS
            </div>

            {/* Right Side: Primary Info */}
            <div className="flex-1">
              <span className="px-2.5 py-1 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-850/40 text-[10px] font-bold uppercase tracking-wider">
                Full Stack Developer
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold mt-3 tracking-tight">
                MOHIT SWARNKAR
              </h1>
              <p className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold mt-1">
                Senior Full Stack Software Architect
              </p>
              
              <p className="mt-6 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                Passionate software engineer with extensive expertise in constructing high-performance, real-time SaaS applications. Specialist in crafting elegant frontends using Next.js / Tailwind CSS, and robust RESTful backends driven by NestJS and Prisma ORM.
              </p>

              {/* Connect buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                <a 
                  href="mailto:mohit@example.com" 
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" /> Email Developer
                </a>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-600" /> LinkedIn
                </a>
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5 text-indigo-550" /> GitHub Profile
                </a>
              </div>
            </div>
          </div>

          <hr className="my-10 border-slate-200/60 dark:border-slate-800/60" />

          {/* Technical Skills Section */}
          <div className="relative z-10">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-500" /> Professional Core Competencies
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {skills.map((skill, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/20 text-center flex flex-col justify-between"
                >
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    {skill.category}
                  </span>
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-200 mt-2 block">
                    {skill.name}
                  </span>
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mt-3 block">
                    {skill.level}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/50 dark:border-slate-800/50 py-8 bg-white dark:bg-slate-950">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-600 dark:text-slate-400">
            Developed by MOHIT SWARNKAR
          </p>
          <p>
            &copy; {new Date().getFullYear()} MOHIT SWARNKAR. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}
