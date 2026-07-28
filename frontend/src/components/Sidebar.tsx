'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  CheckSquare, 
  User, 
  Settings, 
  Info, 
  LogOut,
  ChevronRight,
  Code
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuthStore();
  const { addToast } = useToastStore();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Tasks Board', path: '/tasks', icon: <CheckSquare className="w-5 h-5" /> },
    { name: 'Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
    { name: 'Settings', path: '/settings', icon: <Settings className="w-5 h-5" /> },
    { name: 'About Dev', path: '/about', icon: <Info className="w-5 h-5" /> },
  ];

  const handleLogout = () => {
    logout();
    addToast('Signed Out', 'You have been successfully signed out', 'info');
    router.push('/login');
  };

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between flex-shrink-0 h-screen sticky top-0">
      
      {/* Brand Header */}
      <div>
        <div className="h-16 flex items-center px-6 border-b border-slate-250/60 dark:border-slate-800/60 gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            TF
          </div>
          <span className="font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            TaskFlow <span className="text-indigo-600 dark:text-indigo-400 font-medium">Pro</span>
          </span>
        </div>

        {/* Menu Navigation */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.path || pathname?.startsWith(`${item.path}/`);
            return (
              <Link 
                key={item.path}
                href={item.path}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {item.icon}
                  <span>{item.name}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-slate-200/60 dark:border-slate-850/60 space-y-4">
        
        {/* Developed by credits */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/50 dark:border-slate-800/40 flex items-center gap-2">
          <Code className="w-4 h-4 text-indigo-550 dark:text-indigo-400 flex-shrink-0" />
          <div className="min-w-0">
            <span className="text-[9px] text-slate-450 uppercase tracking-widest font-semibold block">Developed by</span>
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 block truncate">MOHIT SWARNKAR</span>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950/80 flex items-center justify-center font-bold text-sm text-indigo-600 dark:text-indigo-400">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</h4>
              <p className="text-[10px] text-slate-400 truncate uppercase tracking-wider">{user.role}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>

    </aside>
  );
};
