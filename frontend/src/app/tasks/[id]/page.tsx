'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Calendar, Tag, AlertTriangle, Send, Trash2, 
  Clock, Activity, MessageSquare, Loader2, Award
} from 'lucide-react';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTaskStore } from '../../../store/useTaskStore';
import { useToastStore } from '../../../store/useToastStore';
import { Sidebar } from '../../../components/Sidebar';
import { Header } from '../../../components/Header';

export default function TaskDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { 
    selectedTask, taskDetailsLoading, fetchTaskById, addComment, deleteComment 
  } = useTaskStore();
  const { addToast } = useToastStore();

  const [commentContent, setCommentContent] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  const taskId = params?.id as string;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (taskId) {
      fetchTaskById(taskId);
    }
  }, [isAuthenticated, taskId, router]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    setCommentLoading(true);
    try {
      await addComment(taskId, commentContent);
      setCommentContent('');
      addToast('Comment Added', 'Successfully posted comment to task', 'success');
    } catch (err: any) {
      addToast('Error', err.response?.data?.message || 'Failed to post comment', 'error');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (confirm('Delete this comment?')) {
      await deleteComment(commentId);
      addToast('Comment Deleted', 'Comment was successfully removed', 'success');
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
      </div>
    );
  }

  if (taskDetailsLoading || !selectedTask) {
    return (
      <div className="min-h-screen flex bg-slate-50 dark:bg-slate-955 transition-colors duration-200">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <div className="p-8 text-center flex-1 flex flex-col justify-center items-center">
            <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
            <p className="text-xs text-slate-450 mt-2">Loading task parameters...</p>
          </div>
        </div>
      </div>
    );
  }

  // Priority helpers
  const getPriorityBadgeClass = (p: string) => {
    switch (p) {
      case 'LOW': return 'bg-slate-105 text-slate-700 dark:bg-slate-800 dark:text-slate-350 border-slate-200';
      case 'MEDIUM': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-350 border-blue-200';
      case 'HIGH': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-350 border-amber-200';
      case 'CRITICAL': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-350 border-rose-200 animate-pulse';
      default: return 'bg-slate-100 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-955 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        <Header />

        {/* Main Details Panel */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          
          {/* Back Action */}
          <div className="flex items-center justify-between">
            <Link 
              href="/tasks"
              className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Tasks
            </Link>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Task Specs</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left side: core task content */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Task Header info card */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-indigo-650" />
                
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase border ${getPriorityBadgeClass(selectedTask.priority)}`}>
                    {selectedTask.priority}
                  </span>
                  
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50/50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400">
                    {selectedTask.status}
                  </span>
                </div>

                <h1 className="text-xl md:text-2xl font-extrabold mt-4 tracking-tight">{selectedTask.title}</h1>
                <p className="mt-3 text-slate-550 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-line">
                  {selectedTask.description}
                </p>

                <hr className="my-5 border-slate-100 dark:border-slate-850" />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-semibold text-slate-500">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Category</span>
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <Tag className="w-4 h-4 text-indigo-555" />
                      {selectedTask.category.charAt(0) + selectedTask.category.slice(1).toLowerCase()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Due Deadline</span>
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <Calendar className="w-4 h-4 text-rose-555" />
                      {selectedTask.dueDate ? new Date(selectedTask.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : 'No Due Date'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Assignee</span>
                    <span className="flex items-center gap-1.5 text-slate-750 dark:text-slate-300">
                      <Award className="w-4 h-4 text-emerald-555" />
                      {selectedTask.assignedUser ? selectedTask.assignedUser.name : 'Unassigned'}
                    </span>
                  </div>
                </div>

              </div>

              {/* Comments Section */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
                
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-100 flex items-center gap-2">
                  <MessageSquare className="w-4.5 h-4.5 text-indigo-550" /> Task Discussion ({selectedTask.comments.length})
                </h3>

                {/* Comment list */}
                <div className="space-y-4 max-h-64 overflow-y-auto pr-1 text-xs divide-y divide-slate-100 dark:divide-slate-850">
                  {selectedTask.comments.length === 0 ? (
                    <div className="py-6 text-center text-slate-400 text-xs">No comments posted yet. Begin discussion below.</div>
                  ) : (
                    selectedTask.comments.map((comment) => (
                      <div key={comment.id} className="pt-3.5 first:pt-0 flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{comment.user.name}</span>
                            <span className="text-[9px] text-slate-400">
                              {new Date(comment.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                              {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="mt-1 text-slate-600 dark:text-slate-350 leading-relaxed text-xs">
                            {comment.content}
                          </p>
                        </div>

                        {/* Delete comment */}
                        {(comment.userId === user.id || user.role === 'ADMIN') && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400 hover:text-rose-600 transition-colors"
                            title="Delete comment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Comment form */}
                <form onSubmit={handleAddComment} className="flex gap-3 mt-4">
                  <input
                    type="text"
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    placeholder="Write a comment..."
                    disabled={commentLoading}
                    className="flex-1 h-10 px-4 rounded-xl border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-555 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={commentLoading || !commentContent.trim()}
                    className="w-10 h-10 rounded-xl bg-indigo-650 hover:bg-indigo-705 text-white flex items-center justify-center transition-colors disabled:opacity-40"
                  >
                    {commentLoading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </form>

              </div>

            </div>

            {/* Right side: activity log for task */}
            <div className="space-y-6">
              
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col">
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-100 flex items-center gap-2 mb-6">
                  <Activity className="w-4.5 h-4.5 text-indigo-550" /> Task Activity Logs
                </h3>

                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1 text-xs">
                  {selectedTask.activityLogs.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">No activity logs recorded</div>
                  ) : (
                    selectedTask.activityLogs.map((log) => (
                      <div key={log.id} className="flex gap-3 relative pb-4 last:pb-0">
                        {/* Timeline Connector line */}
                        <div className="absolute top-2 left-2 bottom-0 w-[1px] bg-slate-100 dark:bg-slate-800" />
                        
                        <div className="w-4 h-4 rounded-full bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center relative z-10 flex-shrink-0 mt-0.5">
                          <Clock className="w-2.5 h-2.5 text-indigo-600 dark:text-indigo-400" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                            <span className="font-bold">{log.user.name}</span> {log.details || log.action}
                          </p>
                          <span className="text-[9px] text-slate-400 block mt-0.5">
                            {new Date(log.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                            {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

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
