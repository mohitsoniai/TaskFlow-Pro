'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Mail, Phone, Lock, Eye, EyeOff, Loader2, Upload, 
  Settings, Bell, ShieldCheck, Camera, Globe
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Sidebar } from '../../components/Sidebar';
import { Header } from '../../components/Header';
import { api } from '../../lib/axios';

// Validation schemas
const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
});

const passwordSchema = z.object({
  oldPassword: z.string().min(1, 'Old password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const router = useRouter();
  const { isAuthenticated, user, theme, toggleTheme, updateUser } = useAuthStore();
  const { addToast } = useToastStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Avatar upload local states
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Notification preferences local states
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);

  // Initialize profile form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  // Initialize password form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user) {
      setProfileValue('name', user.name);
      setProfileValue('phone', user.phone || '');
      if (user.avatar) {
        setAvatarPreview(user.avatar.includes('http') ? user.avatar : `http://localhost:5000${user.avatar}`);
      }
    }
  }, [isAuthenticated, user, router, setProfileValue]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
      </div>
    );
  }

  // Handle avatar file selection
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Submit Profile Form
  const onProfileSubmit = async (data: ProfileFormValues) => {
    setProfileLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      if (data.phone) formData.append('phone', data.phone);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const response = await api.patch('/users/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const updatedUser = response.data.data;
      updateUser(updatedUser);
      addToast('Profile Updated', 'Your profile details have been successfully changed', 'success');
    } catch (err: any) {
      console.error(err);
      addToast('Update Failed', err.response?.data?.message || 'Failed to update profile info', 'error');
    } finally {
      setProfileLoading(false);
    }
  };

  // Submit Password Form
  const onPasswordSubmit = async (data: PasswordFormValues) => {
    setPasswordLoading(true);
    try {
      await api.post('/auth/change-password', {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });
      addToast('Password Changed', 'Your security password has been updated', 'success');
      resetPasswordForm();
    } catch (err: any) {
      console.error(err);
      addToast('Change Failed', err.response?.data?.message || 'Old password might be incorrect', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSavePreferences = () => {
    addToast('Preferences Saved', 'Alerts and notifications preferences updated', 'success');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        <Header />

        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div className="max-w-3xl mx-auto space-y-6 pt-2">
            
            {/* Header Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Account Settings</h1>
              <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Configure profile details, change security levels and preferences</p>
            </div>

            {/* Tab Links Switcher */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 text-xs font-bold text-slate-400 dark:text-slate-500">
              <button
                onClick={() => setActiveTab('profile')}
                className={`pb-3.5 border-b-2 transition-all flex items-center gap-2 ${
                  activeTab === 'profile' 
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400' 
                    : 'border-transparent hover:text-slate-700 dark:hover:text-slate-350'
                }`}
              >
                <User className="w-4 h-4" /> Profile Info
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`pb-3.5 border-b-2 transition-all flex items-center gap-2 ${
                  activeTab === 'security' 
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400' 
                    : 'border-transparent hover:text-slate-700 dark:hover:text-slate-350'
                }`}
              >
                <Lock className="w-4 h-4" /> Password & Security
              </button>
              <button
                onClick={() => setActiveTab('notifications')}
                className={`pb-3.5 border-b-2 transition-all flex items-center gap-2 ${
                  activeTab === 'notifications' 
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400' 
                    : 'border-transparent hover:text-slate-700 dark:hover:text-slate-350'
                }`}
              >
                <Bell className="w-4 h-4" /> Alerts & Prefs
              </button>
            </div>

            {/* Content Tabs */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
              <AnimatePresence mode="wait">
                
                {/* 1. PROFILE INFO TAB */}
                {activeTab === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-850">
                      
                      {/* Avatar preview */}
                      <div className="relative group cursor-pointer" onClick={triggerFileInput}>
                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 overflow-hidden flex items-center justify-center text-white font-extrabold text-3xl shadow-md border-2 border-slate-200/50 dark:border-slate-800/80">
                          {avatarPreview ? (
                            <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            user.name.substring(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="absolute inset-0 bg-slate-950/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Camera className="w-6 h-6 text-white" />
                        </div>
                      </div>

                      <div className="text-center sm:text-left space-y-1">
                        <h3 className="font-extrabold text-lg">Profile Avatar</h3>
                        <p className="text-xs text-slate-400">Click avatar block to change your picture. Max size: 2MB.</p>
                        <button
                          type="button"
                          onClick={triggerFileInput}
                          className="mt-2 text-xs font-bold text-indigo-650 dark:text-indigo-400 hover:underline flex items-center gap-1.5 justify-center sm:justify-start"
                        >
                          <Upload className="w-3.5 h-3.5" /> Upload File
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleAvatarChange}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                    </div>

                    <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-5">
                      {/* Name input */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <User className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            {...registerProfile('name')}
                            className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all font-semibold"
                            placeholder="John Doe"
                          />
                        </div>
                        {profileErrors.name && (
                          <p className="text-xs text-rose-500 font-medium pl-1">{profileErrors.name.message}</p>
                        )}
                      </div>

                      {/* Email input (Disabled) */}
                      <div className="space-y-1.5 opacity-60">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address (Cannot Edit)</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <Mail className="w-4 h-4" />
                          </span>
                          <input
                            type="email"
                            value={user.email}
                            disabled
                            className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-sm cursor-not-allowed font-semibold"
                          />
                        </div>
                      </div>

                      {/* Phone input */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <Phone className="w-4 h-4" />
                          </span>
                          <input
                            type="text"
                            {...registerProfile('phone')}
                            className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all font-semibold"
                            placeholder="+1 (555) 555-5555"
                          />
                        </div>
                        {profileErrors.phone && (
                          <p className="text-xs text-rose-500 font-medium pl-1">{profileErrors.phone.message}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={profileLoading}
                        className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:translate-y-[-1px] disabled:opacity-50"
                      >
                        {profileLoading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : 'Save Profile Changes'}
                      </button>
                    </form>
                  </motion.div>
                )}

                {/* 2. SECURITY TAB */}
                {activeTab === 'security' && (
                  <motion.div
                    key="security"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-extrabold text-base flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-emerald-500" /> Account Password
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Change password credentials. Must be at least 6 characters long.</p>
                    </div>

                    <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-5">
                      {/* Old password */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Old Password</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input
                            type={showOldPassword ? 'text' : 'password'}
                            {...registerPassword('oldPassword')}
                            className="w-full h-11 pl-11 pr-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowOldPassword(!showOldPassword)}
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-450 hover:text-slate-600"
                          >
                            {showOldPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {passwordErrors.oldPassword && (
                          <p className="text-xs text-rose-500 font-medium pl-1">{passwordErrors.oldPassword.message}</p>
                        )}
                      </div>

                      {/* New password */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">New Password</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            {...registerPassword('newPassword')}
                            className="w-full h-11 pl-11 pr-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-450 hover:text-slate-600"
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {passwordErrors.newPassword && (
                          <p className="text-xs text-rose-500 font-medium pl-1">{passwordErrors.newPassword.message}</p>
                        )}
                      </div>

                      {/* Confirm password */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            {...registerPassword('confirmPassword')}
                            className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
                            placeholder="••••••••"
                          />
                        </div>
                        {passwordErrors.confirmPassword && (
                          <p className="text-xs text-rose-500 font-medium pl-1">{passwordErrors.confirmPassword.message}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={passwordLoading}
                        className="w-full h-12 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:translate-y-[-1px] disabled:opacity-50"
                      >
                        {passwordLoading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : 'Update Account Password'}
                      </button>
                    </form>
                  </motion.div>
                )}

                {/* 3. ALERTS & PREFS TAB */}
                {activeTab === 'notifications' && (
                  <motion.div
                    key="notifications"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Appearance */}
                    <div className="space-y-3">
                      <h3 className="font-extrabold text-sm flex items-center gap-2">
                        <Globe className="w-4.5 h-4.5 text-indigo-500" /> Interface Theme
                      </h3>
                      <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 flex items-center justify-between gap-4 text-xs font-semibold">
                        <div>
                          <span className="font-bold block">Console Appearance</span>
                          <span className="text-[10px] text-slate-400 font-semibold block mt-0.5 font-normal">Toggle between light and dark backgrounds</span>
                        </div>
                        <button
                          onClick={toggleTheme}
                          className="h-10 px-4 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 text-indigo-650 dark:text-indigo-400 font-bold rounded-xl transition-all"
                        >
                          Set {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                        </button>
                      </div>
                    </div>

                    {/* Alerts Toggles */}
                    <div className="space-y-3">
                      <h3 className="font-bold text-sm flex items-center gap-2">
                        <Bell className="w-4.5 h-4.5 text-indigo-550" /> Alerts Preferences
                      </h3>
                      
                      <div className="space-y-3">
                        <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 text-xs font-bold cursor-pointer">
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

                        <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 text-xs font-bold cursor-pointer">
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

                    <button
                      onClick={handleSavePreferences}
                      className="w-full h-11 bg-indigo-650 hover:bg-indigo-705 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/25 transition-all active:translate-y-0"
                    >
                      Save Preferences
                    </button>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

          </div>

          {/* Developer credit footer */}
          <footer className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 max-w-3xl mx-auto">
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
