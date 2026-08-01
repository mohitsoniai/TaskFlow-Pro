'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Loader2, ArrowRight } from 'lucide-react';
import { api } from '../../lib/axios';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams ? searchParams.get('token') : null;

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    const performVerification = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Verification token is missing. Please check your verification link.');
        return;
      }

      try {
        const response = await api.get(`/auth/verify-email?token=${token}`);
        setStatus('success');
        setMessage(response.data?.message || 'Your email address has been verified successfully.');
      } catch (err: any) {
        console.error(err);
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification token has expired or is invalid.');
      }
    };

    performVerification();
  }, [token]);

  return (
    <div className="text-center py-6 space-y-6">
      {status === 'loading' && (
        <div className="space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-650 mx-auto" />
          <h2 className="text-2xl font-extrabold tracking-tight">Verifying Email</h2>
          <p className="text-sm text-slate-500 leading-relaxed">{message}</p>
        </div>
      )}

      {status === 'success' && (
        <div className="space-y-5">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Email Verified!</h2>
          <p className="text-sm text-slate-500 leading-relaxed">{message}</p>
          <div className="pt-4">
            <Link
              href="/login"
              className="w-full h-11 bg-indigo-600 hover:bg-indigo-705 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md"
            >
              Sign In to Your Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-5">
          <div className="w-12 h-12 bg-rose-50 dark:bg-rose-955/40 rounded-full flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Verification Failed</h2>
          <p className="text-sm text-slate-500 leading-relaxed">{message}</p>
          <div className="pt-4 flex flex-col gap-2">
            <Link
              href="/register"
              className="w-full h-11 bg-indigo-650 hover:bg-indigo-700 text-white font-medium text-xs rounded-xl flex items-center justify-center transition-all shadow-sm"
            >
              Create a New Account
            </Link>
            <Link
              href="/login"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline pt-2"
            >
              Return to Sign In
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-955 text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors duration-300">
      
      {/* Upper Space */}
      <header className="px-4 py-6 border-b border-slate-200/40 dark:border-slate-800/40 bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm">TF</div>
            <span>TaskFlow Pro</span>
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
              <p className="text-xs text-slate-450 mt-2">Loading email parameters...</p>
            </div>
          }>
            <VerifyEmailContent />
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
