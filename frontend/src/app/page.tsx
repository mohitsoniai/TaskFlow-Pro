'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Layers, 
  Zap, 
  Shield, 
  BarChart3, 
  Users, 
  ArrowRight, 
  Star, 
  MessageSquare,
  Moon,
  Sun,
  Code
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function LandingPage() {
  const { theme, toggleTheme, isAuthenticated, user } = useAuthStore();

  const features = [
    {
      icon: <Zap className="w-6 h-6 text-indigo-500" />,
      title: 'Realtime Collaboration',
      description: 'Get instant updates on tasks, changes, and statuses in real-time with Socket.IO.',
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-emerald-500" />,
      title: 'Visual Insights',
      description: 'Understand team performance and task cycles using charts, metrics, and progress logs.',
    },
    {
      icon: <Layers className="w-6 h-6 text-purple-500" />,
      title: 'Structured Workflows',
      description: 'Filter, sort, search, and manage tasks with bulk operations, categories, and priority metrics.',
    },
    {
      icon: <Shield className="w-6 h-6 text-rose-500" />,
      title: 'Role-Based Access',
      description: 'Protect workspace features with JWT-based authentications and Admin/User role hierarchies.',
    },
    {
      icon: <Users className="w-6 h-6 text-cyan-500" />,
      title: 'Team Assignments',
      description: 'Assign tasks to team members and track execution with audit-trail activity logs.',
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-amber-500" />,
      title: 'Task Commenting',
      description: 'Discuss details on individual task cards directly to keep discussions contextual.',
    },
  ];

  const statistics = [
    { value: '99.9%', label: 'Uptime SLA' },
    { value: '150k+', label: 'Tasks Managed' },
    { value: '15ms', label: 'Average Sync Latency' },
    { value: '25+', label: 'Active Teams' },
  ];

  const testimonials = [
    {
      quote: 'TaskFlow Pro transformed how our team manages sprint backlog. The real-time updates are incredibly smooth.',
      author: 'Sarah Jenkins',
      role: 'Lead Project Manager, TechCorp',
      rating: 5,
    },
    {
      quote: 'Clean interface, zero bloat, and role based access control makes it perfect for our organization.',
      author: 'David Chen',
      role: 'VP of Engineering, DevGroup',
      rating: 5,
    },
  ];

  const faqs = [
    {
      q: 'How does the real-time syncing work?',
      a: 'TaskFlow Pro integrates Socket.IO. When any task is created, modified, or deleted, updates are broadcasted instantly to all connected clients in milliseconds without requiring page reloads.',
    },
    {
      q: 'Are there separate role capabilities?',
      a: 'Yes. Admins have access to global dashboards, can view and edit all team tasks, change user roles, and manage users. Standard Users only manage tasks they created or are assigned to.',
    },
    {
      q: 'Does it support dark mode?',
      a: 'Absolutely. TaskFlow Pro has a custom built, system-synced light and dark theme that looks stunning across devices.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
              TF
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 dark:from-white dark:via-indigo-100 dark:to-slate-300">
              TaskFlow <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Pro</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Features</a>
            <a href="#stats" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Stats</a>
            <a href="#pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">FAQ</a>
            <Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">About</Link>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-slate-700 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {isAuthenticated ? (
              <Link 
                href="/dashboard" 
                className="px-4 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm flex items-center justify-center shadow-lg shadow-indigo-600/20 transition-all hover:translate-y-[-1px]"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className="hidden sm:inline-flex px-4 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm items-center justify-center transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  href="/register" 
                  className="px-4 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm flex items-center justify-center shadow-lg shadow-indigo-600/20 transition-all hover:translate-y-[-1px]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.08),transparent_50%)]" />
        <div className="absolute top-[20%] left-[-10%] w-[350px] h-[350px] bg-purple-500/5 blur-[80px] rounded-full" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/40 inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse" />
                Version 1.0 Production Release
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight"
            >
              Streamline Tasks in{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">
                Real-Time
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed"
            >
              The ultimate collaborative SaaS dashboard designed for modern teams. Built with clean Next.js architecture, NestJS micro-gateway, and robust role-based workflows.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-wrap items-center justify-center gap-4"
            >
              <Link 
                href="/register" 
                className="px-6 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:translate-y-[-1px]"
              >
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </Link>
              <Link 
                href="/about" 
                className="px-6 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-medium flex items-center justify-center transition-colors border border-slate-200 dark:border-slate-700"
              >
                Meet Developer
              </Link>
            </motion.div>
          </div>

          {/* Screenshots Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 sm:mt-20 max-w-5xl mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl relative bg-slate-900/5 dark:bg-slate-900/40 p-4"
          >
            <div className="w-full aspect-[16/9] rounded-xl overflow-hidden glass-card flex flex-col">
              <div className="h-10 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center px-4 gap-2 flex-shrink-0">
                <div className="w-3 h-3 rounded-full bg-rose-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <div className="mx-auto text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 px-10 py-1 rounded-md border border-slate-200/50 dark:border-slate-800">
                  taskflow-pro.com/dashboard
                </div>
              </div>
              <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-6 flex flex-col justify-center items-center text-center">
                <BarChart3 className="w-16 h-16 text-indigo-500/40 dark:text-indigo-400/40 animate-pulse" />
                <h3 className="mt-4 font-semibold text-lg">Interactive Dashboard Preview</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-1">
                  Log in to explore productivity metrics, weekly activity graphs, notifications feeds, and task matrices.
                </p>
                <Link 
                  href="/login"
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Launch Demo Application
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 sm:py-28 bg-white dark:bg-slate-900 border-y border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Everything You Need To Deliver Faster</h2>
            <p className="mt-4 text-slate-500">
              A comprehensive toolset crafted specifically for engineering sprints and task coordination.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => (
              <div 
                key={idx}
                className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 hover:border-indigo-500/30 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  {feat.icon}
                </div>
                <h3 className="mt-5 font-bold text-lg">{feat.title}</h3>
                <p className="mt-2.5 text-sm text-slate-500 leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Counter */}
      <section id="stats" className="py-16 sm:py-24 relative overflow-hidden bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {statistics.map((stat, idx) => (
              <div key={idx} className="text-center">
                <span className="text-4xl sm:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                  {stat.value}
                </span>
                <p className="mt-2.5 text-sm font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 sm:py-28 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight">Loved by Agile Teams</h2>
            <p className="mt-3 text-slate-500">Read what managers say about real-time board updates.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((test, idx) => (
              <div 
                key={idx}
                className="p-8 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 relative"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-600 dark:text-slate-350 italic">&ldquo;{test.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-250 dark:bg-slate-850 flex items-center justify-center font-bold text-sm">
                    {test.author.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{test.author}</h4>
                    <p className="text-xs text-slate-500">{test.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Sections */}
      <section id="pricing" className="py-20 sm:py-28 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200/50 dark:border-slate-850/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight">Simple Demo Pricing</h2>
            <p className="mt-3 text-slate-500">TaskFlow Pro is free during development sandbox testing.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            
            {/* Free Sandbox */}
            <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between">
              <div>
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">DEV PLAN</span>
                <h3 className="text-2xl font-bold mt-2">Sandbox Free</h3>
                <p className="text-sm text-slate-500 mt-2">Perfect for evaluating TaskFlow features.</p>
                <div className="my-6">
                  <span className="text-4xl font-black">$0</span>
                  <span className="text-slate-500"> / forever</span>
                </div>
                <ul className="space-y-3.5 text-sm">
                  {['Unlimited tasks creation', 'Full REST API CRUD endpoints', 'Standard filter & search', 'Socket.IO live updates'].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link 
                href="/register"
                className="mt-8 w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm flex items-center justify-center transition-colors"
              >
                Get Started
              </Link>
            </div>

            {/* Pro Sandbox */}
            <div className="p-8 rounded-2xl border-2 border-indigo-500/80 bg-white dark:bg-slate-900 flex flex-col justify-between relative">
              <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-full uppercase tracking-wider">
                Recommended
              </div>
              <div>
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">PRO TEAM</span>
                <h3 className="text-2xl font-bold mt-2">Enterprise Demo</h3>
                <p className="text-sm text-slate-500 mt-2">For multi-role team collaborations.</p>
                <div className="my-6">
                  <span className="text-4xl font-black">$29</span>
                  <span className="text-slate-500"> / month</span>
                </div>
                <ul className="space-y-3.5 text-sm">
                  {['All Sandbox features', 'Admin roles guards activated', 'Audit trail activity log stream', 'Bulk delete & restore functions', '24/7 dedicated support priority'].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-500 animate-pulse" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link 
                href="/register"
                className="mt-8 w-full h-11 rounded-xl border border-indigo-500 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-slate-800 font-medium text-sm flex items-center justify-center transition-colors"
              >
                Try Pro Sandbox
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 sm:py-28 bg-white dark:bg-slate-900 border-t border-slate-200/50 dark:border-slate-850/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
            <p className="mt-3 text-slate-500">Have questions about the technical stack?</p>
          </div>

          <div className="max-w-3xl mx-auto space-y-6">
            {faqs.map((faq, idx) => (
              <div 
                key={idx}
                className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20"
              >
                <h4 className="font-bold text-base text-slate-900 dark:text-slate-100">{faq.q}</h4>
                <p className="mt-2.5 text-sm text-slate-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Developer Section */}
      <section className="py-16 sm:py-24 bg-gradient-to-tr from-indigo-900 via-slate-900 to-indigo-950 text-white relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.1),transparent)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <Code className="w-12 h-12 text-indigo-400 mx-auto mb-6 animate-pulse" />
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">About The Developer</h2>
          <p className="mt-4 text-indigo-200 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            TaskFlow Pro is a state-of-the-art production demonstration application architected and hand-coded from scratch.
          </p>
          <div className="mt-8 inline-block p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-white">
              MOHIT SWARNKAR
            </h3>
            <p className="text-xs text-indigo-400 uppercase tracking-wider font-semibold mt-1">Full Stack Developer</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {['Next.js', 'NestJS', 'TypeScript', 'Prisma', 'PostgreSQL', 'Socket.IO'].map((tech) => (
                <span key={tech} className="px-2.5 py-1 rounded bg-indigo-500/20 border border-indigo-500/30 text-xs font-medium text-indigo-300">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              TF
            </div>
            <span className="font-bold tracking-tight">TaskFlow Pro</span>
          </div>

          <div className="text-center md:text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold tracking-wide">
              Developed by MOHIT SWARNKAR
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              &copy; {new Date().getFullYear()} MOHIT SWARNKAR. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
