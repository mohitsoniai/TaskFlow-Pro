'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  ClipboardList, CheckCircle2, AlertCircle, Calendar, ShieldAlert,
  Loader2, Play, Users, ArrowUpRight, Activity, Plus
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useTaskStore } from '../../store/useTaskStore';
import { useProjectStore } from '../../store/useProjectStore';
import { Sidebar } from '../../components/Sidebar';
import { Header } from '../../components/Header';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user, theme } = useAuthStore();
  const { dashboardData, dashboardLoading, fetchDashboardStats } = useTaskStore();
  const { activeProject } = useProjectStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchDashboardStats();
    }
  }, [isAuthenticated, router, fetchDashboardStats, activeProject]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
      </div>
    );
  }

  // Dashboard Loader Skeleton
  if (dashboardLoading || !dashboardData) {
    return (
      <div className="min-h-screen flex bg-slate-50 dark:bg-slate-955 transition-colors duration-200">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <div className="p-6 md:p-8 space-y-8 flex-1 overflow-y-auto">
            {/* Title Skeleton */}
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
            
            {/* Stat Cards Skeleton */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
              ))}
            </div>

            {/* Charts Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-[350px] bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
              <div className="h-[350px] bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { stats, charts, recentActivities, upcomingDeadlines } = dashboardData;

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

  const statCards = [
    { 
      title: 'Total Tasks', 
      value: stats.totalTasks, 
      icon: <ClipboardList className="w-5 h-5 text-indigo-550" />, 
      color: 'from-indigo-500/10 to-indigo-600/5',
      borderColor: 'group-hover:border-indigo-550/30'
    },
    { 
      title: 'Completed Tasks', 
      value: stats.completedTasks, 
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-555" />, 
      color: 'from-emerald-500/10 to-emerald-600/5',
      borderColor: 'group-hover:border-emerald-550/30'
    },
    { 
      title: 'Pending Action', 
      value: stats.pendingTasks, 
      icon: <AlertCircle className="w-5 h-5 text-amber-555" />, 
      color: 'from-amber-500/10 to-amber-600/5',
      borderColor: 'group-hover:border-amber-550/30'
    },
    { 
      title: 'Overdue Deadline', 
      value: stats.overdueTasks, 
      icon: <ShieldAlert className="w-5 h-5 text-rose-555" />, 
      color: 'from-rose-500/10 to-rose-600/5',
      borderColor: 'group-hover:border-rose-550/30'
    },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        <Header />
        
        {/* Main Panel */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
          
          {/* Welcome Title */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Console Dashboard</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Overview of TaskFlow Pro performance. Handled by {user.name} ({user.role})
              </p>
            </div>
            
            <Link 
              href="/tasks" 
              className="h-11 px-4 bg-indigo-650 hover:bg-indigo-705 text-white font-medium text-sm rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all hover:translate-y-[-1px] active:translate-y-0"
            >
              <Plus className="w-4 h-4" /> Create New Task
            </Link>
          </div>

          {/* Stat cards grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((card, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-tr ${card.color} shadow-sm flex items-center justify-between group transition-all duration-300 hover:shadow-md hover:border-slate-350 dark:hover:border-slate-700`}
              >
                <div>
                  <span className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider block">{card.title}</span>
                  <span className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mt-2 block">{card.value}</span>
                </div>
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 flex items-center justify-center shadow-sm">
                  {card.icon}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Recharts Performance Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Productivity Chart (Area Chart) */}
            <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-500" /> Weekly Productivity Index
                </h3>
                <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Tasks completed count over the last 7 days</p>
              </div>
              <div className="h-64 mt-6 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.weeklyProductivity}>
                    <defs>
                      <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1f2937' : '#f1f5f9'} />
                    <XAxis dataKey="day" stroke={theme === 'dark' ? '#9ca3af' : '#64748b'} />
                    <YAxis allowDecimals={false} stroke={theme === 'dark' ? '#9ca3af' : '#64748b'} />
                    <Tooltip 
                      contentStyle={{ 
                        background: theme === 'dark' ? '#1f2937' : '#ffffff',
                        borderColor: theme === 'dark' ? '#374151' : '#e2e8f0',
                        color: theme === 'dark' ? '#f3f4f6' : '#1f2937',
                        borderRadius: '0.75rem'
                      }}
                    />
                    <Area type="monotone" dataKey="completed" name="Completed Tasks" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorProd)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Status distribution Pie chart */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-100">Tasks State Breakdown</h3>
                <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Status representation share</p>
              </div>
              <div className="h-48 mt-6 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.statusDistribution}
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {charts.statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        background: theme === 'dark' ? '#1f2937' : '#ffffff',
                        borderColor: theme === 'dark' ? '#374151' : '#e2e8f0',
                        borderRadius: '0.75rem'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center metric */}
                <div className="absolute text-center">
                  <span className="text-xl font-extrabold block text-slate-900 dark:text-white">
                    {stats.totalTasks}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Tasks</span>
                </div>
              </div>

              {/* Pie Legends */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-semibold">
                {charts.statusDistribution.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-1.5 justify-start">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-slate-500 dark:text-slate-450 truncate">{entry.name}:</span>
                    <span className="text-slate-800 dark:text-slate-200">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Lower layout: activity log vs deadlines */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Activity log stream */}
            <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-500" /> System Audit Activities
                </h3>
                <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Realtime logs of task movements & edits</p>
              </div>

              <div className="mt-6 space-y-4 max-h-[300px] overflow-y-auto pr-1 text-xs divide-y divide-slate-150 dark:divide-slate-850">
                {recentActivities.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">No activity logs recorded yet</div>
                ) : (
                  recentActivities.map((log, idx) => (
                    <div key={log.id} className="pt-3 first:pt-0 flex items-start justify-between gap-3 text-[11px]">
                      <div className="flex-1">
                        <span className="font-bold text-slate-800 dark:text-slate-205">{log.user.name}</span>{' '}
                        <span className="text-slate-550 dark:text-slate-400">{log.details || log.action}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 text-right flex-shrink-0">
                        {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming deadlines list */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-100 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-rose-500" /> Upcoming Deadlines
                </h3>
                <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Tasks expiring within the next 7 days</p>
              </div>

              <div className="mt-6 space-y-4 max-h-[300px] overflow-y-auto flex-1">
                {upcomingDeadlines.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs flex-1 flex items-center justify-center">
                    No deadlines in next 7 days
                  </div>
                ) : (
                  upcomingDeadlines.map((task) => (
                    <div 
                      key={task.id} 
                      className="p-3 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                    >
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs truncate text-slate-850 dark:text-slate-200">{task.title}</h4>
                        <span className="text-[9px] uppercase font-bold text-rose-550 dark:text-rose-400 tracking-wider mt-1 block">
                          Due: {new Date(task.dueDate!).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <Link 
                        href={`/tasks`}
                        className="p-1 rounded bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                        title="View tasks"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Developer credit footer */}
          <footer className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span className="font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wider">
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
