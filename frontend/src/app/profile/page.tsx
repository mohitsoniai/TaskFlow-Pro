'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Mail, Award, Calendar, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Sidebar } from '../../components/Sidebar';
import { Header } from '../../components/Header';

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-955 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        <Header />

        {/* Profile Card Main Panel */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 flex flex-col justify-between">
          
          <div className="max-w-xl w-full mx-auto space-y-6 pt-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">User Account</h1>
              <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Profile and workspace access parameters</p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 bg-white dark:bg-slate-900 shadow-sm relative overflow-hidden"
            >
              {/* Decorative blobs */}
              <div className="absolute top-[-10%] right-[-10%] w-48 h-48 bg-indigo-500/5 blur-[50px] rounded-full pointer-events-none" />

              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-md border border-white/10 select-none">
                  {user.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight">{user.name}</h3>
                  <span className="text-indigo-650 dark:text-indigo-400 text-xs font-bold block mt-1 uppercase tracking-wider">
                    {user.role} ACCESS MEMBER
                  </span>
                </div>
              </div>

              <hr className="my-6 border-slate-100 dark:border-slate-850" />

              <div className="space-y-4 text-xs font-semibold text-slate-500">
                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20">
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span>Email Address</span>
                  </div>
                  <span className="text-slate-800 dark:text-slate-200">{user.email}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-slate-400" />
                    <span>User ID</span>
                  </div>
                  <span className="text-slate-800 dark:text-slate-200 font-mono text-[10px]">{user.id}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>Client Domain</span>
                  </div>
                  <span className="text-slate-800 dark:text-slate-200">TaskFlow SaaS Node</span>
                </div>
              </div>

            </motion.div>
          </div>

          {/* Developer credit footer */}
          <footer className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span className="font-bold text-slate-655 dark:text-slate-400 uppercase tracking-wider">
              Developed by MOHIT SWARNKAR
            </span>
            <span className="text-[10px]">
              &copy; {new Date().getFullYear()} MOHIT SWARNKAR. All rights reserved.
            </span>
          </footer>

        </main>
      </div>

    </div>
  );
}
