'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { useToastStore } from '../../store/useToastStore';
import { api } from '../../lib/axios';

const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

function ResetPasswordFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const addToast = useToastStore((state) => state.addToast);
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const token = searchParams ? searchParams.get('token') : null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordValues) => {
    if (!token) {
      addToast('Reset Failed', 'Reset token is missing from the link', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token,
        newPassword: data.newPassword,
      });
      setIsSuccess(true);
      addToast('Password Changed', 'Your password has been reset successfully', 'success');
    } catch (err: any) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to reset password. Token may have expired.';
      addToast('Reset Failed', errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="text-center py-6 space-y-4">
        <h2 className="text-xl font-extrabold text-rose-500">Invalid Link</h2>
        <p className="text-xs text-slate-500">
          This password reset link is invalid, corrupted, or has expired. Please request another password reset.
        </p>
        <div className="pt-4">
          <Link
            href="/forgot-password"
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-750 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
          >
            Request New Reset Link
          </Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="text-center py-6 space-y-4">
        <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">Password Reset</h2>
        <p className="text-sm text-slate-500">
          Your credentials have been successfully updated. You can now log in using your new password.
        </p>
        <div className="pt-4">
          <Link
            href="/login"
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-755 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
          >
            Sign In Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="text-center">
        <h2 className="text-3xl font-extrabold tracking-tight">New Password</h2>
        <p className="mt-2 text-sm text-slate-500">Choose a new, secure password for your account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">New Password</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <Lock className="w-4 h-4" />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('newPassword')}
              className="w-full h-11 pl-11 pr-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
              placeholder="••••••••"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-450 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-xs text-rose-500 font-medium pl-1">{errors.newPassword.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <Lock className="w-4 h-4" />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('confirmPassword')}
              className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
              placeholder="••••••••"
              disabled={loading}
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-rose-500 font-medium pl-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all hover:translate-y-[-1px] active:translate-y-0 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              Update Password <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-955 text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors duration-300">
      
      {/* Upper Space */}
      <header className="px-4 py-6 border-b border-slate-200/40 dark:border-slate-800/40 bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm">TF</div>
            <span>TaskFlow Pro</span>
          </Link>
          <Link href="/login" className="text-sm font-semibold text-indigo-650 dark:text-indigo-400 hover:underline flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </Link>
        </div>
      </header>

      {/* Main card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="max-w-md w-full p-8 rounded-2xl border border-slate-250 dark:border-slate-800 glass-card shadow-2xl relative"
        >
          <Suspense fallback={
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
              <p className="text-xs text-slate-400 mt-2">Loading reset session...</p>
            </div>
          }>
            <ResetPasswordFormContent />
          </Suspense>

          {/* Credits */}
          <div className="mt-8 text-center border-t border-slate-200/50 dark:border-slate-800/50 pt-6">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block">
              Developed by MOHIT SWARNKAR
            </span>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/40 dark:border-slate-800/40 py-6 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
          <p className="font-semibold">Developed by MOHIT SWARNKAR</p>
          <p>&copy; {new Date().getFullYear()} MOHIT SWARNKAR. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
