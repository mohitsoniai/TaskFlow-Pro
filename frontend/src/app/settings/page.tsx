'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Settings, Eye, Bell, Shield, Keyboard, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Sidebar } from '../../components/Sidebar';
import { Header } from '../../components/Header';

export default function SettingsPage() {
  const router = useRouter();
  const { isAuthenticated, user, theme, toggleTheme } = useAuthStore();
  const { addToast } = useToastStore();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-955">
        <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
      </div>
    );
  }

  const handleSavePreferences = () => {
    addToast('Success', 'Preferences saved successfully', 'success');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-955 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        <Header />

        {/* Settings Panel */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 flex flex-col justify-between">
          
          <div className="max-w-xl w-full mx-auto space-y-6 pt-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">App Settings</h1>
              <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Configure workspace console parameters</p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 bg-white dark:bg-slate-900 shadow-sm space-y-6"
            >
              {/* Theme Settings */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Eye className="w-4.5 h-4.5 text-indigo-500" /> Interface Theme
                </h3>
                <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 flex items-center justify-between gap-4 text-xs font-semibold">
                  <div>
                    <span className="font-bold block">Console Appearance</span>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">Toggle between light and dark backgrounds</span>
                  </div>
                  <button
                    onClick={toggleTheme}
                    className="h-10 px-4 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 text-indigo-650 dark:text-indigo-400 font-bold rounded-xl transition-colors"
                  >
                    Set {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                  </button>
                </div>
              </div>

              {/* Notification Toggles */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Bell className="w-4.5 h-4.5 text-indigo-550" /> Alerts Preferences
                </h3>
                
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-955/20 text-xs font-bold cursor-pointer">
                    <div>
                      <span>Real-time Panel Notifications</span>
                      <span className="text-[10px] text-slate-400 font-semibold block mt-0.5 font-normal">Show badge counts for incoming task comments</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={pushNotifs} 
                      onChange={(e) => setPushNotifs(e.target.checked)}
                      className="rounded text-indigo-600 w-4 h-4 cursor-pointer focus:ring-indigo-550" 
                    />
                  </label>

                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-955/20 text-xs font-bold cursor-pointer">
                    <div>
                      <span>System Email Alerts</span>
                      <span className="text-[10px] text-slate-400 font-semibold block mt-0.5 font-normal">Get email logs when tasks status is completed</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={emailAlerts} 
                      onChange={(e) => setEmailAlerts(e.target.checked)}
                      className="rounded text-indigo-600 w-4 h-4 cursor-pointer focus:ring-indigo-550" 
                    />
                  </label>
                </div>
              </div>

              {/* Action */}
              <button
                onClick={handleSavePreferences}
                className="w-full h-11 bg-indigo-650 hover:bg-indigo-705 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/25 transition-all active:translate-y-0"
              >
                Save Preferences
              </button>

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
