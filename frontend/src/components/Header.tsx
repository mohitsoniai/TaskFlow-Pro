'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bell, Sun, Moon, Check, CheckCheck, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { useSocket } from '../hooks/useSocket';
import { api } from '../lib/axios';

interface NotificationItem {
  id: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export const Header: React.FC = () => {
  const { user, theme, toggleTheme } = useAuthStore();
  const { addToast } = useToastStore();
  
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Fetch notifications list
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await api.get('/notifications');
      const data = response.data.data || [];
      setNotifications(data);
      setUnreadCount(data.filter((n: any) => !n.isRead).length);
    } catch (err) {
      console.error('Error fetching notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  // Connect to Socket.IO and listen for new notifications
  useSocket((newNotif: any) => {
    // Add to list and play toast
    setNotifications((prev) => [newNotif, ...prev]);
    setUnreadCount((c) => c + 1);
    addToast('New Alert', newNotif.content, 'info');
  });

  // Close notifications panel on clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      addToast('Success', 'All notifications marked as read', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 flex items-center justify-between sticky top-0 z-30">
      
      {/* Title */}
      <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 hidden sm:block">
        Workspace Console
      </h2>
      <div className="sm:hidden flex items-center gap-1.5 font-bold">
        <div className="w-6 h-6 rounded bg-indigo-650 flex items-center justify-center text-white text-[10px]">TF</div>
        <span className="text-xs">TaskFlow Pro</span>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-4 relative">
        
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Panel Trigger */}
        <div className="relative" ref={panelRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications) fetchNotifications();
            }}
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] text-white flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 overflow-hidden text-sm z-50">
              <div className="p-4 border-b border-slate-250/60 dark:border-slate-800/60 flex items-center justify-between">
                <span className="font-bold text-slate-800 dark:text-slate-100">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-semibold text-indigo-650 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850">
                {loading && notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-550" />
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    No notifications available
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      className={`p-3.5 transition-colors flex items-start justify-between gap-3 ${
                        !notif.isRead 
                          ? 'bg-indigo-50/30 dark:bg-indigo-950/10' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-850/50'
                      }`}
                    >
                      <div className="flex-1">
                        <p className={`text-xs ${!notif.isRead ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-650 dark:text-slate-400'}`}>
                          {notif.content}
                        </p>
                        <span className="text-[9px] text-slate-400 block mt-1">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {!notif.isRead && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="text-[10px] text-indigo-600 hover:bg-indigo-50 p-1 rounded border border-indigo-200 dark:border-indigo-800 dark:hover:bg-slate-800 transition-colors"
                          title="Mark read"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User shortcut card */}
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{user.name}</span>
          </div>
        )}

      </div>
    </header>
  );
};
